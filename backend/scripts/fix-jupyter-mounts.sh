#!/bin/bash
# Fix script for Jupyter config files visibility issue
#
# USE THIS SCRIPT WHEN:
# 1. Initial setup - First time configuring NFS mount
# 2. Config files appear in Jupyter Lab (they shouldn't!)
# 3. Switching from local storage to NFS mount
# 4. After accidentally creating ./jupyter-notebooks directory
#
# NORMAL USAGE (after setup):
# - Just use: make run, make stop, make rebuild
# - Makefile will warn if issues are detected
#
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${YELLOW}=== Fixing Jupyter Mount Configuration ===${NC}"
echo ""

# Step 1: Check .env file
echo "Step 1: Checking .env configuration..."
if [ ! -f .env ]; then
    echo -e "${YELLOW}.env not found, copying from sample.env...${NC}"
    cp sample.env .env
    echo -e "${GREEN}✓ Created .env${NC}"
fi

# Ensure NFS_MOUNT_PATH is set and uncommented
if grep -q "^#.*NFS_MOUNT_PATH" .env; then
    echo -e "${YELLOW}Uncommenting NFS_MOUNT_PATH in .env...${NC}"
    sed -i 's/^#.*NFS_MOUNT_PATH=/NFS_MOUNT_PATH=/' .env
fi

if ! grep -q "^NFS_MOUNT_PATH=" .env; then
    echo -e "${YELLOW}Adding NFS_MOUNT_PATH to .env...${NC}"
    echo "NFS_MOUNT_PATH=/mnt/mmodi/jupyter-notebooks" >> .env
fi

echo -e "${GREEN}✓ NFS_MOUNT_PATH configured${NC}"
grep NFS_MOUNT_PATH .env
echo ""

# Step 2: Remove local jupyter-notebooks directory (we use NFS mount instead)
echo "Step 2: Checking local ./jupyter-notebooks directory..."
if [ -d ./jupyter-notebooks ]; then
    echo -e "${YELLOW}Found local ./jupyter-notebooks directory${NC}"
    echo "Contents:"
    ls -la ./jupyter-notebooks/
    echo ""
    echo -e "${YELLOW}This directory should NOT exist - notebooks are stored on NFS mount.${NC}"
    echo "Multiprotocol architecture: NFS mount = S3 bucket (same data)"
    echo ""
    read -p "Remove entire ./jupyter-notebooks directory? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        # Try without sudo first
        if rm -rf ./jupyter-notebooks 2>/dev/null; then
            echo -e "${GREEN}✓ Removed local directory${NC}"
        else
            echo -e "${YELLOW}Need sudo to remove files owned by root...${NC}"
            sudo rm -rf ./jupyter-notebooks
            echo -e "${GREEN}✓ Removed local directory (with sudo)${NC}"
        fi
    fi
else
    echo -e "${GREEN}✓ Local jupyter-notebooks directory doesn't exist (correct - using NFS)${NC}"
fi
echo ""

# Step 3: Stop containers
echo "Step 3: Stopping containers..."
docker-compose --profile all down
echo -e "${GREEN}✓ Containers stopped${NC}"
echo ""

# Step 4: Rebuild containers
echo "Step 4: Rebuilding containers with correct mounts..."
docker-compose --profile backend build
echo -e "${GREEN}✓ Containers rebuilt${NC}"
echo ""

# Step 5: Start containers
echo "Step 5: Starting containers..."
docker-compose --profile backend up -d
echo -e "${GREEN}✓ Containers started${NC}"
echo ""

# Step 6: Verify mounts
echo "Step 6: Verifying container mounts..."
sleep 3  # Wait for container to fully start

echo "Container volume mounts:"
docker inspect vast-jupyter --format='{{range .Mounts}}Source: {{.Source}}
  Destination: {{.Destination}}
  Type: {{.Type}}
{{end}}'
echo ""

echo "Files in /workspace:"
docker exec vast-jupyter ls -la /workspace/
echo ""

echo "Files in /etc/vast:"
docker exec vast-jupyter ls -la /etc/vast/ 2>/dev/null || echo "(directory doesn't exist)"
echo ""

echo -e "${GREEN}=== Fix Complete ===${NC}"
echo ""
echo "Next steps:"
echo "1. Open Jupyter at http://$(hostname -I | awk '{print $1}'):8890/lab"
echo "2. You should ONLY see:"
echo "   - *.ipynb files (your notebooks)"
echo "   - config.py (for loading config)"
echo "3. You should NOT see:"
echo "   - config.yaml"
echo "   - secrets.yaml"
