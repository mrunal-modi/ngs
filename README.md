# VAST Demo Stack

> **Comprehensive demo environment showcasing VAST Data multiprotocol storage capabilities**

Single-page application demonstrating VAST REST API, S3 object storage, Trino/VASTDB SQL queries, and Jupyter notebooks - all accessible from one unified interface.

## 🚀 Quick Start

### Access the Application
```
http://10.143.11.111
```

That's it! Everything is accessible through the sidebar.

## ✨ Features

### 📁 S3 Browser
- **Drag & drop file upload** (up to 1GB)
- Navigate folders with breadcrumb navigation
- Download files directly to browser
- View file metadata (size, last modified)

### 📓 Jupyter Notebooks
- **Seamlessly embedded** in the UI
- Pre-loaded example notebooks
- **Trino SQL magic** - query VASTDB with `%%sql`
- **VAST Python SDK** - `vastpy` pre-installed
- Notebooks auto-saved to NFS storage

### 🗄️ VAST API
- List NFS/SMB views
- Browse snapshots
- Check quotas and usage (chargeback)
- All via REST API

### 🖥️ Trino-VASTDB
- Browse catalogs and schemas
- Query file metadata with SQL
- Fast queries without object scanning

## 📊 Architecture

```
Browser (Your Laptop)
        ↓
   http://10.143.11.111
        ↓
    Nginx :80
        ↓
   ┌────┴────┬──────┬────────┐
   ↓         ↓      ↓        ↓
Frontend  VAST   Trino   Jupyter
 :3000    API    :8080    :8888
         :8000
   ↓         ↓      ↓        ↓
        ┌────┴──────┴────────┘
        ↓
   VAST Storage Platform
   • Datastore (S3, NFS/SMB)
   • Database (VastDB)
   • DataEngine (Kafka, streaming)
```

### Management & Automation APIs

| Method | Used By | Example |
|--------|---------|---------|
| **REST API** | Frontend UI | List views, snapshots, quotas |
| **Python SDK** | Jupyter notebooks | `VASTClient().get_views()` |
| **Trino SQL** | Jupyter notebooks | `%%sql SELECT * FROM catalog` |

### Data Access Protocols

| Protocol | Use Case | Example |
|----------|----------|---------|
| **S3** | Object storage | `boto3` client for file upload/download |
| **NFS/SMB** | File access | POSIX file operations, mounted shares |
| **VastDB** | Database queries | SQL queries via Trino connector |
| **Kafka** | Streaming data | Event streaming and processing |

## 🎯 Use Cases

### 1. Interactive Data Analysis
- Upload files via S3 Browser
- Query metadata with Trino SQL in Jupyter
- Analyze with Python (pandas, numpy, etc.)
- Save results back to VAST S3

### 2. Storage Management
- Monitor quotas and usage
- View snapshots and restore points
- List all NFS/SMB views
- Generate chargeback reports

### 3. Learning & Demos
- Example notebooks covering all APIs
- Side-by-side REST vs Python SDK comparison
- Interactive SQL queries
- Real-time storage exploration

## 📂 Project Structure

```
vast-demo-stack/
├─ frontend/              # Next.js web application
│  ├─ app/               # Pages (S3, Jupyter, VAST API, etc.)
│  ├─ components/        # Reusable UI components
│  └─ lib/              # Utilities and app definitions
├─ backend/
│  ├─ nginx/            # Nginx reverse proxy config
│  ├─ vast-api/         # Python FastAPI service
│  ├─ jupyter/          # Jupyter container config
│  │  └─ examples/     # Example notebooks
│  └─ secrets.yaml     # VAST credentials (not in git)
├─ docker-compose.yml   # Service orchestration
├─ deploy.sh           # Deployment script
└─ DEPLOYMENT.md       # Detailed deployment guide
```

## 🛠️ Deployment

### On the Server

```bash
# Clone repository
git clone <repository-url>
cd vast-demo-stack

# Configure credentials
cp backend/secrets.yaml.example backend/secrets.yaml
# Edit secrets.yaml with your VAST credentials

# Deploy
./deploy.sh
```

### Deployment Options

```bash
./deploy.sh                # Default: rebuild frontend & nginx
./deploy.sh --rebuild      # Full rebuild of all services
./deploy.sh --quick        # Quick restart without rebuild
./deploy.sh --nginx-only   # Only rebuild nginx
```

## 📚 Documentation

- **[QUICK_START.md](QUICK_START.md)** - User guide for accessing features
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Comprehensive deployment guide
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Detailed architecture documentation

## 🔐 Security

### Credentials Management
- VAST credentials stored **only** on server (`backend/secrets.yaml`)
- Never exposed to browser or frontend code
- Backend API proxies all VAST requests
- Browser only knows server URL

### Network Security
- All services behind nginx reverse proxy
- Single entry point (port 80)
- No direct VAST cluster access from browser
- CORS configured for local development

## 🧪 Example Notebooks

Located in `backend/jupyter/examples/`:

1. **01-connect-to-vast.ipynb** - VAST API connection basics
2. **02-list-views.ipynb** - List NFS/SMB views
3. **03-check-quotas.ipynb** - Monitor quota usage
4. **04-monitor-health.ipynb** - System health checks
5. **05-show-snapshots.ipynb** - View snapshots
6. **06-chargeback-report.ipynb** - Generate usage reports
7. **07-query-trino.ipynb** - Query VASTDB with SQL 🆕
8. **09-show-inventory.ipynb** - System inventory

## 🎨 Technology Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Component library

### Backend
- **FastAPI** - Python web framework
- **vastpy** - VAST Python SDK
- **boto3** - AWS S3 SDK (for VAST S3)
- **Nginx** - Reverse proxy

### Data & Analytics
- **JupyterLab** - Interactive notebooks
- **Trino** - Distributed SQL engine
- **pandas** - Data analysis
- **ipython-sql** - SQL magic for Jupyter

## 🔧 Configuration

### Environment Variables

**Frontend** (`.env.local` for local dev):
```bash
NEXT_PUBLIC_API_URL=http://10.143.11.111
```

**Backend** (`backend/secrets.yaml`):
```yaml
vast:
  vms_ip: "your-vast-cluster-ip"
  username: "admin"
  password: "your-password"

s3:
  endpoint: "https://s3.vast.local"
  access_key: "your-access-key"
  secret_key: "your-secret-key"
```

## 📊 Monitoring

### Health Check
```bash
curl http://10.143.11.111/health
```

### Service Status
```bash
docker-compose ps
```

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

## 🐛 Troubleshooting

### Services won't start
```bash
docker-compose down
docker-compose up -d
docker-compose ps
```

### Jupyter not loading
```bash
docker-compose build jupyter
docker-compose up -d jupyter
```

### Upload fails
- Check file size < 1GB
- Verify S3 credentials in `backend/secrets.yaml`
- Check logs: `docker-compose logs vast-api`

### Can't connect to Trino
- Verify Trino running: `docker ps --filter "name=vast-trino"`
- Check connection string: `trino://jovyan@vast-trino:8080/vast`
- Ensure catalog name is correct

### Jupyter Permission Denied (can't create notebooks)
- **Cause**: NFS mount ownership doesn't match Jupyter container user
- **Auto-fix**: Run `make run` (automatically fixes permissions on startup)
- **Manual fix**: `sudo ./scripts/fix-nfs-permissions.sh`
- **Verify**: Jupyter container runs as UID 1001, GID 100
- Check ownership: `ls -la /mnt/mmodi/jupyter-notebooks/` should show `1001:users`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- **VAST Data** - For the multiprotocol storage platform
- **Jupyter** - Interactive notebook environment
- **Trino** - Distributed SQL query engine
- **Next.js** - React framework

## 📧 Support

For issues or questions:
- Check the [DEPLOYMENT.md](DEPLOYMENT.md) guide
- Review [ARCHITECTURE.md](ARCHITECTURE.md) for technical details
- See [QUICK_START.md](QUICK_START.md) for usage help

---

**Made with ❤️ for VAST Data demonstrations**
