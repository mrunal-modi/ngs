.PHONY: help start stop restart logs build clean cleanup status shell exec config-check

# Load environment variables from .env file
ifneq (,$(wildcard ./.env))
	include .env
	export
endif

# Set defaults if not in .env
CONTAINER_NAME ?= vast-jupyter
NETWORK_NAME ?= vast-network
JUPYTER_PORT ?= 8890

# Default target
help:
	@echo "Available commands:"
	@echo "  make start        - Start the services"
	@echo "  make stop         - Stop the services"
	@echo "  make restart      - Restart the services"
	@echo "  make logs         - View service logs"
	@echo "  make build        - Build/rebuild the Docker image"
	@echo "  make clean        - Stop and remove containers"
	@echo "  make cleanup      - Full cleanup (containers, images, volumes)"
	@echo "  make status       - Show container status"
	@echo "  make shell        - Open shell in running container"
	@echo "  make exec CMD=... - Execute command in container"
	@echo "  make config-check - Verify configuration"

# Verify .env file exists
config-check:
	@if [ ! -f .env ]; then \
		echo "ERROR: .env file not found!"; \
		echo "Run: cp sample.env .env"; \
		echo "Then edit .env with your configuration"; \
		exit 1; \
	fi
	@echo "Configuration:"
	@echo "  CONTAINER_NAME: $(CONTAINER_NAME)"
	@echo "  NETWORK_NAME: $(NETWORK_NAME)"
	@echo "  JUPYTER_PORT: $(JUPYTER_PORT)"
	@echo "  LINUX_CLIENT_MOUNT: $(LINUX_CLIENT_MOUNT)"

# Start services
start: config-check
	docker-compose up -d
	@echo ""
	@echo "✓ Services started successfully!"
	@echo "  Container: $(CONTAINER_NAME)"
	@echo "  Network: $(NETWORK_NAME)"
	@echo "  Access Jupyter at: http://localhost:$(JUPYTER_PORT)"

# Stop services
stop:
	docker-compose down

# Restart services
restart: stop start

# View logs
logs:
	docker-compose logs -f

# Build/rebuild image
build:
	docker-compose build --no-cache

# Stop and remove containers
clean:
	docker-compose down

# Full cleanup: containers, images, and volumes
cleanup:
	docker-compose down -v
	@docker rmi -f $(CONTAINER_NAME) 2>/dev/null || true
	@echo "Full cleanup complete"

# Show status
status:
	@echo "Container Status:"
	@docker-compose ps
	@echo ""
	@echo "Network Info:"
	@docker network inspect $(NETWORK_NAME) 2>/dev/null | grep -A 5 "Containers" || echo "Network not found"

# Open shell in running container
shell:
	@docker exec -it $(CONTAINER_NAME) /bin/bash || echo "Container not running. Use 'make start' first."

# Execute arbitrary command in container
exec:
	@if [ -z "$(CMD)" ]; then \
		echo "Usage: make exec CMD='your command'"; \
		exit 1; \
	fi
	@docker exec -it $(CONTAINER_NAME) $(CMD)
