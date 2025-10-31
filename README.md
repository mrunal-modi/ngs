# VAST Demo Stack - Jupyter Analysis Environment

**High-performance data analysis with VAST RDMA storage**

This is a containerized Jupyter environment optimized for working with large datasets on VAST RDMA multi-path storage. It provides a flexible, cloneable template for deploying multiple analysis environments that share the same data source while maintaining isolation and independent lifecycles.

## Prerequisites

- Docker Desktop installed and running
- Git

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/mrunal-modi/vast-demo-stack.git
cd vast-demo-stack
```

### 2. Configure environment

Copy the sample environment file and edit it:

```bash
cp sample.env .env
```

Edit `.env` and configure your settings:

```bash
# Container Configuration
CONTAINER_NAME=vast-jupyter    # Unique name for this instance
NETWORK_NAME=vast-network      # Network name (can be shared across clones)
JUPYTER_PORT=8890              # External port for Jupyter access

# Linux server data mount path
LINUX_CLIENT_MOUNT=/mnt/mmodi/sbx
```

**Multiple Deployments**: To run multiple instances, clone this repo to different directories and configure each with unique `CONTAINER_NAME` and `JUPYTER_PORT`. They can share the same `NETWORK_NAME` to enable inter-container communication.

### 3. Start the service

```bash
make start
```

Access Jupyter at: http://localhost:8890

### 4. Start analyzing

Once Jupyter is running, you can:
- Create notebooks in the `/workspace` directory (persisted to `./jupyter-notebooks/`)
- Access your data from the `/data` directory (mounted from VAST storage)
- Install additional packages as needed
- Run analysis pipelines and save results

## Available Commands

```bash
make help          # Show all available commands
make start         # Start services (validates .env first)
make stop          # Stop services
make restart       # Restart services
make logs          # View service logs
make build         # Build/rebuild Docker image
make clean         # Stop and remove containers
make cleanup       # Full cleanup (containers, images, volumes)
make status        # Show container status
make shell         # Open bash shell in running container
make exec CMD=...  # Execute command in container
make config-check  # Verify configuration
```

## Directory Structure

- `/data` - Mounted data directory (configured via `LINUX_CLIENT_MOUNT`)
- `/workspace` - Working directory, persisted to `./jupyter-notebooks` on host

## Installed Tools

**System Tools:**
- samtools, bcftools (bioinformatics file manipulation)
- mosdepth (coverage analysis)
- gnuplot (visualization)

**Python Stack:**
- Core: numpy, pandas, matplotlib, seaborn, plotly
- Scientific: pysam, biopython, scikit-bio
- Interactive: jupyter

**Customization:**
You can easily extend this by modifying the [Dockerfile](Dockerfile) to add your own tools and dependencies.

## VAST Storage Optimization

This environment is optimized for **VAST Data RDMA multi-path** storage:
- 8 parallel NFS connections (`nconnect=8`)
- RDMA transport for ultra-low latency
- Multi-path I/O spreading across VIP pool
- Ideal for large-scale datasets (50GB+ files)
- High IOPS and throughput for data-intensive workloads

## Notes

- Jupyter runs with authentication disabled (demo-friendly)
- Notebooks saved in `/workspace` persist to `./jupyter-notebooks/` on your host machine
- Data directory is configurable via `.env` file
- All analysis results are saved locally and persist across container restarts
- Multiple clones of this repo can run simultaneously with different `.env` configurations
