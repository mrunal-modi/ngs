#!/bin/bash
# Kill all Next.js dev servers

echo "Killing dev servers on ports 3000-3003..."
lsof -ti:3000,3001,3002,3003 2>/dev/null | xargs kill -9 2>/dev/null
echo "✓ Done! You can now run: npm run dev"
