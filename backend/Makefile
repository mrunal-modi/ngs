.PHONY: help start start-backend start-jupyter start-all stop restart logs build clean cleanup status shell shell-api shell-jupyter exec config-check run rebuild

# Load environment variables from .env file
ifneq (,$(wildcard ./.env))
	include .env
	export
endif

# Set defaults if not in .env
CONTAINER_NAME ?= vast-api
JUPYTER_CONTAINER_NAME ?= vast-jupyter
NETWORK_NAME ?= vast-network
API_PORT ?= 8000
JUPYTER_PORT ?= 8890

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
	@echo "  make clean            - Stop and remove containers"
	@echo "  make cleanup          - Full cleanup (containers, images, volumes)"
	@echo "  make status           - Show container status"
	@echo ""
	@echo "  DEBUGGING:"
	@echo "  make shell-api        - Open shell in API container"
	@echo "  make shell-jupyter    - Open shell in Jupyter container"
	@echo "  make exec CMD=...     - Execute command in API container"
	@echo "  make config-check     - Verify configuration"
	@echo ""
	@echo "  FRONTEND (run locally on your laptop):"
	@echo "  cd frontend && npm install && npm run dev"

# Verify configuration files exist (auto-copy from .sample if missing)
config-check:
	@if [ ! -f .env ]; then \
		if [ -f sample.env ]; then \
			echo "⚠️  .env not found, copying from sample.env..."; \
			cp sample.env .env; \
			echo "⚠️  IMPORTANT: Edit .env with your configuration before continuing!"; \
			echo "   Press Ctrl+C to cancel, or Enter to continue with sample values..."; \
			read dummy; \
		else \
			echo "ERROR: .env and sample.env not found!"; \
			exit 1; \
		fi; \
	fi
	@if [ ! -f backend/config.yaml ]; then \
		if [ -f backend/config.yaml.sample ]; then \
			echo "⚠️  backend/config.yaml not found, copying from backend/config.yaml.sample..."; \
			cp backend/config.yaml.sample backend/config.yaml; \
			echo "⚠️  IMPORTANT: Edit backend/config.yaml with your VAST environment!"; \
		else \
			echo "ERROR: backend/config.yaml.sample not found!"; \
			exit 1; \
		fi; \
	fi
	@if [ ! -f backend/secrets.yaml ]; then \
		if [ -f backend/secrets.yaml.sample ]; then \
			echo "⚠️  backend/secrets.yaml not found, copying from backend/secrets.yaml.sample..."; \
			cp backend/secrets.yaml.sample backend/secrets.yaml; \
			echo "⚠️  IMPORTANT: Edit backend/secrets.yaml with your credentials!"; \
		else \
			echo "ERROR: backend/secrets.yaml.sample not found!"; \
			exit 1; \
		fi; \
	fi
	@echo "✓ Configuration files ready"
	@echo "  API Container: $(CONTAINER_NAME)"
	@echo "  Jupyter Container: $(JUPYTER_CONTAINER_NAME)"
	@echo "  Network: $(NETWORK_NAME)"
	@echo "  API Port: $(API_PORT)"
	@echo "  Jupyter Port: $(JUPYTER_PORT)"
	@# Check NFS mount if NFS_MOUNT_PATH is configured
	@if [ ! -z "$(NFS_MOUNT_PATH)" ]; then \
		echo ""; \
		echo "=== Checking NFS Mount ==="; \
		if mountpoint -q "$(NFS_MOUNT_PATH)" 2>/dev/null; then \
			echo "✓ NFS mount active at $(NFS_MOUNT_PATH)"; \
			df -h "$(NFS_MOUNT_PATH)" | tail -n 1; \
		else \
			echo "⚠️  NFS mount NOT found at $(NFS_MOUNT_PATH)"; \
			echo "   Run: make mount-nfs"; \
			exit 1; \
		fi; \
		if [ -d ./jupyter-notebooks ]; then \
			echo "⚠️  WARNING: Local ./jupyter-notebooks directory exists!"; \
			echo "   Run: make fix-mounts"; \
		fi; \
	else \
		echo ""; \
		echo "ℹ️  NFS mount not configured (using local ./jupyter-notebooks)"; \
		echo "   To enable VAST NFS storage, set NFS_MOUNT_PATH in .env"; \
	fi

# Start backend services (API + Jupyter) - USE THIS ON SERVER
start-backend: config-check
	docker-compose --profile backend up -d
	@echo ""
	@echo "✓ Backend services started successfully!"
	@echo "  API Container: $(CONTAINER_NAME)"
	@echo "  Jupyter Container: $(JUPYTER_CONTAINER_NAME)"
	@echo "  Network: $(NETWORK_NAME)"
	@echo ""
	@echo "Access URLs (replace <server-ip> with actual server IP):"
	@echo "  Backend API: http://<server-ip>:$(API_PORT)"
	@echo "  Jupyter:     http://<server-ip>:$(JUPYTER_PORT)"
	@echo ""
	@echo "For frontend development on your laptop:"
	@echo "  1. cd frontend"
	@echo "  2. Create .env.local with: NEXT_PUBLIC_API_URL=http://<server-ip>:$(API_PORT)"
	@echo "  3. npm install"
	@echo "  4. npm run dev"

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

# Stop and remove containers
clean:
	docker-compose --profile all down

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

# Quick run: rebuild and start (recommended after git pull)
run: config-check
	@echo "=== Rebuilding and starting services ==="
	docker-compose --profile backend build
	docker-compose --profile backend up -d
	@echo ""
	@echo "✓ Services started successfully!"
	@echo "  API: http://localhost:$(API_PORT)"
	@echo "  Jupyter: http://localhost:$(JUPYTER_PORT)"
	@echo ""
	@echo "To view Jupyter token: make logs | grep token"

# Full rebuild: stop, remove, rebuild, start
rebuild: config-check
	@echo "=== Stopping and removing containers ==="
	docker-compose --profile all down --rmi all
	@echo "=== Rebuilding containers from scratch ==="
	docker-compose --profile backend build --no-cache
	@echo "=== Starting services ==="
	docker-compose --profile backend up -d
	@echo ""
	@echo "✓ Full rebuild complete!"
	@echo "  API: http://localhost:$(API_PORT)"
	@echo "  Jupyter: http://localhost:$(JUPYTER_PORT)"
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

# Fix Jupyter mount issues (first-time setup / troubleshooting)
fix-mounts:
	@./scripts/fix-jupyter-mounts.sh

# Diagnose Jupyter configuration issues
diagnose:
	@./scripts/diagnose-jupyter-config.sh

# Clean up NFS mount (remove stray config files)
clean-nfs:
	@./scripts/cleanup-nfs-mount.sh

.PHONY: mount-nfs umount-nfs fix-mounts diagnose clean-nfs
