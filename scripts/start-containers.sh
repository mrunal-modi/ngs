#!/bin/bash
# Start VAST Demo Stack containers using direct docker run (bypass docker-compose)
# This script works around docker-compose port validation bugs

set -e

# Create network if it doesn't exist
docker network create vast-network 2>/dev/null || true

echo "Starting containers..."

# Start vast-api
echo "  Starting vast-api..."
docker run -d \
  --name vast-api \
  --network vast-network \
  --restart unless-stopped \
  -p 8000:8000 \
  -v "$(pwd)/backend/config.yaml:/app/config.yaml:ro" \
  -v "$(pwd)/backend/secrets.yaml:/app/secrets.yaml:ro" \
  vast-demo-stack-vast-api

# Start trino
echo "  Starting trino..."
docker run -d \
  --name vast-trino \
  --network vast-network \
  --restart unless-stopped \
  -p 8080:8080 \
  -v "$(pwd)/backend/trino:/etc/trino:ro" \
  -v "$(pwd)/backend/config.yaml:/etc/vast/config.yaml:ro" \
  -v "$(pwd)/backend/secrets.yaml:/etc/vast/secrets.yaml:ro" \
  -v "$(pwd)/backend/trino/trino-entrypoint.sh:/usr/local/bin/trino-entrypoint.sh:ro" \
  --entrypoint /usr/local/bin/trino-entrypoint.sh \
  vast-demo-stack-trino

# Start jupyter
echo "  Starting jupyter..."
JUPYTER_WORKSPACE=$(./scripts/get-config-value.sh jupyter.workspace_path 2>/dev/null || echo "./jupyter-notebooks")
docker run -d \
  --name vast-jupyter \
  --network vast-network \
  --restart unless-stopped \
  -p 8888:8888 \
  --user "1001:100" \
  --group-add users \
  -e JUPYTER_ENABLE_LAB=yes \
  -e NB_UID=1001 \
  -e NB_GID=100 \
  -e CHOWN_HOME=yes \
  -e CHOWN_HOME_OPTS=-R \
  -v "$JUPYTER_WORKSPACE:/home/jovyan/work" \
  -v "$(pwd)/backend/config.yaml:/etc/vast/config.yaml:ro" \
  -v "$(pwd)/backend/secrets.yaml:/etc/vast/secrets.yaml:ro" \
  vast-demo-stack-jupyter

# Start s3-browser
echo "  Starting s3-browser..."
docker run -d \
  --name vast-s3-browser \
  --network vast-network \
  --restart unless-stopped \
  -p 8081:8081 \
  -v "$(pwd)/backend/config.yaml:/etc/vast/config.yaml:ro" \
  -v "$(pwd)/backend/secrets.yaml:/etc/vast/secrets.yaml:ro" \
  vast-demo-stack-s3-browser

# Start frontend
echo "  Starting frontend..."
docker run -d \
  --name vast-frontend \
  --network vast-network \
  --restart unless-stopped \
  -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL= \
  vast-demo-stack-frontend

# Start nginx (depends on other services)
echo "  Starting nginx..."
docker run -d \
  --name vast-nginx \
  --network vast-network \
  --restart unless-stopped \
  -p 80:80 \
  -v "$(pwd)/backend/nginx/nginx.conf:/etc/nginx/nginx.conf:ro" \
  nginx:alpine

echo "✓ All containers started successfully"
