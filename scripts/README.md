# Deployment Scripts

This directory contains generic, reusable scripts for deploying and managing the VAST demo stack.

## Configuration

All scripts read configuration from `backend/.env` file. You can customize behavior by editing `backend/.env`:

```bash
# Example backend/.env
JUPYTER_WORKSPACE_PATH=/mnt/your-user/jupyter-notebooks
JUPYTER_UID=5225
JUPYTER_GID=2000
NFS_SERVER=172.200.204.100
NFS_EXPORT=/your-user/jupyter-notebooks
```

## Available Scripts

### NFS Management

- **`mount-nfs.sh`** - Mount VAST NFS for Jupyter workspace
  - Reads config from `backend/.env` and `backend/config.yaml`
  - Creates mount point if needed
  - Uses VAST-optimized mount options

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
- `fix-jupyter-mounts.sh` - Troubleshoot Jupyter mount issues
- `diagnose-jupyter-config.sh` - Diagnose configuration problems
- `cleanup-nfs-mount.sh` - Clean up stray config files

## Making Scripts Work for Your Environment

1. Copy `backend/sample.env` to `backend/.env`
2. Edit `backend/.env` with your paths and IDs:
   ```bash
   JUPYTER_WORKSPACE_PATH=/mnt/YOUR_USER/jupyter-notebooks
   JUPYTER_UID=YOUR_UID  # Run: id -u
   JUPYTER_GID=YOUR_GID  # Run: id -g
   ```
3. Copy `backend/config.sample.yaml` to `backend/config.yaml`
4. Edit `backend/config.yaml` with your VAST environment:
   ```yaml
   vast:
     nfs_ip: "YOUR_VAST_IP"
   jupyter:
     workspace_path: "/YOUR_USER/jupyter-notebooks"
   ```
5. Run `make run` and everything should work!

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
