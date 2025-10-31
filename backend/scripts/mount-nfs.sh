#!/bin/bash
#
# DEPRECATED: This script has been moved to scripts/mount-nfs.sh
#
# This wrapper is kept for backwards compatibility.
# Please use the new location: scripts/mount-nfs.sh
#

echo "⚠️  This script has been moved to scripts/mount-nfs.sh"
echo "    Redirecting to new location..."
echo ""

# Call the new script
exec "$(dirname "$0")/../../scripts/mount-nfs.sh"
