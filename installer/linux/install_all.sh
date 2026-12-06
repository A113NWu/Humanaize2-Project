#!/bin/bash
# ============================================================
# Humanaize2 一體化安裝程式
#   同時安裝「主體（Web 面板 / Python 服務）」與「MyGo 桌面端」，
#   預設安裝到使用者目錄（~/.local），無需 sudo；加 --system 裝到 /opt。
# 目錄結構：
#   <bundle>/install.sh           本腳本
#   <bundle>/payload/app/...      主體（src skills prompt config ...）
#   <bundle>/payload/desktop/...  桌面端二進位與桌面檔
# 也支援直接在原始碼樹中執行（installer/linux/install_all.sh）。
# ============================================================
set -euo pipefail

VERSION="2.6.5"
SELF_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

MODE="user"
if [ "${1:-}" = "--system" ]; then
  MODE="system"
fi

# ---------- 定位應用程式來源 ----------
if [ -d "$SELF_DIR/payload/app/src" ]; then
  APP_SRC="$SELF_DIR/payload/app"
  DESKTOP_SRC="$SELF_DIR/payload/desktop"
elif [ -d "$SELF_DIR/src" ]; then
  APP_SRC="$SELF_DIR"
  DESKTOP_SRC="$SELF_DIR/installer/linux/output"
elif [ -d "$SELF_DIR/../../src" ]; then
  APP_SRC="$(cd "$SELF_DIR/../.." && pwd)"
  DESKTOP_SRC="$SELF_DIR/output"
else
  echo "[ERROR] 找不到應用程式檔案（payload/app 或 src/）。" >&2
  exit 1
fi

# ---------- 安裝前綴 ----------
if [ "$MODE" = "system" ]; then
  PREFIX="/opt/humanaize2"
  BIN_DIR="/usr/bin"
  APPS_DIR="/usr/share/applications"
  ICON_BASE="/usr/share/icons/hicolor"
  SUDO="sudo"
else
  PREFIX="$HOME/.local/opt/humanaize2"
  BIN_DIR="$HOME/.local/bin"
  APPS_DIR="$HOME/.local/share/applications"
  ICON_BASE="$HOME/.local/share/icons/hicolor"
  SUDO=""
fi

echo "=============================================="
echo " 安裝 Humanaize2 $VERSION"
echo " 模式：$MODE"
echo " 應用目錄：$PREFIX/app"
echo " 指令目錄：$BIN_DIR"
echo "=============================================="

mkdir -p "$PREFIX"
$SUDO mkdir -p "$PREFIX" "$BIN_DIR" "$APPS_DIR" "$ICON_BASE/256x256/apps" "$ICON_BASE/512x512/apps" "$ICON_BASE/1024x1024/apps"

# ---------- 1. 主體 ----------
echo "[1/5] 安裝主體程式..."
$SUDO rm -rf "$PREFIX/app"
$SUDO mkdir -p "$PREFIX/app"
for item in src skills prompt data config languages Assets requirements.txt pyproject.toml; do
  [ -e "$APP_SRC/$item" ] && $SUDO cp -r "$APP_SRC/$item" "$PREFIX/app/"
done

# ---------- 2. Python 虛擬環境與依賴 ----------
echo "[2/5] 建立 Python 虛擬環境..."
PY_SYS="$(command -v python3 || true)"
if [ -z "$PY_SYS" ]; then
  echo "[WARN] 未找到 python3，稍後啟動主體會失敗，請先安裝 Python 3。"
else
  if [ ! -x "$PREFIX/venv/bin/python3" ]; then
    "$PY_SYS" -m venv --system-site-packages "$PREFIX/venv" || true
  fi
  if [ -x "$PREFIX/venv/bin/pip" ] && [ -f "$PREFIX/app/requirements.txt" ]; then
    # 過濾 Windows 專屬依賴（pywin32 / pyaudiowpatch），避免 Linux 安裝失敗
    TMP_REQ="$(mktemp)"
    grep -v -i -E 'pywin32|pyaudiowpatch|sys_platform == .win32' "$PREFIX/app/requirements.txt" > "$TMP_REQ" || true
    "$PREFIX/venv/bin/pip" install --upgrade pip >/dev/null 2>&1 || true
    "$PREFIX/venv/bin/pip" install --timeout 30 --retries 1 -r "$TMP_REQ" || echo "[WARN] 部分 Python 依賴安裝失敗，可稍後手動補裝。"
    rm -f "$TMP_REQ"
  fi
fi

# ---------- 3. 啟動指令 ----------
echo "[3/5] 建立啟動指令..."
$SUDO tee "$BIN_DIR/humanaize2" >/dev/null <<EOF
#!/bin/bash
APP_DIR="$PREFIX/app"
cd "\$APP_DIR" || exit 1
export PYTHONPATH="\$APP_DIR:\$APP_DIR/src:\$APP_DIR/src/core:\$PYTHONPATH"
PY="$PREFIX/venv/bin/python3"
if [ -x "\$PY" ] && "\$PY" -c "import requests, aiohttp" >/dev/null 2>&1; then :; else PY=python3; fi
exec "\$PY" "\$APP_DIR/src/core/main.py" "\$@"
EOF
$SUDO chmod +x "$BIN_DIR/humanaize2"

# ---------- 4. 桌面端 ----------
echo "[4/5] 安裝桌面端..."
if [ -f "$DESKTOP_SRC/humanaize2-desktop" ]; then
  $SUDO install -Dm755 "$DESKTOP_SRC/humanaize2-desktop" "$BIN_DIR/humanaize2-desktop"
  if [ -f "$DESKTOP_SRC/humanaize2-desktop.desktop" ]; then
    $SUDO install -Dm644 "$DESKTOP_SRC/humanaize2-desktop.desktop" "$APPS_DIR/humanaize2-desktop.desktop"
  fi
  # 桌面端圖示（256/512/1024 皆備份到 hicolor，圖示選單各尺寸都能取到）
  if [ -f "$DESKTOP_SRC/humanaize2-desktop-256x256.png" ]; then
    $SUDO install -Dm644 "$DESKTOP_SRC/humanaize2-desktop-256x256.png" "$ICON_BASE/256x256/apps/humanaize2-desktop.png"
    for size in 512 1024; do
      src="${DESKTOP_SRC}/humanaize2-desktop-${size}x${size}.png"
      [ -f "$src" ] && $SUDO install -Dm644 "$src" "$ICON_BASE/${size}x${size}/apps/humanaize2-desktop.png"
    done
  fi
  # Web 面板圖示
  if [ -f "$ICON_BASE/256x256/apps/humanaize2.png" ]; then :; else
    if [ -f "$DESKTOP_SRC/humanaize2-desktop.png" ]; then
      $SUDO install -Dm644 "$DESKTOP_SRC/humanaize2-desktop.png" "$ICON_BASE/256x256/apps/humanaize2.png"
    elif [ -f "$APP_SRC/icon/humanaize2.png" ]; then
      $SUDO install -Dm644 "$APP_SRC/icon/humanaize2.png" "$ICON_BASE/256x256/apps/humanaize2.png"
    fi
  fi
else
  echo "[WARN] 未找到桌面端二進位，略過桌面端安裝。"
fi

# 桌面端捷徑：用絕對路徑寫 Exec 與 Icon，這樣「點擊圖示」就能直接啟動，
# 不會因為 ~/.local/bin 不在 PATH 而找不到二進位。
$SUDO tee "$APPS_DIR/humanaize2-desktop.desktop" >/dev/null <<EOF
[Desktop Entry]
Type=Application
Name=Humanaize2-Desktop
Comment=Humanaize2 MyGo 桌面端
Exec=$BIN_DIR/humanaize2-desktop
Icon=$ICON_BASE/256x256/apps/humanaize2-desktop.png
Terminal=false
Categories=Utility;
StartupWMClass=humanaize2-desktop
EOF
$SUDO chmod 644 "$APPS_DIR/humanaize2-desktop.desktop"

# Web 面板的桌面捷徑（同樣用絕對路徑）
$SUDO tee "$APPS_DIR/humanaize2.desktop" >/dev/null <<EOF
[Desktop Entry]
Type=Application
Name=Humanaize2
Comment=Humanaize2 本地面板
Exec=$BIN_DIR/humanaize2 boot
Icon=$ICON_BASE/256x256/apps/humanaize2.png
Terminal=false
Categories=Utility;
StartupWMClass=humanaize2
EOF
$SUDO chmod 644 "$APPS_DIR/humanaize2.desktop"

# ---------- 5. 完成 ----------
echo "[5/5] 完成。"
if [ "$MODE" = "user" ]; then
  case ":$PATH:" in
    *":$BIN_DIR:"*) ;;
    *) echo "[提示] 請將 $BIN_DIR 加入 PATH，例如：export PATH=\"\$HOME/.local/bin:\$PATH\"" ;;
  esac
fi
echo
echo "啟動方式："
echo "  Web 面板：humanaize2 boot    （http://127.0.0.1:8082/）"
echo "  桌面端  ：humanaize2-desktop"
echo "  也可從應用程式選單開啟 Humanaize2 / Humanaize2-Desktop"
