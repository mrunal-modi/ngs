# VAST Analytics - Detailed Configuration Reference

## File Location Map

All files referenced are in: `/Users/mrunal.modi/GitHub/vast-analytics/`

### Core Configuration Files

1. **Trino Core Configuration**
   - `/Users/mrunal.modi/GitHub/vast-analytics/trino/config.properties`
   - `/Users/mrunal.modi/GitHub/vast-analytics/trino/node.properties`
   - `/Users/mrunal.modi/GitHub/vast-analytics/trino/jvm.config`

2. **Connector Configuration**
   - `/Users/mrunal.modi/GitHub/vast-analytics/trino/catalog/vast.properties`

3. **Docker Deployment**
   - `/Users/mrunal.modi/GitHub/vast-analytics/docker-compose.yml`
   - `/Users/mrunal.modi/GitHub/vast-analytics/Dockerfile`

4. **Environment Configuration**
   - `/Users/mrunal.modi/GitHub/vast-analytics/.env` (production settings)
   - `/Users/mrunal.modi/GitHub/vast-analytics/.env.sample` (template)
   - `/Users/mrunal.modi/GitHub/vast-analytics/notebooks/_credentials.conf` (SDK credentials)

5. **Utility Scripts**
   - `/Users/mrunal.modi/GitHub/vast-analytics/generate_demo_data.py` (NFS data generation)
   - `/Users/mrunal.modi/GitHub/vast-analytics/generate_demo_s3_tags.py` (S3 tagging)
   - `/Users/mrunal.modi/GitHub/vast-analytics/sync.sh` (notebook sync)

6. **Jupyter Notebooks**
   - `/Users/mrunal.modi/GitHub/vast-analytics/notebooks/vastdb-python-catalog.ipynb` (SDK patterns)
   - `/Users/mrunal.modi/GitHub/vast-analytics/notebooks/vastdb-trino-catalog.ipynb` (SQL patterns)
   - `/Users/mrunal.modi/GitHub/vast-analytics/notebooks/vastdb-trino-catalog-tags.ipynb` (Advanced tagging)

---

## Trino Configuration Deep Dive

### config.properties - Full Reference

**File Path:** `/Users/mrunal.modi/GitHub/vast-analytics/trino/config.properties`

```properties
# === COORDINATOR SETUP ===
coordinator=true                               # Enable coordinator role
node-scheduler.include-coordinator=true        # Use coordinator for query processing

# === NETWORK & HTTP ===
http-server.http.port=8080                     # API port
discovery.uri=http://localhost:8080            # Service discovery
http-server.process-forwarded=true             # Support X-Forwarded-* headers
http-server.authentication.allow-insecure-over-http=true  # Dev: allow no HTTPS

# === MEMORY CONFIGURATION (32GB heap) ===
query.max-memory=24GB                          # Max memory per query
query.max-memory-per-node=8GB                  # Max memory on this node
query.max-total-memory=30GB                    # Total memory across all queries
memory.heap-headroom-per-node=4GB              # Reserved heap headroom (prevents OOM)

# === QUERY EXECUTION ===
query.max-run-time=60m                         # Max query duration
query.client.timeout=60m                       # Client connection timeout

# === RESOURCE MANAGEMENT ===
task.concurrency=64                            # Parallel tasks per worker
task.max-worker-threads=300                    # Maximum thread pool size
```

**Memory Calculation:**
- JVM Heap: 32GB (from jvm.config `-Xmx32G`)
- Reserved: 4GB (headroom)
- Available: 28GB
- Per-query limit: 24GB (safety margin)
- Total concurrent: 30GB (allows overlap during query transitions)

### jvm.config - JVM Options Explained

**File Path:** `/Users/mrunal.modi/GitHub/vast-analytics/trino/jvm.config`

**Heap Management:**
```
-Xmx32G                          # Maximum heap (adjust to available RAM minus 10%)
-Xms16G                          # Initial heap (50% for faster startup)
```

**Garbage Collection (G1GC - recommended for >8GB):**
```
-XX:G1HeapRegionSize=32M         # Large regions for analytics workloads
-XX:+ExplicitGCInvokesConcurrent # Concurrent GC, no full stops
-XX:+HeapDumpOnOutOfMemoryError  # Diagnostic dump on crash
-XX:+ExitOnOutOfMemoryError      # Fail fast, don't limp
-XX:-G1UsePreventiveGC           # Disable preventive GC (causes stalls)
```

**JIT & Code Optimization:**
```
-XX:ReservedCodeCacheSize=256M   # Space for compiled code
-XX:PerMethodRecompilationCutoff=10000   # Recompile hot methods
-XX:PerBytecodeRecompilationCutoff=10000 # Recompile hot bytecode
```

**Performance Tuning:**
```
-XX:+UnlockDiagnosticVMOptions
-XX:+UseAESCTRIntrinsics         # Hardware AES (critical for S3)
```

**Unsafe Operations (required by Trino):**
```
--add-opens=java.base/java.nio=ALL-UNNAMED
--add-exports=java.base/sun.nio.ch=ALL-UNNAMED
```

### vast.properties - VAST Connector Configuration

**File Path:** `/Users/mrunal.modi/GitHub/vast-analytics/trino/catalog/vast.properties`

```properties
# === AUTHENTICATION (from environment variables) ===
endpoint=${ENV:VASTDB_ENDPOINT}
data_endpoints=${ENV:VASTDB_DATA_ENDPOINTS}
access_key_id=${ENV:VASTDB_ACCESS_KEY}
secret_access_key=${ENV:VASTDB_SECRET_KEY}

# === CONNECTOR REGISTRATION ===
connector.name=vast              # Must be 'vast' for VAST connector
region=us-east-1                 # S3-compatible region (dummy value)

# === QUERY PARALLELIZATION ===
num_of_splits=32                 # Create 32 parallel fetch tasks per query
num_of_subsplits=8               # Further divide into 8 sub-tasks per split
# Result: Up to 256 concurrent fetch operations per query

# === HTTP CLIENT TUNING (critical for analytics) ===
vast.http-client.request-timeout=60m  # Timeout for HTTP requests
vast.http-client.idle-timeout=60m     # Timeout for idle connections
# Enables queries scanning terabytes of data

# === SCHEMA NAMING (enables multi-catalog queries) ===
enable_custom_schema_separator=true
custom_schema_separator=|        # Separator character
# Enables queries like: SELECT * FROM "bucket|schema".table
```

**Why num_of_splits=32?**
- 32 parallel streams maximize throughput on 10Gbps networks
- Each split reads a portion of the dataset
- Subsplits allow further parallelization within each split
- Result: Saturates network bandwidth for large queries

---

## Environment & Credentials Configuration

### .env File Structure

**File Path:** `/Users/mrunal.modi/GitHub/vast-analytics/.env`

```bash
# Management/Access (Server configuration)
MGMT_IP=10.143.2.76              # Server's own IP (Jupyter binds here)

# VAST Database Connection (Data layer)
VASTDB_ENDPOINT=http://172.200.204.100:80          # VAST API endpoint
VASTDB_DATA_ENDPOINTS=http://172.200.204.100:80    # VAST data endpoint (usually same)
VASTDB_ACCESS_KEY=0TQEBZXURB7V5O1DZCR5             # S3 access key
VASTDB_SECRET_KEY=JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL  # S3 secret key

# Sync Configuration (Optional)
REMOTE_USER=vastdata
REMOTE_PATH=/home/vastdata/vast-analytics/
LOCAL_PATH=/Users/mrunal.modi/GitHub/vast-analytics/
```

**Key Pattern:**
- MGMT_IP and VASTDB_ENDPOINT can be different
- MGMT_IP: Where to access the Jupyter server from
- VASTDB_ENDPOINT: Where the VAST cluster is located

### _credentials.conf - Python SDK Credentials

**File Path:** `/Users/mrunal.modi/GitHub/vast-analytics/notebooks/_credentials.conf`

```ini
[S3A_credentials]
S3A_ACCESS_KEY=0TQEBZXURB7V5O1DZCR5
S3A_SECRET_KEY=JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL
S3A_ENDPOINT=http://172.200.204.100:80
S3A_SSL_ENABLED=false
S3A_TIMEOUT=50000
```

**Why separate from .env?**
- `.env` is for Docker container environment variables
- `_credentials.conf` is for Python code inside Jupyter
- Allows fine-grained timeout control for SDK
- ConfigParser loading is more flexible than shell vars

---

## Docker Compose Deep Dive

**File Path:** `/Users/mrunal.modi/GitHub/vast-analytics/docker-compose.yml`

### Jupyter Service Configuration

```yaml
jupyter-vastdb:
  build:
    context: .
    dockerfile: Dockerfile
  container_name: jupyter-vastdb
  restart: unless-stopped           # Survive docker daemon restart
  ports:
    - "${MGMT_IP}:8888:8888"        # Bind to specific interface
  volumes:
    - ./notebooks:/home/jovyan/work  # Mutable workspace
  environment:
    - JUPYTER_ENABLE_LAB=yes        # Use JupyterLab (modern UI)
    - CHOWN_HOME=yes                # Fix permissions on startup
    - CHOWN_HOME_OPTS='-R'          # Recursive chown
  user: "1000:1000"                 # Run as jovyan user
  networks:
    - trino-network                 # Access to trino-vastdb
  depends_on:
    - trino                         # Start Trino first
```

### Trino Service Configuration

```yaml
trino:
  image: vastdataorg/trino-vast:429  # VAST-patched Trino image
  container_name: trino-vastdb
  restart: unless-stopped
  ports:
    - "8080:8080"                   # Coordinator UI (all interfaces)
  volumes:
    - ./trino:/etc/trino            # Mount config (read-only in prod)
  environment:
    - VASTDB_ENDPOINT=${VASTDB_ENDPOINT}
    - VASTDB_DATA_ENDPOINTS=${VASTDB_DATA_ENDPOINTS}
    - VASTDB_ACCESS_KEY=${VASTDB_ACCESS_KEY}
    - VASTDB_SECRET_KEY=${VASTDB_SECRET_KEY}
  networks:
    - trino-network                 # Internal network
```

### Network Configuration

```yaml
networks:
  trino-network:
    driver: bridge                  # Bridge driver (default)
    name: trino-network             # Named for easy reference
```

**Why separate network?**
- Isolates VAST services from other containers
- Enables DNS resolution by hostname (trino-vastdb)
- Allows firewall rules per network

---

## Dockerfile Analysis

**File Path:** `/Users/mrunal.modi/GitHub/vast-analytics/Dockerfile`

### Stage 1: Base Image & System Packages

```dockerfile
FROM jupyter/base-notebook:latest

USER root
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*
```

**Why this base?**
- `jupyter/base-notebook` includes: conda, Jupyter, nbconvert
- Already non-root user setup (jovyan)
- Minimal (no datascience stack bloat)
- Curl: for downloading/debugging

### Stage 2: File Permissions

```dockerfile
RUN mkdir -p /home/jovyan/work && \
    chown -R jovyan:users /home/jovyan/work && \
    chmod -R 755 /home/jovyan/work

USER $NB_UID  # Switch back to jovyan
```

### Stage 3: Python Dependencies

```dockerfile
RUN pip install --no-cache-dir \
    pyarrow              # Arrow IPC for zero-copy data
    vastdb               # SDK for VAST (Ibis-based)
    pandas               # Dataframe manipulation
    numpy                # Numerical operations
    nbimporter           # Import code from other notebooks
    trino                # ODBC/JDBC client
    sqlalchemy-trino     # SQLAlchemy dialect for Trino
    jupysql              # %sql and %%sql magic commands
```

**Package rationale:**
- `pyarrow`: Bridge between VAST columnar format and Pandas
- `vastdb`: Low-level catalog access (Ibis API)
- `trino`: High-level SQL queries
- `jupysql`: Interactive SQL without Python boilerplate
- `nbimporter`: Code reuse between notebooks

### Stage 4: Jupyter Configuration

```dockerfile
RUN jupyter notebook --generate-config && \
    echo "c.NotebookApp.ip = '0.0.0.0'" >> ~/.jupyter/jupyter_notebook_config.py && \
    echo "c.NotebookApp.allow_origin = '*'" >> ~/.jupyter/jupyter_notebook_config.py && \
    echo "c.NotebookApp.disable_check_xsrf = True" >> ~/.jupyter/jupyter_notebook_config.py
```

**Configuration explanation:**
- `ip = '0.0.0.0'`: Accept connections from any interface
- `allow_origin = '*'`: Accept CORS requests (dashboards)
- `disable_check_xsrf = True`: Allow cross-origin notebook access

### Stage 5: Entrypoint

```dockerfile
CMD ["start-notebook.sh", "--NotebookApp.token=''", "--NotebookApp.password=''"]
```

**Note:** No authentication in dev environment

---

## Data Generation Patterns

### generate_demo_s3_tags.py

**File Path:** `/Users/mrunal.modi/GitHub/vast-analytics/generate_demo_s3_tags.py`

**Key Functions:**

```python
def run_aws_command(command, endpoint_url=None, env=None):
    """Execute AWS CLI with custom S3 endpoint"""
    if endpoint_url:
        command.insert(1, '--endpoint-url')
        command.insert(2, endpoint_url)
    return subprocess.run(..., capture_output=True)
```

**Tagging Schema:**
```python
tags = {
    'DataClassification': 'hot/warm/cold',      # Based on simulated age
    'Department': 'engineering/marketing/finance/operations/hr',
    'Project': 'project-alpha/beta/gamma/delta/legacy',
    'Environment': 'production/staging/development/testing',
    'CreatedDate': datetime.now().isoformat(),
    'FileSize': category,
    'AutoGenerated': 'true',
    'RetentionPolicy': '1year/3years/7years',
    'Confidential': 'true' if random.random() < 0.3 else 'false',  # 30%
    'Backup': 'required' if random.random() < 0.2 else 'none',      # 20%
    'ArchiveCandidate': 'true' if age_category == 'cold' else 'false'
}
```

**Usage:**
```bash
python generate_demo_s3_tags.py my-bucket \
  --endpoint-url http://172.200.204.100 \
  --num-files 1000 \
  --max-size 100
```

---

## Notebook Query Patterns

### Python SDK Pattern (vastdb-python-catalog.ipynb)

```python
# 1. Connect
from configparser import ConfigParser
import vastdb

config = ConfigParser()
config.read('_credentials.conf')
session = vastdb.connect(
    endpoint=config['S3A_credentials']['S3A_ENDPOINT'],
    access=config['S3A_credentials']['S3A_ACCESS_KEY'],
    secret=config['S3A_credentials']['S3A_SECRET_KEY']
)

# 2. Query with Ibis
from ibis import _

with session.transaction() as tx:
    # Predicate-based filtering
    predicate = (_.element_type == 'FILE') & (_.size > 1000000)
    
    # Select columns and apply filter
    table = tx.catalog().select(
        columns=['size', 'used', 'atime', 'mtime', 'name'],
        predicate=predicate
    ).read_all()
    
    # Convert to Pandas
    df = table.to_pandas()
```

### SQL Pattern via Trino (vastdb-trino-catalog.ipynb)

```python
# 1. Load SQL magic
%load_ext sql

# 2. Connect to Trino (service on same network)
%sql trino://jovyan@trino-vastdb:8080/vast

# 3. Execute SQL
%%sql
SELECT 
    parent_path,
    name,
    size,
    atime,
    user_tags
FROM "vast-big-catalog-bucket|vast_big_catalog_schema".vast_big_catalog_table
WHERE element_type = 'FILE'
  AND size > 1000000
  AND user_tags['DataClassification'] = 'hot'
LIMIT 100
```

### Advanced Tagging Queries

```sql
-- Find all files by department
SELECT 
    user_tags['Department'] as department,
    COUNT(*) as file_count,
    SUM(size) as total_bytes
FROM "bucket|schema".table
WHERE user_tags_count > 0
  AND contains(map_keys(user_tags), 'Department')
GROUP BY user_tags['Department']
ORDER BY file_count DESC;

-- Find production data older than 180 days
SELECT 
    parent_path,
    name,
    user_tags
FROM "bucket|schema".table
WHERE user_tags['Environment'] = 'production'
  AND user_tags['DataClassification'] = 'cold'
  AND atime < current_timestamp - interval '180' day;

-- Find files by multiple tags
SELECT *
FROM "bucket|schema".table
WHERE user_tags['DataClassification'] = 'hot'
  AND user_tags['Department'] = 'engineering'
  AND user_tags['Environment'] = 'production'
LIMIT 50;
```

---

## Common Issues & Solutions

### Issue 1: Trino OOM Errors

**Symptom:** `Could not reserve enough space for object heap`

**Solution:**
```properties
# In config.properties
query.max-memory=16GB          # Reduce from 24GB
query.max-total-memory=20GB    # Reduce from 30GB
memory.heap-headroom-per-node=8GB  # Increase headroom
```

### Issue 2: Slow S3 Queries

**Symptom:** Queries taking > 5 minutes for 100GB datasets

**Solution:**
```properties
# In vast.properties
num_of_splits=64                # Increase from 32
num_of_subsplits=16             # Increase from 8
# Also check: task.concurrency and task.max-worker-threads
```

### Issue 3: Schema Not Found

**Symptom:** `Schema not found: vast`

**Ensure:**
1. File exists: `trino/catalog/vast.properties`
2. Credentials in docker-compose environment variables
3. VAST endpoint is accessible

### Issue 4: Jupyter Can't Connect to Trino

**Solution:**
```python
# Check network
import socket
socket.gethostbyname('trino-vastdb')  # Should resolve to container IP

# Check port
import socket
s = socket.socket()
s.connect(('trino-vastdb', 8080))  # Should not raise
```

---

## Performance Tuning Guide

### For Large Datasets (> 1TB)

1. Increase JVM heap:
   ```
   -Xmx48G
   -Xms32G
   ```

2. Adjust concurrency:
   ```properties
   task.concurrency=128
   task.max-worker-threads=500
   query.max-memory=32GB
   ```

3. Increase splits:
   ```properties
   num_of_splits=64
   num_of_subsplits=16
   ```

### For Deep Analytics (Complex Joins)

1. Increase memory headroom:
   ```properties
   memory.heap-headroom-per-node=8GB
   query.max-total-memory=40GB
   ```

2. Enable query profiling:
   ```properties
   query.stage-count-warnings=true
   ```

### For Real-time Access (< 1 second)

1. Reduce query timeouts:
   ```properties
   query.client.timeout=10s
   ```

2. Enable result caching (via Trino Enterprise):
   ```properties
   distributed-cache.enabled=true
   ```

---

## Migration Checklist for vast-demo-stack

### Configuration Files to Create

- [ ] `backend/trino/config.properties` (copy from vast-analytics)
- [ ] `backend/trino/jvm.config` (JVM tuning)
- [ ] `backend/trino/node.properties` (node identity)
- [ ] `backend/trino/catalog/vast.properties` (connector)

### Code Integration Points

- [ ] Add `vastdb` to Python requirements
- [ ] Add `trino` and `jupysql` to Jupyter dependencies
- [ ] Create credential loading utility (ConfigParser pattern)
- [ ] Add SQL magic support to notebooks

### Docker Compose Updates

- [ ] Adjust Jupyter port mapping to use `MGMT_IP`
- [ ] Add Trino environment variables
- [ ] Create custom network for service isolation
- [ ] Add health checks for both services

### Documentation

- [ ] Add Trino configuration guide
- [ ] Document credential management
- [ ] Add query examples
- [ ] Create troubleshooting guide

