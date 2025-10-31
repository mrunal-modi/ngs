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

# Simple YAML parser function
parse_yaml() {
    local file=$1
    local key=$2
    grep "^[[:space:]]*${key}:" "$file" | head -n 1 | sed 's/^[[:space:]]*[^:]*:[[:space:]]*//' | sed 's/[[:space:]]*#.*//' | tr -d '"' | tr -d "'"
}

# Load configuration from config.yaml
if [ -f "backend/config.yaml" ]; then
    WORKSPACE_PATH=$(parse_yaml "backend/config.yaml" "workspace_path")
fi

# Fallback to defaults if not in config
WORKSPACE_PATH="${WORKSPACE_PATH:-./jupyter-notebooks}"

# Auto-detect UID/GID from NFS mount if it exists
if [ -d "$WORKSPACE_PATH" ] && [ "$WORKSPACE_PATH" != "./jupyter-notebooks" ]; then
    # Get current ownership of NFS mount
    CURRENT_UID=$(stat -c '%u' "$WORKSPACE_PATH" 2>/dev/null || stat -f '%u' "$WORKSPACE_PATH" 2>/dev/null || echo "1001")
    CURRENT_GID=$(stat -c '%g' "$WORKSPACE_PATH" 2>/dev/null || stat -f '%g' "$WORKSPACE_PATH" 2>/dev/null || echo "100")

    # Use current ownership as target (NFS is already owned by the right user)
    TARGET_UID="$CURRENT_UID"
    TARGET_GID="$CURRENT_GID"
else
    # Default for local development
    TARGET_UID="1001"
    TARGET_GID="100"
fi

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
