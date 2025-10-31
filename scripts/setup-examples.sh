#!/bin/bash
#
# Copy example notebooks to NFS workspace
#
# This script copies example notebooks from the source directory
# directly to the NFS workspace BEFORE Docker starts.
# Much simpler than copying from container!
#
# Configuration:
#   - JUPYTER_WORKSPACE_PATH: Path to workspace (from .env)
#   - JUPYTER_UID/GID: Ownership for copied files
#
# Usage:
#   ./scripts/setup-examples.sh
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

# Configuration with defaults
WORKSPACE_PATH="${WORKSPACE_PATH:-./jupyter-notebooks}"
EXAMPLES_SOURCE="backend/jupyter/examples"

# Auto-detect UID/GID from NFS mount
if [ -d "$WORKSPACE_PATH" ] && [ "$WORKSPACE_PATH" != "./jupyter-notebooks" ]; then
    TARGET_UID=$(stat -c '%u' "$WORKSPACE_PATH" 2>/dev/null || stat -f '%u' "$WORKSPACE_PATH" 2>/dev/null || echo "1001")
    TARGET_GID=$(stat -c '%g' "$WORKSPACE_PATH" 2>/dev/null || stat -f '%g' "$WORKSPACE_PATH" 2>/dev/null || echo "100")
else
    TARGET_UID="1001"
    TARGET_GID="100"
fi

# Skip if using local directory
if [ "$WORKSPACE_PATH" = "./jupyter-notebooks" ]; then
    echo "ℹ️  Using local workspace, examples already accessible"
    exit 0
fi

# Check if workspace directory exists
if [ ! -d "$WORKSPACE_PATH" ]; then
    echo "ℹ️  Workspace directory not found: $WORKSPACE_PATH"
    echo "   This is expected on your local machine (NFS only exists on server)"
    exit 0
fi

# Check if examples already exist
if ls "$WORKSPACE_PATH"/*.ipynb >/dev/null 2>&1; then
    echo "ℹ️  Notebooks already exist in workspace"
    exit 0
fi

# Check if examples source exists
if [ ! -d "$EXAMPLES_SOURCE" ]; then
    echo "⚠️  Examples source not found: $EXAMPLES_SOURCE"
    exit 0
fi

echo ""
echo "=== Copying Example Notebooks ==="
echo "From: $EXAMPLES_SOURCE/"
echo "To:   $WORKSPACE_PATH/"

# Copy examples to workspace (use sudo since NFS directory owned by different user)
if sudo cp "$EXAMPLES_SOURCE"/*.ipynb "$WORKSPACE_PATH/" 2>/dev/null; then
    # Fix ownership to match NFS mount owner
    sudo chown "$TARGET_UID:$TARGET_GID" "$WORKSPACE_PATH"/*.ipynb 2>/dev/null || true

    echo "✓ Example notebooks copied successfully"
    ls -lh "$WORKSPACE_PATH"/*.ipynb
else
    echo "ℹ️  Could not copy examples to NFS"
    echo "   Examples are still available in Jupyter container at /home/jovyan/examples/"
    exit 0
fi
