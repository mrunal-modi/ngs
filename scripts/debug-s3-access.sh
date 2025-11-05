#!/bin/bash
# S3 Access Diagnostic Script
# This script checks which S3 buckets the configured user can access

set -e

# Find the S3 browser container
CONTAINER=$(docker ps --format '{{.Names}}' | grep -i s3 | head -1)

if [ -z "$CONTAINER" ]; then
    echo "❌ Error: S3 browser container not found"
    echo "Available containers:"
    docker ps --format '{{.Names}}'
    exit 1
fi

echo "✓ Found S3 browser container: $CONTAINER"
echo ""
echo "=================================="
echo "S3 Access Diagnostic"
echo "=================================="
echo ""

# Run diagnostic Python script inside the container
docker exec "$CONTAINER" python3 -c "
import boto3
import yaml
from botocore.exceptions import ClientError

# Load configuration
with open('/etc/vast/config.yaml') as f:
    config = yaml.safe_load(f)
with open('/etc/vast/secrets.yaml') as f:
    secrets = yaml.safe_load(f)

s3_config = config.get('s3', {})
endpoint = s3_config.get('endpoint')
region = s3_config.get('region', 'us-east-1')
verify_ssl = s3_config.get('verify_ssl', False)
default_bucket = s3_config.get('default_bucket')
access_key = secrets.get('s3_access_key', '')
secret_key = secrets.get('s3_secret_key', '')

print('S3 Configuration:')
print(f'  Endpoint: {endpoint}')
print(f'  Region: {region}')
print(f'  Verify SSL: {verify_ssl}')
print(f'  Default Bucket: {default_bucket}')
print(f'  Access Key: {access_key[:20]}...{access_key[-4:] if len(access_key) > 24 else \"\"}')
print(f'  Secret Key: {\"SET\" if secret_key else \"NOT SET\"}')
print()

# Create S3 client
client = boto3.client(
    's3',
    endpoint_url=endpoint,
    aws_access_key_id=access_key,
    aws_secret_access_key=secret_key,
    region_name=region,
    verify=verify_ssl
)

print('================================')
print('Test 1: List All Buckets')
print('================================')
try:
    response = client.list_buckets()
    buckets = response.get('Buckets', [])
    print(f'✓ SUCCESS: Can list buckets')
    print(f'  Found {len(buckets)} bucket(s):')
    for bucket in buckets:
        print(f'    - {bucket[\"Name\"]}')
except ClientError as e:
    error_code = e.response['Error']['Code']
    error_msg = e.response['Error']['Message']
    print(f'✗ FAILED: {error_code} - {error_msg}')
except Exception as e:
    print(f'✗ ERROR: {e}')

print()
print('================================')
print(f'Test 2: Access Default Bucket')
print(f'Bucket: {default_bucket}')
print('================================')
try:
    response = client.list_objects_v2(
        Bucket=default_bucket,
        MaxKeys=5
    )
    objects = response.get('Contents', [])
    print(f'✓ SUCCESS: Can access bucket \"{default_bucket}\"')
    print(f'  Found {response.get(\"KeyCount\", 0)} object(s) in listing:')
    for obj in objects[:5]:
        size = obj['Size']
        size_str = f'{size / 1024:.1f} KB' if size < 1048576 else f'{size / 1048576:.1f} MB'
        print(f'    - {obj[\"Key\"]} ({size_str})')
    if response.get('KeyCount', 0) == 0:
        print('    (bucket is empty)')
except ClientError as e:
    error_code = e.response['Error']['Code']
    error_msg = e.response['Error']['Message']
    print(f'✗ FAILED: {error_code} - {error_msg}')
    print()
    print('Possible causes:')
    print('  1. S3 user lacks permission to access this bucket')
    print('  2. Bucket does not exist')
    print('  3. Bucket is in a different tenant/namespace')
    print('  4. S3 policy not properly attached or active')
except Exception as e:
    print(f'✗ ERROR: {e}')

print()
print('================================')
print('Recommendations:')
print('================================')
print('1. Check VAST VMS UI → S3 Users → Verify policy is attached')
print('2. Check VAST VMS UI → S3 Buckets → Verify bucket exists and user has access')
print('3. Try creating a test bucket and granting explicit access')
print('4. If using multiple access keys, verify you are using the correct one')
"

echo ""
echo "=================================="
echo "Diagnostic complete"
echo "=================================="
