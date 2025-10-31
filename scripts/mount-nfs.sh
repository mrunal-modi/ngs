#!/bin/bash
#
# Mount VAST NFS for Jupyter notebooks
#
# This script mounts the VAST view to enable multiprotocol access (NFS + S3)
#
# Configuration (via backend/.env or backend/config.yaml):
#   - JUPYTER_WORKSPACE_PATH: Local mount point
#   - NFS_SERVER: VAST NFS server IP (from config.yaml: vast.nfs_ip)
#   - NFS_EXPORT: NFS export path (from config.yaml: jupyter.workspace_path on VAST)
#
# Usage:
#   ./scripts/mount-nfs.sh
#

set -e

# Load environment from backend/.env if it exists
if [ -f "backend/.env" ]; then
    export $(grep -v '^#' backend/.env | xargs)
fi

# Load NFS configuration from config.yaml if it exists
if [ -f "backend/config.yaml" ]; then
    # Extract NFS server from config.yaml (vast.nfs_ip)
    if [ -z "$NFS_SERVER" ]; then
        NFS_SERVER=$(grep -A 5 "^vast:" backend/config.yaml | grep "nfs_ip:" | awk '{print $2}' | tr -d '"' | tr -d "'")
    fi
    # Extract NFS export path from config.yaml (jupyter.workspace_path)
    if [ -z "$NFS_EXPORT" ]; then
        NFS_EXPORT=$(grep -A 5 "^jupyter:" backend/config.yaml | grep "workspace_path:" | awk '{print $2}' | tr -d '"' | tr -d "'")
    fi
fi

# Configuration with defaults
MOUNT_PATH="${JUPYTER_WORKSPACE_PATH:-/mnt/mmodi/jupyter-notebooks}"
NFS_SERVER="${NFS_SERVER:-172.200.204.100}"
NFS_EXPORT="${NFS_EXPORT:-/mmodi/jupyter-notebooks}"

# VAST-optimized NFS mount options
# These options are optimized for VAST performance:
#   - vers=3: NFS version 3
#   - nconnect=32: Multiple TCP connections for parallel I/O
#   - remoteports: VAST data path port range
#   - spread_reads/writes: VAST-specific for load balancing
#   - rdma: RDMA support if available
NFS_OPTIONS="${NFS_OPTIONS:-vers=3,nconnect=32,remoteports=172.200.204.100-172.200.204.110,spread_reads,spread_writes,rdma}"

echo ""
echo "=== Mounting VAST NFS ==="
echo "Server:      $NFS_SERVER:$NFS_EXPORT"
echo "Mount point: $MOUNT_PATH"
echo "Options:     $NFS_OPTIONS"
echo ""

# Check if already mounted
if mountpoint -q "$MOUNT_PATH" 2>/dev/null; then
    echo "✓ Already mounted at $MOUNT_PATH"
    df -h "$MOUNT_PATH" | tail -n 1
    exit 0
fi

# Create mount point if it doesn't exist
if [ ! -d "$MOUNT_PATH" ]; then
    echo "Creating mount point directory..."
    sudo mkdir -p "$MOUNT_PATH"
fi

# Mount the NFS export
echo "Mounting..."
if sudo mount -t nfs -o "$NFS_OPTIONS" "$NFS_SERVER:$NFS_EXPORT" "$MOUNT_PATH"; then
    echo "✓ Mount successful!"
    df -h "$MOUNT_PATH" | tail -n 1
else
    echo "⚠️  Mount failed!"
    echo "   Check NFS_SERVER and NFS_EXPORT in backend/config.yaml"
    exit 1
fi
