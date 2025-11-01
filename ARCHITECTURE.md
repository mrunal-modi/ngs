# VAST Demo Stack - Architecture

## Simple Overview

```
┌─────────────┐
│   Browser   │  Your laptop/desktop
│             │  http://10.143.11.111
└──────┬──────┘
       │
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

## Three Ways to Access VAST

### Method 1: REST API (Direct)
```
Browser → Nginx → VAST API Container → VAST REST API :443
                      (Python)

Example: List Views, Snapshots, Quotas
Used by: Frontend UI pages
```

### Method 2: Python SDK (vastpy)
```
Browser → Nginx → Jupyter Container → vastpy SDK → VAST REST API :443
                      (Python)

Example: Notebooks using VASTClient()
Used by: Jupyter notebooks
```

### Method 3: Trino SQL Queries
```
Browser → Nginx → Jupyter Container → %sql magic → Trino Container → VASTDB
                      (Python)                        (SQL Engine)

Example: Query file metadata with SQL
Used by: Jupyter notebooks with %%sql
```

## Component Details

### 1. Browser (Your Laptop)
- Access: `http://10.143.11.111`
- Single entry point for everything
- No configuration needed

### 2. Nginx (Reverse Proxy)
- **Port**: 80
- **Routes**:
  - `/` → Frontend (Next.js UI)
  - `/api/s3/` → VAST API (S3 endpoints)
  - `/api/vast/` → VAST API (REST endpoints)
  - `/api/trino/` → Trino (SQL queries)
  - `/jupyter-proxy/` → Jupyter (notebooks)

### 3. Frontend (Next.js)
- **Port**: 3000 (internal)
- **Purpose**: Web UI for all features
- **Pages**:
  - Dashboard
  - S3 Browser (upload/download)
  - VAST API demos (views, snapshots, quotas)
  - Trino catalog explorer
  - Jupyter (embedded iframe)

### 4. VAST API (FastAPI)
- **Port**: 8000 (internal)
- **Purpose**: Backend API proxy
- **Features**:
  - Stores VAST credentials securely
  - Proxies REST API calls
  - Handles S3 operations
  - Manages file uploads/downloads
- **Language**: Python

### 5. Trino (SQL Engine)
- **Port**: 8080 (internal)
- **Purpose**: Query VASTDB catalogs with SQL
- **Features**:
  - Connects to VASTDB catalogs
  - Runs SQL queries on metadata
  - Fast queries (no object scanning)
- **Access**: From Jupyter or frontend

### 6. Jupyter (Python Notebooks)
- **Port**: 8888 (internal)
- **Purpose**: Interactive Python environment
- **Features**:
  - Pre-loaded VAST SDK (`vastpy`)
  - SQL magic for Trino queries
  - Example notebooks
  - NFS-backed storage
- **Access**: Embedded in frontend UI

## Data Flow Examples

### Example 1: Upload File to S3

```
1. User drags file to S3 Browser
   ↓
2. Browser → POST /api/s3/upload
   ↓
3. Nginx → VAST API Container
   ↓
4. VAST API → boto3 → VAST S3 :443
   ↓
5. File uploaded to bucket
   ↓
6. Success → Browser
   ↓
7. Browser refreshes file list
```

### Example 2: Query VASTDB from Jupyter

```
1. User opens 07-query-trino.ipynb
   ↓
2. Run cell: %sql trino://jovyan@trino:8080/vast
   ↓
3. Jupyter → Trino Container (Docker network)
   ↓
4. Trino → VASTDB Catalog
   ↓
5. Results → Jupyter
   ↓
6. Display in notebook
```

### Example 3: List VAST Views

```
1. User clicks "VAST API" → "Views"
   ↓
2. Browser → GET /api/vast/views
   ↓
3. Nginx → VAST API Container
   ↓
4. VAST API → vastpy SDK → VAST REST API :443
   ↓
5. Results → VAST API
   ↓
6. JSON → Browser
   ↓
7. Display in UI table
```

## Network Architecture

### Docker Networks
All containers on same network (`app-network`):
- Containers can talk to each other by name
- Example: `jupyter` → `trino:8080` → `vast-api:8000`

### External Access
```
Internet/VPN
    ↓
Server :80 (Nginx)
    ↓
Docker Network (app-network)
    ├─ frontend:3000
    ├─ vast-api:8000
    ├─ trino:8080
    └─ jupyter:8888
```

## Security Model

### Credentials Flow
```
┌──────────────────────────────────────────────┐
│  VAST Credentials (backend/secrets.yaml)    │
│  ─────────────────────────────────────       │
│  • Stored ONLY on server                    │
│  • Never sent to browser                    │
│  • Never in frontend code                   │
│  • Read by VAST API container only          │
└──────────────────────────────────────────────┘
         │
         ▼
    VAST API Container
    (Python FastAPI)
         │
         ▼
    Uses credentials to:
    • Connect to VAST REST API
    • Access S3 buckets
    • Proxy requests from frontend
```

### What Browser Knows
- ✅ Server URL: `http://10.143.11.111`
- ❌ VAST credentials: **Never exposed**
- ❌ VAST IP/hostname: **Hidden behind API**

### What Happens When User Clicks "List Views"
1. Browser calls: `GET http://10.143.11.111/api/vast/views`
2. Nginx routes to: `vast-api:8000`
3. VAST API reads credentials from: `secrets.yaml`
4. VAST API calls VAST: `https://vast-cluster/api/views`
5. VAST API returns data to: Browser (JSON)

**Browser never sees VAST credentials or direct VAST API!**

## Storage Architecture

### NFS Mount (Jupyter)
```
VAST Cluster → NFS Export → Server → Docker Volume → Jupyter Container
                /nfs/vast                             /home/jovyan/work
```

- Jupyter notebooks saved to NFS
- Persistent across container restarts
- Shared storage with VAST cluster

### S3 Access
```
Browser → VAST API Container → boto3 → VAST S3 Endpoint
                                          (s3.vast.local:443)
```

- Upload/download via VAST API
- Files stored in VAST S3 buckets
- Access via S3-compatible API

## Key Design Decisions

### Why Nginx?
- Single entry point (simplicity)
- Route all services through one URL
- No CORS issues (same origin)
- SSL termination in production

### Why VAST API Container?
- Secure credential storage (server-side only)
- Centralized VAST access
- Browser never needs VAST credentials
- Easier to add features (Python)

### Why Embedded Jupyter?
- Seamless user experience
- Single UI for all tools
- No context switching
- Still can open in new tab if needed

### Why Docker Compose?
- Easy deployment
- Service orchestration
- Network isolation
- Reproducible environments

## Deployment Flow

### Development (Local)
```
Laptop → npm run dev → Points to server nginx
         localhost:3000   http://10.143.11.111
```

### Production (Docker)
```
Browser → Server nginx → Frontend container
          :80             :3000 (internal)
```

## Summary

### Simple Mental Model
```
Browser (Your Laptop)
    ↓
Server (10.143.11.111)
    ├─ Frontend UI
    ├─ VAST API (credentials stored here)
    ├─ Jupyter (notebooks + vastpy)
    └─ Trino (SQL queries)
        ↓
    All talk to VAST
```

### Three Access Patterns

| Method | Used By | Example |
|--------|---------|---------|
| **REST API** | Frontend UI | List views, snapshots, quotas |
| **Python SDK** | Jupyter notebooks | `VASTClient().get_views()` |
| **Trino SQL** | Jupyter notebooks | `%%sql SELECT * FROM catalog` |

### One Entry Point
```
http://10.143.11.111
```
Everything accessible from sidebar!
