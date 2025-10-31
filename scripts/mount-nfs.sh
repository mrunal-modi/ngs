#!/bin/bash
#
# Mount VAST NFS for Jupyter notebooks
#
# This script mounts the VAST view to enable multiprotocol access (NFS + S3)
#
# Configuration (reads from backend/config.yaml):
#   - nfs.server: VAST NFS server IP
#   - nfs.export_path: NFS export path
#   - nfs.mount_options: NFS mount options
#   - jupyter.workspace_path: Local mount point (from backend/.env)
#
# Usage:
#   ./scripts/mount-nfs.sh
#

set -e

# Simple YAML parser function
parse_yaml() {
    local file=$1
    local key=$2
    # Extract value for a key, handling quotes and whitespace
    grep "^[[:space:]]*${key}:" "$file" | head -n 1 | sed 's/^[[:space:]]*[^:]*:[[:space:]]*//' | sed 's/[[:space:]]*#.*//' | tr -d '"' | tr -d "'"
}

# Load environment from backend/.env if it exists
if [ -f "backend/.env" ]; then
    set -a
    source <(grep -v '^#' backend/.env | grep -v '^$' | sed 's/#.*//')
    set +a
fi

# Load NFS configuration from config.yaml if it exists
if [ -f "backend/config.yaml" ]; then
    # Extract NFS configuration from nfs section
    if [ -z "$NFS_SERVER" ]; then
        NFS_SERVER=$(parse_yaml "backend/config.yaml" "server")
    fi
    if [ -z "$NFS_EXPORT" ]; then
        NFS_EXPORT=$(parse_yaml "backend/config.yaml" "export_path")
    fi
    if [ -z "$NFS_OPTIONS" ]; then
        NFS_OPTIONS=$(parse_yaml "backend/config.yaml" "mount_options")
    fi
fi

# Configuration with defaults (only used if not in config.yaml)
MOUNT_PATH="${JUPYTER_WORKSPACE_PATH:-/mnt/mmodi/jupyter-notebooks}"
NFS_SERVER="${NFS_SERVER:-172.200.204.100}"
NFS_EXPORT="${NFS_EXPORT:-/mmodi/jupyter-notebooks}"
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
