#!/bin/bash
# Comprehensive deployment script for VAST Demo Stack
# This script rebuilds and restarts all services with the latest changes

set -e

echo "=================================="
echo "VAST Demo Stack - Deployment"
echo "=================================="
echo ""

# Check if running on server or need to specify remote
if [ "$1" == "--help" ] || [ "$1" == "-h" ]; then
    echo "Usage: ./deploy.sh [options]"
    echo ""
    echo "Options:"
    echo "  --rebuild     Rebuild all Docker images (slower, but picks up all changes)"
    echo "  --quick       Just restart services (faster, but won't pick up Dockerfile changes)"
    echo "  --nginx-only  Only rebuild and restart nginx"
    echo ""
    echo "Examples:"
    echo "  ./deploy.sh                  # Default: rebuild frontend and nginx, restart all"
    echo "  ./deploy.sh --rebuild        # Full rebuild of all services"
    echo "  ./deploy.sh --quick          # Quick restart without rebuilding"
    echo "  ./deploy.sh --nginx-only     # Only rebuild nginx"
    exit 0
fi

# Parse arguments
REBUILD_ALL=false
QUICK=false
NGINX_ONLY=false

if [ "$1" == "--rebuild" ]; then
    REBUILD_ALL=true
elif [ "$1" == "--quick" ]; then
    QUICK=true
elif [ "$1" == "--nginx-only" ]; then
    NGINX_ONLY=true
fi

# Nginx-only deployment
if [ "$NGINX_ONLY" = true ]; then
    echo "📦 Rebuilding nginx..."
    docker-compose build nginx

    echo ""
    echo "🔄 Restarting nginx..."
    docker-compose restart nginx

    echo ""
    echo "✅ Nginx redeployed successfully!"
    echo ""
    echo "🌐 Access your application at: http://10.143.11.111"
    exit 0
fi

# Quick restart (no rebuild)
if [ "$QUICK" = true ]; then
    echo "🔄 Quick restart of all services..."
    docker-compose restart

    echo ""
    echo "✅ All services restarted!"
    echo ""
    echo "🌐 Access your application at: http://10.143.11.111"
    docker-compose ps
    exit 0
fi

# Default or full rebuild
if [ "$REBUILD_ALL" = true ]; then
    echo "🏗️  Full rebuild of all services..."
    echo "⚠️  This may take several minutes..."
    echo ""

    # Stop all services
    echo "Stopping services..."
    docker-compose down

    # Rebuild all images
    echo ""
    echo "Rebuilding all Docker images..."
    docker-compose build --no-cache

    # Start all services
    echo ""
    echo "Starting all services..."
    docker-compose up -d

else
    # Default: rebuild frontend and nginx (most common changes)
    echo "🏗️  Rebuilding frontend and nginx..."
    echo ""

    # Rebuild specific services
    echo "Building frontend..."
    docker-compose build frontend

    echo ""
    echo "Building nginx..."
    docker-compose build nginx

    # Restart all services to pick up changes
    echo ""
    echo "🔄 Restarting all services..."
    docker-compose up -d --force-recreate frontend nginx
    docker-compose restart vast-api
fi

# Wait a moment for services to start
echo ""
echo "⏳ Waiting for services to start..."
sleep 5

# Show status
echo ""
echo "📊 Service Status:"
docker-compose ps

# Health check
echo ""
echo "🏥 Health Check:"
if curl -f http://localhost/health > /dev/null 2>&1; then
    echo "✅ Nginx is healthy"
else
    echo "⚠️  Nginx health check failed"
fi

echo ""
echo "=================================="
echo "✅ Deployment Complete!"
echo "=================================="
echo ""
echo "🌐 Access Points:"
echo "   Main App:  http://10.143.11.111"
echo "   Jupyter:   http://10.143.11.111/jupyter-proxy/"
echo "   S3 API:    http://10.143.11.111/api/s3/"
echo "   VAST API:  http://10.143.11.111/api/vast/"
echo "   Trino API: http://10.143.11.111/api/trino/"
echo ""
echo "📝 Logs:"
echo "   View all logs:     docker-compose logs -f"
echo "   View nginx logs:   docker-compose logs -f nginx"
echo "   View frontend:     docker-compose logs -f frontend"
echo ""
