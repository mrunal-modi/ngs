#!/bin/bash
#
# Copy example notebooks from container to workspace
#
# This script copies example notebooks from the Jupyter container's
# /home/jovyan/examples/ directory to the workspace, but only if they
# don't already exist (won't overwrite user modifications).
#
# Configuration:
#   - JUPYTER_CONTAINER_NAME: Container name (from .env)
#   - JUPYTER_WORKSPACE_PATH: Path to workspace (from .env)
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
CONTAINER_NAME="${JUPYTER_CONTAINER_NAME:-vast-jupyter}"
WORKSPACE_PATH="${JUPYTER_WORKSPACE_PATH:-./jupyter-notebooks}"
EXAMPLE_FILE="00-setup-example.ipynb"

# Skip if using local directory (examples are already in the repo)
if [ "$WORKSPACE_PATH" = "./jupyter-notebooks" ]; then
    echo "ℹ️  Using local workspace, skipping example copy"
    exit 0
fi

# Check if workspace directory exists
if [ ! -d "$WORKSPACE_PATH" ]; then
    echo "⚠️  Workspace directory not found: $WORKSPACE_PATH"
    exit 0
fi

# Check if example already exists
if [ -f "$WORKSPACE_PATH/$EXAMPLE_FILE" ]; then
    echo "ℹ️  Example notebooks already exist in workspace"
    exit 0
fi

# Check if container is running
if ! docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "⚠️  Container $CONTAINER_NAME is not running, skipping example copy"
    exit 0
fi

echo ""
echo "=== Copying Example Notebooks ==="
echo "From: $CONTAINER_NAME:/home/jovyan/examples/"
echo "To:   $WORKSPACE_PATH/"

# Copy examples from container to workspace
if docker exec "$CONTAINER_NAME" cp -r /home/jovyan/examples/. /workspace/ 2>/dev/null; then
    echo "✓ Example notebooks copied successfully"
else
    echo "⚠️  Could not copy examples - check container and permissions"
    exit 1
fi
