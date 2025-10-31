# VAST Demo Stack - Quick Start Guide

**Full-stack data platform with Next.js frontend, FastAPI backend, and Jupyter notebooks for VAST storage**

Get up and running in 5 minutes!

---

## What You'll Get

- ✅ **Next.js Frontend** - Modern web UI with sidebar navigation
- ✅ **VASTPY Integration** - List and create storage views dynamically
- ✅ **Trino Integration** - Query catalogs and schemas
- ✅ **S3 File Upload** - Upload files directly to VAST S3
- ✅ **Jupyter Notebooks** - Interactive Python analysis
- ✅ **YAML Configuration** - Clean, secure credential management (cosmos-labs pattern)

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
                                    │  - Views             │
                                    │  - S3 Buckets        │
                                    │  - Trino Catalogs    │
                                    └──────────────────────┘
```

**Security**: Frontend only needs API URL - all VAST credentials stay on the server in `backend/secrets.yaml`!

---

## Server Setup (Backend)

### 1. Clone Repository

```bash
git clone https://github.com/mrunal-modi/vast-demo-stack.git
cd vast-demo-stack
```

### 2. Create Configuration Files (Both Required)

```bash
cd backend

# Step 1: Create config.yaml from template
cp config.sample.yaml config.yaml
nano config.yaml
```

**Update config.yaml with your VAST environment:**
```yaml
vast:
  address: "172.200.204.100"          # UPDATE: Your VAST VMS IP (without http://)
  user: "admin"                       # UPDATE: Your VAST admin username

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

### 3. Create Secrets File

```bash
# Step 2: Create secrets.yaml from template
cp secrets.sample.yaml secrets.yaml
nano secrets.yaml
```

**Edit `secrets.yaml` with your credentials:**
```yaml
# VAST Connection Secrets
vast_password: "your-vast-password"

# S3 Credentials for VAST Data Platform (from S3A config)
s3_access_key: "0TQEBZXURB7V5O1DZCR5"              # Your S3 access key
s3_secret_key: "JpAViusIeu5m7AnsjX1XrgQ2RfLDcuYwdITBiETL"  # Your S3 secret key
```

**Important:** Replace the example values with your actual VAST credentials!

### 4. Start Backend

```bash
cd ..
make start-backend
```

### 5. Verify

```bash
curl http://localhost:8000/
# Should return: {"status":"healthy",...}
```

---

## Laptop Setup (Frontend)

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure API URL

```bash
cp .env.local.example .env.local
nano .env.local
```

**Edit `.env.local`:**
```bash
NEXT_PUBLIC_API_URL=http://your-server-ip:8000
```

### 3. Start Frontend

```bash
npm run dev
```

### 4. Open Browser

Navigate to: **http://localhost:3000**

---

## Features & Usage

### Home Page
- **Connection Status** - Shows backend connectivity
- **Quick Start Cards** - VASTPY and Trino-VASTDB demos
- **Navigation** - Access to all features via sidebar

### VASTPY - Storage Management

**URL**: `/vastpy/views`

**Features:**
- **List Views** - See all VAST storage views
- **Create View** - Add new views dynamically (click "Create View" button)
  - Enter name, path, and protocols (NFS, SMB, S3)
  - No hardcoded mount paths needed!
- **View Details** - ID, name, path, policy, protocols

**API Endpoints:**
- `GET /api/vastpy/views` - List all views
- `POST /api/vastpy/views` - Create new view

### Trino - Database Queries

**URL**: `/trino/catalog`

**Features:**
- **List Catalogs** - Browse all Trino catalogs
- **View Schemas** - Click a catalog to see its schemas
- **Two-Panel Layout** - Easy navigation

**API Endpoints:**
- `GET /api/trino/catalogs` - List catalogs
- `GET /api/trino/schemas?catalog=vast` - List schemas

### S3 File Operations (Backend APIs Ready)

**API Endpoints:**
- `POST /api/s3/upload?bucket=X&key=Y` - Upload files
- `GET /api/s3/buckets` - List buckets
- `GET /api/s3/objects?bucket=X&prefix=Y` - List objects

*Frontend UI coming soon - APIs are fully functional*

### Jupyter Notebooks

**URL**: `http://server-ip:8890`

**Location**: `jupyter-notebooks/VAST_Demo_Examples.ipynb`

**Features:**
- Same examples as web frontend
- VASTPY SDK usage patterns
- Trino query examples
- Interactive data science environment

---

## Configuration Reference

### File Structure

```
vast-demo-stack/
├── backend/
│   ├── config.yaml          # Non-sensitive config (committed)
│   ├── secrets.yaml         # Passwords & keys (gitignored)
│   ├── secrets.sample.yaml  # Template (committed)
│   ├── config.py            # YAML loader
│   ├── main.py              # FastAPI endpoints
│   ├── Dockerfile.api       # Backend container
│   └── Dockerfile.jupyter   # Jupyter container
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx              # Home page
│   │   ├── vastpy/views/         # VASTPY demo
│   │   └── trino/catalog/        # Trino demo
│   ├── components/
│   │   ├── Sidebar.tsx           # Navigation
│   │   └── ClientLayout.tsx      # Layout wrapper
│   └── .env.local.example        # API URL only!
│
├── jupyter-notebooks/
│   └── VAST_Demo_Examples.ipynb  # Same examples as frontend
│
├── docker-compose.yml        # Container orchestration
├── Makefile                  # Quick commands
└── QUICKSTART.md            # This file
```

### Configuration Files

**`backend/config.yaml`** (Committed to Git):
- Non-sensitive settings
- IP addresses, ports, usernames
- Default values

**`backend/secrets.yaml`** (Gitignored):
- VAST password
- S3 access keys
- Never committed to Git

**`frontend/.env.local`** (Gitignored):
- Only needs: `NEXT_PUBLIC_API_URL`
- No VAST credentials needed!

---

## Troubleshooting

### Backend Issues

**"VAST not configured" error:**
```bash
# Check secrets file exists
ls backend/secrets.yaml

# Verify it has content
cat backend/secrets.yaml

# Restart backend
make stop
make start-backend
```

**Backend won't start:**
```bash
# Check Docker is running
docker ps

# View logs
make logs

# Rebuild
make build
make start-backend
```

### Frontend Issues

**Can't connect to backend:**
```bash
# Test backend directly
curl http://your-server-ip:8000/

# Check .env.local has correct URL
cat frontend/.env.local

# Restart frontend
cd frontend
npm run dev
```

**Sidebar not showing:**
- Open browser console (F12) for errors
- Verify `npm install` completed successfully
- Clear browser cache and refresh

**404 on pages:**
- Verify files exist in `frontend/app/` directory
- Restart dev server
- Check for typos in URLs

### Jupyter Issues

**Can't access notebook:**
```bash
# Check Jupyter container is running
docker ps | grep jupyter

# Get Jupyter token
docker logs vast-jupyter

# Access with token:
# http://server-ip:8890/?token=<token-from-logs>
```

---

## Common Commands

### Backend

```bash
make start-backend    # Start API and Jupyter
make stop             # Stop all containers
make logs             # View backend logs
make build            # Rebuild containers
make restart-backend  # Quick restart
```

### Frontend

```bash
cd frontend
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Run production build
```

### Docker

```bash
docker ps                      # List running containers
docker logs vast-api           # View API logs
docker logs vast-jupyter       # View Jupyter logs
docker exec -it vast-api bash  # Shell into API container
```

---

## Adding More Features

### Add a New VASTPY Page

1. **Create page file:**
   ```bash
   mkdir -p frontend/app/vastpy/quotas
   cp frontend/app/vastpy/views/page.tsx frontend/app/vastpy/quotas/page.tsx
   ```

2. **Update sidebar** in `frontend/lib/apps.ts`:
   ```typescript
   children: [
     { id: 'vastpy-views', title: 'List Views', path: '/vastpy/views' },
     { id: 'vastpy-quotas', title: 'Check Quotas', path: '/vastpy/quotas' },  // Add this
   ]
   ```

3. **Add backend endpoint** in `backend/main.py`:
   ```python
   @app.get("/api/vastpy/quotas")
   async def list_quotas():
       client = VASTClient(...)
       quotas = client.quotas.get()
       return {"quotas": quotas}
   ```

### Customize UI

- **Colors**: Edit CSS variables in `frontend/app/globals.css`
- **Sidebar**: Modify `frontend/components/Sidebar.tsx`
- **Add Components**: `npx shadcn@latest add <component-name>`

---

## Security Best Practices

✅ **DO:**
- Store credentials in `backend/secrets.yaml` (gitignored)
- Only commit `config.yaml` and `secrets.sample.yaml`
- Use VPN for server access
- Keep frontend `.env.local` with only API_URL

❌ **DON'T:**
- Commit `secrets.yaml` to Git
- Put credentials in frontend code
- Expose backend API publicly without authentication
- Use default passwords in production

---

## Production Deployment

### Security Hardening

1. **Enable HTTPS** - Use reverse proxy (nginx) with SSL certificates
2. **Add Authentication** - Implement JWT or OAuth
3. **Restrict CORS** - Update allowed origins in `backend/main.py`
4. **Use Environment-Specific Configs** - Separate dev/staging/prod secrets
5. **Enable Firewall** - Only allow VPN access to backend

### Performance

1. **Build Frontend** - Use `npm run build` for optimized production build
2. **Scale Backend** - Run multiple API containers behind load balancer
3. **Database Connection Pooling** - Configure Trino connection pools
4. **CDN** - Serve frontend static assets from CDN

---

## Support & Resources

### Documentation

- **Backend Config**: See `backend/README.md`
- **API Docs**: Visit `http://server-ip:8000/docs` (FastAPI auto-generated)
- **Changelog**: See `CHANGELOG.md` for version history

### Getting Help

1. Check this guide's troubleshooting section
2. View backend logs: `make logs`
3. Check browser console (F12) for frontend errors
4. Review API documentation at `/docs` endpoint

### Key Files

- **Backend**: `backend/main.py` - All API endpoints
- **Frontend**: `frontend/app/` - All pages
- **Config**: `backend/config.yaml` & `backend/secrets.yaml`
- **Docker**: `docker-compose.yml` - Container setup

---

## Quick Reference

### URLs

- Frontend: `http://localhost:3000`
- Backend API: `http://server-ip:8000`
- API Docs: `http://server-ip:8000/docs`
- Jupyter: `http://server-ip:8890`

### Ports

- `3000` - Frontend (Next.js dev server)
- `8000` - Backend API (FastAPI)
- `8890` - Jupyter Notebook

### Default Credentials

Configure these in `backend/secrets.yaml`:
- VAST user: `admin` (in config.yaml)
- VAST password: *your-password*
- S3 keys: *your-keys*

---

**You're all set!** 🎉

Start creating views, querying catalogs, and building your data platform!

For questions or issues, check the troubleshooting section or review the backend logs.
