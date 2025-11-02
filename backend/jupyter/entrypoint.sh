#!/bin/bash
# Custom entrypoint for Jupyter container
# Copies example notebooks to NFS workspace before starting Jupyter

set -e

echo "🚀 Starting Jupyter container..."

# Create IPython startup directory if it doesn't exist
mkdir -p /home/jovyan/.ipython/profile_default/startup

# Copy SQL Magic auto-configuration script to IPython startup
# This ensures SQL Magic is configured correctly in all notebooks
if [ -f /home/jovyan/ipython_startup.py ]; then
    cp /home/jovyan/ipython_startup.py /home/jovyan/.ipython/profile_default/startup/00-sql-magic.py
    echo "✅ SQL Magic auto-configuration installed"
fi

# Copy example notebooks to NFS workspace
/usr/local/bin/copy-examples.sh

# Start Jupyter using the original entrypoint
exec start-notebook.sh "$@"
