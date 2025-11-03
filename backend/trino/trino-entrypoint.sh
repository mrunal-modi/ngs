#!/bin/bash
# Trino entrypoint that loads VastDB credentials from secrets.yaml
# This makes secrets.yaml the single source of truth (Kubernetes-friendly)

set -e

echo "🔐 Loading VastDB credentials from /etc/vast/secrets.yaml..."

# Export S3/VastDB credentials from secrets.yaml using Python
if [ -f "/etc/vast/secrets.yaml" ]; then
    # Load and export credentials
    eval $(python3 - <<'PYTHON'
import yaml
import sys

try:
    with open('/etc/vast/secrets.yaml', 'r') as f:
        secrets = yaml.safe_load(f)

    # Export VastDB credentials (separate from S3 credentials)
    if 's3_endpoint' in secrets:
        print(f"export VASTDB_ENDPOINT='{secrets['s3_endpoint']}'")
    if 's3_data_endpoints' in secrets:
        print(f"export VASTDB_DATA_ENDPOINTS='{secrets['s3_data_endpoints']}'")

    # Try new vastdb_access_key first, fallback to s3_access_key for backward compatibility
    if 'vastdb_access_key' in secrets:
        print(f"export VASTDB_ACCESS_KEY='{secrets['vastdb_access_key']}'")
    elif 's3_access_key' in secrets:
        print(f"export VASTDB_ACCESS_KEY='{secrets['s3_access_key']}'")

    if 'vastdb_secret_key' in secrets:
        print(f"export VASTDB_SECRET_KEY='{secrets['vastdb_secret_key']}'")
    elif 's3_secret_key' in secrets:
        print(f"export VASTDB_SECRET_KEY='{secrets['s3_secret_key']}'")

    # Debug: Print success message
    print("echo '✅ VastDB credentials loaded successfully'", file=sys.stderr)

except Exception as e:
    print(f"echo '❌ Error loading secrets.yaml: {e}'", file=sys.stderr)
    sys.exit(1)
PYTHON
)

    # Verify exports worked
    if [ -z "$VASTDB_ENDPOINT" ]; then
        echo "❌ Error: VASTDB_ENDPOINT not set after loading secrets.yaml"
        exit 1
    fi

    echo "📊 Trino will use:"
    echo "   Endpoint: $VASTDB_ENDPOINT"
    echo "   Access Key: ${VASTDB_ACCESS_KEY:0:10}..."
else
    echo "❌ Error: /etc/vast/secrets.yaml not found"
    exit 1
fi

# Start Trino using the official entrypoint
echo "🚀 Starting Trino..."
exec /usr/lib/trino/bin/run-trino
