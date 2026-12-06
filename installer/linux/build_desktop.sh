#!/bin/bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
VERSION=$(grep -o '"version": *"[^"]*"' "$PROJECT_ROOT/config/version.json" | sed 's/"version": *"\([^"]*\)"/\1/')
OUTPUT_DIR="$SCRIPT_DIR/output"
mkdir -p "$OUTPUT_DIR"

echo "Building MyGo Desktop for Humanaize2 v$VERSION"

cd "$PROJECT_ROOT/desktop"
# Ensure bun is available
if ! command -v bun >/dev/null 2>&1; then
    echo "bun not found, installing..."
    curl -fsSL https://bun.sh/install | bash
    export PATH="$HOME/.bun/bin:$PATH"
fi

# Install dependencies
bun install

# Build desktop binary
mygo build -o "$OUTPUT_DIR/Humanaize2-Desktop-$VERSION-linux-amd64" ./main.go

echo "Desktop binary built at $OUTPUT_DIR/Humanaize2-Desktop-$VERSION-linux-amd64"
