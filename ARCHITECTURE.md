# VAST Demo Stack - Architecture Guide

**Last Updated**: 2025-11-04
**Status**: Production Ready

---

## ⚠️ IMPORTANT: Development & Deployment Workflow

### NEVER BUILD DOCKER CONTAINERS LOCALLY

This project uses a **server-based deployment workflow**. All Docker containers are ONLY built and run on the remote server.

### Development Workflow

#### Option 1: Frontend Development (Recommended for UI work)
```bash
# On your laptop (local development)
cd frontend/
npm install
npm run dev                    # Frontend runs on localhost:3000

# Edit code in your IDE (VSCode, etc.)
# Frontend hot-reloads automatically
# API calls go to server via NEXT_PUBLIC_API_URL=http://10.143.11.111
```

#### Option 2: Full Stack on Server (Recommended for backend/integration work)
```bash
# 1. On your laptop: commit and push changes
git add .
git commit -m "Description of changes"
git push origin main

# 2. On remote server (10.143.11.111): deploy
ssh vastdata@10.143.11.111
cd /home/vastdata/vast-demo-stack
git pull                       # Get latest code
make run                       # Rebuild and restart ALL containers

# Access the demo at http://10.143.11.111
```

### ❌ NEVER DO THIS
- **DO NOT** run `make run` on your laptop
- **DO NOT** run `docker build` locally
- **DO NOT** run `docker-compose up` locally
- **DO NOT** try to run backend containers on your laptop

### Why This Architecture?

1. **Backend requires server resources**: VAST cluster access (340TB storage), NFS mounts, S3 endpoints
2. **Frontend development speed**: Hot-reload with `npm run dev` (local) is faster than container rebuilds
3. **Production deployment**: All containers run on server for demos and testing
4. **CORS enabled**: Backend containers have CORS middleware to support local frontend development

### Configuration Files

**Local `.env.local` (frontend development only):**
```bash
NEXT_PUBLIC_API_URL=http://10.143.11.111
```

**Server (backend containers):**
- `backend/config.yaml` - Application settings (VAST endpoints, S3 config, etc.)
- `backend/secrets.yaml` - Credentials (gitignored, never commit)

---

## Quick Reference

### Access Points
- **Web UI**: `http://10.143.11.111` (or server IP)
- **Jupyter**: `http://10.143.11.111/jupyter` (embedded or standalone)
- **Trino**: `http://10.143.11.111/trino` (web UI)
- **S3 Browser**: `http://10.143.11.111/s3-browser` (web UI)

### Quick Deploy
```bash
make run                              # Auto-creates config.yaml and secrets.yaml from samples
# Edit backend/config.yaml and backend/secrets.yaml with your VAST environment
make run                              # Rebuild with your configuration
```

---

## Architecture Overview

The VAST Demo Stack uses a three-tier architecture visualized with interactive ReactFlow diagrams throughout the UI:

### Three-Tier Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  TIER 1: CLIENT                                                 │
│  ┌─────────────┐                                                │
│  │   Browser   │  Your laptop/desktop                           │
│  │             │  http://10.143.11.111                          │
│  └──────┬──────┘                                                │
└─────────┼───────────────────────────────────────────────────────┘
          │ HTTP
┌─────────▼───────────────────────────────────────────────────────┐
│  TIER 2: SERVER (Docker containers)                            │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                     NGINX :80                             │ │
│  │  Routes all traffic to correct service                   │ │
│  └─┬──────────┬────────────┬──────────┬──────────┬──────────┘ │
│    │          │            │          │          │             │
│    ▼          ▼            ▼          ▼          ▼             │
│  ┌────┐   ┌─────┐     ┌──────┐   ┌────────┐ ┌────────┐       │
│  │Next│   │VAST │     │S3    │   │Trino   │ │Jupyter │       │
│  │.js │   │ API │     │Brows │   │ :8080  │ │ :8888  │       │
│  │:3000   │:8000│     │:8081 │   └───┬────┘ └───┬────┘       │
│  └────┘   └──┬──┘     └──┬───┘       │          │             │
└─────────────┼─────────────┼───────────┼──────────┼─────────────┘
              │             │           │          │
        (CONTROL PLANE) (DATA PLANE)(DATA PLANE)(DATA+CONTROL)
              │             │           │          │
              │(REST API)   │(S3 boto3) │(SQL)     │(NFS+vastpy+boto3)
┌─────────────▼─────────────▼───────────▼──────────▼─────────────┐
│  TIER 3: DATA (VAST Storage Platform)                          │
│                                                                 │
│      VAST Storage Cluster (340TB)                              │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ VAST DATASTORE  │  VAST DATABASE  │ VAST DATAENGINE    │    │
│  │ Multiprotocol   │  VASTDB Catalog │ SQL in Storage     │    │
│  │ NFS + S3        │  Metadata       │ (Future: Trino)    │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                 │
│  CONTROL PLANE (Management):                                   │
│  • VAST VMS REST API → Manage views, snapshots, quotas         │
│  • vastpy SDK → Python automation for cluster management       │
│                                                                 │
│  DATA PLANE (Storage Access):                                  │
│  • NFS mount: /mmodi/jupyter-notebooks                         │
│  • S3 bucket: s3://mmodi-jupyter-notebooks/                   │
│  • SAME DATA (multiprotocol access!)                           │
│  • VASTDB (metadata queries via SQL)                           │
└─────────────────────────────────────────────────────────────────┘
```

### VAST Product Messaging

The architecture demonstrates three key VAST products:

1. **VAST DATASTORE**: Multiprotocol storage (NFS + S3 on same data)
   - Demonstrated in: S3 Browser and Jupyter + VASTPY SDK pages
   - Write via NFS, read via S3 - zero replication

2. **VAST DATABASE**: VASTDB Catalog for metadata queries
   - Demonstrated in: Trino page
   - Query file metadata without scanning objects
   - 32 parallel splits for performance

3. **VAST DATAENGINE**: SQL execution in storage (Future state)
   - Visualized in: Architecture diagrams with embedded Trino
   - Current: Trino container simulates future architecture
   - Future: SQL execution runs directly inside VAST storage

---

## Components

### 1. Nginx (API Gateway) - Port 80
**Purpose**: Single entry point, routes all traffic

**Routes**:

*Backend REST API Endpoints:*
- `/api/vast-proxy/*` → VAST API (HTTP proxy to VAST VMS REST API)
- `/api/s3-sdk/*` → VAST API (boto3 SDK for S3 data operations)
- `/s3-browser/api/*` → S3 Browser backend (boto3 internal APIs for file operations)

*Interactive Web Applications:*
- `/` → Frontend (Next.js UI - dashboard, all demo pages)
- `/s3-browser` → Frontend (Next.js page - S3 Browser UI with workflow diagram)
- `/jupyter/*` → Jupyter Lab (embedded or standalone)
- `/trino/*` → Trino Web UI

**IMPORTANT: S3 Browser Routing**

The S3 Browser has **two components** with different routes:

1. **Frontend UI** (`/s3-browser`) → Next.js page at [frontend/app/s3-browser/page.tsx](frontend/app/s3-browser/page.tsx)
   - Shows React UI with VastMultiprotocolFlow diagram
   - File browser interface with view selector
   - Served by `vast-frontend:3000` container

2. **Backend APIs** (`/s3-browser/api/*`) → FastAPI service at [backend/s3-browser/app.py](backend/s3-browser/app.py)
   - Internal APIs: `/api/list`, `/api/download`, `/api/delete`
   - Uses boto3 to access VAST S3
   - Served by `vast-s3-browser:8081` container

**Common Mistake**: Do NOT route `/s3-browser/` to the backend container! This will serve the old standalone HTML interface instead of the integrated Next.js UI. Only route `/s3-browser/api/*` to the backend.

**nginx.conf routing order** (order matters!):
```nginx
# 1. S3 Browser backend APIs (specific match)
location /s3-browser/api/ {
    proxy_pass http://s3browser_backend/api/;
}

# 2. Next.js static assets
location /_next/static/ {
    proxy_pass http://frontend_backend;
}

# 3. All other routes (catch-all, includes /s3-browser page)
location / {
    proxy_pass http://frontend_backend;
}
```

**Why**: Clear separation of APIs vs web apps, simplifies access, avoids CORS, enables SSL termination

### 2. Frontend (Next.js) - Port 3000 (Internal)
**Purpose**: Web UI for all features

**Pages**:
- Dashboard - Interactive architecture diagram with clickable components
- S3 Browser - Multiprotocol demo (NFS write → S3 read)
- VAST REST API - Views, snapshots, quotas management
- Jupyter + VASTPY SDK - Python SDK examples
- Trino - SQL query examples
- Jupyter - Generic Jupyter Lab interface

**Tech**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, ReactFlow

**Architecture Visualization**:
- Interactive flow diagrams built with ReactFlow (v11.11.4)
- Three-tier architecture layout: CLIENT → SERVER → DATA
- Consistent design across all demo pages
- Home page shows full stack with clickable navigation to demo pages
- Demo pages show focused workflows for specific features
- Animated edges showing data flow
- Tier labels (CLIENT, SERVER, DATA) with color-coded backgrounds

### 3. VAST API (FastAPI) - Port 8000 (Internal)
**Purpose**: Backend API proxy and credential manager

**Responsibilities**:
- **CONTROL PLANE** (`/api/vast-proxy/*`): HTTP proxy to VAST VMS REST API
  - Manages views, snapshots, quotas via VAST REST API
  - Stores VAST credentials securely (secrets.yaml)
  - Never exposes credentials to browser

- **DATA PLANE** (`/api/s3-sdk/*`): boto3 SDK for S3 operations
  - List buckets, upload/download objects via boto3
  - S3 data access (not management)
  - Server-side S3 credentials

**Language**: Python 3.11 + FastAPI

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
**Purpose**: Interactive Python environment for SDK demonstrations

**Features**:
- **CONTROL PLANE SDK**: vastpy (v0.3.17+)
  - Manage VAST cluster: create views, snapshots, quotas
  - Python automation for cluster management

- **DATA PLANE SDKs**: boto3 (v1.34.0+), trino client
  - boto3: S3 data access (upload/download objects)
  - trino: SQL queries via Python client

- Example notebooks (auto-copied on startup)
- NFS-backed storage for persistence
- JupyterLab interface

**Access**: Embedded iframe in frontend (`/jupyter/*`) or direct URL

### 6. S3 Browser - Backend APIs (boto3) - Port 8081 (Internal)
**Purpose**: Provide boto3-based APIs for S3 operations (used by Next.js frontend)

**Access Pattern**: **DATA PLANE** - S3 data access via boto3

**Architecture**: This is a **backend-only service**. The UI is served by Next.js (see Section 2).

**Responsibilities**:
- **Backend APIs only** (no web UI served from this container)
- Provides internal APIs: `/api/list`, `/api/download`, `/api/delete`, `/api/default-bucket`
- Uses boto3 (AWS SDK for Python) to access VAST S3
- Credentials managed server-side via secrets.yaml (never exposed to browser)
- Demonstrates HPC pattern: direct S3 API access (not HTTP REST)
- **CORS enabled** for local frontend development

**Data Flow**:
```
Browser → Next.js Frontend (/s3-browser page)
           ↓ fetch('/s3-browser/api/list')
nginx routes /s3-browser/api/* → vast-s3-browser:8081
           ↓ boto3.client.list_objects_v2()
         VAST S3 (172.200.204.100:80)
```

**Multiprotocol Demo** (Key Feature):
- Jupyter writes `.ipynb` files via **NFS** (`/mnt/mmodi/jupyter-notebooks`)
- S3 Browser reads same files via **S3** (`s3://mmodi-jupyter-notebooks/`)
- Same storage, different protocols, zero replication
- Proves VAST's multiprotocol capability

**Language**: Python 3.11 + FastAPI + boto3

**Web UI Location**: See **Section 2: Frontend (Next.js)** - The S3 Browser page is at [frontend/app/s3-browser/page.tsx](frontend/app/s3-browser/page.tsx), NOT served by this container

**nginx Route**: `/s3-browser/api/*` (APIs only) → This container. `/s3-browser` (page) → Next.js frontend

---

## Control Plane vs Data Plane

### Understanding the Distinction

**CONTROL PLANE** (Management/Metadata):
- **What**: Cluster management operations
- **Examples**: Create views, manage snapshots, set quotas, configure policies
- **Access Methods**:
  - VAST VMS REST API (HTTP proxy at `/api/vast-proxy/*`)
  - vastpy SDK (Python library in Jupyter notebooks)
- **Endpoints**: `https://var204.selab.vastdata.com:443/api` (VAST VMS)
- **Authentication**: Admin credentials (username/password)

**DATA PLANE** (Storage Access):
- **What**: Reading and writing actual data/files
- **Examples**: Upload objects, download files, list buckets, SQL queries on data
- **Access Methods**:
  - NFS protocol (file system mount)
  - S3 protocol via boto3 SDK (`/api/s3-sdk/*` + S3 Browser + Jupyter)
  - SQL via Trino (queries file metadata and content)
- **Endpoints**: `http://172.200.204.100:80` (VAST Data VIP)
- **Authentication**: S3 access keys

### Demo Architecture Mapping

| Component | Plane | SDK/Protocol | Purpose |
|-----------|-------|--------------|---------|
| `/api/vast-proxy/*` | Control | HTTP REST | Proxy to VAST VMS API |
| vastpy (in Jupyter) | Control | Python SDK | Cluster automation |
| `/api/s3-sdk/*` | Data | boto3 SDK | S3 operations via REST API |
| S3 Browser (`/s3-browser/*`) | Data | boto3 SDK | S3 file browser web app |
| Jupyter NFS mount | Data | NFS protocol | File system access |
| Trino | Data | SQL | Query file metadata/content |

### Key Insight

- **vastpy** = Manage the VAST cluster (create resources, set policies)
- **boto3** = Access S3 data stored in VAST (upload/download files)
- **NFS** = Access file data stored in VAST (read/write files)
- **Trino** = Query data and metadata using SQL

Same VAST cluster, different access patterns for different purposes.

---

## Configuration System

### Two-File Configuration (Kubernetes-Ready)

#### 1. `backend/config.yaml` (Application Config)
**Purpose**: Application settings (K8s-friendly, read by containers)

```yaml
# VAST Cluster Connection
vast:
  address: "https://10.143.11.204"
  user: "admin"
  ssl_verify: false
  # password loaded from secrets.yaml

# S3 Configuration
s3:
  endpoint: "http://172.200.204.100:80"
  region: "us-east-1"
  default_bucket: "mmodi-jupyter-notebooks"
  verify_ssl: false

# Jupyter Configuration
jupyter:
  workspace_path: "/mnt/mmodi/jupyter-notebooks"  # NFS mount path (use "./jupyter-notebooks" for local development)

# Trino Connection
trino:
  host: "vast-trino"  # Container name, not service name
  port: 8080
  user: "admin"
  catalog: "vast"
```

**Note**: Auto-created from `backend/config.sample.yaml` by Makefile if missing.

#### 2. `backend/secrets.yaml` (Credentials)
**Purpose**: Sensitive data (passwords, keys)

```yaml
# VAST Management API password
vast_password: "your-password"

# S3 / VastDB Credentials (shared for all S3-based operations)
s3_endpoint: "http://172.200.204.100:80"
s3_data_endpoints: "http://172.200.204.100:80"
s3_access_key: "your-access-key"
s3_secret_key: "your-secret-key"
```

**Note**: Auto-created from `backend/secrets.sample.yaml` by Makefile if missing.

**Security**: Never committed to git (.gitignore), server-side only

#### Legacy `.env` (Optional)
**Status**: No longer required. The Makefile optionally loads `.env` for backward compatibility, but all configuration is now in `config.yaml` and `secrets.yaml`.

**Container naming and ports**: Hardcoded in [scripts/start-containers.sh](scripts/start-containers.sh) and [Makefile](Makefile) since we bypass docker-compose.

---

## Data Access Patterns

### Pattern 1: REST API Proxy (CONTROL PLANE)
```
Browser → Nginx → VAST API Container → HTTP Proxy → VAST VMS REST API :443
```
**Route**: `/api/vast-proxy/*`
**Example**: List views, snapshots, quotas
**Used by**: Frontend UI pages (VAST REST API demo page)
**Access**: Management/configuration operations

**Detailed Flow**:
```
Browser (localhost:3000 or http://10.143.11.111)
  ↓ fetch('/api/vast-proxy/views?page=1&page_size=5')
Nginx (:80) → routes /api/vast-proxy/*
  ↓ proxy_pass → vast_api_backend
VAST API Container (:8000) → routers/views.py:call_vast_api()
  ↓ requests.get(base_url + '/views', auth=(user, password))
  ↓ base_url from config.yaml: vast.address
VAST VMS (var204.selab.vastdata.com:443) → /api/views endpoint
  ↓ returns JSON response
VAST API Container → transforms response
  ↓ returns paginated JSON
Browser → displays results
```

**Configuration**:
- VMS Address: `backend/config.yaml` → `vast.address: "https://var204.selab.vastdata.com"`
  - **Important**: Use hostname that matches SSL certificate (not IP address)
  - Certificate: `*.selab.vastdata.com` → Use `var204.selab.vastdata.com`
  - Fallback: Use IP `https://10.143.11.204` if DNS not available (but iframe will have SSL warnings)
- Path Filter (optional): `backend/config.yaml` → `vast.path_filter: "/mmodi"`
  - Filters views by path using `path__icontains` query parameter
  - Example API call: `GET /api/views/?path__icontains=/mmodi&fields=path,alias,...`
  - Leave empty or comment out to show all views
- Credentials: `backend/secrets.yaml` → `vast_password: "..."`
- Frontend API URL: `.env.local` → `NEXT_PUBLIC_API_URL=http://10.143.11.111`

### Pattern 2: S3 SDK Operations (DATA PLANE)
```
Browser → Nginx → VAST API Container → boto3 SDK → VAST S3 :80
```
**Route**: `/api/s3-sdk/*`
**Example**: List buckets, upload/download objects
**Used by**: Frontend S3 Browser page (for config)
**Access**: S3 data operations via boto3 SDK

### Pattern 3: vastpy SDK (CONTROL PLANE)
```
Browser → Nginx → Jupyter Container → vastpy SDK → VAST VMS REST API :443
```
**Route**: `/jupyter/*` (Jupyter notebooks)
**Example**: Notebooks using `VipPool()`, `create_view()`, `get_snapshots()`
**Used by**: VASTPY example notebooks
**Access**: Cluster management automation

### Pattern 4: Trino SQL (DATA PLANE)
```
Browser → Nginx → Jupyter Container → %sql magic → Trino → VASTDB
```
**Route**: `/jupyter/*` (Jupyter notebooks) + `/trino/*` (web UI)
**Example**: `%%sql SELECT * FROM "bucket|schema".table`
**Used by**: Trino example notebooks
**Access**: SQL queries on file metadata and content

### Pattern 5: S3 Browser (DATA PLANE - Multiprotocol Demo)
```
Browser → Nginx → S3 Browser Container → boto3 SDK → VAST S3 :80
                                                           ↓
                                               s3://mmodi-jupyter-notebooks/
                                                           ↕
                                                    SAME STORAGE
                                                           ↕
                                             /mmodi/jupyter-notebooks (NFS)
                                                           ↑
                                       Jupyter Container (NFS mount)
```
**Route**: `/s3-browser/*` (web app)
**Example**: List/download notebooks written via NFS, read via S3
**Used by**: S3 Browser page (demonstrates multiprotocol access)
**Access**: S3 data access via boto3
**Key Feature**: Same files accessible via both NFS and S3 protocols simultaneously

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

### S3 Access (Multiprotocol Demo)
```
Browser → Nginx → S3 Browser Container → boto3 → VAST S3 Endpoint (172.200.204.100:80)
                                                          ↓
                                                   s3://mmodi-jupyter-notebooks/
                                                          ↕
                                                   SAME STORAGE
                                                          ↕
                                              /mmodi/jupyter-notebooks (NFS)
                                                          ↑
                                    Jupyter Container (NFS mount)
```

**Multiprotocol Pattern** (Core Demo Feature):
1. **Jupyter writes notebooks** → NFS protocol → `/home/jovyan/work` (mounted from VAST NFS)
2. **S3 Browser reads same files** → S3 protocol via boto3 → `s3://mmodi-jupyter-notebooks/`
3. **Same underlying data** → VAST Storage (172.200.204.100) serves both protocols simultaneously
4. **Zero replication** → Write via NFS, read via S3, instant visibility

**IMPORTANT: View Policy Requirement**

For multiprotocol access to work, the VAST view MUST use a policy with **"S3 Native" security flavor**:

✅ **Correct Policy**: `s3_default_policy` (S3 Native security flavor)
- Supports both NFS and S3 protocols simultaneously
- Grants S3 access via S3-specific ACLs
- Enables multiprotocol demo

❌ **Incorrect Policy**: `default` or custom policies with "NFS" security flavor
- Only supports NFS protocol
- Blocks S3 access even with correct S3 IAM permissions
- Causes "AccessDenied" errors in S3 Browser

**How to Verify in VAST VMS UI**:
1. Navigate to: VMS UI → Views → Select view (e.g., `/mmodi/jupyter-notebooks`)
2. Check: "Policy Name" column shows `s3_default_policy`
3. Check: "Protocols" column shows `NFSv3,S3 BUCKET`
4. Verify: Policy details show "Security Flavor: S3 Native"

**Note**: S3 IAM user policies (e.g., `mmodi-data-query`) define *what actions* are allowed. View policies define *which buckets/views* are accessible and via *which protocols*. Both must be configured correctly.

**Features**:
- Frontend: Next.js renders file browser UI
- Backend: `vast-s3-browser` container uses boto3 (HPC pattern)
- List/download/delete files via S3 API
- Credentials managed server-side (never exposed to browser)
- Demonstrates VAST's multiprotocol capability (NFS + S3 on same data)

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

### Docker Deployment Strategy

**Current Approach**: Direct `docker build` and `docker run` commands

**Why**: Docker Compose v2.39.4 has a port validation bug that causes "invalid hostPort" errors even when ports are free. The Makefile bypasses docker-compose entirely for build and start operations.

**Implementation**:
- [Makefile](Makefile) - Uses direct `docker build` commands for images
- [scripts/start-containers.sh](scripts/start-containers.sh) - Uses direct `docker run` commands for containers
- [docker-compose.yml](docker-compose.yml) - Kept for documentation and future compatibility

**Container Naming**:
- Docker Compose uses service names for DNS: `trino`, `frontend`, `s3-browser`
- Direct docker run uses container names: `vast-trino`, `vast-frontend`, `vast-s3-browser`
- Nginx configuration ([backend/nginx/nginx.conf](backend/nginx/nginx.conf)) uses container names to match

**Future**: Once Docker Compose fixes the port validation bug, can revert to standard `docker-compose build` and `docker-compose up` workflow.

### First Time Setup

```bash
# 1. Clone repository
git clone <repo>
cd vast-demo-stack

# 2. Create configuration files (auto-created from samples by Makefile)
# backend/config.yaml  - Created from backend/config.sample.yaml
# backend/secrets.yaml - Created from backend/secrets.sample.yaml

# 3. Build and start (creates config files if missing)
make run

# 4. Edit configuration files with your VAST environment
# Edit backend/config.yaml (VAST connection, paths, S3 settings)
# Edit backend/secrets.yaml (VAST passwords, S3 keys)

# 5. Rebuild with your configuration
make run

# 6. Access
# http://<server-ip>  (port 80 via nginx)
```

### Configuration Files

**backend/config.yaml** (Non-sensitive application config):
```yaml
vast:
  address: "https://10.143.11.204"
  user: "admin"
  ssl_verify: false

s3:
  endpoint: "https://172.200.204.100"
  region: "us-east-1"
  verify_ssl: false
  default_bucket: "mmodi-jupyter-notebooks"
  compatibility:
    path_style_addressing: true

jupyter:
  workspace_path: "/mnt/mmodi/jupyter-notebooks"  # NFS mount path

trino:
  host: "vast-trino"
  port: 8080
  user: "admin"
  catalog: "vast"
```

**backend/secrets.yaml** (Sensitive credentials, gitignored):
```yaml
vast_password: "your-vast-password"

s3_endpoint: "http://172.200.204.100:80"
s3_data_endpoints: "http://172.200.204.100:80"
s3_access_key: "your-s3-access-key"
s3_secret_key: "your-s3-secret-key"
```

### Update/Rebuild

```bash
# After git pull or config changes
make run               # Clean rebuild (removes old containers/images)

# View logs
make logs

# Stop all services
make stop

# Full cleanup (interactive confirmation)
make clean
```

### Makefile Commands

```bash
make help              # Show all commands
make run               # Clean rebuild and start (removes all, builds from scratch)
make stop              # Stop all services
make clean             # Remove all containers, volumes, and images (interactive)
make logs              # View logs (all containers)
make shell             # Open shell in container (default: vast-jupyter)
                       # Usage: make shell CONTAINER=vast-api
make exec              # Execute command in container
                       # Usage: make exec CONTAINER=vast-api COMMAND='ls -la'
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
| S3 Browser | 8081 | - | Via Nginx |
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

**3. Jupyter Notebooks Not Persisting / Permission Denied**
- **Cause**: NFS mount ownership doesn't match Jupyter container user (UID 1001, GID 100)
- **Auto-fix**: `make run` automatically checks and fixes permissions on startup
- **Manual fix**: `sudo ./scripts/fix-nfs-permissions.sh`
- **Verify**: `ls -la /mnt/mmodi/jupyter-notebooks/` should show `1001:users`
- Note: Jupyter container runs as UID 1001, GID 100 (users group)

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

### Why Two Config Files?
- `config.yaml` = Application settings (K8s-compatible, non-sensitive)
- `secrets.yaml` = Credentials (never committed, gitignored)
- No `.env` needed - all config in YAML for Kubernetes compatibility

### Why Bypass Docker Compose?
- Docker Compose v2.39.4 has port validation bug
- Direct `docker build` and `docker run` commands avoid the bug
- [scripts/start-containers.sh](scripts/start-containers.sh) replicates compose functionality
- Can revert to compose once bug is fixed

### Why Container Names vs Service Names?
- Docker Compose: DNS uses service names (`trino`, `frontend`)
- Direct docker run: DNS uses container names (`vast-trino`, `vast-frontend`)
- Nginx config uses container names to match docker run approach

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
- YAML-based configuration (not .env)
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
