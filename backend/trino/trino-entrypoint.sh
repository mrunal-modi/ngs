#!/bin/bash
# Trino entrypoint that loads VastDB credentials from secrets.yaml
# This allows Trino to use the same shared secrets as other services

set -e

echo "Loading VastDB credentials from /etc/vast/secrets.yaml..."

# Export S3/VastDB credentials from secrets.yaml using Python
if [ -f "/etc/vast/secrets.yaml" ]; then
    eval $(python3 - <<'PYTHON'
import yaml
import os

try:
    with open('/etc/vast/secrets.yaml', 'r') as f:
        secrets = yaml.safe_load(f)

    # Export S3/VastDB credentials
    if 's3_endpoint' in secrets:
        print(f"export VASTDB_ENDPOINT='{secrets['s3_endpoint']}'")
    if 's3_data_endpoints' in secrets:
        print(f"export VASTDB_DATA_ENDPOINTS='{secrets['s3_data_endpoints']}'")
    if 's3_access_key' in secrets:
        print(f"export VASTDB_ACCESS_KEY='{secrets['s3_access_key']}'")
    if 's3_secret_key' in secrets:
        print(f"export VASTDB_SECRET_KEY='{secrets['s3_secret_key']}'")
except Exception as e:
    import sys
    print(f"echo 'Warning: Could not load secrets.yaml: {e}'", file=sys.stderr)
PYTHON
)
    echo "VastDB credentials loaded successfully"
else
    echo "Warning: /etc/vast/secrets.yaml not found - using environment defaults"
fi

# Start Trino using the official entrypoint
exec /usr/lib/trino/bin/run-trino
