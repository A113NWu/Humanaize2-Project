#!/bin/bash
# Build Arch Linux PKGBUILD package for Humanaize 2.0 Agent

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
VERSION=$(grep -o '"version": *"[^"]*"' "$PROJECT_ROOT/config/version.json" | sed 's/"version": *"\([^"]*\)"/\1/')
ARCH_DIR="$SCRIPT_DIR/arch"
OUTPUT_DIR="$SCRIPT_DIR/output"

mkdir -p "$OUTPUT_DIR"

echo "Building Arch Linux package for Humanaize2 v$VERSION"
echo "Output: $OUTPUT_DIR"

# Create source tarball with top-level directory
cd "$PROJECT_ROOT"
TMPDIR=$(mktemp -d)
mkdir -p "$TMPDIR/Humanaize2-Project-${VERSION}"
cp -r src skills prompt data config languages Assets installer "$TMPDIR/Humanaize2-Project-${VERSION}/"
tar czf "$OUTPUT_DIR/humanaize2-${VERSION}.tar.gz" -C "$TMPDIR" "Humanaize2-Project-${VERSION}"
rm -rf "$TMPDIR"

# Update PKGBUILD version
sed -i "s/pkgver=.*/pkgver=${VERSION}/" "$ARCH_DIR/PKGBUILD"

# Copy source tarball to arch dir for makepkg
cp "$OUTPUT_DIR/humanaize2-${VERSION}.tar.gz" "$ARCH_DIR/"

# Build package using makepkg if available
if command -v makepkg >/dev/null 2>&1; then
    cd "$ARCH_DIR"
    makepkg -s --noconfirm
    mv *.pkg.tar.zst "$OUTPUT_DIR/" 2>/dev/null || mv *.pkg.tar.xz "$OUTPUT_DIR/" || true
    echo "Arch package built successfully"
else
    echo "makepkg not found, created source tarball at $OUTPUT_DIR/humanaize2-${VERSION}.tar.gz"
    echo "To build PKGBUILD manually:"
    echo "  cd $ARCH_DIR && makepkg -s"
fi

ls -lh "$OUTPUT_DIR"
