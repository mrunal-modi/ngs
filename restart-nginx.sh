#!/bin/bash
# Script to restart nginx on the server to apply configuration changes

echo "Restarting nginx container on server..."
docker-compose restart nginx

echo ""
echo "Checking nginx status..."
docker-compose ps nginx

echo ""
echo "If nginx is running, the S3 routes should now be available."
echo "You can test by accessing http://10.143.11.111/api/s3/buckets"
