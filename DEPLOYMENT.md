# VAST Demo Stack - Deployment Guide

## Quick Start

### Option 1: Access Through Server (Simplest)
Just open your browser and navigate to:
```
http://10.143.11.111
```

All services are available through nginx:
- **Frontend**: `http://10.143.11.111/`
- **Jupyter**: `http://10.143.11.111/jupyter-proxy/` (embedded in UI)
- **S3 Browser**: `http://10.143.11.111/s3/browse` (with upload!)
- **API**: `http://10.143.11.111/api/vast/`

### Option 2: Local Development (npm run dev)
If you want to develop locally with hot-reload:

1. Create `.env.local`:
```bash
cd frontend
cp .env.local.example .env.local
```

2. Edit `.env.local`:
```bash
NEXT_PUBLIC_API_URL=http://10.143.11.111
```

3. Run dev server:
```bash
npm run dev
```

4. Open `http://localhost:3000`

## Deployment Scripts

### Main Deployment Script
```bash
./deploy.sh                # Default: rebuild frontend and nginx
./deploy.sh --rebuild      # Full rebuild (slower, picks up all changes)
./deploy.sh --quick        # Quick restart (no rebuild)
./deploy.sh --nginx-only   # Only rebuild nginx
```

### Nginx-Only Restart
```bash
./restart-nginx.sh         # Quick nginx restart
```

### Local Cleanup (MacBook)
```bash
./cleanup-local.sh         # Stop and clean Docker on local machine
```

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Nginx (Port 80)                     │
│  ┌────────────┬──────────┬──────────┬────────────────┐ │
│  │  Frontend  │  /api/s3 │ /api/vast│ /jupyter-proxy │ │
│  │     :3000  │    :8000 │    :8000 │     :8888      │ │
│  └────────────┴──────────┴──────────┴────────────────┘ │
└─────────────────────────────────────────────────────────┘
         │             │          │            │
         ▼             ▼          ▼            ▼
    ┌─────────┐  ┌─────────┐  ┌────────┐  ┌─────────┐
    │Frontend │  │VAST API │  │  Trino │  │ Jupyter │
    │Container│  │Container│  │Container  │Container│
    └─────────┘  └─────────┘  └────────┘  └─────────┘
```

## Services

### Frontend (Next.js)
- **Path**: `/`
- **Port**: 3000 (internal)
- **Features**:
  - Dashboard
  - S3 Browser with upload/download
  - Jupyter integration (embedded iframe)
  - VAST API views, snapshots, quotas
  - Trino catalog explorer

### VAST API (FastAPI)
- **Path**: `/api/vast/`, `/api/s3/`
- **Port**: 8000 (internal)
- **Features**:
  - VAST REST API proxy
  - S3 object browser
  - S3 file upload/download
  - File size limit: 1GB

### Jupyter
- **Path**: `/jupyter-proxy/`
- **Port**: 8888 (internal)
- **Features**:
  - JupyterLab interface
  - VAST Python SDK (`vastpy`)
  - Example notebooks auto-copied to workspace
  - Seamlessly embedded in frontend

### Trino
- **Path**: `/api/trino/`
- **Port**: 8080 (internal)
- **Features**:
  - VASTDB catalog integration
  - SQL query interface

## Common Tasks

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f nginx
docker-compose logs -f frontend
docker-compose logs -f vast-api
docker-compose logs -f jupyter
```

### Check Service Status
```bash
docker-compose ps
```

### Restart a Service
```bash
docker-compose restart nginx
docker-compose restart frontend
docker-compose restart vast-api
```

### Rebuild After Code Changes

**Frontend changes** (most common):
```bash
./deploy.sh
```

**Nginx config changes**:
```bash
./deploy.sh --nginx-only
```

**Backend changes** (Python code):
```bash
docker-compose restart vast-api
```

**Jupyter changes** (Dockerfile):
```bash
docker-compose build jupyter
docker-compose up -d jupyter
```

## Troubleshooting

### "Failed to fetch" errors
1. Check nginx is running: `docker-compose ps nginx`
2. Restart nginx: `./deploy.sh --nginx-only`
3. Check nginx logs: `docker-compose logs nginx`

### Jupyter not loading in iframe
1. Verify jupyter flags: Check `backend/jupyter/Dockerfile` has iframe flags
2. Rebuild jupyter: `docker-compose build jupyter && docker-compose up -d jupyter`
3. Check jupyter logs: `docker-compose logs jupyter`

### S3 upload not working
1. Check nginx file size limit (should be 1G)
2. Verify S3 credentials in `backend/secrets.yaml`
3. Check vast-api logs: `docker-compose logs vast-api`

### Changes not appearing
1. Try hard refresh: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)
2. Clear browser cache
3. Rebuild: `./deploy.sh --rebuild`

## Development Workflow

### Making Frontend Changes
1. Edit code in `frontend/`
2. If running `npm run dev`: Changes auto-reload
3. If running via Docker: Run `./deploy.sh`

### Making Backend Changes
1. Edit code in `backend/vast-api/`
2. Restart service: `docker-compose restart vast-api`
3. For Dockerfile changes: `docker-compose build vast-api && docker-compose up -d vast-api`

### Making Nginx Changes
1. Edit `backend/nginx/nginx.conf`
2. Restart: `./deploy.sh --nginx-only`

## Configuration Files

| File | Purpose |
|------|---------|
| `docker-compose.yaml` | Service orchestration |
| `backend/nginx/nginx.conf` | Nginx routing configuration |
| `backend/secrets.yaml` | VAST credentials (not in git) |
| `frontend/.env.local` | Local dev environment (not in git) |
| `frontend/.env.local.example` | Template for .env.local |

## Security Notes

- **Secrets**: All VAST credentials are in `backend/secrets.yaml` (server-side only)
- **Frontend**: No secrets in frontend code or environment
- **Jupyter**: Running without authentication (demo mode) - secure your deployment!
- **CORS**: Configured for localhost development
- **File Upload**: 1GB limit configured in nginx

## Performance

- **Frontend**: Standalone Next.js build for faster serving
- **Static Assets**: Cached by nginx (60 minutes)
- **Proxy Buffering**: Disabled for S3 uploads (streaming)
- **Timeouts**: Configured for long-running queries and large file transfers
