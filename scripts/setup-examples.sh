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

# Load environment from backend/.env if it exists
if [ -f "backend/.env" ]; then
    set -a
    source <(grep -v '^#' backend/.env | grep -v '^$' | sed 's/#.*//')
    set +a
fi

# Configuration with defaults
WORKSPACE_PATH="${JUPYTER_WORKSPACE_PATH:-./jupyter-notebooks}"
EXAMPLES_SOURCE="backend/jupyter/examples"
TARGET_UID="${JUPYTER_UID:-1001}"
TARGET_GID="${JUPYTER_GID:-100}"

# Skip if using local directory
if [ "$WORKSPACE_PATH" = "./jupyter-notebooks" ]; then
    echo "ℹ️  Using local workspace, examples already accessible"
    exit 0
fi

# Check if workspace directory exists
if [ ! -d "$WORKSPACE_PATH" ]; then
    echo "⚠️  Workspace directory not found: $WORKSPACE_PATH"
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

# Copy examples to workspace (use sudo if needed for NFS)
if cp "$EXAMPLES_SOURCE"/*.ipynb "$WORKSPACE_PATH/" 2>/dev/null || \
   sudo cp "$EXAMPLES_SOURCE"/*.ipynb "$WORKSPACE_PATH/" 2>/dev/null; then

    # Fix ownership
    sudo chown "$TARGET_UID:$TARGET_GID" "$WORKSPACE_PATH"/*.ipynb 2>/dev/null || true

    echo "✓ Example notebooks copied successfully"
    ls -lh "$WORKSPACE_PATH"/*.ipynb
else
    echo "⚠️  Could not copy examples"
    echo "   Check permissions on $WORKSPACE_PATH"
    exit 1
fi
