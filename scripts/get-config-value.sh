#!/bin/bash
# Extract a value from config.yaml
# Usage: ./get-config-value.sh <yaml_path> [default_value]
# Example: ./get-config-value.sh jupyter.workspace_path ./jupyter-notebooks

CONFIG_FILE="config.yaml"
BACKEND_CONFIG="backend/config.yaml"

# Determine which config file to use
if [ -f "$CONFIG_FILE" ]; then
    FILE="$CONFIG_FILE"
elif [ -f "$BACKEND_CONFIG" ]; then
    FILE="$BACKEND_CONFIG"
else
    # No config file found, return default if provided
    if [ -n "$2" ]; then
        echo "$2"
        exit 0
    else
        echo "ERROR: No config.yaml found" >&2
        exit 1
    fi
fi

YAML_PATH="$1"
DEFAULT_VALUE="$2"

# Extract value using grep and awk
# For nested paths like "jupyter.workspace_path", we need to find the section first
if echo "$YAML_PATH" | grep -q '\.'; then
    # Split path into section and key (e.g., "jupyter.workspace_path" -> "jupyter" + "workspace_path")
    SECTION=$(echo "$YAML_PATH" | cut -d'.' -f1)
    KEY=$(echo "$YAML_PATH" | cut -d'.' -f2-)

    # Extract value by finding section, then key within that section
    VALUE=$(awk -v section="$SECTION" -v key="$KEY" '
        $0 ~ "^" section ":" { in_section=1; next }
        in_section && /^[a-z]/ { in_section=0 }
        in_section && $1 == key ":" {
            gsub(/^[ \t]*/, "");           # Remove leading whitespace
            gsub(key ":", "");              # Remove key name
            gsub(/^[ \t"]*/, "");           # Remove leading quotes/spaces
            gsub(/#.*$/, "");               # Remove comments
            gsub(/[ \t"]*$/, "");           # Remove trailing quotes/spaces
            print;
            exit
        }
    ' "$FILE")
else
    # Simple top-level key
    VALUE=$(grep "^$YAML_PATH:" "$FILE" | awk '{print $2}' | tr -d '"' | sed 's/#.*$//' | tr -d ' ')
fi

# Return value or default
if [ -n "$VALUE" ]; then
    echo "$VALUE"
else
    if [ -n "$DEFAULT_VALUE" ]; then
        echo "$DEFAULT_VALUE"
    else
        echo "ERROR: No value found for $YAML_PATH and no default provided" >&2
        exit 1
    fi
fi
