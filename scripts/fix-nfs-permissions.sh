#!/bin/bash
#
# Fix NFS mount permissions to match container user
#
# This script sets the ownership of the NFS mount directory to match
# the user/group that the container runs as.
#
# Configuration:
#   - JUPYTER_WORKSPACE_PATH: Path to NFS mount (from .env)
#   - JUPYTER_UID: User ID for container (from .env)
#   - JUPYTER_GID: Group ID for container (from .env)
#
# Usage:
#   ./scripts/fix-nfs-permissions.sh
#

set -e

# Load environment from backend/.env if it exists
if [ -f "backend/.env" ]; then
    set -a
    source <(grep -v '^#' backend/.env | grep -v '^$' | sed 's/#.*//')
    set +a
fi

# Configuration with defaults
WORKSPACE_PATH="${JUPYTER_WORKSPACE_PATH:-./jupyter-notebooks}"
TARGET_UID="${JUPYTER_UID:-1001}"
TARGET_GID="${JUPYTER_GID:-100}"

# Skip if using local directory
if [ "$WORKSPACE_PATH" = "./jupyter-notebooks" ]; then
    echo "ℹ️  Using local workspace, skipping NFS permission fix"
    exit 0
fi

# Check if directory exists
if [ ! -d "$WORKSPACE_PATH" ]; then
    echo "⚠️  Workspace directory not found: $WORKSPACE_PATH"
    exit 0
fi

echo ""
echo "=== Fixing NFS Permissions ==="
echo "Path: $WORKSPACE_PATH"
echo "Target ownership: $TARGET_UID:$TARGET_GID"

# Check current ownership
CURRENT_OWNER=$(ls -ldn "$WORKSPACE_PATH" | awk '{print $3":"$4}')
echo "Current ownership: $CURRENT_OWNER"

# Fix permissions if needed
if [ "$CURRENT_OWNER" != "$TARGET_UID:$TARGET_GID" ]; then
    echo "Updating ownership..."
    if sudo chown -R "$TARGET_UID:$TARGET_GID" "$WORKSPACE_PATH"; then
        echo "✓ Permissions fixed successfully"
    else
        echo "⚠️  Failed to fix permissions"
        echo "   Please run manually: sudo chown -R $TARGET_UID:$TARGET_GID $WORKSPACE_PATH"
        exit 1
    fi
else
    echo "✓ Permissions already correct"
fi
