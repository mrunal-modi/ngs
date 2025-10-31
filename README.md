# VAST Demo Stack

**Full-stack data platform with Next.js frontend, FastAPI backend, and Jupyter notebooks for VAST storage**

Modern web application for data analysis with VAST storage systems. Features dynamic view management, S3 file operations, Trino queries, and interactive Jupyter notebooks.

## Quick Start

```bash
# Clone
git clone https://github.com/mrunal-modi/vast-demo-stack.git
cd vast-demo-stack

# Configure backend (edit with your environment and credentials)
cd backend
cp config.sample.yaml config.yaml
nano config.yaml  # Update IPs and endpoints
cp secrets.sample.yaml secrets.yaml
nano secrets.yaml  # Add passwords and keys

# Start backend
cd ..
make start-backend

# Start frontend (on your laptop)
cd frontend
npm install
cp .env.local.example .env.local
nano .env.local  # Set API_URL
npm run dev
```

---

## Architecture

```
Your Laptop                          Server (via VPN)
┌─────────────────────┐            ┌──────────────────────────┐
│ Next.js Frontend    │            │ Docker: vast-api         │
│ localhost:3000      │───HTTP────>│ :8000                    │
│                     │   VPN      │ ├─ config.yaml           │
│ .env.local:         │            │ └─ secrets.yaml          │
│ - API_URL only      │            │                          │
└─────────────────────┘            │ Docker: vast-jupyter     │
                                    │ :8890                    │
                                    └──────────┬───────────────┘
                                               │
                                               v
                                    ┌──────────────────────┐
                                    │  VAST Storage        │
                                    │  - Management API    │
                                    │  - S3 Endpoint       │
                                    │  - Trino Queries     │
                                    └──────────────────────┘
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

**`backend/config.yaml`** (Gitignored - create from config.sample.yaml):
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

**`backend/secrets.yaml`** (Gitignored - create from secrets.sample.yaml):
```yaml
# VAST credentials
vast_password: "your-password"        # UPDATE: Your actual VAST password

# S3 credentials (from S3A configuration)
s3_access_key: "0TQEBZXURB7V5O1DZCR5"              # UPDATE: Your S3 access key
s3_secret_key: "JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL"  # UPDATE: Your S3 secret key
```

### Legacy NFS Mount (Optional)

If you have VAST storage NFS-mounted on your server (e.g., `/mnt/mmodi/sbx`), you can configure it in `backend/config.yaml`:

```yaml
data:
  mount_path: "/mnt/mmodi/sbx"  # Path where VAST is NFS-mounted on server
```

**Note**: This is **optional** and only needed if you're using the file browser features (`/api/files` endpoints). The VASTPY and S3 features use the Management API and S3 protocol directly - **no NFS mount required**!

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

**Configure backend (both files required):**
```bash
cd backend

# Step 1: Create config.yaml from template
cp config.sample.yaml config.yaml
nano config.yaml
```

Update config.yaml with your VAST environment:
```yaml
vast:
  address: "172.200.204.100"          # UPDATE: Your VAST VMS IP
  user: "admin"                       # UPDATE: Your VAST admin user

s3:
  endpoint: "http://172.200.204.100:80"   # UPDATE: Your S3 endpoint (http or https)
  ssl_enabled: false                      # Set true if using https://
  timeout: 50000                          # Connection timeout (milliseconds)

trino:
  host: "localhost"                   # Usually localhost if Trino in Docker
  port: 8080

data:
  mount_path: "/mnt/your-path"        # Optional: Only if using NFS mount
```

**Step 2: Create secrets.yaml with your credentials:**
```bash
cp secrets.sample.yaml secrets.yaml
nano secrets.yaml
```

Fill in your VAST credentials:
```yaml
vast_password: "your-actual-password"
s3_access_key: "0TQEBZXURB7V5O1DZCR5"              # Your S3 access key
s3_secret_key: "JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL"  # Your S3 secret key
```

**Start backend:**
```bash
cd ..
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
1. Check that config.yaml and secrets.yaml exist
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
| `backend/config.yaml` | Non-sensitive config (IPs, ports) | ✅ Yes |
| `backend/secrets.yaml` | Passwords and keys | ❌ No (gitignored) |
| `backend/secrets.sample.yaml` | Template for secrets | ✅ Yes |
| `backend/config.py` | YAML loader | ✅ Yes |
| `backend/main.py` | API endpoints | ✅ Yes |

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
│   ├── config.yaml              # Non-sensitive config (gitignored, create from sample)
│   ├── secrets.yaml             # Credentials (gitignored, create from sample)
│   ├── config.sample.yaml       # Config template (committed)
│   ├── secrets.sample.yaml      # Secrets template (committed)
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
