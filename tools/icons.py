#!/usr/bin/env python3
"""Accurate base shapes for sketch props: the Tabler icon set (5500+ outline icons, MIT licence).

usage:  python3 tools/icons.py search charger plug        -> icon names that match (name, tags, category)
        python3 tools/icons.py show flame                 -> the icon's path data
        python3 tools/icons.py update                     -> re-download @tabler/icons from npm, rebuild kit/icons/

In a reel: <script src="../../kit/icons/tabler.js"></script> after kit/sketch.js and kit/props.js, then
skIcon('flame', cx, cy, size, t0, t, {col, w, fill}) draws the icon on with the pencil at screen size.
The icon gives the real proportions; add details, labels and hatching on top so the prop reads at a glance.
"""
import json, re, subprocess, sys, tarfile, tempfile, shutil
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent / 'kit' / 'icons'

def update():
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['npm', 'pack', '@tabler/icons', '--silent'], cwd=d, check=True, stdout=subprocess.DEVNULL)
        tgz = next(Path(d).glob('tabler-icons-*.tgz'))
        with tarfile.open(tgz) as t: t.extractall(d, filter='data')
        pkg = Path(d) / 'package'
        ver = json.loads((pkg / 'package.json').read_text())['version']
        nodes = json.loads((pkg / 'tabler-nodes-outline.json').read_text())
        meta = json.loads((pkg / 'icons.json').read_text())
        data = {}
        for name, parts in nodes.items():
            ds = [a['d'] for tag, a in parts if tag == 'path' and a.get('d') and a['d'] != 'M0 0h24v24H0z']
            if ds: data[name] = ds
        KIT.mkdir(parents=True, exist_ok=True)
        (KIT / 'tabler.js').write_text(f'// Tabler Icons {ver} outline paths (24x24 grid), MIT licence: see LICENSE.txt. Built by tools/icons.py.\n'
                                       'const TABLER=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='utf-8')
        idx = {n: [m.get('category') or ''] + [str(x) for x in m.get('tags', [])] for n, m in meta.items() if n in data}
        (KIT / 'index.json').write_text(json.dumps(idx, separators=(',', ':'), ensure_ascii=False), encoding='utf-8')
        shutil.copy(pkg / 'LICENSE', KIT / 'LICENSE.txt')
        print(f'kit/icons: Tabler {ver}, {len(data)} icons')

def search(words):
    idx = json.loads((KIT / 'index.json').read_text(encoding='utf-8'))
    words = [w.lower() for w in words]
    hits = []
    for name, tags in idx.items():
        score = 0
        for w in words:
            if name == w: score += 10
            elif w in name.split('-'): score += 6
            elif w in name: score += 3
            if any(w == x.lower() for x in tags): score += 4
            elif any(w in x.lower() for x in tags): score += 1
        if score: hits.append((-score, len(name), name, tags[0]))
    for s, _, n, cat in sorted(hits)[:30]: print(f'{n:32s} {cat}')
    if not hits: print('no match: try a simpler English word (plug, bike, fridge, tower)')

def show(name):
    m = re.search(r'const TABLER=(.*);', (KIT / 'tabler.js').read_text(encoding='utf-8'))
    for d in json.loads(m.group(1)).get(name, ['(no such icon)']): print(d)

if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    cmd, args = sys.argv[1], sys.argv[2:]
    {'update': lambda: update(), 'search': lambda: search(args), 'show': lambda: show(args[0])}.get(cmd, lambda: print(__doc__))()
