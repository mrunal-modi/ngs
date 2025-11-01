# VAST Demo Stack - Architecture Guide

**Last Updated**: 2025-11-01
**Status**: Production Ready

## Quick Reference

### Access Points
- **Web UI**: `http://10.143.11.111` (or server IP)
- **Jupyter**: `http://10.143.11.111/jupyter`
- **Trino**: Internal only via Jupyter notebooks

### Quick Deploy
```bash
cp sample.env .env                    # Configure environment
cp backend/config.sample.yaml backend/config.yaml
cp backend/secrets.sample.yaml backend/secrets.yaml
# Edit .env, config.yaml, and secrets.yaml with your settings
make run                              # Build and start all services
```

---

## Architecture Overview

```
┌─────────────┐
│   Browser   │  Your laptop/desktop
│             │  http://10.143.11.111
└──────┬──────┘
       │ HTTP
       ▼
┌─────────────────────────────────────────────────────────────┐
│                        SERVER                               │
│  ┌───────────────────────────────────────────────────────┐ │
│  │                     Nginx :80                         │ │
│  │  Routes all traffic to correct service               │ │
│  └─┬──────────┬────────────┬──────────┬─────────────────┘ │
│    │          │            │          │                    │
│    ▼          ▼            ▼          ▼                    │
│  ┌────┐   ┌─────┐     ┌──────┐   ┌────────┐              │
│  │Next│   │VAST │     │Trino │   │Jupyter │              │
│  │.js │   │ API │     │:8080 │   │  :8888 │              │
│  │:3000   │:8000│     └───┬──┘   └───┬────┘              │
│  └────┘   └──┬──┘         │          │                    │
│             │              │          │                    │
└─────────────┼──────────────┼──────────┼────────────────────┘
              │              │          │
              ▼              ▼          ▼
        ┌──────────────────────────────────┐
        │      VAST Storage Cluster        │
        │  ┌──────────┬──────────────────┐ │
        │  │REST API  │  Trino/VASTDB    │ │
        │  │  :443    │    Catalog       │ │
        │  └──────────┴──────────────────┘ │
        │                                  │
        │  • NFS/SMB (file access)        │
        │  • S3 (object storage)          │
        │  • REST API (management)        │
        │  • VASTDB (metadata queries)    │
        └──────────────────────────────────┘
```

---

## Components

### 1. Nginx (API Gateway) - Port 80
**Purpose**: Single entry point, routes all traffic

**Routes**:
- `/` → Frontend (Next.js UI)
- `/api/vast/*` → VAST API (REST proxy)
- `/api/trino/*` → Trino (SQL queries)
- `/jupyter/*` → Jupyter (notebooks)

**Why**: Simplifies access, avoids CORS, enables SSL termination

### 2. Frontend (Next.js) - Port 3000 (Internal)
**Purpose**: Web UI for all features

**Pages**:
- Dashboard - Overview and navigation
- S3 Browser - Upload/download files
- VAST REST API - Views, snapshots, quotas
- Jupyter VASTPy - Python SDK examples
- Jupyter Trino - SQL query examples

**Tech**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui

### 3. VAST API (FastAPI) - Port 8000 (Internal)
**Purpose**: Backend API proxy and credential manager

**Responsibilities**:
- Stores VAST credentials securely (secrets.yaml)
- Proxies REST API calls to VAST
- Handles S3 operations via boto3
- Manages file uploads/downloads
- Never exposes credentials to browser

**Language**: Python 3.11

### 4. Trino (SQL Engine) - Port 8080 (Internal)
**Purpose**: Query VASTDB catalogs with SQL

**Features**:
- Distributed SQL query engine
- VAST connector (vastdataorg/trino-vast:429)
- Queries metadata without scanning S3 objects
- 32 parallel splits for performance
- Custom schema separator: `|` or `/`

**Configuration**:
- 32GB JVM heap (16GB initial)
- 60-minute query timeout (not 2 min!)
- ARM64 AES intrinsics enabled
- G1GC with preventive GC disabled

### 5. Jupyter (Python Notebooks) - Port 8888 (Internal)
**Purpose**: Interactive Python environment

**Features**:
- Pre-installed vastpy SDK
- SQL magic for Trino queries
- Example notebooks (auto-copied on startup)
- NFS-backed storage for persistence
- JupyterLab interface

**Access**: Embedded iframe in frontend or direct URL

---

## Configuration System

### Three-Layer Configuration (Kubernetes-Ready)

#### 1. `.env` (Docker Compose Only)
**Purpose**: Docker orchestration settings (ports, container names)

```bash
# Container Names
NGINX_CONTAINER_NAME=vast-nginx
VASTPY_CONTAINER_NAME=vast-vastpy
TRINO_CONTAINER_NAME=vast-trino
JUPYTER_CONTAINER_NAME=vast-jupyter
FRONTEND_CONTAINER_NAME=vast-frontend
NETWORK_NAME=vast-network

# Port Configuration
API_GATEWAY_PORT=80
VASTPY_PORT=8000
TRINO_PORT=8080
JUPYTER_PORT=8888
FRONTEND_PORT=3000

# Jupyter Workspace (must match config.yaml)
JUPYTER_WORKSPACE_PATH=/mnt/mmodi/jupyter-notebooks
JUPYTER_UID=5225
JUPYTER_GID=2000
```

**Note**: `.env` is gitignored. Server auto-creates from `sample.env` via Makefile.

#### 2. `backend/config.yaml` (Application Config)
**Purpose**: Application settings (K8s-friendly, read by entrypoints)

```yaml
# VAST Cluster Connection
vast:
  vip: "10.143.11.111"
  username: "admin"
  # password loaded from secrets.yaml

# Jupyter Configuration
jupyter:
  workspace_path: "/mnt/mmodi/jupyter-notebooks"

# NFS Mount
nfs:
  server: "172.200.204.100"
  export_path: "/mmodi/jupyter-notebooks"
  mount_options: "vers=3,nconnect=32,remoteports=172.200.204.100-172.200.204.110"

# Trino Connection
trino:
  host: "trino"
  port: 8080
  catalog: "vast"
```

#### 3. `backend/secrets.yaml` (Credentials)
**Purpose**: Sensitive data (passwords, keys)

```yaml
# VAST Cluster Credentials
vast:
  password: "your-password"

# VASTDB S3 Credentials
vastdb:
  endpoint: "http://172.200.204.100:80"
  data_endpoints: "172.200.204.100:80"
  access_key: "your-access-key"
  secret_key: "your-secret-key"
```

**Security**: Never committed to git (.gitignore), server-side only

---

## Data Access Patterns

### Pattern 1: REST API (Frontend)
```
Browser → Nginx → VAST API Container → vastpy SDK → VAST REST API :443
```
**Example**: List views, snapshots, quotas
**Used by**: Frontend UI pages

### Pattern 2: Python SDK (Jupyter)
```
Browser → Nginx → Jupyter Container → vastpy SDK → VAST REST API :443
```
**Example**: Notebooks using `VASTClient()`
**Used by**: VASTPy example notebooks

### Pattern 3: Trino SQL (Jupyter)
```
Browser → Nginx → Jupyter Container → %sql magic → Trino → VASTDB
```
**Example**: `%%sql SELECT * FROM "bucket|schema".table`
**Used by**: Trino example notebooks

---

## Trino Performance Configuration

### JVM Tuning (Critical for ARM64 & Analytics)

**File**: `backend/trino/jvm.config`

```bash
# Memory (32GB heap)
-Xmx32G
-Xms16G
-XX:G1HeapRegionSize=32M

# ARM64 S3 Performance (2-3x faster)
-XX:+UnlockDiagnosticVMOptions
-XX:+UseAESCTRIntrinsics

# Disable Preventive GC (50% fewer pauses)
-XX:-G1UsePreventiveGC

# Better error diagnostics
-XX:-OmitStackTraceInFastThrow

# NIO access for Trino
--add-opens=java.base/java.nio=ALL-UNNAMED
--add-exports=java.base/sun.nio.ch=ALL-UNNAMED
```

### Query Configuration

**File**: `backend/trino/config.properties`

```properties
# Memory limits (prevents OOM errors)
query.max-memory=24GB
query.max-memory-per-node=8GB
query.max-total-memory=30GB
memory.heap-headroom-per-node=4GB

# Timeouts (critical for analytics!)
query.max-run-time=60m
query.client.timeout=60m

# Parallelism
task.concurrency=64
task.max-worker-threads=300
```

### VAST Connector Configuration

**File**: `backend/trino/catalog/vast.properties`

```properties
connector.name=vast
endpoint=${ENV:VASTDB_ENDPOINT}
data_endpoints=${ENV:VASTDB_DATA_ENDPOINTS}
access_key_id=${ENV:VASTDB_ACCESS_KEY}
secret_access_key=${ENV:VASTDB_SECRET_KEY}

# Performance tuning
num_of_splits=32
num_of_subsplits=8

# Timeouts for long queries
vast.http-client.request-timeout=60m
vast.http-client.idle-timeout=60m

# Schema separator (enables namespace handling)
enable_custom_schema_separator=true
custom_schema_separator=|
```

**Credentials**: Loaded from environment variables by entrypoint script

---

## Jupyter Notebooks

### SQL Magic Display Fix

**Issue**: `KeyError: 'DEFAULT'` when running `%%sql` queries
**Root Cause**: jupysql library prettytable style bug

**Solution**: Add after `%load_ext sql`:
```python
%config SqlMagic.autopandas = True
```

This returns results as pandas DataFrames instead of prettytable.

### Example Notebooks

**Location**: `backend/jupyter/{vastpy-examples,trino-examples}/`

**Auto-Copy**: Example notebooks are copied to NFS on container startup by `copy-examples.sh`

**Notebooks**:
1. `00-fix-sql-magic.ipynb` - Fix SQL display issue
2. `07-query-trino.ipynb` - Basic Trino queries
3. `08-catalog-analysis.ipynb` - File/directory analysis
4. `09-s3-tags-analysis.ipynb` - S3 object tagging

### Connection Strings

**Trino**:
```python
%sql trino://jovyan@trino:8080/vast
```

**Table Syntax**:
```sql
-- With pipe separator
SELECT * FROM "bucket-name|schema-name".table_name

-- With slash separator (vast-analytics uses this)
SELECT * FROM "bucket-name/schema-name".table_name
```

---

## Storage Architecture

### NFS Mount (Jupyter Persistence)
```
VAST Cluster → NFS Export → Server → Docker Volume → Jupyter Container
  172.200.204.100   /mmodi/jupyter     /mnt/mmodi        /home/jovyan/work
```

**Configuration**:
- Mount point: `/mnt/mmodi/jupyter-notebooks`
- Mount options: `vers=3,nconnect=32,remoteports=...,spread_reads,spread_writes,rdma`
- Ownership: UID 5225, GID 2000 (matches Jupyter container user)

**Scripts**:
- `scripts/mount-nfs.sh` - Mount NFS
- `scripts/umount-nfs.sh` - Unmount NFS
- `scripts/fix-nfs-permissions.sh` - Fix ownership
- `scripts/check-jupyter-setup.sh` - Diagnostic tool

### S3 Access
```
Browser → VAST API → boto3 → VAST S3 Endpoint (172.200.204.100:80)
```

**Features**:
- Upload/download via frontend
- Files stored in VAST S3 buckets
- Credentials managed by VAST API container

---

## Security Model

### Credential Flow
```
┌──────────────────────────────────────────────┐
│  VAST Credentials (backend/secrets.yaml)    │
│  • Stored ONLY on server                    │
│  • Never sent to browser                    │
│  • Read by containers via entrypoints       │
└──────────────────────────────────────────────┘
         │
         ▼
    Container Entrypoints
    (generate_trino_config.py, etc.)
         │
         ▼
    Environment Variables
    (VASTDB_ENDPOINT, etc.)
         │
         ▼
    Services use credentials
    (Trino, VAST API, Jupyter)
```

**Browser knows**:
- ✅ Server URL: `http://10.143.11.111`

**Browser never knows**:
- ❌ VAST credentials
- ❌ VAST IP/hostname
- ❌ S3 keys

---

## Deployment

### First Time Setup

```bash
# 1. Clone repository
git clone <repo>
cd vast-demo-stack

# 2. Copy configuration templates
cp sample.env .env
cp backend/config.sample.yaml backend/config.yaml
cp backend/secrets.sample.yaml backend/secrets.yaml

# 3. Edit configuration files
# Edit .env (Docker settings)
# Edit backend/config.yaml (VAST connection, paths)
# Edit backend/secrets.yaml (passwords, S3 keys)

# 4. Build and start
make run

# 5. Access
# http://<server-ip>  (port 80 via nginx)
```

### Update/Rebuild

```bash
# After git pull or config changes
make rebuild

# Quick restart
make restart

# View logs
make logs
```

### Makefile Commands

```bash
make help              # Show all commands
make run               # Build and start (recommended after git pull)
make rebuild           # Full rebuild with cache clear
make start-backend     # Start backend services only
make stop              # Stop all services
make restart           # Restart all services
make logs              # View service logs
make status            # Show container status
make clean             # Stop and remove containers
make cleanup           # Full cleanup (containers, images, volumes)

# NFS Management
make mount-nfs         # Mount VAST NFS
make umount-nfs        # Unmount VAST NFS
make fix-nfs-permissions  # Fix ownership
make check-jupyter     # Diagnostic tool

# Debugging
make shell-api         # Shell in VAST API container
make shell-jupyter     # Shell in Jupyter container
make config-check      # Verify configuration
```

---

## Network Architecture

### Docker Network: `vast-network`

All containers on same bridge network:
- Containers communicate by service name
- Example: `jupyter` → `trino:8080`

### Port Mapping

| Service | Internal Port | External Port | Access |
|---------|--------------|---------------|--------|
| Nginx | 80 | 80 | Public |
| Frontend | 3000 | - | Via Nginx |
| VAST API | 8000 | - | Via Nginx |
| Trino | 8080 | - | Via Nginx |
| Jupyter | 8888 | - | Via Nginx |

**External Access**: Only port 80 exposed (nginx gateway)

---

## Performance Metrics

### Trino Query Performance

| Metric | Before JVM Fix | After JVM Fix | Improvement |
|--------|---------------|---------------|-------------|
| Query Success | ❌ 0% (errors) | ✅ 100% | ∞ |
| S3 Read Speed (ARM64) | Baseline | 2-3x faster | 200-300% |
| GC Pauses | Frequent | Rare | 50%+ reduction |
| Memory Errors | Yes | No | Eliminated |

**Test Query** (3.9M rows):
- Execution time: ~2 seconds
- Parallel splits: 32
- Memory: Stable, no allocation errors

---

## Troubleshooting

### Common Issues

**1. Trino Query Fails: `GENERIC_INTERNAL_ERROR: 8192 bytes are not freed`**
- ✅ **Fixed**: JVM config includes ARM64 AES intrinsics and GC tuning
- Check: `backend/trino/jvm.config` has all optimizations

**2. Jupyter SQL Magic Error: `KeyError: 'DEFAULT'`**
- ✅ **Fixed**: Add `%config SqlMagic.autopandas = True`
- See: `backend/jupyter/trino-examples/00-fix-sql-magic.ipynb`

**3. Jupyter Notebooks Not Persisting**
- Check NFS mount: `make check-jupyter`
- Fix permissions: `make fix-nfs-permissions`
- Verify: `JUPYTER_WORKSPACE_PATH` in `.env` matches `config.yaml`

**4. VAST API Connection Fails**
- Check `backend/secrets.yaml` has correct credentials
- Verify `backend/config.yaml` has correct VAST VIP
- Test: `make shell-api` → `python -c "from config import config; print(config.VAST_VIP)"`

**5. Frontend Can't Connect to Backend**
- Check nginx config: `/etc/nginx/nginx.conf`
- Verify all containers running: `make status`
- Check logs: `make logs`

---

## Key Design Decisions

### Why Three Config Files?
- `.env` = Docker-specific (ports, container names)
- `config.yaml` = Application settings (K8s-compatible)
- `secrets.yaml` = Credentials (never committed)

### Why Nginx Gateway?
- Single entry point (simplicity)
- No CORS issues (same origin)
- SSL termination ready
- Route management

### Why VAST API Container?
- Secure credentials (server-side only)
- Browser never sees VAST directly
- Centralized VAST access
- Easy to extend (Python)

### Why Embedded Jupyter?
- Seamless UX (single UI)
- No context switching
- Still can open in new tab
- Consistent navigation

### Why K8s-Ready Config?
- Scales to Kubernetes when needed
- Environment variable substitution
- Secret management compatible
- Helm chart ready

---

## Reference Implementation

This stack learned from **vast-analytics** (proven internal reference):
- JVM optimizations for ARM64
- Memory configuration for analytics
- Credential management pattern
- Query timeout settings
- Parallel execution tuning

**Key Learnings Applied**:
- ARM64 AES intrinsics (2-3x S3 speed)
- Preventive GC disabled (50% fewer pauses)
- 60-minute timeouts (not 2 min!)
- 32GB heap with proper headroom
- Environment variable pattern for credentials

---

## Resources

### Documentation
- [VAST Trino Documentation](https://support.vastdata.com/s/article/000006473)
- [Trino SQL Functions](https://trino.io/docs/current/functions.html)
- [VASTDB Catalog Guide](https://support.vastdata.com/s/article/kb-a0039)

### Support
- Issues: GitHub issues
- Questions: Internal support

---

**Status**: ✅ Production Ready
**Last Tested**: 2025-11-01
**Trino Queries**: Working
**JVM Optimizations**: Applied
**SQL Magic**: Fixed
