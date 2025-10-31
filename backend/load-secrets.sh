#!/bin/bash
# Load secrets from secrets.yaml and export as environment variables
# This script is sourced by docker-compose to provide Trino with VastDB credentials

set -a  # Automatically export all variables

# Check if secrets.yaml exists
if [ ! -f "secrets.yaml" ]; then
    echo "Warning: secrets.yaml not found - using defaults"
    exit 0
fi

# Parse secrets.yaml using Python (more reliable than shell YAML parsing)
python3 - <<'PYTHON'
import yaml
import os

try:
    with open('secrets.yaml', 'r') as f:
        secrets = yaml.safe_load(f)

    # Export S3/VastDB credentials from secrets.yaml
    if 's3_endpoint' in secrets:
        print(f"VASTDB_ENDPOINT={secrets['s3_endpoint']}")
    if 's3_data_endpoints' in secrets:
        print(f"VASTDB_DATA_ENDPOINTS={secrets['s3_data_endpoints']}")
    if 's3_access_key' in secrets:
        print(f"VASTDB_ACCESS_KEY={secrets['s3_access_key']}")
    if 's3_secret_key' in secrets:
        print(f"VASTDB_SECRET_KEY={secrets['s3_secret_key']}")

except Exception as e:
    print(f"# Error loading secrets.yaml: {e}", file=os.sys.stderr)
PYTHON

set +a
