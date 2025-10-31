# VAST Demo Stack

**Full-stack data platform with Next.js frontend, FastAPI backend, and Jupyter notebooks for VAST storage**

Modern web application for data analysis with VAST storage systems. Features dynamic view management, S3 file operations, Trino queries, and interactive Jupyter notebooks.

## Architecture Overview

```
Flow 1: Web Application
Browser → NGINX (server:80) → Next.js Frontend (server:3000) [containerized]
                            → VASTPY API (server:8000) → VAST Storage
                            → Trino SQL (server:8080) → VAST Storage

Flow 2: Interactive Analysis
Browser → Jupyter (server:8888) → Trino (direct via Docker network:8080) → VAST Storage
                                 → VASTPY (direct via Docker network:8000) → VAST Storage
```

**Key Points:**
- **All services** run on **server** in Docker containers (frontend included!)
- **Nginx gateway** provides unified entry point: frontend at `/`, APIs at `/api/*`
- **Jupyter** runs on server, can access backend services **directly** (no nginx needed)
- **One command deployment**: `git pull && make run` starts everything

### VAST API Access Patterns

| Component | VAST Access Method | Library Used | Purpose |
|-----------|-------------------|--------------|---------|
| **VASTPY Backend** | VAST REST API (HTTP) | `requests` | Server-side API wrapper for frontend |
| **Jupyter Notebooks** | vastpy CLI/SDK | `vastpy` package | Interactive data analysis and scripting |
| **Trino** | VAST Connector (built-in) | N/A | SQL queries over VAST data via S3 |

**Why different approaches?**
- **Backend API**: Uses REST API directly for lightweight HTTP calls (no SDK overhead)
- **Jupyter**: Uses vastpy SDK for rich client-side scripting and automation (like cosmos-labs)
- **Trino**: Uses built-in VAST connector for efficient SQL query execution

**Trino Connection Flow:**
```
Jupyter Notebook → trino Python client → Trino Server (port 8080) → VAST Connector
                                                                         ├─ Control Path: VAST Database API (metadata, query pushdowns)
                                                                         └─ Data Path: S3 protocol (filtered data transfer)
```

**How VAST Connector Works:**
1. **Control Path**: Sends SQL filters to VAST Database API → determines which 32KB column chunks to read
2. **Data Path**: Uses S3 protocol to retrieve only the filtered chunks (500x less data than scanning full Parquet files)
3. This hybrid approach combines smart query pushdowns with efficient S3 data transfer

## Repository Structure

```
vast-demo-stack/
├── Makefile              # make run, make stop (from root!)
├── docker-compose.yml    # All services orchestration
│
├── backend/              # Backend services
│   ├── nginx/            # API Gateway (unified entry point)
│   ├── vastpy/           # VAST Management API service (FastAPI)
│   ├── trino/            # Trino SQL query engine config
│   ├── jupyter/          # Jupyter notebook container
│   ├── scripts/          # Mount, troubleshooting scripts
│   ├── config.yaml       # Shared non-sensitive config (gitignored)
│   └── secrets.yaml      # Shared credentials (gitignored)
│
├── frontend/             # Frontend web UI (Next.js)
│   ├── Dockerfile        # Frontend container build
│   ├── app/              # Next.js pages
│   ├── components/       # React components
│   └── package.json      # Dependencies
│
└── README.md             # This file
```

## Quick Start

### One-Command Deployment

SSH to your server and run:

```bash
# Clone repository
git clone https://github.com/mrunal-modi/vast-demo-stack.git
cd vast-demo-stack

# First time setup: Configure environment
cp backend/sample.env backend/.env
cp backend/config.sample.yaml backend/config.yaml
cp backend/secrets.sample.yaml backend/secrets.yaml
# Edit backend/config.yaml and backend/secrets.yaml with your VAST settings

# Start all services (frontend + backend)
make run
```

That's it! Access your application at `http://<server-ip>`

### What Gets Started

Running `make run` starts 5 Docker containers:
1. **nginx** (port 80) - Main entry point, routes all traffic
2. **frontend** (port 3000) - Next.js web UI
3. **vastpy** (port 8000) - VAST Management API
4. **trino** (port 8080) - SQL query engine
5. **jupyter** (port 8888) - Interactive notebooks

### Access Points

- **Web UI**: `http://<server-ip>` (frontend via nginx)
- **VAST API**: `http://<server-ip>/api/vastpy/*`
- **Trino API**: `http://<server-ip>/api/trino/*`
- **Jupyter**: `http://<server-ip>:8888`

### Development Workflow

```bash
# After making code changes, update and restart
git pull
make run

# View logs
make logs

# Stop all services
make stop

# Full rebuild (if dependencies changed)
make rebuild
```

### Local Frontend Development (Optional)

If you want to develop the frontend locally on your laptop:

```bash
cd frontend
npm install
npm run dev  # Runs on http://localhost:3000

# Frontend will connect to nginx gateway for API calls
# (assuming you have network access to the server)
```

---

## Architecture

```mermaid
graph TB
    subgraph browser["Browser"]
        user["User"]
    end

    subgraph server["Server"]
        subgraph docker["Docker Containers"]
            nginx["vast-nginx<br/>:80<br/>(API Gateway)"]
            frontend["vast-frontend<br/>:3000<br/>(Next.js UI)"]
            vastpy["vast-vastpy<br/>:8000<br/>(VASTPY API)"]
            trino["vast-trino<br/>:8080<br/>(SQL Engine)"]
            jupyter["vast-jupyter<br/>:8888<br/>(Notebooks)"]
        end

        subgraph host["Host Filesystem<br/>backend/"]
            config["config.yaml<br/>(shared config)"]
            secrets["secrets.yaml<br/>(shared secrets)"]
        end
    end

    subgraph vast["VAST Storage"]
        mgmt["Management API<br/>(Views, Snapshots, Quotas)"]
        s3["S3 Endpoint<br/>(Object Storage)"]
        vastdb["VastDB<br/>(Tabular Interface)"]
    end

    user -->|"http://server"| nginx
    nginx -->|"/ (root)"| frontend
    nginx -->|"/api/vastpy/*"| vastpy
    nginx -->|"/api/trino/*"| trino
    user -->|"http://server:8888"| jupyter

    vastpy -.->|mounts| config
    vastpy -.->|mounts| secrets
    trino -.->|mounts| config
    trino -.->|mounts| secrets
    jupyter -.->|mounts| config
    jupyter -.->|mounts| secrets

    vastpy --> mgmt
    vastpy --> s3
    trino --> vastdb
    jupyter --> mgmt
    jupyter --> s3
    jupyter --> trino

    style browser fill:#e1f5ff
    style server fill:#fff4e1
    style vast fill:#f0f0f0
    style frontend fill:#4CAF50,color:#fff
    style nginx fill:#009688,color:#fff
    style vastpy fill:#2196F3,color:#fff
    style trino fill:#9C27B0,color:#fff
    style jupyter fill:#FF9800,color:#fff
    style config fill:#FFC107
    style secrets fill:#F44336,color:#fff
```

## Detailed Architecture

### Three Backend Services

```
backend/
├── vastpy/      # VAST Management API wrapper (FastAPI)
├── trino/       # Distributed SQL query engine
└── jupyter/     # Analysis environment (uses vastpy + trino)
```

All services run in Docker containers on the same network, enabling:
- **VASTPY** → Wraps VAST Management API (views, snapshots, quotas)
- **Trino** → SQL queries on VAST data via VastDB connector
- **Jupyter** → Interactive analysis using both VASTPY and Trino

### API Gateway (Nginx)

The nginx gateway provides a **unified entry point** for the frontend using **path-based routing**:

**How it works:**
```javascript
// Frontend makes requests to single base URL
const API_URL = process.env.NEXT_PUBLIC_API_URL  // http://10.143.11.111

// VASTPY requests
fetch(`${API_URL}/api/vastpy/views`)
// → nginx sees path "/api/vastpy/views"
// → routes to vastpy:8000

// Trino requests
fetch(`${API_URL}/api/trino/v1/query`)
// → nginx sees path "/api/trino/v1/query"
// → routes to trino:8080
```

**Key benefits:**
- Frontend only needs ONE URL (no port numbers)
- Client chooses PATH (not port): `/api/vastpy/*` or `/api/trino/*`
- Backend services (ports 8000, 8080) are hidden from frontend
- Standard REST API pattern - easy to add authentication layer later

**Nginx configuration:** [backend/nginx/nginx.conf](backend/nginx/nginx.conf)

```nginx
location /api/vastpy/ {
    proxy_pass http://vastpy_backend/api/vastpy/;  # → vastpy:8000
}

location /api/trino/ {
    rewrite ^/api/trino/(.*) /$1 break;
    proxy_pass http://trino_backend;                # → trino:8080
}
```

## Features

### ✅ VASTPY Integration (Modular Service)
- **Views** - Browse all storage views with pagination and filtering
- **Snapshots** - Browse storage snapshots with search capabilities
- **Chargeback** - View quotas and usage data for cost reporting
- **Modular Design** - Clean service separation (`backend/vastpy/`)
- **Real Data** - Live integration with VAST systems using vastpy SDK
- **API-First** - All operations via VAST Management API

### ✅ S3 File Operations
- **Upload Files** - Direct uploads to VAST S3 buckets
- **List Buckets** - Browse all S3 buckets
- **List Objects** - View files in buckets
- **Backend APIs Ready** - Frontend UI coming soon

### ✅ Trino Integration (Distributed SQL)
- **Dedicated Service** - Trino 429 with VAST connector
- **List Catalogs** - Browse all Trino catalogs
- **View Schemas** - Explore database schemas
- **SQL Queries** - Query VAST data with distributed SQL engine
- **High Performance** - 32GB heap, 64 task concurrency, 32 parallel splits

### ✅ Jupyter Notebooks
- **Same Examples** - VASTPY and Trino examples matching web UI
- **Interactive Analysis** - Data science environment
- **Persistent Workspace** - Your notebooks are saved

### ✅ Security
- **YAML Configuration** - Follows cosmos-labs pattern
- **No Secrets in Frontend** - Only API URL on laptop
- **Credentials on Server** - All passwords in `backend/secrets.yaml`
- **VPN Required** - Backend only accessible via VPN

---

## Components

| Component | Location | Purpose | Access |
|-----------|----------|---------|--------|
| **Frontend** | Your laptop | Web UI for data exploration | `http://localhost:3000` |
| **Nginx Gateway** | Server (Docker) | Unified API routing | `http://server-ip` (port 80) |
| **VASTPY Service** | Server (Docker) | VAST Management API wrapper | `http://server-ip/api/vastpy/` |
| **Trino Service** | Server (Docker) | Distributed SQL query engine | `http://server-ip/api/trino/` |
| **Jupyter** | Server (Docker) | Interactive analysis | `http://server-ip:8888` |
| **VAST Storage** | Data center | Storage system | Via VAST APIs |

---

## Configuration

### YAML-Based Configuration (Required)

**Both files must be created from templates and configured for your environment!**

**`backend/config.yaml`** (Gitignored - create from config.yaml.sample):
```yaml
vast:
  address: "172.200.204.100"  # UPDATE: Your VAST VMS IP (without http://)
  user: "admin"                # UPDATE: Your VAST admin username

s3:
  endpoint: "http://172.200.204.100:80"  # UPDATE: Your VAST S3 endpoint
  ssl_enabled: false           # Set true if using https://
  timeout: 50000               # Connection timeout (milliseconds)

trino:
  host: "localhost"            # Usually localhost if Trino runs in Docker
  port: 8080
```

**`backend/secrets.yaml`** (Gitignored - create from secrets.yaml.sample):
```yaml
# VAST credentials
vast_password: "your-password"        # UPDATE: Your actual VAST password

# S3 credentials (from S3A configuration)
s3_access_key: "0TQEBZXURB7V5O1DZCR5"              # UPDATE: Your S3 access key
s3_secret_key: "JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL"  # UPDATE: Your S3 secret key
```

### NFS Mount for Jupyter Notebooks (Optional but Recommended)

Store your Jupyter notebooks directly on VAST storage for persistence and sharing across multiple deployments.

**Step 1: Create VAST View with Multiprotocol Access**

Create a view on VAST with both NFS and S3 enabled:
```yaml
# In backend/config.yaml.sample
views:
  jupyter_notebooks:
    path: "/mmodi/jupyter-notebooks"              # VAST view path
    bucket_name: "mmodi-jupyter-notebooks"        # S3 bucket name
    quota_gb: 10240                               # 10TB quota
    bucket_owner: "mrunal.modi@selab.vastdata.com"
    protocols: ["S3", "NFS"]                      # Enable both protocols
```

**Step 2: Mount VAST View on Linux Server**

Mount the VAST view to your Linux server with VAST-optimized options:
```bash
# Create mount point
sudo mkdir -p /mnt/mmodi/jupyter-notebooks

# Mount VAST view with optimized NFS options
sudo mount -t nfs \
  -o vers=3,nconnect=32,remoteports=172.200.204.100-172.200.204.110,spread_reads,spread_writes,rdma \
  172.200.204.100:/mmodi/jupyter-notebooks \
  /mnt/mmodi/jupyter-notebooks

# Make mount persistent (add to /etc/fstab)
echo "172.200.204.100:/mmodi/jupyter-notebooks /mnt/mmodi/jupyter-notebooks nfs vers=3,nconnect=32,remoteports=172.200.204.100-172.200.204.110,spread_reads,spread_writes,rdma 0 0" | sudo tee -a /etc/fstab

# Verify mount
df -h /mnt/mmodi/jupyter-notebooks
```

**VAST NFS Mount Options Explained:**
- `vers=3`: NFSv3 protocol (VAST optimized)
- `nconnect=32`: 32 parallel TCP connections for high throughput
- `remoteports=X-Y`: Distributed port range for load balancing
- `spread_reads,spread_writes`: Distribute I/O across VAST cluster
- `rdma`: RDMA support for ultra-low latency (if available)

**Step 3: Configure Docker to Use NFS Mount**

The NFS mount is already configured in `sample.env`:
```bash
# Enable NFS mount for Jupyter notebooks
NFS_MOUNT_PATH=/mnt/mmodi/jupyter-notebooks
```

**Step 4: Restart Containers**
```bash
make run
```

**Benefits:**
- **Persistent Storage**: Notebooks stored on VAST, survive container rebuilds
- **Multi-Protocol Access**: Access same notebooks via NFS (Jupyter) and S3 (other tools)
- **Shared Workspace**: Multiple users/deployments can share notebooks
- **VAST Performance**: Enterprise-grade storage with snapshots and replication

**Default Behavior**: If `NFS_MOUNT_PATH` is not set, notebooks are stored locally in `./jupyter-notebooks` directory.

---

## Prerequisites

### Server Requirements
- Docker and Docker Compose installed
- Network access to VAST Management API
- Ports 8000 and 8888 accessible via VPN
- **(Optional)** VAST storage NFS-mounted for file browser features

### Laptop Requirements
- Node.js 18+ installed
- VPN access to server
- Git

---

## Setup Guide

### 1. Server Setup

**Clone repository:**
```bash
ssh user@your-server-ip
git clone https://github.com/mrunal-modi/vast-demo-stack.git
cd vast-demo-stack
```

**Run backend (auto-copies config templates on first run):**
```bash
make run
```

On first run, this will auto-create:
- `backend/config.yaml` (from `backend/config.yaml.sample`)
- `backend/secrets.yaml` (from `backend/secrets.yaml.sample`)

**Edit the config files with your settings:**

`backend/config.yaml`:
```yaml
vast:
  address: "172.200.204.100"          # UPDATE: Your VAST VMS IP
  user: "admin"                       # UPDATE: Your VAST admin user

s3:
  endpoint: "http://172.200.204.100:80"   # UPDATE: Your S3 endpoint
  ssl_enabled: false                      # Set true if using https://
  timeout: 50000

trino:
  host: "localhost"
  port: 8080
```

`backend/secrets.yaml`:
```yaml
vast_password: "your-actual-password"                           # UPDATE
s3_access_key: "0TQEBZXURB7V5O1DZCR5"                          # UPDATE
s3_secret_key: "JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL"      # UPDATE
```

**Run again with your settings:**
```bash
make run
```

This will rebuild and start both API and Jupyter containers.

**Verify:**
```bash
curl http://localhost:8000/
# Should return: {"status":"healthy",...}
```

### 2. Frontend Setup (Your Laptop)

**Navigate to frontend:**
```bash
cd frontend
npm install
```

**Configure API URL:**
```bash
cp .env.local.example .env.local
nano .env.local
```

Set your server's IP:
```bash
NEXT_PUBLIC_API_URL=http://your-server-ip:8000
```

**Start frontend:**
```bash
npm run dev
```

**Open browser:**
```
http://localhost:3000
```

---

## API Endpoints

### VASTPY (Storage Management) - Modular Service

All VASTPY endpoints are organized in `backend/vastpy/` as a dedicated service.

**Views** (`vastpy/views.py`):
- `GET /api/vastpy/views` - List all storage views with pagination
  - Query params: `page`, `page_size`, `search`, `protocol`
  - Returns: Views list with protocols, quotas, policies

**Snapshots** (`vastpy/snapshots.py`):
- `GET /api/vastpy/snapshots` - List all snapshots with pagination
  - Query params: `page`, `page_size`, `search`, `view_path`
  - Returns: Snapshots with creation time, size, status

**Quotas/Chargeback** (`vastpy/quotas.py`):
- `GET /api/vastpy/quotas` - List quotas for chargeback reporting
  - Query params: `page`, `page_size`, `search`, `view_path`
  - Returns: Usage data, utilization percentages, quotas

### S3 (File Operations)
- `POST /api/s3/upload` - Upload files
- `GET /api/s3/buckets` - List buckets
- `GET /api/s3/objects` - List objects in bucket

### Trino (Database Queries)
- `GET /api/trino/catalogs` - List catalogs
- `GET /api/trino/schemas` - List schemas in catalog

### File Browser (Optional - Requires NFS Mount)
- `GET /api/files` - List files in mounted path
- `GET /api/files/search` - Search files
- `GET /api/bam/stats` - Get BAM file statistics

**API Documentation**: Visit `http://server-ip:8000/docs` for interactive API docs.

---

## Common Commands

### Backend (on server)
```bash
# After git pull (recommended)
git pull && make run       # Rebuild and start everything

# Other commands
make rebuild               # Full rebuild with cache clear
make stop                  # Stop all containers
make logs                  # View logs
make restart               # Quick restart
make status                # Show container status
```

### Quick Deploy Workflow
```bash
cd vast-demo-stack
git pull
make run                   # Rebuilds and starts everything
```

**That's it!** The `make run` command will:
1. Auto-copy config templates if they don't exist (first time only)
2. Rebuild both API and Jupyter containers with latest code
3. Start the services
4. Show you the access URLs

### Frontend (on your laptop)
```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Run production build
```

### Docker
```bash
docker ps                      # List running containers
docker logs vast-api           # View API logs
docker exec -it vast-api bash  # Shell into container
```

---

## Troubleshooting

### Backend Issues

**"VAST not configured":**
- Check `backend/secrets.yaml` exists and has credentials
- Verify `backend/config.yaml` has correct IP addresses
- Restart: `make stop && make start-backend`

**Can't access Jupyter:**
- Get token: `docker logs vast-jupyter`
- Access: `http://server-ip:8888/?token=<token>`

**Config files visible in Jupyter:**
- Config files are intentionally hidden from Jupyter file browser
- Mounted to `/etc/vast/` instead of `/workspace/`
- Notebooks can still access them via Python `config` module
- This prevents accidental commits of credentials

### Frontend Issues

**Can't connect to backend:**
- Test backend: `curl http://server-ip:8000/`
- Check `frontend/.env.local` has correct API_URL
- Verify VPN is connected

**Sidebar not showing:**
- Check browser console (F12) for errors
- Verify `npm install` completed
- Clear cache and reload

---

## Configuration Files Reference

### Backend Files

| File | Purpose | Committed? |
|------|---------|-----------|
| `backend/config.yaml.sample` | Config template | ✅ Yes |
| `backend/secrets.yaml.sample` | Secrets template | ✅ Yes |
| `backend/config.yaml` | Your environment config | ❌ No (gitignored) |
| `backend/secrets.yaml` | Your passwords/keys | ❌ No (gitignored) |

### Frontend Files

| File | Purpose | Committed? |
|------|---------|-----------|
| `frontend/.env.local` | API URL only | ❌ No (gitignored) |
| `frontend/.env.local.example` | Template | ✅ Yes |

### Docker Files

| File | Purpose |
|------|---------|
| `.env` | Docker container settings (ports, names) |
| `docker-compose.yml` | Container orchestration |

---

## Security Best Practices

✅ **DO:**
- Store credentials in `backend/secrets.yaml`
- Use VPN for server access
- Keep `secrets.yaml` gitignored
- Review `.gitignore` before committing

❌ **DON'T:**
- Commit `secrets.yaml` to Git
- Put credentials in frontend code
- Expose backend API publicly
- Use default passwords in production

---

## Development

### Adding a New VASTPY Endpoint

The modular architecture makes it easy to add new endpoints:

1. **Create new module** in `backend/vastpy/vastpy/`:
   ```python
   # backend/vastpy/vastpy/policies.py
   from fastapi import APIRouter, Query
   import logging
   from ..config import config

   router = APIRouter()
   logger = logging.getLogger(__name__)

   @router.get("/policies")
   async def get_vastpy_policies(page: int = 1, page_size: int = 20):
       """Get VAST storage policies"""
       try:
           client = config.get_vast_client()
           policies = client.policies.get()
           # Transform and paginate data...
           return {"policies": policies, "pagination": {...}}
       except Exception as e:
           logger.warning(f"Failed: {e}. Using mock data.")
           return _generate_mock_policies()
   ```

2. **Export in `__init__.py`**:
   ```python
   from .policies import router as policies_router
   __all__ = [..., 'policies_router']
   ```

3. **Register in `main.py`**:
   ```python
   from vastpy_api import policies_router
   app.include_router(policies_router, prefix="/api/vastpy", tags=["VASTPY Policies"])
   ```

4. **Create frontend page** in `frontend/app/vastpy/policies/page.tsx`

5. **Add to sidebar** in `frontend/lib/apps.tsx`:
   ```typescript
   {
     id: 'vastpy-policies',
     title: 'Policies',
     path: '/vastpy/policies'
   }
   ```

### Customizing UI

- **Colors**: Edit `frontend/app/globals.css`
- **Components**: Add with `npx shadcn@latest add <name>`
- **Sidebar**: Modify `frontend/components/Sidebar.tsx`

---

## Production Deployment

### Security Hardening

1. **Enable HTTPS** - Use nginx reverse proxy with SSL
2. **Add Authentication** - Implement JWT or OAuth
3. **Restrict CORS** - Update allowed origins in `backend/main.py`
4. **Firewall Rules** - Only allow VPN access
5. **Secrets Management** - Use environment-specific secrets

### Performance

1. **Build Frontend** - Use `npm run build`
2. **Scale Backend** - Run multiple containers with load balancer
3. **Connection Pooling** - Configure Trino/S3 pools
4. **CDN** - Serve static assets from CDN

---

## Microservices Architecture

The backend is organized into self-contained service subfolders, making it easy to:
- **Copy and create new services** - Each subfolder is independent
- **Scale services independently** - Run multiple instances of any service
- **Maintain service-specific dependencies** - Each has its own requirements.txt

**Shared Configuration**: Config templates (`config.sample.yaml`, `secrets.sample.yaml`) are stored in `backend/` root and mounted into containers at runtime. Each service has its own copy of `config.py` to load these shared configs.

**Creating a New Service**:
```bash
# Copy an existing service as a template
cp -r backend/api backend/myservice

# Customize the service
cd backend/myservice
# Edit Dockerfile, main.py, requirements.txt as needed

# Add to docker-compose.yml
# services:
#   myservice:
#     build:
#       context: ./backend/myservice
#       dockerfile: Dockerfile
#     volumes:
#       - ./backend/config.yaml:/app/config.yaml:ro
#       - ./backend/secrets.yaml:/app/secrets.yaml:ro
```

---

## File Structure

```
vast-demo-stack/
├── backend/
│   ├── config.yaml.sample       # Config template (committed)
│   ├── secrets.yaml.sample      # Secrets template (committed)
│   ├── config.yaml              # Your environment (gitignored)
│   ├── secrets.yaml             # Your credentials (gitignored)
│   │
│   ├── vastpy/                  # 🆕 VASTPY Service (VAST Management API wrapper)
│   │   ├── Dockerfile           # Service container definition
│   │   ├── main.py              # FastAPI app with router registration
│   │   ├── config.py            # Configuration loader
│   │   ├── requirements.txt     # Service dependencies
│   │   │
│   │   └── vastpy/              # Modular VASTPY endpoints
│   │       ├── __init__.py      # Module exports
│   │       ├── README.md        # API documentation
│   │       ├── views.py         # Views endpoint
│   │       ├── snapshots.py     # Snapshots endpoint
│   │       └── quotas.py        # Quotas/chargeback endpoint
│   │
│   ├── trino/                   # 🆕 Trino Service (Distributed SQL query engine)
│   │   ├── config.properties    # Trino coordinator config
│   │   ├── jvm.config          # JVM memory settings
│   │   ├── node.properties     # Node identity
│   │   └── catalog/
│   │       └── vast.properties # VAST connector configuration
│   │
│   └── jupyter/                 # Jupyter Service (Analysis environment)
│       ├── Dockerfile           # Service container definition
│       ├── config.py            # Config loader
│       └── requirements.txt     # Service dependencies
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx                     # Home page
│   │   └── vastpy/
│   │       ├── list-views/page.tsx      # 🆕 Views browser
│   │       ├── snapshots/page.tsx       # 🆕 Snapshots browser
│   │       └── chargeback/page.tsx      # 🆕 Chargeback dashboard
│   ├── components/
│   │   ├── Sidebar.tsx                  # Navigation
│   │   └── ClientLayout.tsx             # Layout
│   ├── lib/
│   │   └── apps.tsx                     # 🆕 Sidebar config with VASTPY items
│   ├── .env.local.example               # Frontend config template
│   └── package.json                     # Dependencies
│
├── docker-compose.yml           # Container orchestration
├── Makefile                     # Quick commands
└── README.md                    # This file (complete documentation)
```

---

## Support

- **API Docs**: Visit `http://server-ip:8000/docs`
- **Logs**: Run `make logs`
- **Issues**: Report at `https://github.com/mrunal-modi/vast-demo-stack/issues`

---

## License

MIT License - See LICENSE file for details

---

**Ready to deploy!** Follow the setup instructions above to get started.
