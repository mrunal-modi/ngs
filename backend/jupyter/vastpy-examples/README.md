# Jupyter Notebook Examples

This directory contains example notebooks that are included in the Jupyter container.

## Available Examples

- **00-setup-example.ipynb** - Example notebook showing how to connect to VAST and query data

## Using These Examples

These notebooks are located at `/home/jovyan/examples/` inside the Jupyter container.

To use them:

1. Access Jupyter at `http://<server-ip>:8888`
2. Navigate to the `examples/` folder in the file browser
3. Copy any example notebook to your workspace at `/workspace/`
4. Modify and run as needed

**Important:** Your workspace at `/workspace/` is mounted from the NFS storage configured in `backend/.env` (JUPYTER_WORKSPACE_PATH). Any notebooks you save in `/workspace/` will be persisted on the VAST NFS mount and accessible via both NFS and S3 protocols.

Notebooks in `/home/jovyan/examples/` are read-only templates included in the Docker image.
