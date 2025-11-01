#!/bin/bash
# FileBrowser S3 Mount Entrypoint
# Mounts VAST S3 bucket using s3fs-fuse before starting FileBrowser
# Reads credentials from config.yaml + secrets.yaml (same pattern as VAST API)

set -e

echo "🚀 Starting FileBrowser with S3 backend..."

# Load configuration from YAML files (same pattern as VAST API)
CONFIG_LOCATIONS=(
    "/etc/vast"
    "/app"
)

S3_ENDPOINT=""
S3_ACCESS_KEY=""
S3_SECRET_KEY=""
S3_BUCKET=""

# Find and load config files
for location in "${CONFIG_LOCATIONS[@]}"; do
    if [ -f "$location/config.yaml" ] && [ -f "$location/secrets.yaml" ]; then
        echo "📄 Loading config from $location"

        # Extract S3 config using simple grep/awk (no Python dependencies)
        S3_ENDPOINT=$(grep -A 5 "^s3:" "$location/config.yaml" | grep "endpoint:" | awk '{print $2}' | tr -d '"')
        S3_BUCKET=$(grep -A 5 "^s3:" "$location/config.yaml" | grep "default_bucket:" | awk '{print $2}' | tr -d '"')

        # Extract S3 secrets
        S3_ACCESS_KEY=$(grep "s3_access_key:" "$location/secrets.yaml" | awk '{print $2}' | tr -d '"')
        S3_SECRET_KEY=$(grep "s3_secret_key:" "$location/secrets.yaml" | awk '{print $2}' | tr -d '"')

        break
    fi
done

# Fallback to environment variables if YAML not found
if [ -z "$S3_ENDPOINT" ]; then
    S3_ENDPOINT="${S3_ENDPOINT}"
    S3_ACCESS_KEY="${S3_ACCESS_KEY}"
    S3_SECRET_KEY="${S3_SECRET_KEY}"
    S3_BUCKET="${S3_BUCKET}"
fi

# Check if S3 credentials are available
if [ -z "$S3_ENDPOINT" ] || [ -z "$S3_ACCESS_KEY" ] || [ -z "$S3_SECRET_KEY" ] || [ -z "$S3_BUCKET" ]; then
    echo "⚠️  S3 credentials not configured. Falling back to local filesystem."
    echo "   Configure config.yaml + secrets.yaml at /etc/vast or /app"
    echo "   Or set environment variables: S3_ENDPOINT, S3_ACCESS_KEY, S3_SECRET_KEY, S3_BUCKET"

    # Start FileBrowser without S3 mount
    exec /filebrowser
fi

echo "📦 S3 Bucket: $S3_BUCKET"
echo "🌐 S3 Endpoint: $S3_ENDPOINT"

# Create s3fs password file
echo "$S3_ACCESS_KEY:$S3_SECRET_KEY" > /tmp/.passwd-s3fs
chmod 600 /tmp/.passwd-s3fs

# Extract host from endpoint (remove http:// or https://)
S3_HOST=$(echo "$S3_ENDPOINT" | sed 's|https\?://||')

# Mount S3 bucket using s3fs-fuse
echo "🔗 Mounting S3 bucket $S3_BUCKET to /srv..."

# Mount with s3fs
s3fs "$S3_BUCKET" /srv \
    -o passwd_file=/tmp/.passwd-s3fs \
    -o url="$S3_ENDPOINT" \
    -o use_path_request_style \
    -o allow_other \
    -o umask=0022 \
    -o no_check_certificate \
    -o enable_noobj_cache

if [ $? -eq 0 ]; then
    echo "✅ S3 bucket mounted successfully at /srv"
    echo "📊 Multiprotocol demo: Jupyter writes via NFS, FileBrowser reads via S3"
else
    echo "❌ Failed to mount S3 bucket"
    echo "   Falling back to local filesystem"
fi

# Start FileBrowser
echo "🌐 Starting FileBrowser web interface..."
exec /filebrowser
