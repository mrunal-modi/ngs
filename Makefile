# VAST Demo Stack - Makefile
# Comprehensive orchestration for development and production environments
# Supports: Local dev, Remote server deployment, NFS mounting, Multi-container stack

.PHONY: help run stop clean config-check shell exec logs

# Default values
DEFAULT_CONTAINER := vast-jupyter
CONTAINER ?= $(DEFAULT_CONTAINER)

# Load environment variables from .env if it exists
-include .env
export

# Auto-detect if we need sudo for Docker (Linux without docker group)
DOCKER_COMPOSE := $(shell if command -v docker-compose >/dev/null 2>&1; then echo "docker-compose"; else echo "docker compose"; fi)
SUDO_CMD := $(shell if [ "$$(uname)" = "Linux" ] && ! groups | grep -q docker 2>/dev/null; then echo "sudo"; else echo ""; fi)
DOCKER := $(SUDO_CMD) docker
COMPOSE := $(SUDO_CMD) $(DOCKER_COMPOSE)

# Read JUPYTER_WORKSPACE_PATH from config.yaml (if available)
# Falls back to ./jupyter-notebooks if config.yaml doesn't exist yet
JUPYTER_WORKSPACE_PATH := $(shell ./scripts/get-config-value.sh jupyter.workspace_path 2>/dev/null || echo "./jupyter-notebooks")

help:
	@echo "VAST Demo Stack - Makefile Commands"
	@echo "===================================="
	@echo ""
	@echo "Essential Commands:"
	@echo "  make run          - Clean rebuild and start (removes all, builds from scratch)"
	@echo "  make stop         - Stop all services"
	@echo "  make clean        - Remove all containers, volumes, and images (interactive)"
	@echo "  make logs         - View logs (all containers)"
	@echo ""
	@echo "Advanced:"
	@echo "  make shell        - Open shell in container (default: vast-jupyter)"
	@echo "                      Usage: make shell CONTAINER=vast-api"
	@echo "  make exec         - Execute command in container"
	@echo "                      Usage: make exec CONTAINER=vast-api COMMAND='ls -la'"
	@echo ""
	@echo "Setup:"
	@echo "  1. git clone && cd vast-demo-stack"
	@echo "  2. make run              (creates config, builds, starts)"
	@echo "  3. Edit backend/config.yaml and backend/secrets.yaml"
	@echo "  4. make run              (clean rebuild with new config)"

run: config-check
	@echo "Starting VAST Demo Stack..."
	@# Check and fix NFS permissions if NFS mount exists
	@if [ -d "$(JUPYTER_WORKSPACE_PATH)" ] && [ "$$(stat -c %u 2>/dev/null || stat -f %u)" != "1001" ]; then \
		echo "=== Checking NFS Permissions ==="; \
		./scripts/fix-nfs-permissions.sh || true; \
	fi
	@# First, kill any containers using our ports directly (bypass docker-compose entirely)
	@echo "Force-stopping all vast-* containers..."
	@for container in $$($(DOCKER) ps -a --filter "name=vast-" --format "{{.Names}}" 2>/dev/null); do \
		$(DOCKER) stop $$container 2>/dev/null || true; \
		$(DOCKER) rm $$container 2>/dev/null || true; \
	done
	@# Remove vast images
	@echo "Removing old images..."
	@for image in $$($(DOCKER) images --filter "reference=vast-demo-stack*" --format "{{.ID}}" 2>/dev/null); do \
		$(DOCKER) rmi $$image 2>/dev/null || true; \
	done
	@# Remove the network manually if it still exists
	@$(DOCKER) network rm vast-network 2>/dev/null || true
	@# Brief wait for cleanup
	@sleep 1
	@# Build images from scratch using direct docker build (bypass docker-compose validation bug)
	@echo "Building images from scratch..."
	@echo "  Building vast-api..."
	@$(DOCKER) build --no-cache -t vast-demo-stack-vast-api ./backend/vast-api
	@echo "  Building trino..."
	@$(DOCKER) build --no-cache -t vast-demo-stack-trino ./backend/trino
	@echo "  Building jupyter..."
	@$(DOCKER) build --no-cache -t vast-demo-stack-jupyter ./backend/jupyter
	@echo "  Building s3-browser..."
	@$(DOCKER) build --no-cache -t vast-demo-stack-s3-browser ./backend/s3-browser
	@echo "  Building frontend..."
	@$(DOCKER) build --no-cache -t vast-demo-stack-frontend ./frontend
	@echo "✓ All images built successfully"
	@# Start containers using direct docker run (bypass docker-compose up validation bug)
	@echo ""
	@./scripts/start-containers.sh
	@echo ""
	@echo "✓ Stack is ready!"
	@echo ""
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "Access Points (via nginx - Port 80)"
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "  Dashboard:        http://localhost (or http://<server-ip>)"
	@echo "  S3 Browser:       http://localhost/s3-browser"
	@echo "  Jupyter Lab:      http://localhost/jupyter"
	@echo "  Trino Web UI:     http://localhost/trino"
	@echo ""
	@echo "Direct Container Access (for debugging)"
	@echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	@echo "  Frontend:         http://localhost:3000 (Next.js dev server)"
	@echo "  VAST API:         http://localhost:8000 (FastAPI docs)"
	@echo "  Trino:            http://localhost:8080 (direct)"
	@echo "  Jupyter:          http://localhost:8888 (direct)"
	@echo "  S3 Browser API:   http://localhost:8081 (boto3 backend)"
	@echo ""
	@echo "Recommendation: Use nginx routes (port 80) for demos"
	@echo ""
	@$(DOCKER) ps --filter "name=vast-" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

stop:
	@echo "Stopping all services..."
	@$(COMPOSE) --profile all down 2>/dev/null || $(DOCKER) stop $$($(DOCKER) ps -q) 2>/dev/null || true

logs:
	$(COMPOSE) --profile all logs -f

clean:
	@echo "WARNING: This will remove all containers, volumes, and images!"
	@read -p "Continue? (y/N): " confirm; \
	if [ "$$confirm" = "y" ] || [ "$$confirm" = "Y" ]; then \
		$(COMPOSE) --profile all down -v --rmi all 2>/dev/null || \
		($(DOCKER) stop $$($(DOCKER) ps -q) 2>/dev/null || true; \
		 $(DOCKER) rm $$($(DOCKER) ps -aq) 2>/dev/null || true; \
		 $(DOCKER) rmi $$($(DOCKER) images -q vast-demo-stack*) 2>/dev/null || true); \
		echo "✓ Cleanup complete"; \
	else \
		echo "Aborted"; \
	fi

# Verify configuration files exist (auto-copy from .sample if missing)
config-check:
	@echo "=== Configuration Check ==="
	@# Remove any incorrectly created directories (Docker Compose auto-creates them)
	@if [ -d backend/config.yaml ]; then \
		echo "⚠️  Removing incorrect backend/config.yaml directory..."; \
		rm -rf backend/config.yaml; \
	fi
	@if [ -d backend/secrets.yaml ]; then \
		echo "⚠️  Removing incorrect backend/secrets.yaml directory..."; \
		rm -rf backend/secrets.yaml; \
	fi
	@# Create config.yaml from sample if it doesn't exist
	@if [ ! -f backend/config.yaml ]; then \
		if [ -f backend/config.sample.yaml ]; then \
			echo "⚠️  backend/config.yaml not found, copying from backend/config.sample.yaml..."; \
			cp backend/config.sample.yaml backend/config.yaml; \
			echo "✓ Created backend/config.yaml"; \
			echo "⚠️  IMPORTANT: Edit backend/config.yaml with your VAST environment!"; \
		else \
			echo "❌ ERROR: backend/config.sample.yaml not found!"; \
			exit 1; \
		fi; \
	fi
	@# Create secrets.yaml from sample if it doesn't exist
	@if [ ! -f backend/secrets.yaml ]; then \
		if [ -f backend/secrets.sample.yaml ]; then \
			echo "⚠️  backend/secrets.yaml not found, copying from backend/secrets.sample.yaml..."; \
			cp backend/secrets.sample.yaml backend/secrets.yaml; \
			echo "✓ Created backend/secrets.yaml"; \
			echo "⚠️  IMPORTANT: Edit backend/secrets.yaml with your VAST credentials!"; \
		else \
			echo "❌ ERROR: backend/secrets.sample.yaml not found!"; \
			exit 1; \
		fi; \
	fi
	@echo "✓ Configuration files ready"

# Open interactive shell in a container
shell:
	@echo "Opening shell in $(CONTAINER)..."
	$(DOCKER) exec -it $(CONTAINER) /bin/bash || $(DOCKER) exec -it $(CONTAINER) /bin/sh

# Execute arbitrary command in a container
exec:
ifndef COMMAND
	@echo "ERROR: COMMAND not specified"
	@echo "Usage: make exec CONTAINER=vast-api COMMAND='ls -la'"
	@exit 1
endif
	@echo "Executing in $(CONTAINER): $(COMMAND)"
	$(DOCKER) exec -it $(CONTAINER) $(COMMAND)
