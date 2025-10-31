# VAST Demo Stack

**Full-stack data analysis platform with Next.js frontend, FastAPI backend, and Jupyter notebooks - optimized for VAST RDMA storage**

This project provides a complete web application for bioinformatics data analysis with high-performance access to VAST storage systems. It features a modern Next.js frontend, FastAPI backend for data access, and Jupyter notebooks for interactive analysis.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    YOUR LAPTOP (Local Development)               │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Next.js Frontend (localhost:3000)                      │    │
│  │  - File browser, data visualization                     │    │
│  │  - Runs in development mode with hot reload             │    │
│  └──────────────────────┬──────────────────────────────────┘    │
│                         │                                        │
└─────────────────────────┼────────────────────────────────────────┘
                          │
                          │ HTTP API calls over VPN
                          │
┌─────────────────────────▼────────────────────────────────────────┐
│              LAB SERVER (via VPN, with VAST access)              │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Docker Containers                                      │    │
│  │                                                         │    │
│  │  ┌─────────────────┐  ┌──────────────────────────┐    │    │
│  │  │  FastAPI        │  │  Jupyter Notebook        │    │    │
│  │  │  Backend        │  │  Server                  │    │    │
│  │  │  Port: 8000     │  │  Port: 8890              │    │    │
│  │  └────────┬────────┘  └──────────┬───────────────┘    │    │
│  └───────────┼────────────────────────┼───────────────────┘    │
│              │                        │                         │
│  ┌───────────▼────────────────────────▼───────────────────┐    │
│  │  VAST Storage Mount (/mnt/mmodi/sbx)                   │    │
│  │  - NGS data (BAM, VCF files)                           │    │
│  │  - RDMA optimized, multi-path NFS                      │    │
│  └─────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

## Components

| Component | Location | Purpose | Access |
|-----------|----------|---------|--------|
| **Frontend** | Your laptop | Web UI for data exploration | `http://localhost:3000` |
| **Backend API** | Server (Docker) | Data access API | `http://server-ip:8000` |
| **Jupyter** | Server (Docker) | Interactive analysis | `http://server-ip:8890` |
| **VAST Storage** | Server mount | Data source | `/mnt/mmodi/sbx` |

## Prerequisites

### On Server (with VAST access)
- Docker and Docker Compose installed
- VAST storage mounted (e.g., `/mnt/mmodi/sbx`)
- Ports 8000 and 8890 accessible via VPN

### On Your Laptop (for frontend development)
- Node.js 18+ installed
- VPN access to server
- Git

## Quick Start

### Server Setup (One-Time)

**1. Clone repository on server:**
```bash
ssh user@your-server-ip
git clone https://github.com/your-username/vast-demo-stack.git
cd vast-demo-stack
```

**2. Configure environment:**
```bash
cp sample.env .env
nano .env
```

Edit `.env` with your configuration:
```bash
# Container Names
CONTAINER_NAME=vast-api
JUPYTER_CONTAINER_NAME=vast-jupyter
NETWORK_NAME=vast-network

# Ports
API_PORT=8000
JUPYTER_PORT=8890

# VAST mount path on this server
LINUX_CLIENT_MOUNT=/mnt/mmodi/sbx
```

**3. Start backend services:**
```bash
make start-backend
```

This starts:
- FastAPI backend at `http://server-ip:8000`
- Jupyter notebook at `http://server-ip:8890`

**4. Verify backend is running:**
```bash
curl http://localhost:8000/
# Should return: {"status":"healthy",...}
```

The backend is now running on the server and ready to accept connections from your laptop!

### Laptop Setup (Frontend Development)

**1. Clone repository on your laptop:**
```bash
git clone https://github.com/your-username/vast-demo-stack.git
cd vast-demo-stack/frontend
```

**2. Install dependencies:**
```bash
npm install
```

**3. Configure API connection:**
```bash
cp .env.local.example .env.local
nano .env.local
```

Set your server's IP address:
```bash
NEXT_PUBLIC_API_URL=http://your-server-ip:8000
```

Examples:
- Direct IP: `http://192.168.1.100:8000`
- VPN hostname: `http://lab-server.vpn.company.com:8000`

**4. Connect to VPN** (if required)

**5. Start frontend dev server:**
```bash
npm run dev
```

**6. Open browser:**
```
http://localhost:3000
```

You should see the VAST Demo Stack interface with connection status!

## Daily Development Workflow

### Starting Your Day

**On Server (if not already running):**
```bash
ssh user@server-ip
cd vast-demo-stack
make start-backend
```

**On Your Laptop:**
```bash
# 1. Connect to VPN (if required)

# 2. Start frontend
cd vast-demo-stack/frontend
npm run dev

# 3. Open browser to http://localhost:3000
```

### Stopping Services

**On Server:**
```bash
make stop
```

**On Laptop:**
- Just press `Ctrl+C` in the terminal running `npm run dev`

## Available Commands

### Server Commands (via Makefile)

```bash
# Start backend services (API + Jupyter)
make start-backend

# Start only Jupyter notebook
make start-jupyter

# Stop all services
make stop

# View logs
make logs

# Rebuild containers
make build

# Open shell in API container
make shell-api

# Open shell in Jupyter container
make shell-jupyter

# Show status
make status

# Full cleanup
make cleanup
```

Run `make help` for full command list.

### Frontend Commands

```bash
cd frontend

# Development server with hot reload
npm run dev

# Production build
npm run build

# Start production server
npm run start

# Lint code
npm run lint
```

## Project Structure

```
vast-demo-stack/
├── backend/                      # Backend services
│   ├── main.py                   # FastAPI application
│   ├── requirements.txt          # Python dependencies
│   ├── Dockerfile.api            # API container definition
│   └── Dockerfile.jupyter        # Jupyter container definition
├── frontend/                     # Next.js frontend
│   ├── app/                      # Next.js pages
│   ├── components/               # React components
│   ├── lib/                      # Utilities and API client
│   ├── package.json              # Node dependencies
│   └── README.md                 # Frontend documentation
├── jupyter-notebooks/            # Persistent notebooks
├── docker-compose.yml            # Multi-service orchestration
├── Makefile                      # Server command shortcuts
├── .env                          # Server configuration (gitignored)
├── sample.env                    # Configuration template
├── ARCHITECTURE.md               # Detailed architecture docs
└── README.md                     # This file
```

## Features

### Current Features

**Frontend:**
- Real-time connection status monitoring
- File browser with directory navigation
- File search with pattern/extension filtering
- BAM file statistics viewer
- Responsive design (mobile + desktop)

**Backend API:**
- `/` - Health check endpoint
- `/api/files` - List files in directory
- `/api/files/search` - Search files by pattern
- `/api/bam/stats` - Get BAM file statistics
- `/api/bam/coverage` - Get coverage data for regions

**Jupyter:**
- Interactive Python environment
- Pre-installed bioinformatics tools (samtools, bcftools, mosdepth)
- Python packages (pysam, biopython, pandas, matplotlib)
- Direct access to VAST data

### Planned Features
- [ ] Coverage visualization charts
- [ ] Multi-file comparison
- [ ] VCF file analysis
- [ ] Data export functionality
- [ ] User authentication
- [ ] Dark mode
- [ ] File upload capabilities

## API Documentation

Once the backend is running, visit:
- **Interactive API docs:** `http://server-ip:8000/docs`
- **OpenAPI schema:** `http://server-ip:8000/openapi.json`

## Troubleshooting

### Frontend can't connect to backend

**Problem:** Connection error in browser

**Solutions:**
1. Verify VPN is connected
2. Check backend is running:
   ```bash
   curl http://server-ip:8000/
   ```
3. Verify `.env.local` has correct server IP
4. Check firewall allows port 8000
5. Restart frontend dev server

### Backend can't access VAST data

**Problem:** `data_path_exists: false` in health check

**Solutions:**
1. Verify VAST mount on server:
   ```bash
   ls /mnt/mmodi/sbx
   ```
2. Check `.env` has correct `LINUX_CLIENT_MOUNT` path
3. Restart backend services:
   ```bash
   make stop
   make start-backend
   ```

### Port already in use

**Problem:** "port 8000 is already allocated"

**Solutions:**
1. Change port in `.env`:
   ```bash
   API_PORT=8001
   ```
2. Or stop conflicting service:
   ```bash
   docker ps
   docker stop <container-id>
   ```

### Jupyter notebook can't access data

**Problem:** Files not visible in Jupyter

**Solution:** Data is mounted at `/data` in the container:
```python
# In Jupyter notebook
import os
os.listdir('/data')
```

## Security Notes

**Current Setup (Development/Demo):**
- ⚠️ No authentication on Jupyter or API
- ⚠️ Ports exposed without TLS
- ⚠️ Suitable for development/demos only

**Production Hardening Checklist:**
- [ ] Enable Jupyter token/password authentication
- [ ] Add API authentication (JWT, API keys)
- [ ] Use reverse proxy with TLS/HTTPS
- [ ] Bind ports to `127.0.0.1` (use SSH tunnels for access)
- [ ] Implement rate limiting
- [ ] Add input validation and sanitization
- [ ] Use Docker secrets for credentials
- [ ] Regular security updates

## Performance Optimization

### VAST Storage Configuration

The backend is optimized for VAST RDMA storage. If your server mount uses optimal settings:

```bash
# Example /etc/fstab entry
vast-vip:/export /mnt/mmodi/sbx nfs vers=3,proto=rdma,nconnect=8,ro 0 0
```

Benefits:
- **RDMA:** Low-latency direct memory access
- **nconnect=8:** 8 parallel connections
- **Multi-path:** Load balancing across VIP pool
- **Result:** 20-50 GB/s throughput for large files

## Multi-Deployment Pattern

You can run multiple instances of this stack on the same server:

```bash
# Clone 1: NGS Analysis
cd ~/ngs-analysis
git clone <repo>
# Edit .env: API_PORT=8000, JUPYTER_PORT=8890
make start-backend

# Clone 2: Variant Analysis
cd ~/variant-analysis
git clone <repo>
# Edit .env: API_PORT=8001, JUPYTER_PORT=8891
make start-backend
```

Each instance can:
- Use the same VAST data mount
- Share the same Docker network (for inter-container communication)
- Run independently with unique ports

## Documentation

- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Detailed architecture and design patterns
- **[frontend/README.md](frontend/README.md)** - Frontend development guide
- **API Documentation** - `http://server-ip:8000/docs` (when backend is running)

## Tech Stack

### Frontend
- Next.js 14 (React framework)
- TypeScript
- Tailwind CSS + shadcn/ui components
- Radix UI (accessible components)
- Lucide React (icons)
- Recharts (data visualization)

### Backend
- FastAPI (Python web framework)
- Uvicorn (ASGI server)
- Pydantic (data validation)
- pysam (BAM file handling)
- biopython

### Infrastructure
- Docker & Docker Compose
- Jupyter Notebook
- VAST Data RDMA storage

## Contributing

1. Create feature branch
2. Make changes
3. Test locally (frontend + backend)
4. Submit pull request

## License

[Add your license here]

## Support

For issues or questions:
1. Check documentation in `ARCHITECTURE.md`
2. Review troubleshooting section above
3. Check server logs: `make logs`
4. Check frontend console (F12 in browser)
5. Open GitHub issue

---

**Happy analyzing! 🧬**
