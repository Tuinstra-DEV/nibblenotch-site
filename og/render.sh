#!/usr/bin/env bash
# Renders og/og.html to public/og.png (1200x630) with local Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --allow-file-access-from-files \
  --screenshot="$PWD/public/og.png" "file://$PWD/og/og.html" 2>/dev/null
sips -g pixelWidth -g pixelHeight public/og.png | tail -2
