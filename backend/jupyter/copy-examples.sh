#!/bin/bash
# Copy example notebooks to NFS workspace on startup
# This allows users to edit examples while preserving originals in the container
# Copies both vastpy-examples and trino-examples folders
# User-created notebooks in /work will NOT be overwritten

VASTPY_SOURCE="/home/jovyan/vastpy-examples"
VASTPY_DEST="/home/jovyan/work/vastpy-examples"
TRINO_SOURCE="/home/jovyan/trino-examples"
TRINO_DEST="/home/jovyan/work/trino-examples"

echo "📚 Checking for example notebooks..."

# Function to copy notebooks from source to destination
copy_notebooks() {
    local source=$1
    local dest=$2
    local name=$3

    if [ ! -d "$source" ]; then
        echo "⚠️  Source directory $source not found, skipping..."
        return
    fi

    # Create destination directory if it doesn't exist
    if [ ! -d "$dest" ]; then
        echo "📁 Creating $name directory in workspace..."
        mkdir -p "$dest"
    fi

    echo "📋 Copying $name notebooks to workspace..."

    # Find all notebooks in source and copy them
    find "$source" -name "*.ipynb" -type f | while read -r source_file; do
        # Get relative path from source directory
        rel_path="${source_file#$source/}"
        dest_file="$dest/$rel_path"

        # Create destination directory if needed
        dest_dir=$(dirname "$dest_file")
        mkdir -p "$dest_dir"

        # Copy the file (will overwrite if exists)
        cp "$source_file" "$dest_file"
    done

    # Also copy README if it exists
    if [ -f "$source/README.md" ]; then
        cp "$source/README.md" "$dest/"
    fi
}

# Copy VASTPy examples
copy_notebooks "$VASTPY_SOURCE" "$VASTPY_DEST" "VASTPy"

# Copy Trino examples
copy_notebooks "$TRINO_SOURCE" "$TRINO_DEST" "Trino"

# Count total notebooks
VASTPY_COUNT=$(find "$VASTPY_DEST" -name "*.ipynb" 2>/dev/null | wc -l)
TRINO_COUNT=$(find "$TRINO_DEST" -name "*.ipynb" 2>/dev/null | wc -l)
TOTAL_COUNT=$((VASTPY_COUNT + TRINO_COUNT))

echo "✅ Example notebooks refreshed successfully"
echo "📊 VASTPy notebooks: $VASTPY_COUNT"
echo "📊 Trino notebooks: $TRINO_COUNT"
echo "📊 Total notebooks: $TOTAL_COUNT"
echo "💡 Example notebooks are refreshed on container restart"
echo "💡 User-created notebooks outside example folders are never modified"
