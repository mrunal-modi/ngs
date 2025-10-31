# VAST Demo Stack

**Full-stack data platform with Next.js frontend, FastAPI backend, and Jupyter notebooks for VAST storage**

Modern web application for data analysis with VAST storage systems. Features dynamic view management, S3 file operations, Trino queries, and interactive Jupyter notebooks.

## Repository Structure

```
vast-demo-stack/
├── backend/              ← SERVER: Run on Linux server via SSH
│   ├── api/              # FastAPI application
│   ├── jupyter/          # Jupyter notebook container
│   ├── scripts/          # Mount, troubleshooting scripts
│   ├── Makefile          # make run, make stop, etc.
│   └── docker-compose.yml
│
├── frontend/             ← LAPTOP: Run on your local machine
│   ├── app/              # Next.js pages
│   ├── components/       # React components
│   └── package.json      # npm run dev
│
└── README.md             # This file
```

## Quick Start

### Backend (Server)

SSH to your server and run:

```bash
# Clone repository
git clone https://github.com/mrunal-modi/vast-demo-stack.git
cd vast-demo-stack/backend

# Configure environment
cp sample.env .env
cp config.yaml.sample config.yaml
cp secrets.yaml.sample secrets.yaml
# Edit config.yaml and secrets.yaml with your VAST settings

# Mount NFS (if using multiprotocol)
make mount-nfs

# Start services
make run
```

### Frontend (Laptop)

On your local machine:

```bash
cd vast-demo-stack/frontend
npm install

# Configure API URL
cp .env.local.example .env.local
# Edit .env.local to set NEXT_PUBLIC_API_URL=http://your-server:8000

# Start development server
npm run dev
```

Open http://localhost:3000

---

## Architecture

```mermaid
graph TB
    subgraph laptop["Your Laptop"]
        frontend["Next.js Frontend<br/>localhost:3000<br/><br/>.env.local:<br/>- API_URL only"]
    end

    subgraph server["Server (via VPN)"]
        subgraph docker["Docker Containers"]
            api["vast-api<br/>:8000<br/>(FastAPI)"]
            jupyter["vast-jupyter<br/>:8890<br/>(Notebooks)"]
        end

        subgraph host["Host Filesystem<br/>backend/"]
            config["config.yaml<br/>(gitignored)"]
            secrets["secrets.yaml<br/>(gitignored)"]
        end
    end

    subgraph vast["VAST Storage"]
        mgmt["Management API<br/>(VASTPY)"]
        s3["S3 Endpoint<br/>(boto3)"]
        trino["Trino Queries<br/>(SQL)"]
    end

    frontend -->|HTTP<br/>via VPN| api
    api -.->|mounts| config
    api -.->|mounts| secrets
    jupyter -.->|mounts| config
    jupyter -.->|mounts| secrets

    api --> mgmt
    api --> s3
    api --> trino
    jupyter --> mgmt
    jupyter --> s3
    jupyter --> trino

    style laptop fill:#e1f5ff
    style server fill:#fff4e1
    style vast fill:#f0f0f0
    style frontend fill:#4CAF50,color:#fff
    style api fill:#2196F3,color:#fff
    style jupyter fill:#FF9800,color:#fff
    style config fill:#FFC107
    style secrets fill:#F44336,color:#fff
```

## Features

### ✅ VASTPY Integration
- **List Views** - Browse all storage views
- **Create Views** - Dynamically create new views via web UI
- **Manage Storage** - No hardcoded paths needed
- **API-First** - All operations via VAST Management API

### ✅ S3 File Operations
- **Upload Files** - Direct uploads to VAST S3 buckets
- **List Buckets** - Browse all S3 buckets
- **List Objects** - View files in buckets
- **Backend APIs Ready** - Frontend UI coming soon

### ✅ Trino Integration
- **List Catalogs** - Browse all Trino catalogs
- **View Schemas** - Explore database schemas
- **Query Interface** - Interactive two-panel layout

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
| **Backend API** | Server (Docker) | VAST/Trino/S3 APIs | `http://server-ip:8000` |
| **Jupyter** | Server (Docker) | Interactive analysis | `http://server-ip:8890` |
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
- Ports 8000 and 8890 accessible via VPN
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

### VASTPY (View Management)
- `GET /api/vastpy/views` - List all views
- `POST /api/vastpy/views` - Create new view
- `DELETE /api/vastpy/views/{id}` - Delete view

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
- Access: `http://server-ip:8890/?token=<token>`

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

### Adding a New Page

1. **Create page file:**
   ```bash
   mkdir -p frontend/app/vastpy/quotas
   cp frontend/app/vastpy/views/page.tsx frontend/app/vastpy/quotas/page.tsx
   ```

2. **Update sidebar** (`frontend/lib/apps.ts`):
   ```typescript
   children: [
     { id: 'vastpy-views', title: 'List Views', path: '/vastpy/views' },
     { id: 'vastpy-quotas', title: 'Check Quotas', path: '/vastpy/quotas' },
   ]
   ```

3. **Add backend endpoint** (`backend/main.py`):
   ```python
   @app.get("/api/vastpy/quotas")
   async def list_quotas():
       client = VASTClient(...)
       return {"quotas": client.quotas.get()}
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
│   ├── config.yaml              # Your environment (gitignored, create from .sample)
│   ├── secrets.yaml             # Your credentials (gitignored, create from .sample)
│   │
│   ├── api/                     # Self-contained API service
│   │   ├── Dockerfile           # API container definition
│   │   ├── main.py              # API endpoints
│   │   ├── config.py            # Config loader (copy)
│   │   └── requirements.txt     # API dependencies
│   │
│   └── jupyter/                 # Self-contained Jupyter service
│       ├── Dockerfile           # Jupyter container definition
│       ├── config.py            # Config loader (copy)
│       └── requirements.txt     # Jupyter dependencies
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx                  # Home page
│   │   ├── vastpy/views/page.tsx     # VASTPY demo
│   │   └── trino/catalog/page.tsx    # Trino demo
│   ├── components/
│   │   ├── Sidebar.tsx               # Navigation
│   │   └── ClientLayout.tsx          # Layout
│   ├── .env.local.example            # Frontend config template
│   └── package.json                  # Dependencies
├── jupyter-notebooks/
│   └── VAST_Demo_Examples.ipynb      # Example notebook
├── docker-compose.yml                # Container orchestration
├── Makefile                          # Quick commands
└── README.md                         # This file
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
