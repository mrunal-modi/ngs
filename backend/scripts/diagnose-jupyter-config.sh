#!/bin/bash
# Diagnostic script to understand why config files appear in Jupyter

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${YELLOW}=== Jupyter Config Files Diagnostic ===${NC}"
echo ""

# Check if containers are running
echo "1. Checking running containers..."
docker ps --filter "name=vast" --format "table {{.Names}}\t{{.Image}}\t{{.Status}}"
echo ""

# Check .env file
echo "2. Checking .env configuration..."
if [ -f .env ]; then
    echo -e "${GREEN}.env file exists${NC}"
    echo "NFS_MOUNT_PATH setting:"
    grep NFS_MOUNT_PATH .env || echo -e "${RED}NFS_MOUNT_PATH not set in .env${NC}"
else
    echo -e "${RED}.env file not found!${NC}"
    echo "Run: cp sample.env .env"
fi
echo ""

# Check NFS mount
echo "3. Checking NFS mount..."
NFS_PATH="/mnt/mmodi/jupyter-notebooks"
if mountpoint -q "$NFS_PATH" 2>/dev/null; then
    echo -e "${GREEN}✓ NFS mounted at $NFS_PATH${NC}"
    echo "Contents:"
    ls -la "$NFS_PATH" | head -20
else
    echo -e "${RED}✗ NFS not mounted at $NFS_PATH${NC}"
fi
echo ""

# Check what's actually mounted in the container
echo "4. Checking container volume mounts..."
if docker ps --filter "name=vast-jupyter" --format "{{.Names}}" | grep -q vast-jupyter; then
    echo "Jupyter container mounts:"
    docker inspect vast-jupyter --format='{{range .Mounts}}{{.Source}} → {{.Destination}} ({{.Type}}){{"\n"}}{{end}}'
    echo ""

    echo "5. Checking /workspace inside container..."
    docker exec vast-jupyter ls -la /workspace/
    echo ""

    echo "6. Checking /etc/vast inside container..."
    docker exec vast-jupyter ls -la /etc/vast/ 2>/dev/null || echo -e "${YELLOW}/etc/vast/ directory doesn't exist in container${NC}"
    echo ""

    echo "7. Checking where config.py loads from..."
    docker exec vast-jupyter cat /workspace/config.py | grep -A 5 "config_path\|secrets_path" || echo "config.py not found or doesn't show paths"
else
    echo -e "${RED}vast-jupyter container not running!${NC}"
    echo "Run: make run"
fi
echo ""

# Check local jupyter-notebooks directory
echo "8. Checking local ./jupyter-notebooks directory..."
if [ -d ./jupyter-notebooks ]; then
    echo "Local jupyter-notebooks/ contents:"
    ls -la ./jupyter-notebooks/ | head -20
else
    echo -e "${YELLOW}./jupyter-notebooks directory doesn't exist${NC}"
fi
echo ""

echo -e "${YELLOW}=== Diagnosis Complete ===${NC}"
echo ""
echo "Expected configuration:"
echo "  ✓ NFS mounted at /mnt/mmodi/jupyter-notebooks"
echo "  ✓ Container mounts /mnt/mmodi/jupyter-notebooks → /workspace"
echo "  ✓ Container mounts backend/config.yaml → /etc/vast/config.yaml"
echo "  ✓ Container mounts backend/secrets.yaml → /etc/vast/secrets.yaml"
echo "  ✓ config.py reads from /etc/vast/"
echo ""
echo "What you should see in Jupyter:"
echo "  ✓ Notebooks (*.ipynb)"
echo "  ✓ config.py (copied during build)"
echo "  ✗ NO config.yaml or secrets.yaml"
