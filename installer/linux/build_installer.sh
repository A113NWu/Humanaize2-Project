#!/bin/bash
# 打包「一體化安裝包」：主體 + 桌面端，解壓後執行 ./install.sh 即可完成安裝。
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
VERSION=$(grep -o '"version": *"[^"]*"' "$PROJECT_ROOT/config/version.json" | sed 's/"version": *"\([^"]*\)"/\1/')
NAME="Humanaize2-${VERSION}-linux-x86_64-installer"
OUT_DIR="$SCRIPT_DIR/output"
BUILD="$SCRIPT_DIR/build/installer"

rm -rf "$BUILD"
mkdir -p "$BUILD/$NAME/payload/app" "$BUILD/$NAME/payload/desktop" "$OUT_DIR"

echo "[1/3] 收集主體檔案..."
cd "$PROJECT_ROOT"
for item in src skills prompt data config languages Assets requirements.txt pyproject.toml; do
  [ -e "$item" ] && cp -r "$item" "$BUILD/$NAME/payload/app/"
done

echo "[2/3] 收集桌面端..."
DESKTOP_BUILD="$PROJECT_ROOT/desktop/build/linux-amd64"
if [ -x "$DESKTOP_BUILD/humanaize2-desktop" ]; then
  cp "$DESKTOP_BUILD/humanaize2-desktop" "$BUILD/$NAME/payload/desktop/"
  cp "$DESKTOP_BUILD/humanaize2-desktop.desktop" "$BUILD/$NAME/payload/desktop/" 2>/dev/null || true
  cp "$DESKTOP_BUILD/humanaize2-desktop-256x256.png" "$BUILD/$NAME/payload/desktop/" 2>/dev/null || true
else
  echo "[WARN] 尚未建置桌面端，請先執行 installer/linux/build_desktop.sh"
fi

cp "$SCRIPT_DIR/install_all.sh" "$BUILD/$NAME/install.sh"
chmod +x "$BUILD/$NAME/install.sh"

echo "[3/3] 產生安裝包..."
cd "$BUILD"
tar czf "$OUT_DIR/$NAME.tar.gz" "$NAME"
echo
echo "完成：$OUT_DIR/$NAME.tar.gz"
echo "使用：tar xzf $NAME.tar.gz && cd $NAME && ./install.sh"
