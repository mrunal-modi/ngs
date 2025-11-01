# FileBrowser with S3 support via s3fs-fuse
FROM filebrowser/filebrowser:latest

# Switch to root to install packages
USER root

# Install s3fs-fuse for mounting S3 buckets
RUN apk add --no-cache s3fs-fuse fuse bash

# Create mount point for S3
RUN mkdir -p /srv/s3

# Copy entrypoint script
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Set entrypoint
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
