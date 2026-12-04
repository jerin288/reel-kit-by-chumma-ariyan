#!/usr/bin/env python3
"""Dead-air check for a rendered reel.

usage:  python3 tools/motion.py reels/<slug> [video.mp4]      (default: reels/<slug>/final.mp4)

Samples the video at 10 fps as a small grey picture and measures how much changes every 0.1 s.
The host's corner and the topbar are masked out, so his idle bob and the progress bar don't count as "motion".
Prints:
  motion   average change per 0.1 s (how alive the frame is)
  big/s    strong changes per second (cuts, slams, reveals, whips)
  flat     1.5 s windows where almost nothing changes, with the headline on screen at that time,
           so you know which beat needs a build-up event, secondary motion or a camera move.
Our first four reels scored motion 2.0-2.9 and 27-49% flat; the CNAP reel reached 3.06 and 31% flat (2026-11-29).
Every new reel must be at least as lively as CNAP and should move flat a little closer to the 20% goal.
Exit code 0 = PASS, 2 = FAIL.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

W, H, FPS = 108, 192, 10
TARGET_MOTION, TARGET_BIG = 3.0, 0.5     # per 0.1 s, per second
FLAT_LEVEL, FLAT_GOAL, FLAT_MAX = 1.2, 0.20, 0.32   # a 1.5 s window below this mean change is flat
# Aim for <= 20% flat; get there step by step, reel by reel.
# A reel passes at <= 32% (the CNAP reel's level) and is told how far it still is from the 20% goal.
BIG_STEP = 10.0

def headlines(reel):
    """[(start, end, text)] from the reel's PH and HOOK arrays, to label flat stretches."""
    try: h = (reel / 'reel.html').read_text(encoding='utf-8')
    except OSError: return []
    out = []
    i = h.find('const PH=')
    blocks = [h[i:h.find('];', i)] if i >= 0 else '']
    m = re.search(r"const HOOK=(\[.*?\]\]);", h)
    if m: blocks.append(m.group(1))
    for a, b, l1, l2 in re.findall(r"\[([\d.]+),([\d.]+),\['(.*?)'(?:,'(.*?)')?\]\]", ' '.join(blocks)):
        out.append((float(a), float(b), (l1 + ' ' + (l2 or '')).replace('*', '').strip()))
    return out

def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    reel = Path(sys.argv[1]).resolve()
    vid = Path(sys.argv[2]) if len(sys.argv) > 2 else reel / 'final.mp4'
    if not vid.exists(): sys.exit(f'motion: no video at {vid} (render the scenes and run tools/assemble.sh first)')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(vid), '-vf', f'fps={FPS},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'],
                         capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    mask = np.ones((H, W), bool)
    mask[:int(H * 300 / 1920), :] = False                                    # topbar + progress segments
    mask[int(H * 1000 / 1920):int(H * 1700 / 1920), int(W * 600 / 1080):int(W * 940 / 1080)] = False   # the host
    d = np.abs(np.diff(v, axis=0))[:, mask].mean(axis=1)
    if len(d) < 15: sys.exit('motion: video too short')
    secs = len(d) / FPS
    motion, big = float(d.mean()), float((d > BIG_STEP).sum() / secs)
    win = int(1.5 * FPS)
    roll = np.convolve(d, np.ones(win) / win, mode='valid')
    flat_idx = np.where(roll < FLAT_LEVEL)[0]
    flat_share = len(flat_idx) / max(1, len(roll))
    # merge flat windows into stretches
    stretches, start = [], None
    for i, j in zip(flat_idx, list(flat_idx[1:]) + [None]):
        start = i if start is None else start
        if j is None or j != i + 1: stretches.append([start / FPS, (i + win) / FPS]); start = None
    merged = []
    for a, b in stretches:                                       # windows overlap: join touching stretches
        if merged and a <= merged[-1][1]: merged[-1][1] = max(merged[-1][1], b)
        else: merged.append([a, b])
    stretches = merged
    ok = motion >= TARGET_MOTION and big >= TARGET_BIG and flat_share <= FLAT_MAX
    print(f'motion check: {vid.name}, {secs:.1f} s')
    print(f'  motion {motion:5.2f}  (target >= {TARGET_MOTION})  {"ok" if motion >= TARGET_MOTION else "too calm"}')
    print(f'  big/s  {big:5.2f}  (target >= {TARGET_BIG})  {"ok" if big >= TARGET_BIG else "too few big moments"}')
    fl = 'goal reached' if flat_share <= FLAT_GOAL else ('ok for now, keep cutting it' if flat_share <= FLAT_MAX else 'too much dead air')
    print(f'  flat   {flat_share * 100:4.0f}%  (goal <= {FLAT_GOAL * 100:.0f}%, pass <= {FLAT_MAX * 100:.0f}%)  {fl}')
    ph = headlines(reel)
    for a, b in stretches:
        mid = (a + b) / 2
        line = next((txt for s, e, txt in ph if s <= mid < e), '')
        print(f'  flat {a:5.1f}-{b:5.1f}s  {line}')
    print('PASS' if ok else 'FAIL: add an event on the stressed words, keep landed things moving, or add a camera move')
    sys.exit(0 if ok else 2)

if __name__ == '__main__':
    main()
