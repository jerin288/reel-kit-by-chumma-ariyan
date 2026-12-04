#!/usr/bin/env python3
"""Word timings for a voiceover without any speech model (good to about +-0.2 s).

usage:  python3 tools/words.py reels/<slug> [vo.mp3] [vo.txt]

Needs the VO audio (default reels/<slug>/vo.mp3) and the exact text that was voiced (default reels/<slug>/vo.txt:
the ElevenLabs text, as pasted). How it works:
  1. ffmpeg silencedetect splits the audio into speech chunks (same settings as the CLAUDE.md pause mapping).
  2. The words are split across the chunks in order, so that each chunk's share of letters matches its length,
     preferring to break where the text has a full stop, question mark or comma.
  3. Inside a chunk each word gets time in proportion to its length (Malayalam vowel signs and viramas don't add length).
Writes, next to the audio:
  words.js         window.WORDS=[[start,end,'word'],...]  (load it in reel.html; kit/words.js has the helpers)
  word_index.txt   "index  start-end  word" one per line, plus the chunk breaks, to read while storyboarding
"""
import json, re, subprocess, sys, unicodedata
from pathlib import Path

NOISE, MIN_SIL = '-35dB', 0.2
BREAK_BONUS = {'.': 1.0, '?': 1.0, '!': 1.0, ',': 0.6, ':': 0.6, ';': 0.6}

def chunks(audio):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(audio), '-af', f'silencedetect=n={NOISE}:d={MIN_SIL}', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(audio)],
                               capture_output=True, text=True).stdout)
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    out, t = [], 0.0
    for s, e in zip(st, en + [dur] * (len(st) - len(en))):
        if s - t > 0.08: out.append((t, s))
        t = e
    if dur - t > 0.08: out.append((t, dur))
    return out

def weight(word):
    """Spoken length estimate: letters, not counting combining marks (vowel signs, virama, chillu joiners)."""
    w = sum(1 for ch in word if ch.isalnum() and not unicodedata.category(ch).startswith('M'))
    return max(1, w) + 0.5                        # a little per word for the transition between words

def split_words(chunk_list, words):
    """DP: assign consecutive word ranges to chunks so letters-per-second is as even as possible, breaking on punctuation."""
    n, m = len(words), len(chunk_list)
    if m > n: chunk_list = chunk_list[:n]; m = n          # more chunks than words: tiny noises; keep the first n
    W = [weight(w) for w in words]
    pre = [0.0]
    for x in W: pre.append(pre[-1] + x)
    total_t = sum(e - s for s, e in chunk_list)
    rate = pre[-1] / total_t
    brk = [BREAK_BONUS.get(w[-1], 0.0) for w in words]
    INF = float('inf')
    best = [[INF] * (n + 1) for _ in range(m + 1)]; back = [[0] * (n + 1) for _ in range(m + 1)]
    best[0][0] = 0.0
    for c in range(1, m + 1):
        s, e = chunk_list[c - 1]; want = (e - s) * rate
        for j in range(c, n - (m - c) + 1):
            for i in range(c - 1, j):
                if best[c - 1][i] == INF: continue
                have = pre[j] - pre[i]
                cost = best[c - 1][i] + ((have - want) / max(want, 1)) ** 2 - (0.35 * brk[j - 1] if c < m else 0)
                if cost < best[c][j]: best[c][j] = cost; back[c][j] = i
    bounds, j = [], n
    for c in range(m, 0, -1):
        i = back[c][j]; bounds.append((i, j)); j = i
    bounds.reverse()
    out = []
    for (i, j), (s, e) in zip(bounds, chunk_list):
        tw = pre[j] - pre[i]; t = s
        for k in range(i, j):
            d = (e - s) * W[k] / tw
            out.append((round(t, 2), round(t + d, 2), words[k])); t += d
    return out, bounds

def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    reel = Path(sys.argv[1])
    audio = Path(sys.argv[2]) if len(sys.argv) > 2 else reel / 'vo.mp3'
    text_f = Path(sys.argv[3]) if len(sys.argv) > 3 else reel / 'vo.txt'
    if not audio.exists(): sys.exit(f'words: no audio at {audio}')
    if not text_f.exists(): sys.exit(f'words: put the exact voiced text in {text_f}')
    words = text_f.read_text(encoding='utf-8').split()
    ch = chunks(audio)
    timed, bounds = split_words(ch, words)
    js = 'window.WORDS=' + json.dumps([[s, e, w] for s, e, w in timed], ensure_ascii=False) + ';\n'
    (audio.parent / 'words.js').write_text(js, encoding='utf-8')
    lines, starts = [], {i for i, _ in bounds}
    for k, (s, e, w) in enumerate(timed):
        if k in starts: lines.append(f'--- chunk {len([b for b in bounds if b[0] <= k])}')
        lines.append(f'{k:3d}  {s:6.2f}-{e:6.2f}  {w}')
    (audio.parent / 'word_index.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f'words: {len(timed)} words in {len(ch)} speech chunks -> {audio.parent}/words.js, word_index.txt')

if __name__ == '__main__':
    main()
