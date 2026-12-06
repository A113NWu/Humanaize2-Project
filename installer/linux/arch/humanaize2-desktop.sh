#!/bin/bash
# Launch Humanaize2 MyGo desktop client on Linux
# Falls back to browser if desktop binary not found

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DESKTOP_BIN="${SCRIPT_DIR}/Humanaize2-Desktop"
DASHBOARD_URL="http://127.0.0.1:8082/"

if [ -x "$DESKTOP_BIN" ]; then
    exec "$DESKTOP_BIN" "$DASHBOARD_URL"
else
    echo "[INFO] Desktop binary not found, opening browser..."
    if command -v xdg-open >/dev/null 2>&1; then
        xdg-open "$DASHBOARD_URL"
    elif command -v firefox >/dev/null 2>&1; then
        firefox "$DASHBOARD_URL" &
    elif command -v google-chrome >/dev/null 2>&1; then
        google-chrome "$DASHBOARD_URL" &
    else
        echo "Please open $DASHBOARD_URL in your browser"
    fi
fi
