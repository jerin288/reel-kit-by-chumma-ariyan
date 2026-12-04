"""Your sound effects for bed.py. The kit ships none: put your own (licensed) files in brand/sfx/.

Any .flac / .wav / .mp3 / .ogg / .m4a in brand/sfx/ (sub-folders too) is found by its file name without the extension:
    brand/sfx/whoosh_fast.wav  ->  sfx('whoosh_fast')
In a reel's bed.py:
    import sys; sys.path.insert(0, '../../kit'); from sfx import sfx, SFX
    add(sfx('whoosh_fast'), 3.0, .5)             # mono, for the add(sig, at, gain, pan) helper
    add(sfx('pop', 0.25), 4.1, .6)               # optional max length in seconds (short fade-out)
print(sorted(SFX)) lists what you have. A tidy naming scheme helps: whoosh_* (cuts), pop_* (things appearing),
click_* / ui_* (taps, typing), data_* (counters), riser_* (before a reveal), money_* (prices), camera_* (screenshots).
"""
import os, subprocess
import numpy as np
_DIR = os.environ.get('REEL_SFX_DIR') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'brand', 'sfx')
_EXT = ('.flac', '.wav', '.mp3', '.ogg', '.m4a')
SFX = {}
for root, _, files in os.walk(_DIR):
    for f in sorted(files):
        n, e = os.path.splitext(f)
        if e.lower() in _EXT: SFX.setdefault(n, os.path.join(root, f))
_cache = {}

def sfx_stereo(name, max_len=None, sr=48000):
    """(n, 2) float array in -1..1."""
    if name not in SFX:
        raise KeyError(f'no sound {name!r} in {os.path.normpath(_DIR)}; you have: {", ".join(sorted(SFX)) or "nothing yet"}')
    if name not in _cache:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SFX[name], '-f', 's16le', '-ac', '2', '-ar', str(sr), '-'],
                             capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.float64) / 32768
        nz = np.nonzero(np.abs(x).max(axis=1) > 1e-3)[0]          # trim leading silence, peak-normalise to -1 dBFS
        x = x[nz[0]:] if len(nz) else x
        pk = np.abs(x).max()
        _cache[name] = x * (10 ** (-1 / 20) / pk) if pk > 0 else x
    x = _cache[name]
    if max_len:
        n = min(len(x), int(max_len * sr)); x = x[:n].copy(); f = min(n, int(.03 * sr))
        x[n - f:] *= np.linspace(1, 0, f)[:, None]
    return x

def sfx(name, max_len=None, sr=48000):
    """Mono mix (n,) for the add(sig, at, gain, pan) helper used in bed.py."""
    return sfx_stereo(name, max_len, sr).mean(axis=1)
