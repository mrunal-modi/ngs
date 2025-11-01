# VAST Demo Stack - Makefile
# Comprehensive orchestration for development and production environments
# Supports: Local dev, Remote server deployment, NFS mounting, Multi-container stack

.PHONY: help build run down restart logs clean rebuild config-check check-nfs auto-mount-nfs shell exec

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
	@echo "Quick Start:"
	@echo "  make run          - Start all services (auto-creates config if needed)"
	@echo "  make down         - Stop all services"
	@echo "  make restart      - Restart all services"
	@echo "  make logs         - View logs (all containers)"
	@echo ""
	@echo "Development:"
	@echo "  make build        - Build all Docker images"
	@echo "  make rebuild      - Clean rebuild (no cache)"
	@echo "  make shell        - Open shell in container (default: vast-jupyter)"
	@echo "                      Usage: make shell CONTAINER=vast-api"
	@echo "  make exec         - Execute command in container"
	@echo "                      Usage: make exec CONTAINER=vast-api COMMAND='ls -la'"
	@echo ""
	@echo "Configuration:"
	@echo "  make config-check - Verify/create config files"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean        - Remove containers, volumes, and images"
	@echo ""
	@echo "Setup Instructions:"
	@echo "  1. git clone && cd vast-demo-stack"
	@echo "  2. make run           (auto-creates config from samples)"
	@echo "  3. Edit backend/config.yaml and backend/secrets.yaml"
	@echo "  4. make restart       (apply new config)"
	@echo "  - Edit config.yaml with VAST endpoints and settings"
	@echo "  - Edit secrets.yaml with credentials"
	@echo "  - Run 'make restart' to apply changes"

build: config-check
	@echo "Building Docker images..."
	$(COMPOSE) --profile all build

run: config-check
	@echo "Starting VAST Demo Stack..."
	@echo "Access points:"
	@echo "  - Frontend:        http://localhost (or http://<server-ip>)"
	@echo "  - Jupyter:         http://localhost/jupyter"
	@echo "  - Trino:           http://localhost:8080"
	@echo "  - VAST API:        http://localhost:8000"
	@echo "  - S3 Browser:      http://localhost/s3-browser"
	@echo ""
	$(COMPOSE) --profile all up -d
	@echo ""
	@echo "✓ All services started"
	@$(DOCKER) ps --filter "name=vast-" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

down:
	@echo "Stopping all services..."
	$(COMPOSE) --profile all down 2>/dev/null || $(DOCKER) stop $$($(DOCKER) ps -q) 2>/dev/null || true

restart: down run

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

rebuild: down config-check build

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

# Check if NFS mount is configured and available
check-nfs:
	@echo "=== NFS Mount Check ==="
	@if [ "$(JUPYTER_WORKSPACE_PATH)" != "./jupyter-notebooks" ]; then \
		echo ""; \
		echo "ℹ️  NFS mount configured: $(JUPYTER_WORKSPACE_PATH)"; \
		if mountpoint -q "$(JUPYTER_WORKSPACE_PATH)" 2>/dev/null || [ -d "$(JUPYTER_WORKSPACE_PATH)" ]; then \
			echo "✓ NFS mount available"; \
		else \
			echo "⚠️  NFS mount path not available: $(JUPYTER_WORKSPACE_PATH)"; \
			echo "   Create mount point: sudo mkdir -p $(JUPYTER_WORKSPACE_PATH)"; \
			echo "   Mount NFS: sudo mount -t nfs -o <options> <server>:<path> $(JUPYTER_WORKSPACE_PATH)"; \
		fi; \
	else \
		echo ""; \
		echo "ℹ️  NFS mount not configured (using local ./jupyter-notebooks)"; \
		echo "   To enable VAST NFS storage, set jupyter.workspace_path in backend/config.yaml"; \
	fi

# Auto-mount NFS if needed (called by run target)
auto-mount-nfs:
	@# Future enhancement: Auto-mount NFS based on config.yaml settings
	@# For now, this is a placeholder - users must manually mount NFS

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
