# Music + SFX bed for this reel -> bed.wav (tools/assemble.sh runs it and ducks it under vo.mp3).
# The music below is synthesized (no samples, no licence issues). Sound effects come from YOUR brand/sfx/ folder.
import sys; sys.path.insert(0, '../../kit')
import numpy as np, wave, json, re, os
SR = 48000; DUR = 10.0; N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); n = min(len(sig), N - i)
    if n <= 0 or i < 0: return
    L[i:i + n] += sig[:n] * gain * (1 - max(0, pan)); R[i:i + n] += sig[:n] * gain * (1 + min(0, pan))
nf = lambda m: 440 * 2 ** ((m - 69) / 12)
beat = 0.5; bar = 2.0
chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
for b in range(int(DUR / bar) + 1):                       # soft pad + kick + hats, 120 BPM
    ch = chords[b % 4]; st = b * bar; n = int(bar * SR); tt = np.arange(n) / SR
    add(sum(np.sin(2 * np.pi * nf(m) * tt) for m in ch) * 0.03 * np.minimum(1, tt / .08) * np.minimum(1, (bar - tt) / .1), st)
    for q in range(4):
        bt = st + q * beat; t2 = np.arange(int(.25 * SR)) / SR
        add(np.sin(2 * np.pi * (50 + 90 * np.exp(-t2 * 30)) * t2) * np.exp(-t2 * 14) * .33, bt)
        hh = np.diff(np.random.randn(int(.04 * SR)), prepend=0) * np.exp(-np.arange(int(.04 * SR)) / SR * 90); add(hh * .05, bt + .25)
# word cues (after tools/words.py): wt(i) = start of word i, same as in reel.html
W = json.loads(re.search(r'=(\[.*?\]);', open('words.js', encoding='utf-8').read()).group(1)) if os.path.exists('words.js') else []
wt = lambda i: W[i][0]
# synthesized hits, so the template works with an empty brand/sfx/
def hit(f0=180, d=.25):
    t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * f0 * (1 + 2 * np.exp(-t * 40)) * t) * np.exp(-t * 18)
def whoosh(d=.4):
    n = int(d * SR); x = np.random.randn(n); x = np.convolve(x, np.ones(30) / 30, 'same'); return x * np.sin(np.pi * np.arange(n) / n) * .6
add(hit(90, .4), 0.0, .7); add(hit(600, .15), 0.0, .4)  # frame-0 thud + pop
for c in (2.4, 6.0): add(whoosh(), c - .1, .5)            # scene cuts
add(hit(900, .12), 6.3, .4)                               # padlock snap
# with your own sounds in brand/sfx/:  from sfx import sfx;  add(sfx('whoosh_fast', .4), 2.3, .5)
fi = int(.01 * SR); fo = int(.05 * SR)
for X in (L, R): X[:fi] *= np.linspace(0, 1, fi); X[-fo:] *= np.linspace(1, 0, fo)
pk = max(abs(L).max(), abs(R).max()); sc = 10 ** (-1 / 20) / pk
d = (np.stack([L * sc, R * sc], 1) * 32767).astype(np.int16)
w = wave.open('bed.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes()); w.close(); print('ok')
