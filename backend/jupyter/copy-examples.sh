#!/bin/bash
# Copy example notebooks to NFS workspace on startup
# This allows users to edit examples while preserving originals in the container
# Only copies files that exist in the source (examples directory)
# User-created notebooks in /work will NOT be overwritten

EXAMPLES_SOURCE="/home/jovyan/examples"
EXAMPLES_DEST="/home/jovyan/work/examples"

echo "📚 Checking for example notebooks..."

# Create examples directory in workspace if it doesn't exist
if [ ! -d "$EXAMPLES_DEST" ]; then
    echo "📁 Creating examples directory in workspace..."
    mkdir -p "$EXAMPLES_DEST"
fi

# Copy each example notebook from source to destination
# This will overwrite existing example notebooks but won't touch user-created files
echo "📋 Copying example notebooks to workspace..."
COPIED_COUNT=0

# Find all notebooks in source and copy them
find "$EXAMPLES_SOURCE" -name "*.ipynb" -type f | while read -r source_file; do
    # Get relative path from source directory
    rel_path="${source_file#$EXAMPLES_SOURCE/}"
    dest_file="$EXAMPLES_DEST/$rel_path"

    # Create destination directory if needed
    dest_dir=$(dirname "$dest_file")
    mkdir -p "$dest_dir"

    # Copy the file (will overwrite if exists)
    cp "$source_file" "$dest_file"
    COPIED_COUNT=$((COPIED_COUNT + 1))
done

# Count total notebooks in examples directory
NOTEBOOK_COUNT=$(find "$EXAMPLES_DEST" -name "*.ipynb" | wc -l)
echo "✅ Refreshed example notebooks in $EXAMPLES_DEST"
echo "📊 Total notebooks in examples: $NOTEBOOK_COUNT"
echo "💡 Example notebooks are refreshed on container restart"
echo "💡 User-created notebooks outside /work/examples are never modified"
