#!/bin/bash
#
# Check Jupyter setup and diagnose common issues
#
# This script verifies that:
# - NFS mount exists and has correct permissions
# - Jupyter container is running
# - Example notebooks are accessible
# - User can create files in workspace
#
# Usage:
#   ./scripts/check-jupyter-setup.sh
#

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Simple YAML parser function
parse_yaml() {
    local file=$1
    local key=$2
    grep "^[[:space:]]*${key}:" "$file" | head -n 1 | sed 's/^[[:space:]]*[^:]*:[[:space:]]*//' | sed 's/[[:space:]]*#.*//' | tr -d '"' | tr -d "'"
}

# Load configuration from config.yaml
if [ -f "backend/config.yaml" ]; then
    WORKSPACE_PATH=$(parse_yaml "backend/config.yaml" "workspace_path")
fi

# Configuration
CONTAINER_NAME="vast-jupyter"
WORKSPACE_PATH="${WORKSPACE_PATH:-./jupyter-notebooks}"

# Auto-detect UID/GID from NFS mount
if [ -d "$WORKSPACE_PATH" ] && [ "$WORKSPACE_PATH" != "./jupyter-notebooks" ]; then
    TARGET_UID=$(stat -c '%u' "$WORKSPACE_PATH" 2>/dev/null || stat -f '%u' "$WORKSPACE_PATH" 2>/dev/null || echo "1001")
    TARGET_GID=$(stat -c '%g' "$WORKSPACE_PATH" 2>/dev/null || stat -f '%g' "$WORKSPACE_PATH" 2>/dev/null || echo "100")
else
    TARGET_UID="1001"
    TARGET_GID="100"
fi

echo ""
echo "=== Jupyter Setup Diagnostics ==="
echo ""

# 1. Check workspace directory
echo -e "${YELLOW}[1/5] Checking workspace directory...${NC}"
if [ -d "$WORKSPACE_PATH" ]; then
    echo -e "${GREEN}✓${NC} Workspace exists: $WORKSPACE_PATH"

    # Check ownership
    CURRENT_UID=$(stat -c '%u' "$WORKSPACE_PATH" 2>/dev/null || stat -f '%u' "$WORKSPACE_PATH" 2>/dev/null || echo "unknown")
    CURRENT_GID=$(stat -c '%g' "$WORKSPACE_PATH" 2>/dev/null || stat -f '%g' "$WORKSPACE_PATH" 2>/dev/null || echo "unknown")

    if [ "$CURRENT_UID" = "$TARGET_UID" ] && [ "$CURRENT_GID" = "$TARGET_GID" ]; then
        echo -e "${GREEN}✓${NC} Ownership correct: $CURRENT_UID:$CURRENT_GID"
    else
        echo -e "${RED}✗${NC} Ownership mismatch!"
        echo "   Current: $CURRENT_UID:$CURRENT_GID"
        echo "   Expected: $TARGET_UID:$TARGET_GID"
        echo "   Fix: make fix-nfs-permissions"
    fi
else
    echo -e "${RED}✗${NC} Workspace not found: $WORKSPACE_PATH"
fi

echo ""

# 2. Check NFS mount
echo -e "${YELLOW}[2/5] Checking NFS mount...${NC}"
if [ "$WORKSPACE_PATH" != "./jupyter-notebooks" ]; then
    if mountpoint -q "$WORKSPACE_PATH" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} NFS mounted at $WORKSPACE_PATH"
        df -h "$WORKSPACE_PATH" | tail -n 1
    else
        echo -e "${RED}✗${NC} NFS not mounted"
        echo "   Fix: make mount-nfs"
    fi
else
    echo -e "${GREEN}ℹ${NC}  Using local directory (development mode)"
fi

echo ""

# 3. Check container
echo -e "${YELLOW}[3/5] Checking Jupyter container...${NC}"
if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo -e "${GREEN}✓${NC} Container running: $CONTAINER_NAME"

    # Check container user
    CONTAINER_UID=$(docker exec "$CONTAINER_NAME" id -u 2>/dev/null || echo "unknown")
    CONTAINER_GID=$(docker exec "$CONTAINER_NAME" id -g 2>/dev/null || echo "unknown")

    if [ "$CONTAINER_UID" = "$TARGET_UID" ] && [ "$CONTAINER_GID" = "$TARGET_GID" ]; then
        echo -e "${GREEN}✓${NC} Container user matches: $CONTAINER_UID:$CONTAINER_GID"
    else
        echo -e "${YELLOW}⚠${NC}  Container user mismatch!"
        echo "   Container: $CONTAINER_UID:$CONTAINER_GID"
        echo "   Expected: $TARGET_UID:$TARGET_GID"
        echo "   This may cause permission issues"
    fi
else
    echo -e "${RED}✗${NC} Container not running"
    echo "   Fix: make run"
fi

echo ""

# 4. Check example notebooks
echo -e "${YELLOW}[4/5] Checking example notebooks...${NC}"
if [ -f "$WORKSPACE_PATH/00-setup-example.ipynb" ]; then
    echo -e "${GREEN}✓${NC} Example notebook found"
else
    echo -e "${YELLOW}⚠${NC}  Example notebook not found"
    echo "   Fix: make setup-examples"
fi

echo ""

# 5. Test write permissions
echo -e "${YELLOW}[5/5] Testing write permissions...${NC}"
TEST_FILE="$WORKSPACE_PATH/.test-write-$$"
if touch "$TEST_FILE" 2>/dev/null; then
    rm -f "$TEST_FILE"
    echo -e "${GREEN}✓${NC} Write permissions OK"
else
    echo -e "${RED}✗${NC} Cannot write to workspace!"
    echo "   This is why you see 'Permission denied' errors"
    echo "   Fix: make fix-nfs-permissions"
fi

echo ""
echo "=== Summary ==="

# Count issues
ISSUES=0

if [ ! -d "$WORKSPACE_PATH" ]; then
    ((ISSUES++))
fi

if [ "$CURRENT_UID" != "$TARGET_UID" ] || [ "$CURRENT_GID" != "$TARGET_GID" ]; then
    ((ISSUES++))
fi

if ! docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    ((ISSUES++))
fi

if [ ! -f "$WORKSPACE_PATH/00-setup-example.ipynb" ]; then
    ((ISSUES++))
fi

if ! touch "$TEST_FILE" 2>/dev/null; then
    ((ISSUES++))
fi

if [ $ISSUES -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed!${NC}"
    echo ""
    echo "Your Jupyter setup is ready to use."
    echo "Access at: http://$(hostname -I | awk '{print $1}'):8888/lab"
else
    echo -e "${YELLOW}⚠ Found $ISSUES issue(s)${NC}"
    echo ""
    echo "Run these commands to fix:"
    echo "  1. git pull"
    echo "  2. make run"
    echo ""
    echo "If issues persist:"
    echo "  - make fix-nfs-permissions"
    echo "  - make setup-examples"
fi

echo ""
