.PHONY: help start start-backend start-jupyter start-all stop restart logs build clean cleanup status shell shell-api shell-jupyter exec config-check check-nfs-mount auto-mount-nfs run rebuild mount-nfs umount-nfs fix-mounts fix-nfs-permissions setup-examples diagnose clean-nfs

# Load environment variables from backend/.env file
ifneq (,$(wildcard ./backend/.env))
	include backend/.env
	export
endif

# Set defaults if not in .env (updated for new naming)
NGINX_CONTAINER_NAME ?= vast-nginx
VASTPY_CONTAINER_NAME ?= vast-vastpy
TRINO_CONTAINER_NAME ?= vast-trino
JUPYTER_CONTAINER_NAME ?= vast-jupyter
FRONTEND_CONTAINER_NAME ?= vast-frontend
NETWORK_NAME ?= vast-network
API_GATEWAY_PORT ?= 80
VASTPY_PORT ?= 8000
TRINO_PORT ?= 8080
JUPYTER_PORT ?= 8888
FRONTEND_PORT ?= 3000

# Legacy support (for backwards compatibility)
CONTAINER_NAME ?= $(VASTPY_CONTAINER_NAME)
API_PORT ?= $(VASTPY_PORT)

# Default target
help:
	@echo "Available commands:"
	@echo ""
	@echo "  QUICK START:"
	@echo "  make run              - Rebuild and start all services (recommended after git pull)"
	@echo "  make rebuild          - Full rebuild with cache clear"
	@echo ""
	@echo "  SERVER DEPLOYMENT (run on server with VAST access):"
	@echo "  make start-backend    - Start ONLY backend services (API + Jupyter)"
	@echo "  make start-jupyter    - Start ONLY Jupyter notebook"
	@echo "  make start-all        - Start all services"
	@echo ""
	@echo "  GENERAL:"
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
	@echo "  make fix-nfs-permissions - Fix NFS ownership to match Jupyter container user"
	@echo "  make setup-examples      - Copy example notebooks to NFS workspace"
	@echo "  make fix-mounts          - Fix Jupyter mount issues (troubleshooting)"
	@echo "  make diagnose            - Diagnose configuration problems"
	@echo ""
	@echo "  DEBUGGING:"
	@echo "  make shell-api        - Open shell in API container"
	@echo "  make shell-jupyter    - Open shell in Jupyter container"
	@echo "  make exec CMD=...     - Execute command in API container"
	@echo "  make config-check     - Verify configuration"
	@echo ""
	@echo "  NOTE: Frontend is included in 'make run' and accessible via nginx gateway"

# Verify configuration files exist (auto-copy from .sample if missing)
config-check:
	@if [ ! -f backend/.env ]; then \
		if [ -f backend/sample.env ]; then \
			echo "⚠️  backend/.env not found, copying from backend/sample.env..."; \
			cp backend/sample.env backend/.env; \
			echo "⚠️  IMPORTANT: Edit backend/.env with your configuration before continuing!"; \
			echo "   Press Ctrl+C to cancel, or Enter to continue with sample values..."; \
			read dummy; \
		else \
			echo "ERROR: backend/.env and backend/sample.env not found!"; \
			exit 1; \
		fi; \
	fi
	@if [ ! -f backend/config.yaml ]; then \
		if [ -f backend/config.sample.yaml ]; then \
			echo "⚠️  backend/config.yaml not found, copying from backend/config.sample.yaml..."; \
			cp backend/config.sample.yaml backend/config.yaml; \
			echo "⚠️  IMPORTANT: Edit backend/config.yaml with your VAST environment!"; \
		else \
			echo "ERROR: backend/config.sample.yaml not found!"; \
			exit 1; \
		fi; \
	fi
	@if [ ! -f backend/secrets.yaml ]; then \
		if [ -f backend/secrets.sample.yaml ]; then \
			echo "⚠️  backend/secrets.yaml not found, copying from backend/secrets.sample.yaml..."; \
			cp backend/secrets.sample.yaml backend/secrets.yaml; \
			echo "⚠️  IMPORTANT: Edit backend/secrets.yaml with your credentials!"; \
		else \
			echo "ERROR: backend/secrets.sample.yaml not found!"; \
			exit 1; \
		fi; \
	fi
	@echo "✓ Configuration files ready"
	@echo "  Nginx Gateway: $(NGINX_CONTAINER_NAME) (port $(API_GATEWAY_PORT))"
	@echo "  VASTPY Service: $(VASTPY_CONTAINER_NAME) (port $(VASTPY_PORT))"
	@echo "  Trino Service: $(TRINO_CONTAINER_NAME) (port $(TRINO_PORT))"
	@echo "  Jupyter Service: $(JUPYTER_CONTAINER_NAME) (port $(JUPYTER_PORT))"
	@echo "  Frontend Service: $(FRONTEND_CONTAINER_NAME) (port $(FRONTEND_PORT))"
	@echo "  Network: $(NETWORK_NAME)"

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
			echo "   Run: make fix-mounts"; \
		fi; \
	else \
		echo ""; \
		echo "ℹ️  NFS mount not configured (using local ./jupyter-notebooks)"; \
		echo "   To enable VAST NFS storage, set JUPYTER_WORKSPACE_PATH in backend/.env"; \
	fi

# Auto-mount NFS if needed (called by run target)
auto-mount-nfs:
	@if [ ! -z "$(JUPYTER_WORKSPACE_PATH)" ] && [ "$(JUPYTER_WORKSPACE_PATH)" != "./jupyter-notebooks" ]; then \
		if ! mountpoint -q "$(JUPYTER_WORKSPACE_PATH)" 2>/dev/null; then \
			echo ""; \
			echo "=== Auto-mounting NFS ==="; \
			if [ -f ./backend/scripts/mount-nfs.sh ]; then \
				./backend/scripts/mount-nfs.sh || { echo "⚠️  Auto-mount failed. Run 'make mount-nfs' manually."; exit 1; }; \
				echo "✓ NFS mounted successfully at $(JUPYTER_WORKSPACE_PATH)"; \
				df -h "$(JUPYTER_WORKSPACE_PATH)" | tail -n 1; \
			else \
				echo "⚠️  mount-nfs.sh script not found. Please mount NFS manually."; \
				exit 1; \
			fi; \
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
	@echo "  VASTPY Service: $(VASTPY_CONTAINER_NAME)"
	@echo "  Trino Service: $(TRINO_CONTAINER_NAME)"
	@echo "  Jupyter Service: $(JUPYTER_CONTAINER_NAME)"
	@echo "  Frontend Service: $(FRONTEND_CONTAINER_NAME)"
	@echo "  Network: $(NETWORK_NAME)"
	@echo ""
	@echo "Access URLs (replace <server-ip> with actual server IP):"
	@echo "  Web UI:              http://<server-ip>  (frontend via nginx)"
	@echo "  VAST API:            http://<server-ip>/api/vastpy/*"
	@echo "  Trino API:           http://<server-ip>/api/trino/*"
	@echo "  VASTPY (direct):     http://<server-ip>:$(VASTPY_PORT)"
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
	@if [ ! -z "$(JUPYTER_WORKSPACE_PATH)" ] && [ "$(JUPYTER_WORKSPACE_PATH)" != "./jupyter-notebooks" ]; then \
		if [ -d "$(JUPYTER_WORKSPACE_PATH)" ]; then \
			echo ""; \
			echo "=== Fixing NFS permissions ==="; \
			echo "Setting ownership to $(JUPYTER_UID):$(JUPYTER_GID) on $(JUPYTER_WORKSPACE_PATH)"; \
			sudo chown -R $(JUPYTER_UID):$(JUPYTER_GID) "$(JUPYTER_WORKSPACE_PATH)" && \
			echo "✓ Permissions fixed" || \
			echo "⚠️  Failed to fix permissions - you may need to run manually: sudo chown -R $(JUPYTER_UID):$(JUPYTER_GID) $(JUPYTER_WORKSPACE_PATH)"; \
		fi; \
	fi

# Copy example notebooks to workspace if they don't exist
setup-examples:
	@if [ ! -z "$(JUPYTER_WORKSPACE_PATH)" ] && [ "$(JUPYTER_WORKSPACE_PATH)" != "./jupyter-notebooks" ]; then \
		if [ -d "$(JUPYTER_WORKSPACE_PATH)" ]; then \
			if [ ! -f "$(JUPYTER_WORKSPACE_PATH)/00-setup-example.ipynb" ]; then \
				echo ""; \
				echo "=== Copying example notebooks to workspace ==="; \
				docker exec $(JUPYTER_CONTAINER_NAME) cp -r /home/jovyan/examples/. /workspace/ 2>/dev/null && \
				echo "✓ Example notebooks copied to workspace" || \
				echo "ℹ️  Could not copy examples - check permissions on $(JUPYTER_WORKSPACE_PATH)"; \
			fi; \
		fi; \
	fi

# Quick run: rebuild and start (recommended after git pull)
run: config-check auto-mount-nfs fix-nfs-permissions
	@echo "=== Rebuilding and starting services ==="
	docker-compose --profile backend build
	docker-compose --profile backend up -d
	@$(MAKE) setup-examples
	@echo ""
	@echo "✓ All services started successfully!"
	@echo "  [1/5] nginx       (API Gateway)  → http://localhost:$(API_GATEWAY_PORT)"
	@echo "  [2/5] vastpy      (VAST API)     → http://localhost:$(VASTPY_PORT)"
	@echo "  [3/5] trino       (SQL Engine)   → http://localhost:$(TRINO_PORT)"
	@echo "  [4/5] jupyter     (Notebooks)    → http://localhost:$(JUPYTER_PORT)"
	@echo "  [5/5] frontend    (Web UI)       → http://localhost:$(FRONTEND_PORT)"
	@echo ""
	@echo "Main Access Point (via nginx):"
	@echo "  Frontend:       http://localhost"
	@echo "  VAST API:       http://localhost/api/vastpy/*"
	@echo "  Trino API:      http://localhost/api/trino/*"
	@echo ""
	@echo "To view Jupyter token: make logs | grep token"

# Full rebuild: stop, remove, rebuild, start
rebuild: config-check auto-mount-nfs
	@echo "=== Stopping and removing containers ==="
	docker-compose --profile all down --rmi all
	@echo "=== Rebuilding containers from scratch ==="
	docker-compose --profile backend build --no-cache
	@echo "=== Starting services ==="
	docker-compose --profile backend up -d
	@echo ""
	@echo "✓ Full rebuild complete!"
	@echo "  [1/5] nginx       (API Gateway)  → http://localhost:$(API_GATEWAY_PORT)"
	@echo "  [2/5] vastpy      (VAST API)     → http://localhost:$(VASTPY_PORT)"
	@echo "  [3/5] trino       (SQL Engine)   → http://localhost:$(TRINO_PORT)"
	@echo "  [4/5] jupyter     (Notebooks)    → http://localhost:$(JUPYTER_PORT)"
	@echo "  [5/5] frontend    (Web UI)       → http://localhost:$(FRONTEND_PORT)"
	@echo ""
	@echo "Main Access Point (via nginx):"
	@echo "  Frontend:       http://localhost"
	@echo "  VAST API:       http://localhost/api/vastpy/*"
	@echo "  Trino API:      http://localhost/api/trino/*"
	@echo ""
	@echo "To view Jupyter token: make logs | grep token"

# ============================================================================
# NFS Mount Management
# ============================================================================

# Mount VAST NFS for Jupyter notebooks
mount-nfs:
	@./backend/scripts/mount-nfs.sh

# Unmount VAST NFS
umount-nfs:
	@./backend/scripts/umount-nfs.sh

# Fix Jupyter mount issues (first-time setup / troubleshooting)
fix-mounts:
	@./backend/scripts/fix-jupyter-mounts.sh

# Diagnose Jupyter configuration issues
diagnose:
	@./backend/scripts/diagnose-jupyter-config.sh

# Clean up NFS mount (remove stray config files)
clean-nfs:
	@./backend/scripts/cleanup-nfs-mount.sh

.PHONY: mount-nfs umount-nfs fix-mounts diagnose clean-nfs
