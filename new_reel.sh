#!/usr/bin/env bash
# usage: ./new_reel.sh <slug> [sketch|ui]   ->  reels/YYYY-MM-DD-<slug>/
#   sketch (default): template/     pencil props on graph paper, marker-highlighted headline, slide-up cuts
#   ui:               template-ui/  clean app UI on alternating light/dark scenes, word-by-word captions with a
#                                   selection box, a receipt that prints, cursor clicks, countdown pill, whip cuts
set -e
[ -n "$1" ] || { echo "usage: ./new_reel.sh <slug> [sketch|ui]"; exit 1; }
case "${2:-sketch}" in sketch) T=template;; ui) T=template-ui;; *) echo "style must be sketch or ui"; exit 1;; esac
D="reels/$(date +%F)-$1"; [ -e "$D" ] && { echo "$D exists"; exit 1; }
cp -r "$T" "$D"; echo "made $D from $T: put your script in script.txt, vo.mp3 + vo.txt next to it, then follow CLAUDE.md"
