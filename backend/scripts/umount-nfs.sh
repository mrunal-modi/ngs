#!/bin/bash
# Unmount VAST NFS
# Safely unmounts the VAST NFS share

set -e

# Load configuration
if [ -f .env ]; then
    export $(grep NFS_MOUNT_PATH .env | xargs)
fi

# Default mount path
NFS_MOUNT_PATH=${NFS_MOUNT_PATH:-/mnt/mmodi/jupyter-notebooks}

echo "=== Unmounting VAST NFS ==="
echo "Mount point: $NFS_MOUNT_PATH"
echo ""

# Check if mounted
if ! mountpoint -q "$NFS_MOUNT_PATH" 2>/dev/null; then
    echo "ℹ️  Not currently mounted"
    exit 0
fi

# Unmount
echo "Unmounting..."
sudo umount "$NFS_MOUNT_PATH"

echo "✓ Unmount successful!"
