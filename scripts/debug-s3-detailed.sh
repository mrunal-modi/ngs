#!/bin/bash
# Detailed S3 Permission Diagnostic
# Tests each bucket individually to see which ones are accessible

set -e

CONTAINER=$(docker ps --format '{{.Names}}' | grep -i s3 | head -1)

if [ -z "$CONTAINER" ]; then
    echo "❌ Error: S3 browser container not found"
    exit 1
fi

echo "✓ Found S3 browser container: $CONTAINER"
echo ""

docker exec "$CONTAINER" python3 -c "
import boto3
import yaml
from botocore.exceptions import ClientError

# Load config
with open('/etc/vast/config.yaml') as f:
    config = yaml.safe_load(f)
with open('/etc/vast/secrets.yaml') as f:
    secrets = yaml.safe_load(f)

s3_config = config.get('s3', {})
client = boto3.client(
    's3',
    endpoint_url=s3_config.get('endpoint'),
    aws_access_key_id=secrets.get('s3_access_key'),
    aws_secret_access_key=secrets.get('s3_secret_key'),
    region_name=s3_config.get('region', 'us-east-1'),
    verify=s3_config.get('verify_ssl', False)
)

print('=' * 60)
print('Detailed S3 Permission Analysis')
print('=' * 60)
print()

# Get list of buckets
try:
    response = client.list_buckets()
    buckets = [b['Name'] for b in response.get('Buckets', [])]
    print(f'Found {len(buckets)} bucket(s) via list_buckets()')
    print()
except Exception as e:
    print(f'✗ Cannot list buckets: {e}')
    buckets = []

# Test each bucket individually
for bucket_name in buckets:
    print(f'Testing bucket: {bucket_name}')
    print('-' * 60)

    # Test 1: ListBucket (list objects)
    try:
        response = client.list_objects_v2(Bucket=bucket_name, MaxKeys=1)
        obj_count = response.get('KeyCount', 0)
        print(f'  ✓ list_objects_v2: SUCCESS ({obj_count} object(s))')
    except ClientError as e:
        error_code = e.response['Error']['Code']
        error_msg = e.response['Error']['Message']
        print(f'  ✗ list_objects_v2: FAILED - {error_code}: {error_msg}')
    except Exception as e:
        print(f'  ✗ list_objects_v2: ERROR - {e}')

    # Test 2: GetObject (if objects exist)
    try:
        # First get an object key if any exist
        response = client.list_objects_v2(Bucket=bucket_name, MaxKeys=1)
        if response.get('KeyCount', 0) > 0:
            key = response['Contents'][0]['Key']
            # Try to get object metadata (head_object is lighter than get_object)
            client.head_object(Bucket=bucket_name, Key=key)
            print(f'  ✓ head_object: SUCCESS (tested on {key})')
        else:
            print(f'  - head_object: SKIPPED (no objects in bucket)')
    except ClientError as e:
        error_code = e.response['Error']['Code']
        if error_code == 'NoSuchKey':
            print(f'  - head_object: SKIPPED (object was deleted)')
        else:
            print(f'  ✗ head_object: FAILED - {error_code}')
    except Exception as e:
        print(f'  - head_object: SKIPPED')

    print()

print('=' * 60)
print('Summary')
print('=' * 60)
print()
print('If you see \"AccessDenied\" for mmodi-jupyter-notebooks:')
print('  1. The policy may not be attached to the correct S3 user')
print('  2. There may be a bucket-level policy blocking access')
print('  3. The bucket may be in a different tenant/view')
print()
print('Next step: Check VAST VMS UI → S3 → Buckets → mmodi-jupyter-notebooks')
print('  - Click on the bucket')
print('  - Check \"Bucket Policy\" tab')
print('  - Check \"Permissions\" or \"Access Control\" settings')
"
