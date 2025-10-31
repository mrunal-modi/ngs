#!/bin/bash
# cleanup-local.sh - Stop and clean up Docker containers on local MacBook

set -e

echo "=== Stopping VAST Demo Stack Containers ==="

# Stop all running containers for this project
echo "Stopping containers..."
docker-compose down 2>/dev/null || echo "No docker-compose services to stop"

# Stop any containers by name pattern
for container in vast-frontend vast-nginx vast-api vast-trino vast-jupyter; do
    if docker ps -q -f name=$container > /dev/null 2>&1; then
        echo "Stopping $container..."
        docker stop $container 2>/dev/null || true
        docker rm $container 2>/dev/null || true
    fi
done

echo ""
echo "=== Cleaning Up Docker Resources ==="

# Remove project-specific images
echo "Removing project images..."
docker images | grep "vast-demo-stack" | awk '{print $3}' | xargs docker rmi -f 2>/dev/null || echo "No project images to remove"

# Optional: Clean up dangling images and volumes
read -p "Do you want to remove dangling images and unused volumes? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Removing dangling images..."
    docker image prune -f

    echo "Removing unused volumes..."
    docker volume prune -f
fi

# Optional: Full Docker cleanup
read -p "Do you want to perform a full Docker system cleanup? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "WARNING: This will remove all stopped containers, unused networks, dangling images, and build cache"
    read -p "Are you sure? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker system prune -a --volumes -f
    fi
fi

echo ""
echo "=== Cleanup Status ==="
echo "Running containers:"
docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}"

echo ""
echo "Disk usage:"
docker system df

echo ""
echo "✓ Cleanup complete!"
