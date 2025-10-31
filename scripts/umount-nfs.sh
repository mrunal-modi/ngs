#!/bin/bash
#
# Unmount VAST NFS
#
# This script safely unmounts the VAST NFS mount.
#
# Configuration:
#   - JUPYTER_WORKSPACE_PATH: Mount point to unmount (from .env)
#
# Usage:
#   ./scripts/umount-nfs.sh
#

set -e

# Simple YAML parser function
parse_yaml() {
    local file=$1
    local key=$2
    grep "^[[:space:]]*${key}:" "$file" | head -n 1 | sed 's/^[[:space:]]*[^:]*:[[:space:]]*//' | sed 's/[[:space:]]*#.*//' | tr -d '"' | tr -d "'"
}

# Load configuration from config.yaml
if [ -f "backend/config.yaml" ]; then
    MOUNT_PATH=$(parse_yaml "backend/config.yaml" "workspace_path")
fi

# Configuration with defaults
MOUNT_PATH="${MOUNT_PATH:-/mnt/mmodi/jupyter-notebooks}"

echo ""
echo "=== Unmounting NFS ==="
echo "Mount point: $MOUNT_PATH"
echo ""

# Check if mounted
if ! mountpoint -q "$MOUNT_PATH" 2>/dev/null; then
    echo "ℹ️  Not mounted at $MOUNT_PATH"
    exit 0
fi

# Unmount
echo "Unmounting..."
if sudo umount "$MOUNT_PATH"; then
    echo "✓ Unmounted successfully"
else
    echo "⚠️  Unmount failed!"
    echo "   Check if any processes are using the mount:"
    echo "   sudo lsof +f -- $MOUNT_PATH"
    exit 1
fi
