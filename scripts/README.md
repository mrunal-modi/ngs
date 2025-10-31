# Deployment Scripts

This directory contains generic, reusable scripts for deploying and managing the VAST demo stack.

## Configuration

Scripts read configuration from two sources:

1. **`backend/config.yaml`** - Primary configuration (NFS server, paths, options)
2. **`backend/.env`** - Docker orchestration (container user IDs, ports)

### Example backend/config.yaml

```yaml
# NFS Mount Configuration
nfs:
  server: "172.200.204.100"                    # VAST NFS server IP
  export_path: "/your-user/jupyter-notebooks"  # NFS export path
  mount_options: "vers=3,nconnect=32,..."      # NFS mount options

# Jupyter Configuration
jupyter:
  workspace_path: "/mnt/your-user/jupyter-notebooks"  # Local mount point
```

### Example backend/.env

```bash
# Container user/group (must match NFS mount ownership)
JUPYTER_UID=5225
JUPYTER_GID=2000
JUPYTER_WORKSPACE_PATH=/mnt/your-user/jupyter-notebooks
```

## Available Scripts

### NFS Management

- **`mount-nfs.sh`** - Mount VAST NFS for Jupyter workspace
  - Reads NFS server, export path, and mount options from `backend/config.yaml`
  - Reads local mount point from `backend/.env` (JUPYTER_WORKSPACE_PATH)
  - Creates mount point if needed
  - Uses VAST-optimized mount options from config

- **`umount-nfs.sh`** - Unmount VAST NFS
  - Safely unmounts the NFS directory
  - Checks for processes using the mount

- **`fix-nfs-permissions.sh`** - Fix NFS ownership to match container user
  - Sets ownership to `JUPYTER_UID:JUPYTER_GID`
  - Required for Jupyter to create/edit notebooks
  - Automatically called by `make run`

### Jupyter Setup

- **`setup-examples.sh`** - Copy example notebooks to workspace
  - Copies from container's `/home/jovyan/examples/` to `/workspace`
  - Only copies if files don't already exist (won't overwrite)
  - Automatically called by `make run`

## Usage

These scripts are typically called via Makefile targets:

```bash
# Mount NFS
make mount-nfs

# Fix permissions
make fix-nfs-permissions

# Setup examples
make setup-examples

# Or run everything at once
make run
```

You can also run scripts directly:

```bash
./scripts/mount-nfs.sh
./scripts/fix-nfs-permissions.sh
./scripts/setup-examples.sh
```

## Backend-Specific Scripts

Scripts specific to backend services (not generic deployment) are in `backend/scripts/`:

- `load-secrets.sh` - Load secrets into backend containers

**Note:** Old troubleshooting scripts (`fix-jupyter-mounts.sh`, `diagnose-jupyter-config.sh`, `cleanup-nfs-mount.sh`) have been replaced by the comprehensive `check-jupyter-setup.sh` script above.

## Making Scripts Work for Your Environment

1. **Copy and edit config.yaml** (primary configuration):
   ```bash
   cp backend/config.sample.yaml backend/config.yaml
   nano backend/config.yaml
   ```
   Update the NFS section:
   ```yaml
   nfs:
     server: "YOUR_VAST_NFS_IP"              # Your VAST data path VIP
     export_path: "/YOUR_USER/jupyter-notebooks"

   jupyter:
     workspace_path: "/mnt/YOUR_USER/jupyter-notebooks"
   ```

2. **Copy and edit .env** (Docker orchestration):
   ```bash
   cp backend/sample.env backend/.env
   nano backend/.env
   ```
   Update user IDs to match NFS ownership:
   ```bash
   JUPYTER_WORKSPACE_PATH=/mnt/YOUR_USER/jupyter-notebooks
   JUPYTER_UID=YOUR_UID  # Run: id -u
   JUPYTER_GID=YOUR_GID  # Run: id -g
   ```

3. **Copy secrets.yaml**:
   ```bash
   cp backend/secrets.sample.yaml backend/secrets.yaml
   nano backend/secrets.yaml
   ```

4. **Run and enjoy**:
   ```bash
   make run
   ```

Everything is now configured from `backend/config.yaml` - one central source of truth!

## Troubleshooting

If you see permission errors:
```bash
make fix-nfs-permissions
```

If NFS mount fails:
```bash
# Check your .env configuration
cat backend/.env

# Try mounting manually
./scripts/mount-nfs.sh

# Diagnose issues
make diagnose
```
