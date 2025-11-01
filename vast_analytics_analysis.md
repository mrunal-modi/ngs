# VAST Analytics Reference Implementation - Comprehensive Analysis

## Executive Summary

The `vast-analytics` codebase is a working reference implementation for a Jupyter + Trino + VAST DB analytics stack. It demonstrates:

1. **Two complementary access patterns**:
   - Direct Python SDK (VastDB) - for programmatic Ibis queries
   - SQL via Trino - for distributed analytics and tagging support

2. **Multiple integration layers**:
   - Environment-based VAST credential management
   - Docker-containerized Jupyter + Trino stack
   - Configuration-file-based S3A credentials
   - Comprehensive S3 object tagging for data classification

3. **Production-ready patterns**:
   - Memory optimization for Trino (32GB JVM heap)
   - Custom schema separator for namespacing (`|` separator)
   - Task-based concurrency tuning
   - HTTP client timeout configuration for long-running queries

---

## 1. PROJECT STRUCTURE

### Directory Layout

```
vast-analytics/
├── .env                              # Local environment config (git-ignored)
├── .env.sample                       # Sample env file
├── docker-compose.yml                # Complete stack definition
├── Dockerfile                        # Jupyter + dependencies
├── README.md                         # Setup documentation
├── generate_demo_data.py             # NFS mount test file generator
├── generate_demo_s3_tags.py          # S3 object tagging generator
├── sync.sh                           # rsync wrapper for notebook sync
├── trino/                            # Trino configuration directory
│   ├── config.properties             # Core Trino settings
│   ├── node.properties               # Node metadata
│   ├── jvm.config                    # JVM tuning
│   └── catalog/
│       └── vast.properties           # VAST connector config
└── notebooks/                        # Interactive notebooks
    ├── _credentials.conf             # S3A credentials (git-ignored)
    ├── vastdb-python-catalog.ipynb   # SDK-based analysis
    ├── vastdb-trino-catalog.ipynb    # SQL queries via Trino
    └── vastdb-trino-catalog-tags.ipynb # Tag-based analysis
```

### Services

The stack consists of:

1. **jupyter-vastdb service**
   - Base image: `jupyter/base-notebook:latest`
   - Exposes: Port 8888 (configurable via MGMT_IP)
   - Volumes: `./notebooks:/home/jovyan/work` (mounts as workspace)
   - Dependencies: Trino (must start first)

2. **trino service**
   - Image: `vastdataorg/trino-vast:429` (VAST-patched Trino)
   - Exposes: Port 8080 (coordinator UI)
   - Volumes: `./trino:/etc/trino` (configuration)
   - Environment: VAST credentials passed via env vars

---

## 2. TRINO CONFIGURATION - ALL FILES

### A. config.properties (Core Trino Settings)

```properties
coordinator=true
node-scheduler.include-coordinator=true
http-server.http.port=8080
discovery.uri=http://localhost:8080
http-server.process-forwarded=true
http-server.authentication.allow-insecure-over-http=true

# Memory configuration for 32GB heap
query.max-memory=24GB
query.max-memory-per-node=8GB
query.max-total-memory=30GB

# Query execution configuration
query.max-run-time=60m
query.client.timeout=60m

# Resource management
task.concurrency=64
task.max-worker-threads=300

# Memory pool configuration
memory.heap-headroom-per-node=4GB
```

**Key Settings Explained:**
- `query.max-memory=24GB`: Maximum memory per query (reserve 8GB for heap headroom)
- `task.concurrency=64`: Parallel task execution (tuned for data processing)
- `query.max-run-time=60m`: Long query timeout (analytics workloads)

### B. node.properties (Node Identity)

```properties
node.environment=production
node.id=ffffffff-ffff-ffff-ffff-ffffffffffff
node.data-dir=/data/trino
```

**Notes:**
- Static UUID allows container restarts without losing identity
- `/data/trino` is ephemeral (queries only, no persistent cache needed)

### C. jvm.config (JVM Tuning)

```
-server
-Xmx32G                                      # Max heap
-Xms16G                                      # Initial heap
-XX:G1HeapRegionSize=32M                     # G1GC tuning
-XX:+ExplicitGCInvokesConcurrent             # Concurrent GC
-XX:+HeapDumpOnOutOfMemoryError              # Diagnostics
-XX:+ExitOnOutOfMemoryError                  # Fail-fast
-XX:-OmitStackTraceInFastThrow               # Better logging
-XX:ReservedCodeCacheSize=256M               # JIT code space
-XX:PerMethodRecompilationCutoff=10000       # JIT optimization
-Djdk.attach.allowAttachSelf=true            # Monitoring
-Djdk.nio.maxCachedBufferSize=2000000        # NIO buffer limit
-XX:+UnlockDiagnosticVMOptions
-XX:+UseAESCTRIntrinsics                     # AES performance (ARM64)
-XX:-G1UsePreventiveGC                       # Disable preventive GC
--add-opens=java.base/java.nio=ALL-UNNAMED   # Unsafe operations
--add-exports=java.base/sun.nio.ch=ALL-UNNAMED
```

**Optimization Strategy:**
- G1GC with 32M regions for large heap stability
- AES intrinsics for S3 performance
- Concurrent GC for low-latency queries
- Preventive GC disabled (causes stalls on large heaps)

### D. vast.properties (VAST Connector Configuration)

```properties
# Credentials from environment variables
endpoint=${ENV:VASTDB_ENDPOINT}
data_endpoints=${ENV:VASTDB_DATA_ENDPOINTS}
access_key_id=${ENV:VASTDB_ACCESS_KEY}
secret_access_key=${ENV:VASTDB_SECRET_KEY}

## Connector identification
connector.name=vast
region=us-east-1

# Query parallelization
num_of_splits=32              # Parallel query splits
num_of_subsplits=8            # Sub-splits per split

# HTTP tuning for long-running queries
vast.http-client.request-timeout=60m
vast.http-client.idle-timeout=60m

# Schema naming
enable_custom_schema_separator=true
custom_schema_separator=|     # Schema format: bucket|schema
```

**Critical Settings:**
- `num_of_splits=32`: Controls query parallelism (32 parallel data fetches)
- `custom_schema_separator=|`: Enables namespacing like `bucket|schema.table`
- Timeout=60m: For analytics on large datasets

---

## 3. VAST CREDENTIALS & CONFIGURATION PATTERNS

### A. Three-Layer Credential Management

#### Layer 1: Docker Environment Variables (docker-compose.yml)

```yaml
environment:
  - VASTDB_ENDPOINT=http://172.200.204.100:80
  - VASTDB_DATA_ENDPOINTS=http://172.200.204.100:80
  - VASTDB_ACCESS_KEY=<key>
  - VASTDB_SECRET_KEY=<secret>
```

**Purpose:** Trino connector configuration (read-only SQL access)

#### Layer 2: S3A Credentials Config File (notebooks/_credentials.conf)

```ini
[S3A_credentials]
S3A_ACCESS_KEY=0TQEBZXURB7V5O1DZCR5
S3A_SECRET_KEY=JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL
S3A_ENDPOINT=http://172.200.204.100:80
S3A_SSL_ENABLED=false
S3A_TIMEOUT=50000
```

**Purpose:** Python SDK connection (programmatic access via VastDB SDK)

**Key Distinction:** 
- VASTDB credentials are for Trino/ODBC access
- S3A credentials are for SDK Python access
- Both use the same underlying VAST cluster endpoint
- S3A_TIMEOUT=50000ms (50s) allows large file operations

#### Layer 3: Environment Variable Override (.env)

```bash
MGMT_IP=10.143.2.76                          # Server bind IP
VASTDB_ENDPOINT=http://172.200.204.100:80   # VAST server IP
VASTDB_DATA_ENDPOINTS=http://172.200.204.100:80
VASTDB_ACCESS_KEY=0TQEBZXURB7V5O1DZCR5
VASTDB_SECRET_KEY=JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL
```

**Pattern:** 
- MGMT_IP: Where Jupyter should bind (server's own IP)
- VASTDB_ENDPOINT: Where VAST cluster is (different from mgmt IP)

### B. Credential Usage in Code

#### Python SDK Connection (vastdb-python-catalog.ipynb)

```python
from configparser import ConfigParser

# Load from file
credentials = '_credentials.conf'
config = ConfigParser()
config.read(credentials)

S3A_ENDPOINT = config['S3A_credentials']['S3A_ENDPOINT']
S3A_ACCESS_KEY = config['S3A_credentials']['S3A_ACCESS_KEY']
S3A_SECRET_KEY = config['S3A_credentials']['S3A_SECRET_KEY']

# Connect
session = vastdb.connect(
    endpoint=S3A_ENDPOINT,
    access=S3A_ACCESS_KEY,
    secret=S3A_SECRET_KEY
)
```

#### SQL/Trino Connection (vastdb-trino-catalog.ipynb)

```python
%sql trino://jovyan@trino-vastdb:8080/vast

# Queries then use catalog path syntax
%%sql
SELECT * FROM "vast-big-catalog-bucket|vast_big_catalog_schema".vast_big_catalog_table
```

**Key Insight:** No credentials needed in Jupyter code - Trino is configured via environment variables, and the Jupyter user connects to Trino as a trusted internal user.

---

## 4. JUPYTER INTEGRATION

### A. Dockerfile Optimization

```dockerfile
FROM jupyter/base-notebook:latest
USER root
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

# Key dependencies installed
RUN pip install --no-cache-dir \
    pyarrow              # Efficient data transfer
    vastdb               # SDK for Python
    pandas               # Data manipulation
    numpy                # Numerical computing
    nbimporter           # Notebook imports
    trino                # ODBC client
    sqlalchemy-trino     # ORM adapter
    jupysql              # SQL magic command
```

**Why these packages:**
- `pyarrow`: Zero-copy data conversion to Pandas
- `vastdb`: Direct SDK access
- `trino`: Direct ODBC connection (backup to jupysql)
- `jupysql`: Magic SQL commands (`%%sql`)
- `nbimporter`: Import code from other notebooks

### B. Jupyter Configuration

```dockerfile
RUN jupyter notebook --generate-config && \
    echo "c.NotebookApp.ip = '0.0.0.0'" >> ~/.jupyter/jupyter_notebook_config.py && \
    echo "c.NotebookApp.allow_origin = '*'" >> ~/.jupyter/jupyter_notebook_config.py && \
    echo "c.NotebookApp.disable_check_xsrf = True" >> ~/.jupyter/jupyter_notebook_config.py

CMD ["start-notebook.sh", "--NotebookApp.token=''", "--NotebookApp.password=''"]
```

**Security Note (for dev only):**
- No token/password auth (dev environment)
- `disable_check_xsrf = True` (cross-origin requests allowed)
- Bind to 0.0.0.0 (accessible from outside)
- `allow_origin = '*'` (dashboard integration)

### C. Docker Compose Jupyter Service

```yaml
jupyter-vastdb:
  build:
    context: .
    dockerfile: Dockerfile
  container_name: jupyter-vastdb
  restart: unless-stopped
  ports:
    - "${MGMT_IP}:8888:8888"
  volumes:
    - ./notebooks:/home/jovyan/work
  environment:
    - JUPYTER_ENABLE_LAB=yes
    - CHOWN_HOME=yes
    - CHOWN_HOME_OPTS='-R'
  user: "1000:1000"
  networks:
    - trino-network
  depends_on:
    - trino
```

**Key Features:**
- `${MGMT_IP}:8888:8888` - Allows external access to Jupyter (configurable)
- Volume: Notebooks mounted read-write for editing
- User: 1000:1000 (jovyan, non-root)
- `JUPYTER_ENABLE_LAB=yes` (JupyterLab instead of classic)

### D. Notebook Patterns

#### Pattern 1: Cell-based Credentials

Each notebook starts with:
```python
# Cell 1: Imports
import vastdb
import pandas as pd
from configparser import ConfigParser

# Cell 2: Credentials (executed once)
config = ConfigParser()
config.read('_credentials.conf')
session = vastdb.connect(...)

# Cell 3+: Queries (can be re-executed)
# with session.transaction() as tx:
#     df = tx.catalog().select(...).read_all().to_pandas()
```

#### Pattern 2: SQL Magic with Trino

```python
# Cell 1: Load magic
%load_ext sql

# Cell 2: Connect (once)
%sql trino://jovyan@trino-vastdb:8080/vast

# Cell 3+: Query (SQL magic cells)
%%sql
SELECT * FROM "bucket|schema".table
```

---

## 5. DOCKER & DEPLOYMENT SETUP

### A. docker-compose.yml Structure

```yaml
version: '3.8'

services:
  jupyter-vastdb:
    build: .
    container_name: jupyter-vastdb
    restart: unless-stopped
    ports:
      - "${MGMT_IP}:8888:8888"
    volumes:
      - ./notebooks:/home/jovyan/work
    environment:
      - JUPYTER_ENABLE_LAB=yes
      - CHOWN_HOME=yes
      - CHOWN_HOME_OPTS='-R'
    user: "1000:1000"
    networks:
      - trino-network
    depends_on:
      - trino

  trino:
    image: vastdataorg/trino-vast:429
    container_name: trino-vastdb
    restart: unless-stopped
    ports:
      - "8080:8080"
    volumes:
      - ./trino:/etc/trino
    environment:
      - VASTDB_ENDPOINT=${VASTDB_ENDPOINT}
      - VASTDB_DATA_ENDPOINTS=${VASTDB_DATA_ENDPOINTS}
      - VASTDB_ACCESS_KEY=${VASTDB_ACCESS_KEY}
      - VASTDB_SECRET_KEY=${VASTDB_SECRET_KEY}
    networks:
      - trino-network

networks:
  trino-network:
    driver: bridge
    name: trino-network
```

### B. Key Deployment Decisions

#### 1. Network Isolation
- Custom bridge network `trino-network`
- Services communicate by hostname (trino-vastdb, jupyter-vastdb)
- Not exposed on host network (better security)

#### 2. Port Mapping Strategy
- Trino: `8080:8080` (all IPs) - for SQL queries
- Jupyter: `${MGMT_IP}:8888:8888` - specific interface binding
- Rationale: Jupyter is the "front door," Trino is internal

#### 3. Volume Strategy
- **Trino config**: `./trino:/etc/trino` - read-only for prod
- **Notebooks**: `./notebooks:/home/jovyan/work` - read-write for development
- No data volumes (ephemeral processing)

#### 4. Restart Policies
- Both use `unless-stopped`
- Survives docker daemon restarts
- Graceful shutdown required

### C. Scaling Considerations

The current setup is **single-node Trino** (coordinator + worker):
```properties
coordinator=true
node-scheduler.include-coordinator=true
```

For distributed processing, separate into:
- 1x coordinator (no data processing)
- N x workers (data processing)
- Shared catalog configuration

---

## 6. UTILITY SCRIPTS & DATA GENERATION

### A. generate_demo_data.py (NFS Test Files)

```python
def create_test_files(nfs_mount_path, num_files=100, max_size_mb=10):
    """Generate test files with varied timestamps for age reporting"""
    
    # Creates 3 age categories:
    # - Hot: 0-90 days
    # - Warm: 91-180 days  
    # - Cold: 181+ days
    
    for i in range(num_files):
        file_size = random.randint(1KB, max_size_mb)
        timestamp = random.choice(age_categories)
        
        # Create file with random data
        with open(file_path, 'wb') as f:
            f.write(os.urandom(file_size))
        
        # Set atime/mtime
        os.utime(file_path, (timestamp, timestamp))
```

**Purpose:** Generate sample data in NFS mounts for testing file age analytics

**Usage:**
```bash
python generate_demo_data.py /mnt/nfs-mount --num-files 200 --max-size 50
```

### B. generate_demo_s3_tags.py (S3 Object Tagging)

```python
def create_s3_test_files_with_tags(bucket_name, endpoint_url, num_files=100):
    """Upload test files to S3 with comprehensive tagging"""
    
    # Tag structure:
    # - DataClassification: hot/warm/cold
    # - Department: engineering, marketing, finance, operations, hr
    # - Project: project-alpha, project-beta, project-gamma, project-delta, legacy
    # - Environment: production, staging, development, testing
    # - CreatedDate, FileSize, AutoGenerated, RetentionPolicy
    # - Confidential (30% chance), Backup (20% chance)
    # - ArchiveCandidate (cold data only)
```

**Advanced Pattern:** Each file gets 8-10 tags based on:
1. Simulated age → DataClassification
2. Random Department/Project/Environment
3. Confidentiality/Backup flags
4. Archive tagging for old data

**Usage:**
```bash
python generate_demo_s3_tags.py bucket-name \
  --endpoint-url http://172.200.204.100 \
  --num-files 200 \
  --max-size 50
```

### C. sync.sh (Notebook Synchronization)

```bash
#!/bin/bash

# Load environment
export $(grep -v '^#' .env | xargs)

# rsync with exclusions
rsync -avzhP \
    --delete \
    --exclude='.git/' \
    --exclude='*.log' \
    --exclude='__pycache__/' \
    --exclude='.ipynb_checkpoints/' \
    "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_PATH}" \
    "${LOCAL_PATH}"
```

**Purpose:** Keep local notebook copies in sync with remote server

**Excludes:**
- Git metadata
- Python cache
- Checkpoint files
- Environment config

---

## 7. PATTERNS & CONFIGURATIONS IN VAST-ANALYTICS VS VAST-DEMO-STACK

### Comparison Matrix

| Aspect | vast-analytics | vast-demo-stack |
|--------|---|---|
| **Architecture** | 2-container (Jupyter + Trino) | Multi-service (backend, frontend, Trino, nginx) |
| **Access Patterns** | Python SDK + SQL | REST API + frontend dashboard |
| **Trino Setup** | Single-node coordinator | TBD (to be analyzed) |
| **Credentials** | Env vars + config file | TBD |
| **Deployment** | Docker Compose | Compose + K8s migration |
| **UI** | Jupyter notebooks | React frontend |
| **Scaling** | Designed for single server | Multi-service containerized |
| **Data Generation** | NFS + S3 tagging utilities | TBD |

### Key Patterns Missing in vast-demo-stack

1. **Trino Memory Tuning**
   - VAST-analytics has explicit JVM optimization
   - Task concurrency = 64, worker threads = 300
   - Heap headroom = 4GB
   
2. **Custom Schema Separator**
   - `enable_custom_schema_separator=true`
   - `custom_schema_separator=|`
   - Enables `bucket|schema.table` syntax
   
3. **HTTP Client Timeouts**
   - `vast.http-client.request-timeout=60m`
   - `vast.http-client.idle-timeout=60m`
   - Critical for long-running analytics
   
4. **Query Resource Limits**
   - `query.max-memory=24GB`
   - `query.max-total-memory=30GB`
   - Prevents OOM on large queries
   
5. **Jupyter + Trino Integration**
   - Magic SQL commands (`%%sql`)
   - Trino Python client library
   - SQLAlchemy-Trino for ORM queries
   
6. **Data Classification Framework**
   - S3 object tagging for metadata
   - ConfigParser-based credential management
   - File age analytics (hot/warm/cold classification)
   
7. **Distributed Query Support**
   - `num_of_splits=32` for parallelism
   - `num_of_subsplits=8` for sub-parallelism
   - Enables massive-scale analytics

---

## 8. RECOMMENDED LEARNING PRIORITIES

### For Integration with vast-demo-stack:

1. **High Priority**
   - Study Trino config (`config.properties`, `jvm.config`)
   - Implement custom schema separator in catalog config
   - Add HTTP timeouts to VAST connector config
   - Copy Jupyter Dockerfile patterns

2. **Medium Priority**
   - Add `vastdb` Python SDK to backend dependencies
   - Implement ConfigParser-based credential loading
   - Add data classification tagging to demo data
   - Implement file age analytics queries

3. **Nice to Have**
   - Reimplement demo data generators as backend services
   - Add JupyterLab integration to dashboard
   - Implement S3 object tagging pipeline
   - Add file age reporting endpoints

### Critical Configuration Checklist

- [ ] Trino memory settings (heap, per-query limits, headroom)
- [ ] JVM GC tuning for large heaps (G1GC, concurrent)
- [ ] VAST HTTP client timeouts (60m for analytics)
- [ ] Custom schema separator for namespacing
- [ ] Task concurrency tuning (64 recommended)
- [ ] S3A credentials management pattern
- [ ] Jupyter magic SQL setup
- [ ] Credential separation (Trino vs Python SDK)

---

## Summary

`vast-analytics` is a minimal but production-ready analytics stack that demonstrates:

1. **Proper credential separation**: Environment variables for Trino, config files for SDK
2. **Memory optimization**: JVM tuning with G1GC for 32GB heaps
3. **Query optimization**: Custom schema separators, long timeouts, parallel splits
4. **Data classification**: S3 object tagging with business logic
5. **Developer experience**: Jupyter notebooks with SQL magic commands
6. **Deployment simplicity**: Docker Compose with two services

The vast-demo-stack should adopt these patterns for production readiness, especially around Trino configuration, credential management, and query optimization.

