#!/bin/bash
# Mount VAST NFS for Jupyter notebooks
# This script mounts the VAST view to enable multiprotocol access (NFS + S3)

set -e

# Load configuration
if [ -f .env ]; then
    export $(grep NFS_MOUNT_PATH .env | xargs)
fi

# Default mount path
NFS_MOUNT_PATH=${NFS_MOUNT_PATH:-/mnt/mmodi/jupyter-notebooks}

# VAST NFS server and export path (update these for your environment)
NFS_SERVER="172.200.204.100"
NFS_EXPORT="/mmodi/jupyter-notebooks"

# VAST-optimized NFS mount options
NFS_OPTIONS="vers=3,nconnect=32,remoteports=172.200.204.100-172.200.204.110,spread_reads,spread_writes,rdma"

echo "=== Mounting VAST NFS ==="
echo "Server: $NFS_SERVER:$NFS_EXPORT"
echo "Mount point: $NFS_MOUNT_PATH"
echo ""

# Check if already mounted
if mountpoint -q "$NFS_MOUNT_PATH" 2>/dev/null; then
    echo "✓ Already mounted at $NFS_MOUNT_PATH"
    df -h "$NFS_MOUNT_PATH" | tail -n 1
    exit 0
fi

# Create mount point if it doesn't exist
if [ ! -d "$NFS_MOUNT_PATH" ]; then
    echo "Creating mount point directory..."
    sudo mkdir -p "$NFS_MOUNT_PATH"
fi

# Mount the NFS export
echo "Mounting..."
sudo mount -t nfs -o "$NFS_OPTIONS" "$NFS_SERVER:$NFS_EXPORT" "$NFS_MOUNT_PATH"

echo "✓ Mount successful!"
df -h "$NFS_MOUNT_PATH" | tail -n 1
