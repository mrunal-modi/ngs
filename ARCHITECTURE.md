# Architecture Documentation

## Overview

This project demonstrates a containerized bioinformatics analysis environment using Docker Compose. It provides a Jupyter notebook interface for NGS (Next Generation Sequencing) data analysis with optimized access to VAST RDMA storage.

This document explains the architecture patterns and design decisions to help you create similar containerized applications.

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Host Machine                              │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │  User Interface Layer                              │    │
│  │  - Browser → http://localhost:8890                 │    │
│  └───────────────────┬────────────────────────────────┘    │
│                      │ Port Mapping (8890:8888)             │
│  ┌───────────────────▼────────────────────────────────┐    │
│  │  Docker Network Layer (vast-network)               │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Application Container (vast-jupyter)        │  │    │
│  │  │  ┌────────────────────────────────────────┐  │  │    │
│  │  │  │  Jupyter Notebook Server               │  │  │    │
│  │  │  │  - Port 8888                          │  │  │    │
│  │  │  │  - Python scientific stack            │  │  │    │
│  │  │  └────────────────────────────────────────┘  │  │    │
│  │  │  ┌────────────────────────────────────────┐  │  │    │
│  │  │  │  Bioinformatics Tools                  │  │  │    │
│  │  │  │  - samtools, bcftools, mosdepth       │  │  │    │
│  │  │  └────────────────────────────────────────┘  │  │    │
│  │  │                                              │  │    │
│  │  │  Volume Mounts:                              │  │    │
│  │  │  /data ← ${LINUX_CLIENT_MOUNT}              │  │    │
│  │  │  /workspace ← ./genome-reports              │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Storage Layer                                      │    │
│  │  - Input Data: /mnt/mmodi/sbx (VAST RDMA)         │    │
│  │  - Output Data: ./genome-reports (local persist)   │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## Core Components

### 1. Docker Container (`Dockerfile`)

**Base Image**: `jupyter/base-notebook:latest`
- Provides pre-configured Jupyter environment
- Includes Python, Jupyter, and common scientific libraries
- Non-root user (`jovyan`) for security

**Customization Layers**:
```dockerfile
# Layer 1: System Dependencies
- samtools, bcftools (BAM/VCF file handling)
- gnuplot (plotting)
- build-essential (compilation tools)

# Layer 2: Specialized Tools
- mosdepth (coverage analysis)

# Layer 3: Python Stack
- Core: numpy, pandas, matplotlib, seaborn
- Bio: pysam, biopython, scikit-bio
- Viz: plotly

# Layer 4: Directory Setup
- /workspace (working directory)
- Proper permissions for non-root user
```

**Key Design Decisions**:
- Multi-stage permission handling (root → jovyan)
- Pinned tool versions for reproducibility
- No-cache pip installs to reduce image size
- Token-free Jupyter for demo convenience

### 2. Docker Compose Configuration (`docker-compose.yml`)

**Service Definition**:
```yaml
services:
  app:
    build: .                          # Build from local Dockerfile
    container_name: vast-jupyter      # Fixed name for easy reference
    restart: unless-stopped           # Auto-restart on failure
    ports:
      - "8890:8888"                   # Host:Container port mapping
    volumes:
      - ${LINUX_CLIENT_MOUNT}:/data   # Input data mount
      - ./jupyter-notebooks:/workspace # Output persistence
    networks:
      - vast-network                  # Isolated network
```

**Network Configuration**:
```yaml
networks:
  vast-network:
    driver: bridge                    # Private network with NAT
```

### 3. Environment Configuration (`.env`)

**Purpose**: Externalize configuration for different environments and enable multi-deployment

```bash
# Container Configuration
CONTAINER_NAME=vast-jupyter         # Unique container name per deployment
NETWORK_NAME=vast-network           # Unique network name (can be shared)
JUPYTER_PORT=8890                   # External port for Jupyter access

# VAST Data Path (server-side NFS mount)
LINUX_CLIENT_MOUNT=/mnt/mmodi/sbx   # Data source path

# Optional: VAST Control Plane (client-accessible)
VAST_MGMT_IP=192.168.1.100          # Management IP
VAST_API_ENDPOINT=https://...       # API endpoint
```

**Benefits**:
- No hardcoded paths in version control
- Easy deployment across different hosts
- Multiple repos can coexist with unique names/ports
- Secrets can be added here (gitignored)
- Same bridge network allows container communication

### 4. Build & Deployment Automation (`Makefile`)

**Command Abstraction**:
```makefile
start         → docker-compose up -d (with config validation)
stop          → docker-compose down
logs          → docker-compose logs -f
build         → docker-compose build --no-cache
cleanup       → Full teardown and cleanup
config-check  → Verify .env configuration
shell         → Open bash in container
exec CMD=...  → Run arbitrary command in container
```

**Environment Variable Loading**:
The Makefile automatically loads variables from `.env`:
```makefile
include .env
export
```

This allows the Makefile to use `$(CONTAINER_NAME)`, `$(NETWORK_NAME)`, and `$(JUPYTER_PORT)` from your environment configuration.

**Benefits**:
- Consistent command interface
- Reduces Docker knowledge barrier
- Self-documenting (make help)
- Dynamic configuration from .env
- Config validation before startup

---

## Networking Deep Dive

### Bridge Network Architecture

**Network Type**: Bridge
- Creates a private subnet (typically 172.x.x.x)
- Provides NAT to external networks
- Enables container-to-container communication
- Isolates from other Docker networks

**Port Mapping Flow**:
```
External Request (port 8890)
    ↓
Docker Host Network Stack
    ↓
iptables NAT Rule (8890 → container_ip:8888)
    ↓
Bridge Network (vast-network)
    ↓
Container Interface (eth0:8888)
    ↓
Jupyter Server Process
```

**Network Isolation Benefits**:
- Security: Limited exposure surface
- Organization: Logical service grouping
- Debugging: Traffic isolation
- Scalability: Easy to add services

---

## Storage Architecture

### Volume Mount Strategy

**1. Read-Only Input Data** (`/data`)
```yaml
${LINUX_CLIENT_MOUNT:-/mnt/sbx}:/data
```
- Large genomic datasets (50GB+ BAM files)
- Mounted from VAST RDMA storage
- High-performance parallel NFS (nconnect=8)
- Read-only workflow (analysis doesn't modify source)

**2. Persistent Workspace** (`/workspace`)
```yaml
./genome-reports:/workspace
```
- Analysis results and reports
- Bidirectional sync with host
- Survives container restarts
- Easy backup and sharing

**Volume Mount Benefits**:
- Data locality: No copying into containers
- Performance: Direct I/O to storage
- Persistence: Survives container lifecycle
- Flexibility: Swap datasets without rebuild

---

## Design Patterns & Best Practices

### 1. Configuration Management

**Pattern**: Environment-based configuration
```
.env (local) → docker-compose.yml → Container
```

**Implementation**:
- Use `.env` for environment-specific values
- Use `${VAR:-default}` for fallbacks
- Keep `sample.env` in repo, `.env` gitignored

### 2. Security Layering

**Current Design** (Development-focused):
- No authentication (demo convenience)
- Public port exposure (localhost access)

**Production Hardening Checklist**:
- [ ] Enable Jupyter token/password authentication
- [ ] Bind ports to `127.0.0.1` (localhost-only)
- [ ] Add TLS/SSL termination (reverse proxy)
- [ ] Implement network policies
- [ ] Use Docker secrets for credentials
- [ ] Run vulnerability scans on images

### 3. Container Lifecycle Management

**Restart Policy**: `unless-stopped`
```yaml
restart: unless-stopped
```
- Auto-recovery from crashes
- Survives host reboots
- Manual stop remains stopped

**Cleanup Strategy**:
```makefile
clean   → Remove containers (keep images)
cleanup → Remove everything (fresh start)
```

### 4. Dependency Management

**Pinning Strategy**:
```dockerfile
ARG MOSDEPTH_VERSION=0.3.7  # Pin critical tools
FROM jupyter/base-notebook:latest  # Latest for base
```

**Tradeoffs**:
- Critical tools: Pinned (reproducibility)
- Base images: Latest (security patches)
- Python packages: Latest (development velocity)

---

## Extending This Architecture

### Adding New Services

**Example**: Add PostgreSQL database

```yaml
services:
  app:
    # ... existing config ...
    depends_on:
      - database
    environment:
      - DATABASE_URL=postgresql://user:pass@database:5432/db

  database:
    image: postgres:15
    container_name: vast-postgres
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - vast-network
    environment:
      - POSTGRES_PASSWORD=changeme

volumes:
  postgres-data:

networks:
  vast-network:
    driver: bridge
```

### Adding Authentication

**Step 1**: Enable Jupyter auth
```dockerfile
# Remove these flags from CMD:
# --NotebookApp.token='' --NotebookApp.password=''
CMD ["start-notebook.sh"]
```

**Step 2**: Get token from logs
```bash
make logs | grep "token="
```

**Step 3**: Use token in URL
```
http://localhost:8890/?token=abc123...
```

### Adding Reverse Proxy (nginx)

**Benefits**: HTTPS, domain routing, authentication layer

```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./certs:/etc/nginx/certs:ro
    networks:
      - vast-network
    depends_on:
      - app

  app:
    # Remove port exposure - access via nginx only
    # ports:
    #   - "8890:8888"
    networks:
      - vast-network
```

### Scaling Horizontally

**Pattern**: Multiple worker containers

```yaml
services:
  notebook:
    # ... existing config ...

  worker-1:
    build: .
    command: ["python", "worker.py"]
    networks:
      - vast-network

  worker-2:
    build: .
    command: ["python", "worker.py"]
    networks:
      - vast-network
```

---

## VAST Storage Integration

### Understanding VAST Data Path vs Control Path

VAST Data systems have **two distinct network paths** with different accessibility models:

```
┌──────────────────────────────────────────────────────────────┐
│                    VAST Data Platform                         │
│                                                               │
│  ┌─────────────────────────┐  ┌──────────────────────────┐  │
│  │   Control Plane         │  │   Data Plane             │  │
│  │   (Management)          │  │   (Data Access)          │  │
│  │                         │  │                          │  │
│  │  - REST API             │  │  - NFS/SMB mounts        │  │
│  │  - Web GUI              │  │  - RDMA transport        │  │
│  │  - Monitoring           │  │  - S3 protocol           │  │
│  │  - Configuration        │  │  - Multi-path VIP pool   │  │
│  └────────┬────────────────┘  └──────────┬───────────────┘  │
│           │                               │                   │
└───────────┼───────────────────────────────┼───────────────────┘
            │                               │
            │ (Accessible from             │ (Accessible only
            │  client/workstation)         │  from server)
            │                               │
    ┌───────▼────────┐            ┌────────▼──────────┐
    │   Your Client  │            │  Linux Server     │
    │   (laptop/     │            │  (Docker host)    │
    │   workstation) │            │                   │
    │                │            │  NFS Mount:       │
    │  Can access:   │            │  /mnt/mmodi/sbx   │
    │  - VAST API    │            │                   │
    │  - VAST GUI    │            │  Docker:          │
    │  - Monitoring  │◄───────────┤  - Jupyter app    │
    │                │  SSH/HTTP  │  - Mounts /data   │
    └────────────────┘            └───────────────────┘
```

### Multi-Repository Deployment Pattern

**Use Case**: Clone this repo multiple times to access the same VAST data with different tools/databases

```
Server with VAST NFS Mount (/mnt/vast-data)
│
├── repo-1-jupyter-ngs/          # This repo (genomics analysis)
│   ├── .env                     # CONTAINER_NAME=ngs-jupyter
│   │                            # NETWORK_NAME=vast-apps
│   │                            # JUPYTER_PORT=8890
│   └── docker-compose.yml       # Mounts /mnt/vast-data:/data
│
├── repo-2-jupyter-imaging/      # Cloned repo (medical imaging)
│   ├── .env                     # CONTAINER_NAME=imaging-jupyter
│   │                            # NETWORK_NAME=vast-apps
│   │                            # JUPYTER_PORT=8891
│   └── docker-compose.yml       # Mounts /mnt/vast-data:/data
│
└── repo-3-database/             # Database access to VAST
    ├── .env                     # CONTAINER_NAME=vast-postgres
    │                            # NETWORK_NAME=vast-apps
    └── docker-compose.yml       # Mounts /mnt/vast-data:/db-files
```

**Key Benefits**:
1. **Shared Bridge Network**: All containers use `NETWORK_NAME=vast-apps`
   - Containers can communicate with each other
   - Jupyter notebooks can access databases by container name
   - Example: `postgresql://vast-postgres:5432/db`

2. **Shared Data Access**: All mount the same VAST NFS path
   - Single source of truth for data
   - No data duplication
   - Consistent view across all applications

3. **Unique Endpoints**: Different ports per service
   - `localhost:8890` → NGS Jupyter
   - `localhost:8891` → Imaging Jupyter
   - `localhost:5432` → PostgreSQL

4. **Independent Lifecycles**: Each repo operates independently
   - Update one without affecting others
   - Different tool versions per use case
   - Isolated restarts and maintenance

### RDMA Multi-Path Optimization

**Configuration** (on Linux server with VAST NFS mount):
```bash
# /etc/fstab or mount command (executed on Docker host server)
vast-vip:/export /mnt/mmodi/sbx nfs \
  vers=3,proto=rdma,nconnect=8,ro 0 0
```

**Performance Characteristics**:
- **RDMA**: Remote Direct Memory Access (bypass kernel)
- **nconnect=8**: 8 parallel TCP/RDMA connections
- **Multi-path**: Load balance across VIP pool
- **Result**: 20-50GB/s throughput for large BAM reads

**Why This Matters for NGS**:
- BAM files: 50-100GB per genome
- Random access patterns (indexed reads)
- High IOPS requirements
- Parallel sample processing

### Access Workflow

**Typical workflow for users**:

1. **From Client Machine** (your laptop):
   ```bash
   # SSH to server
   ssh user@server-with-vast-mount

   # Clone repo (can do this multiple times)
   git clone <repo-url> project-name
   cd project-name

   # Configure environment
   cp sample.env .env
   # Edit .env with unique settings

   # Start services
   make start

   # Exit SSH (optional - services keep running)
   exit
   ```

2. **Access Jupyter from Client**:
   ```
   http://server-ip:8890
   ```
   - Server's Docker port mapping exposes Jupyter
   - Client browser connects over network
   - Jupyter code executes on server
   - Data reads from VAST happen server-side (fast)

3. **Optional: Access VAST Control Plane** (from client):
   ```bash
   # VAST GUI
   https://vast-mgmt-ip

   # VAST API (for monitoring, quotas, etc.)
   curl https://vast-mgmt-ip/api/...
   ```

### Network Isolation & Security

```
┌─────────────────────────────────────────────────────────────┐
│                    Docker Host Server                        │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Bridge Network: vast-apps                          │   │
│  │                                                      │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────┐  │   │
│  │  │ ngs-jupyter  │  │imaging-jupyter│  │postgres  │  │   │
│  │  │ :8888        │  │ :8888        │  │ :5432    │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────┘  │   │
│  │         │                  │                │        │   │
│  │         └──────────────────┴────────────────┘        │   │
│  │           (can communicate by container name)        │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│  ┌───────────────────────▼──────────────────────────────┐  │
│  │  Port Mappings (iptables NAT)                        │  │
│  │  - 8890 → ngs-jupyter:8888                           │  │
│  │  - 8891 → imaging-jupyter:8888                       │  │
│  │  - 5432 → postgres:5432                              │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│  ┌───────────────────────▼──────────────────────────────┐  │
│  │  Host Network Interface                              │  │
│  │  - External IP: accessible from client               │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  NFS Client Mount: /mnt/mmodi/sbx                    │  │
│  │  └─ Mounted via RDMA to VAST data plane              │  │
│  └──────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
                         ▲
                         │ SSH, HTTP
                         │
                  ┌──────┴─────┐
                  │   Client   │
                  │ (your PC)  │
                  └────────────┘
```

### Example: Multiple Clones with Different Purposes

**Clone 1: NGS Analysis**
```bash
# .env
CONTAINER_NAME=ngs-jupyter
NETWORK_NAME=vast-apps
JUPYTER_PORT=8890
LINUX_CLIENT_MOUNT=/mnt/vast-data/genomics
```

**Clone 2: Database for Genomics**
```yaml
# docker-compose.yml
services:
  database:
    image: postgres:15
    container_name: genomics-db
    networks:
      - vast-apps  # Same network as Jupyter
    volumes:
      - /mnt/vast-data/genomics:/data  # Same mount
    ports:
      - "5432:5432"
```

**Clone 3: Separate Analysis Pipeline**
```bash
# .env
CONTAINER_NAME=pipeline-jupyter
NETWORK_NAME=vast-apps
JUPYTER_PORT=8892
LINUX_CLIENT_MOUNT=/mnt/vast-data/genomics
```

**Result**: All three can:
- Access the same VAST data
- Communicate with each other via container names
- Be accessed from client at different ports
- Operate independently

---

## Template for Your Own Projects

### 1. Define Your Application

**Questions to answer**:
- What services do you need? (web, db, cache, workers)
- What languages/frameworks? (Python, Node, Go)
- What external dependencies? (databases, queues)
- What data needs persistence? (volumes vs ephemeral)

### 2. Create Base Structure

```
your-project/
├── Dockerfile              # Application container definition
├── docker-compose.yml      # Multi-service orchestration
├── Makefile               # Command shortcuts
├── sample.env             # Configuration template
├── .env                   # Local config (gitignored)
├── .gitignore             # Exclude .env, volumes, etc.
├── README.md              # User guide
└── ARCHITECTURE.md        # This document
```

### 3. Build the Dockerfile

```dockerfile
# Choose appropriate base image
FROM python:3.11-slim

# Install system dependencies
RUN apt-get update && apt-get install -y \
    your-dependencies \
    && rm -rf /var/lib/apt/lists/*

# Install application dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . /app
WORKDIR /app

# Configure runtime
EXPOSE 8000
CMD ["python", "app.py"]
```

### 4. Configure docker-compose.yml

```yaml
version: "3.9"

services:
  app:
    build: .
    container_name: your-app
    restart: unless-stopped
    ports:
      - "${APP_PORT:-8000}:8000"
    volumes:
      - ./data:/data
      - ./output:/output
    environment:
      - ENV_VAR=${ENV_VAR}
    networks:
      - app-network

networks:
  app-network:
    driver: bridge
```

### 5. Add Makefile Automation

```makefile
.PHONY: help start stop logs

help:
	@echo "Available commands:"
	@echo "  make start  - Start services"
	@echo "  make stop   - Stop services"
	@echo "  make logs   - View logs"

start:
	docker-compose up -d

stop:
	docker-compose down

logs:
	docker-compose logs -f
```

### 6. Document Everything

- **README.md**: User-facing quick start
- **ARCHITECTURE.md**: Developer deep dive (this doc)
- **sample.env**: Configuration template with comments
- **Inline comments**: Complex Dockerfile/compose sections

---

## Troubleshooting Guide

### Common Issues

**1. Port Already in Use**
```bash
Error: port 8890 is already allocated
```
Solution: Change port in docker-compose.yml or stop conflicting service

**2. Volume Mount Permission Denied**
```bash
Error: cannot access /data: Permission denied
```
Solution: Check host directory permissions, ensure USER in Dockerfile matches

**3. Network Connectivity Issues**
```bash
Error: cannot connect to container
```
Solution: Check firewall, verify port mapping, inspect network with:
```bash
docker network inspect vast-network
```

**4. Container Crashes on Start**
```bash
Status: Restarting
```
Solution: Check logs for errors:
```bash
make logs
docker logs vast-jupyter
```

### Debug Commands

```bash
# Inspect container
docker inspect vast-jupyter

# Check network configuration
docker network inspect vast-network

# Execute shell in running container
docker exec -it vast-jupyter /bin/bash

# View resource usage
docker stats vast-jupyter

# Test port connectivity
curl http://localhost:8890

# Check volume mounts
docker inspect -f '{{ .Mounts }}' vast-jupyter
```

---

## Performance Considerations

### Container Resource Limits

**Add to docker-compose.yml for production**:
```yaml
services:
  app:
    # ... existing config ...
    deploy:
      resources:
        limits:
          cpus: '4.0'
          memory: 16G
        reservations:
          cpus: '2.0'
          memory: 8G
```

### Volume Performance

**Best Practices**:
- Use named volumes for databases (faster than bind mounts)
- Use bind mounts for development (easy file access)
- Use `:cached` or `:delegated` flags on macOS for performance
- Consider tmpfs for temporary high-IOPS workloads

```yaml
volumes:
  - /mnt/data:/data:ro,cached        # Read-only, cached
  - ./workspace:/workspace:delegated  # Write-heavy, delegated
  - type: tmpfs                       # In-memory temp
    target: /tmp
```

### Network Performance

- Use `host` network mode for maximum performance (loses isolation)
- Use macvlan for container IPs on physical network
- Default bridge is fine for most use cases

---

## Security Checklist

### Production Deployment

- [ ] **Authentication**: Enable Jupyter token/password
- [ ] **Network**: Bind to 127.0.0.1 or use firewall rules
- [ ] **TLS**: Use reverse proxy with HTTPS
- [ ] **Secrets**: Use Docker secrets or external vault
- [ ] **Updates**: Pin and regularly update base images
- [ ] **Scanning**: Run `docker scan` or Trivy on images
- [ ] **Least Privilege**: Run as non-root user (already done)
- [ ] **Read-Only**: Mount data volumes as `:ro` where possible
- [ ] **Network Policies**: Restrict inter-container communication
- [ ] **Logging**: Enable centralized logging and monitoring

### Example Hardened Configuration

```yaml
services:
  app:
    build: .
    restart: unless-stopped
    ports:
      - "127.0.0.1:8890:8888"  # Localhost only
    volumes:
      - ${LINUX_CLIENT_MOUNT}:/data:ro  # Read-only
      - ./jupyter-notebooks:/workspace
    networks:
      - vast-network
    security_opt:
      - no-new-privileges:true
    cap_drop:
      - ALL
    cap_add:
      - CHOWN
      - SETGID
      - SETUID
    read_only: true
    tmpfs:
      - /tmp
```

---

## Monitoring & Observability

### Health Checks

**Add to docker-compose.yml**:
```yaml
services:
  app:
    # ... existing config ...
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8888"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

### Logging

**View logs**:
```bash
make logs                    # Follow all logs
docker logs vast-jupyter    # View specific container
docker logs --since 10m     # Last 10 minutes
docker logs --tail 100      # Last 100 lines
```

**Configure log drivers**:
```yaml
services:
  app:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

---

## CI/CD Integration

### Example GitHub Actions Workflow

```yaml
name: Build and Test

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Build image
        run: docker-compose build

      - name: Start services
        run: docker-compose up -d

      - name: Wait for service
        run: |
          timeout 60 bash -c 'until curl -f http://localhost:8890; do sleep 2; done'

      - name: Run tests
        run: docker exec vast-jupyter pytest tests/

      - name: Cleanup
        run: docker-compose down
```

---

## Conclusion

This architecture demonstrates a production-ready pattern for containerized scientific applications with:

- **Modularity**: Easy to extend and modify
- **Reproducibility**: Version-controlled dependencies
- **Portability**: Runs anywhere Docker runs
- **Scalability**: Can add services and scale horizontally
- **Maintainability**: Clear structure and documentation

Use this as a template for your own projects, adapting the patterns to your specific needs.

---

## References

- [Docker Networking Overview](https://docs.docker.com/network/)
- [Docker Compose Specification](https://docs.docker.com/compose/compose-file/)
- [Jupyter Docker Stacks](https://jupyter-docker-stacks.readthedocs.io/)
- [VAST Data Documentation](https://support.vastdata.com/)
- [Best Practices for Writing Dockerfiles](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)

---

## Contributing

When extending this architecture, please:
1. Update this document with new patterns
2. Add comments to complex configurations
3. Update the troubleshooting section with solutions
4. Test changes in development before production
5. Document performance impacts

---

**Last Updated**: 2025-10-31
**Version**: 1.0
**Maintainer**: NGS Analysis Team
