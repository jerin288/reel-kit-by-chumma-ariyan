#!/usr/bin/env bash
# One-time setup for rendering (Claude Code cloud session or your PC). Fonts are already in kit/fonts.
set -e
command -v ffmpeg >/dev/null || { sudo apt-get update && sudo apt-get install -y ffmpeg; }
python3 -c "import playwright" 2>/dev/null || pip install playwright numpy --break-system-packages || pip install playwright numpy
command -v google-chrome >/dev/null || command -v chromium >/dev/null || python3 -m playwright install --with-deps chromium
python3 -c "import numpy" 2>/dev/null || pip install numpy --break-system-packages
echo "ready"
