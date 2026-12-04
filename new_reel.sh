#!/usr/bin/env bash
# usage: ./new_reel.sh <slug>   ->  reels/YYYY-MM-DD-<slug>/ copied from template/
set -e
[ -n "$1" ] || { echo "usage: ./new_reel.sh <slug>"; exit 1; }
D="reels/$(date +%F)-$1"; [ -e "$D" ] && { echo "$D exists"; exit 1; }
cp -r template "$D"; echo "made $D: put your script in script.txt, vo.mp3 + vo.txt next to it, then follow CLAUDE.md"
