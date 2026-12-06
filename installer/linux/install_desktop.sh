#!/bin/bash
set -e
INSTALL_DIR="/opt/humanaize2"
DESKTOP_BIN="/usr/local/bin/Humanaize2-Desktop"
VERSION="2.6.5"

echo "Installing Humanaize2 $VERSION with Desktop"

sudo mkdir -p "$INSTALL_DIR"
sudo cp -r /home/allenwu/Humanaize2-Project/src /home/allenwu/Humanaize2-Project/skills /home/allenwu/Humanaize2-Project/prompt /home/allenwu/Humanaize2-Project/data /home/allenwu/Humanaize2-Project/config /home/allenwu/Humanaize2-Project/languages /home/allenwu/Humanaize2-Project/Assets /home/allenwu/Humanaize2-Project/installer "$INSTALL_DIR/"

sudo cp /home/allenwu/Humanaize2-Project/installer/linux/output/humanaize2-desktop "$DESKTOP_BIN"
sudo chmod +x "$DESKTOP_BIN"

sudo cp /home/allenwu/Humanaize2-Project/installer/linux/output/humanaize2-desktop.desktop /usr/share/applications/
sudo cp /home/allenwu/Humanaize2-Project/installer/linux/output/humanaize2-desktop.png /usr/share/pixmaps/

echo "Installation complete."
echo "Run: $DESKTOP_BIN"
echo "Or launch from applications menu: Humanaize2 Desktop"
