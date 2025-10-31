#!/bin/bash
# Cleanup script for NFS mount directory
# Removes config files that shouldn't be in the notebooks directory

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if NFS_MOUNT_PATH is set
if [ -z "$NFS_MOUNT_PATH" ]; then
    # Try to load from .env
    if [ -f .env ]; then
        export $(grep NFS_MOUNT_PATH .env | xargs)
    fi
fi

# Default to /mnt/mmodi/jupyter-notebooks if not set
NFS_MOUNT_PATH=${NFS_MOUNT_PATH:-/mnt/mmodi/jupyter-notebooks}

echo -e "${YELLOW}=== NFS Mount Cleanup ===${NC}"
echo "Target directory: $NFS_MOUNT_PATH"
echo ""

# Check if directory exists
if [ ! -d "$NFS_MOUNT_PATH" ]; then
    echo -e "${RED}Error: Directory $NFS_MOUNT_PATH does not exist${NC}"
    exit 1
fi

# Check if it's mounted
if ! mountpoint -q "$NFS_MOUNT_PATH" 2>/dev/null; then
    echo -e "${YELLOW}Warning: $NFS_MOUNT_PATH is not a mount point${NC}"
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# List files to be removed
echo -e "${YELLOW}Files to be removed:${NC}"
FILES_TO_REMOVE=()

if [ -f "$NFS_MOUNT_PATH/config.yaml" ]; then
    echo "  - config.yaml"
    FILES_TO_REMOVE+=("config.yaml")
fi

if [ -f "$NFS_MOUNT_PATH/secrets.yaml" ]; then
    echo "  - secrets.yaml"
    FILES_TO_REMOVE+=("secrets.yaml")
fi

if [ -f "$NFS_MOUNT_PATH/config.py" ]; then
    echo "  - config.py (will be regenerated during container build)"
    FILES_TO_REMOVE+=("config.py")
fi

if [ ${#FILES_TO_REMOVE[@]} -eq 0 ]; then
    echo -e "${GREEN}No config files found in NFS mount. Directory is clean!${NC}"
    echo ""
    echo "Current contents:"
    ls -lh "$NFS_MOUNT_PATH"
    exit 0
fi

echo ""
echo -e "${YELLOW}These files should NOT be in the notebooks directory.${NC}"
echo "They will be mounted from backend/ folder instead."
echo ""

# Backup option
read -p "Create backup before deletion? (Y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then
    BACKUP_DIR="$HOME/vast-demo-stack-backup-$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$BACKUP_DIR"

    for file in "${FILES_TO_REMOVE[@]}"; do
        if [ -f "$NFS_MOUNT_PATH/$file" ]; then
            cp "$NFS_MOUNT_PATH/$file" "$BACKUP_DIR/"
        fi
    done

    echo -e "${GREEN}Backup created at: $BACKUP_DIR${NC}"
fi

# Confirm deletion
echo ""
read -p "Proceed with deletion? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Aborted."
    exit 0
fi

# Remove files
for file in "${FILES_TO_REMOVE[@]}"; do
    if [ -f "$NFS_MOUNT_PATH/$file" ]; then
        rm -f "$NFS_MOUNT_PATH/$file"
        echo -e "${GREEN}✓ Removed $file${NC}"
    fi
done

echo ""
echo -e "${GREEN}Cleanup complete!${NC}"
echo ""
echo "Remaining files in $NFS_MOUNT_PATH:"
ls -lh "$NFS_MOUNT_PATH"

echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Restart containers: cd ~/vast-demo-stack && make run"
echo "2. Check Jupyter Lab - config files should no longer appear"
echo "3. Config will be accessible via Python: from config import config"
