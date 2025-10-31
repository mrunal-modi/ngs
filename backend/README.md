# VAST Demo Stack - Deployment Guide

**This folder contains SERVER-SIDE components only.**

Run these commands on your Linux server (via SSH), not on your laptop.

## What's in this folder

```
deployment/
├── backend/              # FastAPI + Jupyter containers
├── docker-compose.yml    # Container orchestration
├── Makefile              # Deployment commands
├── scripts/              # Setup and troubleshooting scripts
├── sample.env            # Environment template
└── README.md             # This file
```

## Quick Start (Server)

### 1. Configure Environment

```bash
cd deployment
cp sample.env .env
# Edit .env with your settings
```

### 2. Configure VAST Credentials

```bash
cp backend/config.yaml.sample backend/config.yaml
cp backend/secrets.yaml.sample backend/secrets.yaml
# Edit both files with your VAST cluster details
```

### 3. Mount NFS (if using multiprotocol)

```bash
sudo mount -t nfs \
  -o vers=3,nconnect=32,remoteports=172.200.204.100-172.200.204.110,spread_reads,spread_writes,rdma \
  172.200.204.100:/mmodi/jupyter-notebooks \
  /mnt/mmodi/jupyter-notebooks
```

### 4. Start Services

```bash
make run
```

## Common Commands

```bash
make run          # Start all containers
make stop         # Stop containers
make rebuild      # Rebuild and restart
make logs         # View logs
make config-check # Verify configuration
```

## Troubleshooting

If config files appear in Jupyter Lab:
```bash
./scripts/fix-jupyter-mounts.sh
```

## Architecture

See main README.md in repository root for full architecture documentation.

## Frontend Development

The frontend runs on your laptop, not the server.
See `../frontend/README.md` for frontend setup.
