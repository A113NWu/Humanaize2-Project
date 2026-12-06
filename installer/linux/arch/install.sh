#!/bin/bash
set -e
INSTALL_DIR="/opt/humanaize2"
VERSION="2.6.5"
echo "Installing Humanaize2 $VERSION to $INSTALL_DIR"
sudo mkdir -p "$INSTALL_DIR"
sudo cp -r src skills prompt data config languages Assets installer "$INSTALL_DIR/"
sudo ln -sf "$INSTALL_DIR/humanaize2.sh" /usr/local/bin/humanaize2
echo "Installation complete. Run: humanaize2 boot"
