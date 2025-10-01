.PHONY: help start stop restart logs build clean cleanup status

# Default target
help:
	@echo "Available commands:"
	@echo "  make start    - Start the services"
	@echo "  make stop     - Stop the services"
	@echo "  make restart  - Restart the services"
	@echo "  make logs     - View service logs"
	@echo "  make build    - Build/rebuild the Docker image"
	@echo "  make clean    - Stop and remove containers"
	@echo "  make cleanup  - Full cleanup (containers, images, volumes)"
	@echo "  make status   - Show container status"

# Start services
start:
	docker-compose up -d
	@echo "Services started. Access Jupyter at http://localhost:8890"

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
	docker rmi -f roche-demo 2>/dev/null || true
	@echo "Full cleanup complete"

# Show status
status:
	docker-compose ps
