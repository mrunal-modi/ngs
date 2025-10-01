# SBX-Optimized NGS Analysis with Jupyter

**Enabling the future of NGS with VAST-accelerated analysis**

Sequencing by Expansion (SBX) is shaping the future of NGS with unprecedented speed, accuracy, scalability and flexibility. This environment provides cutting-edge open-source analysis tools optimized for SBX data on VAST RDMA multi-path storage.

## Prerequisites

- Docker Desktop installed and running
- Git

## Quick Start

### 1. Clone the repository

```bash
git clone <repository-url>
cd ngs
```

### 2. Configure environment

Copy the sample environment file and edit it:

```bash
cp sample.env .env
```

Edit `.env` and set your data mount path:

```bash
# Linux client data mount path
LINUX_CLIENT_MOUNT=/mnt/mmodi/sbx
```

### 3. Start the service

```bash
make start
```

Access Jupyter at: http://localhost:8890

### 4. Run the SBX demo

Once Jupyter is running, open the **SBX_NGS_Analysis_Demo.ipynb** notebook to explore:
- BAM quality control and statistics
- Coverage analysis with mosdepth
- Variant calling workflows
- BAM to FASTQ conversion
- VAST RDMA performance benchmarks

## Available Commands

```bash
make help      # Show all available commands
make start     # Start services
make stop      # Stop services
make restart   # Restart services
make logs      # View service logs
make build     # Build/rebuild Docker image
make clean     # Stop and remove containers
make cleanup   # Full cleanup (containers, images, volumes)
make status    # Show container status
```

## Directory Structure

- `/data` - Mounted data directory (configured via `LINUX_CLIENT_MOUNT`)
- `/workspace` - Working directory, persisted to `./genome-reports` on host

## Installed Tools

**Bioinformatics:**
- samtools, bcftools (BAM/VCF manipulation)
- mosdepth (coverage analysis)
- gnuplot (visualization)

**Python Stack:**
- Core: numpy, pandas, matplotlib, seaborn, plotly
- Bioinformatics: pysam, biopython, scikit-bio
- Analysis: jupyter

## Demo Dataset

The included notebook works with GIAB (Genome in a Bottle) reference samples:
- 7 whole genome samples (HG001-HG007)
- ~50-60GB BAM files per sample
- Pre-aligned, analysis-ready
- Optimized for VAST RDMA storage access

## VAST Storage Optimization

This environment is optimized for **VAST Data RDMA multi-path** storage:
- 8 parallel NFS connections (`nconnect=8`)
- RDMA transport for ultra-low latency
- Multi-path I/O spreading across VIP pool
- Ideal for large-scale NGS datasets (50GB+ BAMs)

## Notes

- Jupyter runs with authentication disabled (demo-friendly)
- Reports saved in `/workspace` persist to `./genome-reports/` on your host machine
- Data directory is configurable via `.env` file
- All analysis results are saved locally and persist across container restarts
