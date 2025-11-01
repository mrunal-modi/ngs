.PHONY: help start start-backend start-jupyter start-all stop restart logs build clean cleanup status shell shell-api shell-jupyter exec config-check check-nfs-mount auto-mount-nfs run rebuild mount-nfs umount-nfs fix-nfs-permissions check-jupyter diagnose

# Default configuration (all settings baked into Makefile)
NGINX_CONTAINER_NAME ?= vast-nginx
VAST_API_CONTAINER_NAME ?= vast-api
TRINO_CONTAINER_NAME ?= vast-trino
JUPYTER_CONTAINER_NAME ?= vast-jupyter
FILEBROWSER_CONTAINER_NAME ?= vast-filebrowser
FRONTEND_CONTAINER_NAME ?= vast-frontend
NETWORK_NAME ?= vast-network
API_GATEWAY_PORT ?= 80
VAST_API_PORT ?= 8000
TRINO_PORT ?= 8080
JUPYTER_PORT ?= 8888
FILEBROWSER_PORT ?= 8081
FRONTEND_PORT ?= 3000
JUPYTER_UID ?= 1000
JUPYTER_GID ?= 100

# Read JUPYTER_WORKSPACE_PATH from config.yaml (if available)
# Falls back to ./jupyter-notebooks if config.yaml doesn't exist yet
JUPYTER_WORKSPACE_PATH ?= $(shell ./scripts/get-config-value.sh jupyter.workspace_path ./jupyter-notebooks 2>/dev/null || echo ./jupyter-notebooks)

# Export all variables for docker-compose
export NGINX_CONTAINER_NAME
export VAST_API_CONTAINER_NAME
export TRINO_CONTAINER_NAME
export JUPYTER_CONTAINER_NAME
export FILEBROWSER_CONTAINER_NAME
export FRONTEND_CONTAINER_NAME
export NETWORK_NAME
export API_GATEWAY_PORT
export VAST_API_PORT
export TRINO_PORT
export JUPYTER_PORT
export FILEBROWSER_PORT
export FRONTEND_PORT
export JUPYTER_WORKSPACE_PATH
export JUPYTER_UID
export JUPYTER_GID

# Legacy support (for backwards compatibility)
CONTAINER_NAME ?= $(VAST_API_CONTAINER_NAME)
API_PORT ?= $(VAST_API_PORT)

# Default target
help:
	@echo "VAST Demo Stack - Available Commands"
	@echo ""
	@echo "  QUICK START:"
	@echo "  make run              - Build and start all services (recommended)"
	@echo "  make rebuild          - Full rebuild with cache clear"
	@echo ""
	@echo "  CONFIGURATION:"
	@echo "  - Edit config.yaml with VAST endpoints and settings"
	@echo "  - Edit secrets.yaml with credentials and keys"
	@echo "  - All defaults are baked into Makefile (no .env needed)"
	@echo ""
	@echo "  SERVER DEPLOYMENT (run on server with VAST access):"
	@echo "  make start-backend    - Start ONLY backend services"
	@echo "  make start-jupyter    - Start ONLY Jupyter notebook"
	@echo "  make start-all        - Start all services"
	@echo ""
	@echo "  MANAGEMENT:"
	@echo "  make stop             - Stop all services"
	@echo "  make restart          - Restart all services"
	@echo "  make logs             - View service logs"
	@echo "  make build            - Build/rebuild Docker images"
	@echo "  make clean            - Stop and remove all containers"
	@echo "  make cleanup          - Full cleanup (containers, images, volumes)"
	@echo "  make status           - Show container status"
	@echo ""
	@echo "  NFS MANAGEMENT:"
	@echo "  make mount-nfs           - Mount VAST NFS for Jupyter notebooks"
	@echo "  make umount-nfs          - Unmount VAST NFS"
	@echo "  make fix-nfs-permissions - Fix NFS ownership to match Jupyter user"
	@echo "  make check-jupyter       - Comprehensive Jupyter diagnostics"
	@echo "  make diagnose            - Alias for check-jupyter"
	@echo ""
	@echo "  DEBUGGING:"
	@echo "  make shell-api        - Open shell in API container"
	@echo "  make shell-jupyter    - Open shell in Jupyter container"
	@echo "  make exec CMD=...     - Execute command in API container"
	@echo "  make config-check     - Verify configuration files"
	@echo ""
	@echo "  ACCESS:"
	@echo "  Frontend:   http://localhost  (via nginx gateway)"
	@echo "  Jupyter:    http://localhost:8888"
	@echo "  S3 Browser: http://localhost/s3-browser  (HPC-style boto3)"

# Verify configuration files exist (auto-copy from .sample if missing)
config-check:
	@echo "=== Configuration Check ==="
	@if [ ! -f config.yaml ] && [ ! -f backend/config.yaml ]; then \
		if [ -f backend/config.sample.yaml ]; then \
			echo "⚠️  config.yaml not found, copying from backend/config.sample.yaml..."; \
			cp backend/config.sample.yaml config.yaml; \
			echo "⚠️  IMPORTANT: Edit config.yaml with your VAST environment!"; \
		else \
			echo "ERROR: backend/config.sample.yaml not found!"; \
			exit 1; \
		fi; \
	fi
	@if [ ! -f secrets.yaml ] && [ ! -f backend/secrets.yaml ]; then \
		if [ -f backend/secrets.sample.yaml ]; then \
			echo "⚠️  secrets.yaml not found, copying from backend/secrets.sample.yaml..."; \
			cp backend/secrets.sample.yaml secrets.yaml; \
			echo "⚠️  IMPORTANT: Edit secrets.yaml with your credentials!"; \
		else \
			echo "ERROR: backend/secrets.sample.yaml not found!"; \
			exit 1; \
		fi; \
	fi
	@echo "✓ Configuration files ready"
	@echo "  Nginx Gateway: $(NGINX_CONTAINER_NAME) (port $(API_GATEWAY_PORT))"
	@echo "  VAST API: $(VAST_API_CONTAINER_NAME) (port $(VAST_API_PORT))"
	@echo "  Trino: $(TRINO_CONTAINER_NAME) (port $(TRINO_PORT))"
	@echo "  Jupyter: $(JUPYTER_CONTAINER_NAME) (port $(JUPYTER_PORT))"
	@echo "  FileBrowser: $(FILEBROWSER_CONTAINER_NAME) (port $(FILEBROWSER_PORT))"
	@echo "  Frontend: $(FRONTEND_CONTAINER_NAME) (port $(FRONTEND_PORT))"
	@echo "  Network: $(NETWORK_NAME)"
	@echo "  Workspace: $(JUPYTER_WORKSPACE_PATH)"

# Check NFS mount if configured (separate target for reuse)
check-nfs-mount:
	@if [ ! -z "$(JUPYTER_WORKSPACE_PATH)" ] && [ "$(JUPYTER_WORKSPACE_PATH)" != "./jupyter-notebooks" ]; then \
		echo ""; \
		echo "=== Checking NFS Mount ==="; \
		if mountpoint -q "$(JUPYTER_WORKSPACE_PATH)" 2>/dev/null; then \
			echo "✓ NFS mount active at $(JUPYTER_WORKSPACE_PATH)"; \
			df -h "$(JUPYTER_WORKSPACE_PATH)" | tail -n 1; \
		else \
			echo "⚠️  NFS mount NOT found at $(JUPYTER_WORKSPACE_PATH)"; \
			echo "   The mount will be attempted automatically..."; \
			exit 1; \
		fi; \
		if [ -d ./jupyter-notebooks ]; then \
			echo "⚠️  WARNING: Local ./jupyter-notebooks directory exists!"; \
			echo "   This may conflict with NFS mount. Consider removing it."; \
		fi; \
	else \
		echo ""; \
		echo "ℹ️  NFS mount not configured (using local ./jupyter-notebooks)"; \
		echo "   To enable VAST NFS storage, set jupyter.workspace_path in config.yaml"; \
	fi

# Auto-mount NFS if needed (called by run target)
auto-mount-nfs:
	@if [ ! -z "$(JUPYTER_WORKSPACE_PATH)" ] && [ "$(JUPYTER_WORKSPACE_PATH)" != "./jupyter-notebooks" ]; then \
		if ! mountpoint -q "$(JUPYTER_WORKSPACE_PATH)" 2>/dev/null; then \
			./scripts/mount-nfs.sh || { echo "⚠️  Auto-mount failed. Run 'make mount-nfs' manually."; exit 1; }; \
		else \
			echo ""; \
			echo "✓ NFS already mounted at $(JUPYTER_WORKSPACE_PATH)"; \
			df -h "$(JUPYTER_WORKSPACE_PATH)" | tail -n 1; \
		fi; \
	fi

# Start backend services (all 4 containers) - USE THIS ON SERVER
start-backend: config-check auto-mount-nfs
	docker-compose --profile backend up -d
	@echo ""
	@echo "✓ All services started successfully!"
	@echo "  Nginx Gateway: $(NGINX_CONTAINER_NAME)"
	@echo "  VAST_API Service: $(VAST_API_CONTAINER_NAME)"
	@echo "  Trino Service: $(TRINO_CONTAINER_NAME)"
	@echo "  Jupyter Service: $(JUPYTER_CONTAINER_NAME)"
	@echo "  Frontend Service: $(FRONTEND_CONTAINER_NAME)"
	@echo "  Network: $(NETWORK_NAME)"
	@echo ""
	@echo "Access URLs (replace <server-ip> with actual server IP):"
	@echo "  Web UI:              http://<server-ip>  (frontend via nginx)"
	@echo "  VAST API:            http://<server-ip>/api/vast-api/*"
	@echo "  Trino API:           http://<server-ip>/api/trino/*"
	@echo "  VAST_API (direct):     http://<server-ip>:$(VAST_API_PORT)"
	@echo "  Trino (direct):      http://<server-ip>:$(TRINO_PORT)"
	@echo "  Jupyter Notebooks:   http://<server-ip>:$(JUPYTER_PORT)"
	@echo "  Frontend (direct):   http://<server-ip>:$(FRONTEND_PORT)"

# Start ONLY Jupyter notebook
start-jupyter: config-check
	docker-compose --profile jupyter up -d
	@echo ""
	@echo "✓ Jupyter started successfully!"
	@echo "  Access Jupyter at: http://localhost:$(JUPYTER_PORT)"

# Start all services
start-all: config-check
	docker-compose --profile all up -d
	@echo ""
	@echo "✓ All services started successfully!"

# Alias 'start' to 'start-backend' for convenience
start: start-backend

# Stop services
stop:
	docker-compose --profile all down

# Restart services
restart: stop start

# View logs
logs:
	docker-compose logs -f

# Build/rebuild image
build:
	docker-compose --profile all build --no-cache

# Stop and remove containers (includes force cleanup for old container names)
clean:
	@echo "Stopping and removing containers..."
	@docker stop vast-api vast-jupyter 2>/dev/null || true
	@docker rm vast-api vast-jupyter 2>/dev/null || true
	@docker-compose --profile all down 2>/dev/null || true
	@echo "✓ Cleanup complete"

# Full cleanup: containers, images, and volumes
cleanup:
	docker-compose --profile all down -v
	@docker rmi -f $(CONTAINER_NAME) 2>/dev/null || true
	@docker rmi -f $(JUPYTER_CONTAINER_NAME) 2>/dev/null || true
	@echo "Full cleanup complete"

# Show status
status:
	@echo "Container Status:"
	@docker-compose ps
	@echo ""
	@echo "Network Info:"
	@docker network inspect $(NETWORK_NAME) 2>/dev/null | grep -A 5 "Containers" || echo "Network not found"

# Open shell in API container
shell-api:
	@docker exec -it $(CONTAINER_NAME) /bin/bash || echo "API container not running. Use 'make start-backend' first."

# Open shell in Jupyter container
shell-jupyter:
	@docker exec -it $(JUPYTER_CONTAINER_NAME) /bin/bash || echo "Jupyter container not running. Use 'make start-backend' first."

# Alias shell to shell-api for convenience
shell: shell-api

# Execute arbitrary command in API container
exec:
	@if [ -z "$(CMD)" ]; then \
		echo "Usage: make exec CMD='your command'"; \
		exit 1; \
	fi
	@docker exec -it $(CONTAINER_NAME) $(CMD)

# Fix NFS mount permissions to match Jupyter container user
fix-nfs-permissions:
	@./scripts/fix-nfs-permissions.sh

# Copy example notebooks to workspace if they don't exist
setup-examples:
	@./scripts/setup-examples.sh

# Check Jupyter setup and diagnose issues
check-jupyter:
	@./scripts/check-jupyter-setup.sh

# Quick run: rebuild and start (recommended after git pull)
# Note: Example notebooks are now auto-copied by the Jupyter container on startup
run: config-check auto-mount-nfs fix-nfs-permissions
	@echo "=== Rebuilding and starting services ==="
	docker-compose --profile all build
	docker-compose --profile all up -d
	@echo ""
	@echo "✓ All services started successfully!"
	@echo "  [1/5] nginx       (API Gateway)  → http://localhost:$(API_GATEWAY_PORT)"
	@echo "  [2/5] vast-api      (VAST API)     → http://localhost:$(VAST_API_PORT)"
	@echo "  [3/5] trino       (SQL Engine)   → http://localhost:$(TRINO_PORT)"
	@echo "  [4/5] jupyter     (Notebooks)    → http://localhost:$(JUPYTER_PORT)"
	@echo "  [5/5] frontend    (Web UI)       → http://localhost:$(FRONTEND_PORT)"
	@echo ""
	@echo "Main Access Point (via nginx):"
	@echo "  Frontend:       http://localhost"
	@echo "  VAST API:       http://localhost/api/vast-api/*"
	@echo "  Trino API:      http://localhost/api/trino/*"
	@echo ""
	@echo "To view Jupyter token: make logs | grep token"

# Full rebuild: stop, remove, rebuild, start
rebuild: config-check auto-mount-nfs
	@echo "=== Stopping and removing containers ==="
	docker-compose --profile all down --rmi all
	@echo "=== Rebuilding containers from scratch ==="
	docker-compose --profile all build --no-cache
	@echo "=== Starting services ==="
	docker-compose --profile all up -d
	@echo ""
	@echo "✓ Full rebuild complete!"
	@echo "  [1/5] nginx       (API Gateway)  → http://localhost:$(API_GATEWAY_PORT)"
	@echo "  [2/5] vast-api      (VAST API)     → http://localhost:$(VAST_API_PORT)"
	@echo "  [3/5] trino       (SQL Engine)   → http://localhost:$(TRINO_PORT)"
	@echo "  [4/5] jupyter     (Notebooks)    → http://localhost:$(JUPYTER_PORT)"
	@echo "  [5/5] frontend    (Web UI)       → http://localhost:$(FRONTEND_PORT)"
	@echo ""
	@echo "Main Access Point (via nginx):"
	@echo "  Frontend:       http://localhost"
	@echo "  VAST API:       http://localhost/api/vast-api/*"
	@echo "  Trino API:      http://localhost/api/trino/*"
	@echo ""
	@echo "To view Jupyter token: make logs | grep token"

# ============================================================================
# NFS Mount Management
# ============================================================================

# Mount VAST NFS for Jupyter notebooks
mount-nfs:
	@./scripts/mount-nfs.sh

# Unmount VAST NFS
umount-nfs:
	@./scripts/umount-nfs.sh

# Diagnose Jupyter setup (replaces old fix-mounts, diagnose, clean-nfs)
diagnose:
	@echo "ℹ️  The diagnose command now uses check-jupyter for comprehensive diagnostics"
	@$(MAKE) check-jupyter
