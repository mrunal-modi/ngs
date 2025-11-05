#!/bin/bash
# Frontend Cache Diagnostic Script
# Checks if the frontend container is using outdated cached images

set -e

echo "=================================="
echo "Frontend Cache Diagnostic"
echo "=================================="
echo ""

# Check running containers
echo "Running Containers:"
docker ps --format "table {{.Names}}\t{{.Image}}\t{{.CreatedAt}}"
echo ""

# Check frontend container specifically
FRONTEND_CONTAINER=$(docker ps --format '{{.Names}}' | grep -i frontend | head -1)

if [ -z "$FRONTEND_CONTAINER" ]; then
    echo "⚠️  No frontend container running"
    echo "   The frontend should be built and running for the /s3-browser route to work"
    echo ""
    echo "Checking if frontend image exists:"
    docker images | grep frontend || echo "  No frontend images found"
    echo ""
    echo "Action needed: Run 'make run' to rebuild all containers"
    exit 0
fi

echo "✓ Found frontend container: $FRONTEND_CONTAINER"
echo ""

# Check when the container was created
CREATED=$(docker inspect -f '{{.Created}}' "$FRONTEND_CONTAINER")
echo "Container created: $CREATED"
echo ""

# Check the image it's using
IMAGE=$(docker inspect -f '{{.Image}}' "$FRONTEND_CONTAINER")
IMAGE_NAME=$(docker inspect -f '{{.Config.Image}}' "$FRONTEND_CONTAINER")
echo "Using image: $IMAGE_NAME"
echo "Image ID: $IMAGE"
echo ""

# Check when the image was built
IMAGE_CREATED=$(docker inspect -f '{{.Created}}' "$IMAGE")
echo "Image built: $IMAGE_CREATED"
echo ""

# Check if there are newer images
echo "All frontend images on this system:"
docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.CreatedAt}}\t{{.Size}}" | grep frontend || echo "  No frontend images found"
echo ""

# Check the latest git commit in the frontend code
echo "Latest git commit:"
git log -1 --oneline
echo ""

# Check if the container has the latest code
echo "Checking if container has latest frontend code..."
CONTAINER_PAGE=$(docker exec "$FRONTEND_CONTAINER" cat /app/.next/server/app/s3-browser/page.js 2>/dev/null | head -20 || echo "Cannot read built files")

if echo "$CONTAINER_PAGE" | grep -q "VastMultiprotocolFlow"; then
    echo "✓ Container appears to have NEW frontend code (includes VastMultiprotocolFlow)"
elif echo "$CONTAINER_PAGE" | grep -q "Cannot read"; then
    echo "⚠️  Cannot verify frontend code in container"
else
    echo "✗ Container appears to have OLD frontend code (missing VastMultiprotocolFlow)"
    echo ""
    echo "Action needed:"
    echo "  1. Stop all containers: docker stop \$(docker ps -q)"
    echo "  2. Remove old images: docker rmi vast-demo-stack-frontend"
    echo "  3. Rebuild: make run"
fi

echo ""
echo "=================================="
echo "Recommendations:"
echo "=================================="
echo ""
echo "If the frontend is showing old UI:"
echo "  1. Force rebuild all containers:"
echo "     make run"
echo ""
echo "  2. If that doesn't work, clear everything:"
echo "     docker stop \$(docker ps -aq)"
echo "     docker rm \$(docker ps -aq)"
echo "     docker rmi \$(docker images -q vast-demo-stack-*)"
echo "     make run"
echo ""
echo "  3. Check nginx is routing correctly:"
echo "     curl -I http://localhost/s3-browser"
echo "     (should return 200, not 301 or 404)"
