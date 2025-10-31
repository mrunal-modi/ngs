#!/bin/bash
# Custom entrypoint for Jupyter container
# Copies example notebooks to NFS workspace before starting Jupyter

set -e

echo "🚀 Starting Jupyter container..."

# Copy example notebooks to NFS workspace
/usr/local/bin/copy-examples.sh

# Start Jupyter using the original entrypoint
exec start-notebook.sh "$@"
