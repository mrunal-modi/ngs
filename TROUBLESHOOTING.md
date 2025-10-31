# Troubleshooting Guide

## Config Files Visible in Jupyter

**Problem**: You see `config.yaml` and `secrets.yaml` files in Jupyter Lab at http://10.143.11.111:8890/lab

**Root Cause**: These are **physical files** in your NFS mount directory, left over from before the architecture restructure.

### Architecture (How It Should Work)

```
Docker Volume Mounts:
- NFS_MOUNT_PATH → /workspace           # Your notebooks directory
- backend/config.yaml → /etc/vast/config.yaml    # Config (outside workspace)
- backend/secrets.yaml → /etc/vast/secrets.yaml  # Secrets (outside workspace)
```

Jupyter Lab shows `/workspace` contents. Config files should be at `/etc/vast/` (not visible in Jupyter file browser).

### Diagnosis

On your server, check what's actually in the NFS mount:

```bash
# List files in the NFS mount
ls -la /mnt/mmodi/jupyter-notebooks/

# You should ONLY see:
# - *.ipynb files (your notebooks)
# - .ipynb_checkpoints/ (directory)

# You should NOT see:
# - config.yaml
# - secrets.yaml
# - config.py (this gets copied during build, not mounted)
```

### Fix

**Option 1: Clean NFS Mount (Recommended)**

```bash
cd /mnt/mmodi/jupyter-notebooks/

# Backup notebooks first (just in case)
cp *.ipynb ~/backup/

# Remove config files (these should be in backend/ folder, not here!)
rm -f config.yaml secrets.yaml config.py

# Verify cleanup
ls -la

# Restart containers
cd ~/vast-demo-stack
make run
```

**Option 2: Verify Container Mounts**

Check if the container is using the correct mounts:

```bash
# Inspect the running container
docker inspect vast-jupyter | grep -A 10 Mounts

# Should show:
# Source: /mnt/mmodi/jupyter-notebooks
# Destination: /workspace
#
# Source: .../backend/config.yaml
# Destination: /etc/vast/config.yaml
#
# Source: .../backend/secrets.yaml
# Destination: /etc/vast/secrets.yaml
```

**Option 3: Verify Inside Container**

```bash
# Shell into the container
docker exec -it vast-jupyter bash

# Check workspace (should only have notebooks)
ls -la /workspace/
# Expected: *.ipynb files, .ipynb_checkpoints/, config.py

# Check config location (should have yaml files)
ls -la /etc/vast/
# Expected: config.yaml, secrets.yaml

# Exit container
exit
```

### Prevention

To prevent this issue in the future:

1. **Never manually copy** `config.yaml` or `secrets.yaml` to the notebooks directory
2. **Keep configs in** `backend/` folder only
3. **NFS mount should only contain** notebooks (*.ipynb files)

### Common Mistakes

❌ **Wrong**: Copying config files to `/mnt/mmodi/jupyter-notebooks/`
```bash
cp backend/config.yaml /mnt/mmodi/jupyter-notebooks/  # DON'T DO THIS
```

✅ **Right**: Configs stay in `backend/`, get mounted by Docker
```bash
# Configs in backend/ folder
backend/config.yaml
backend/secrets.yaml

# Docker mounts them to /etc/vast/ (not /workspace)
```

## Still Having Issues?

1. Check if you're looking at the correct Jupyter instance:
   ```bash
   docker ps | grep jupyter
   ```

2. Verify the correct compose file is being used:
   ```bash
   cd ~/vast-demo-stack
   cat docker-compose.yml | grep -A 5 "jupyter:"
   ```

3. Check if old containers are still running:
   ```bash
   docker ps -a | grep vast
   ```

4. Full rebuild:
   ```bash
   make rebuild
   ```
