#!/bin/bash
# Helper script to update secrets.yaml on server
# Run this after updating backend/secrets.yaml locally

SERVER="10.143.11.111"
SERVER_PATH="~/vast-demo-stack"

echo "📦 Updating secrets.yaml on server..."
echo ""
echo "This will:"
echo "  1. Copy backend/secrets.yaml to server"
echo "  2. Restart containers with new credentials"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Cancelled."
    exit 1
fi

# Copy secrets.yaml to server
echo "🔐 Copying secrets.yaml to server..."
scp backend/secrets.yaml ${SERVER}:${SERVER_PATH}/backend/secrets.yaml

if [ $? -ne 0 ]; then
    echo "❌ Failed to copy secrets.yaml"
    exit 1
fi

echo "✅ secrets.yaml copied successfully"
echo ""
echo "🔄 Now restart containers on server:"
echo "   ssh <user>@${SERVER}"
echo "   cd ${SERVER_PATH}"
echo "   make restart"
