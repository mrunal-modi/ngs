#!/bin/bash
#
# DEPRECATED: This script has been moved to scripts/umount-nfs.sh
#
# This wrapper is kept for backwards compatibility.
# Please use the new location: scripts/umount-nfs.sh
#

echo "⚠️  This script has been moved to scripts/umount-nfs.sh"
echo "    Redirecting to new location..."
echo ""

# Call the new script
exec "$(dirname "$0")/../../scripts/umount-nfs.sh"
