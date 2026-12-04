#!/usr/bin/env python3
"""Stranger test for sketch props: would someone who knows nothing about the reel name each drawing in one second?

usage:  python3 tools/props.py kit                        every prop in kit/props.js
        python3 tools/props.py kit flame icon:plug        only these (icon:<name> = a Tabler icon drawn with skIcon)
        python3 tools/props.py reels/<slug>               the reel's own REEL_PROPS plus the kit props it names in USES_PROPS
Writes <out>/p01.png ... (one prop alone, 800x800, fully drawn, no label, anonymous file names so the name
can't leak), sheet.jpg (all of them tiled) and answers.json (what each one should be called). <out> is
reels/<slug>/proptest/ or kit/proptest/ (both git-ignored).

Then the test itself (Claude): start a fresh subagent that has seen nothing of the reel, give it ONLY the
p*.png paths and ask "Name the object in each picture in 1-4 plain words. Don't guess from context." Compare with
answers.json. A miss or a vague answer ("a shape", "a drop") = redraw: add the detail that makes the object what
it is, or a small handwritten label, then test again. Props that pass and are reusable go into kit/props.js.

In a reel, register its custom props so they can be tested:
    const REEL_PROPS = { pillowStack: { label: 'pile of pillows', draw: (x, y, s, t0, t) => ... } };
"""
import asyncio, json, os, shutil, subprocess, sys
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
CARD = 800
JS = """([kind, name, size]) => {
  let d = document.getElementById('pt'); if (!d) { d = document.createElement('div'); d.id = 'pt';
    d.style.cssText = 'position:fixed;left:0;top:0;width:%dpx;height:%dpx;z-index:99999;background:#efede7'; document.body.appendChild(d); }
  const T = 99, c = %d / 2;
  let body;
  if (kind === 'icon') body = skIcon(name, c, c, size, 0, T, { w: 7 });
  else { const lib = kind === 'reel' ? REEL_PROPS : PROPS; body = lib[name].draw(c, c, size, 0, T); }
  d.innerHTML = `<svg width="%d" height="%d" viewBox="0 0 %d %d">${skDefs(0)}<rect width="%d" height="%d" fill="#efede7"/><g filter="url(#skRough)">${body}</g></svg>`;
  const b = d.querySelector('g').getBBox(); return [b.width, b.height];
}""" % ((CARD,) * 9)

async def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    target, only = sys.argv[1], sys.argv[2:]
    if target == 'kit': page, out = ROOT / 'kit' / 'props_sheet.html', ROOT / 'kit' / 'proptest'
    else: page, out = ROOT / target / 'reel.html', ROOT / target / 'proptest'
    shutil.rmtree(out, ignore_errors=True); out.mkdir(parents=True)
    chrome = shutil.which('google-chrome') or shutil.which('chromium')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'], **({'executable_path': chrome} if chrome else {}))
        pg = await b.new_page(viewport={'width': 1080, 'height': 1920})
        pg.on('pageerror', lambda e: print('PAGE ERROR:', e))
        await pg.goto('file://' + str(page)); await pg.wait_for_timeout(400)
        lib = await pg.evaluate('Object.fromEntries(Object.entries(PROPS).map(([k,v])=>[k,v.label]))')
        reel = await pg.evaluate("typeof REEL_PROPS=='undefined'?{}:Object.fromEntries(Object.entries(REEL_PROPS).map(([k,v])=>[k,v.label]))")
        uses = await pg.evaluate("typeof USES_PROPS=='undefined'?[]:USES_PROPS")
        items = []
        names = only or (list(lib) if target == 'kit' else list(reel) + list(uses))
        for n in names:
            if n.startswith('icon:'): items.append(('icon', n[5:], n[5:].replace('-', ' ')))
            elif n in reel: items.append(('reel', n, reel[n]))
            elif n in lib: items.append(('kit', n, lib[n]))
            else: print('unknown prop:', n)
        answers = {}
        for i, (kind, name, label) in enumerate(items, 1):
            size = 420 if kind == 'icon' else 1.0
            w, h = await pg.evaluate(JS, [kind, name, size])
            if kind != 'icon' and max(w, h) > 0:                       # scale every prop to fill ~70% of the card
                size = min(3.0, 560 / max(w, h)); await pg.evaluate(JS, [kind, name, size])
            f = out / f'p{i:02d}.png'
            await pg.screenshot(path=str(f), clip={'x': 0, 'y': 0, 'width': CARD, 'height': CARD})
            answers[f.name] = {'prop': name, 'kind': kind, 'should_read_as': label}
        await b.close()
    (out / 'answers.json').write_text(json.dumps(answers, indent=1, ensure_ascii=False))
    n = len(answers); cols = min(4, n); rows = (n + cols - 1) // cols
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out / 'p%02d.png'), '-vf', f'scale=400:400,tile={cols}x{rows}:padding=6:color=white',
                    '-frames:v', '1', str(out / 'sheet.jpg')], check=False)
    print(f'{n} props -> {out.relative_to(ROOT)}/ (p01.png..., sheet.jpg, answers.json)')
    print('next: a fresh subagent names each p*.png without context; compare with answers.json')

asyncio.run(main())
