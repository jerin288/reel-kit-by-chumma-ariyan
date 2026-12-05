#!/usr/bin/env python3
"""Preview the sketch styles side by side: the same little scene (phone, coin, padlock, calendar, arrow, tick,
handwriting) drawn in each style, with your brand colours.

usage:  python3 tools/sketch_styles.py                 every style in kit/sketch.js SK_STYLES + yours (BRAND.sketch)
        python3 tools/sketch_styles.py pencil crayon   only these
-> kit/sketch_styles/<style>.png and kit/sketch_styles/sheet.jpg (git-ignored)

Pick one in brand/brand.js -> sketch: { style: '<name>' }, tweak any key there (rough, line, fill, grain...), and run
this again; the card named 'yours' shows exactly what your reels will get.
"""
import asyncio, json, shutil, subprocess, sys
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
W, H = 720, 960
SCENE = """(label) => {
  let d = document.getElementById('ss'); if (!d) { d = document.createElement('div'); d.id = 'ss';
    d.style.cssText = 'position:fixed;left:0;top:0;width:%dpx;height:%dpx;z-index:99999'; document.body.appendChild(d); }
  const T = 9;
  const body = PROPS.phone.draw(200, 470, 1.0, 0, T, { screen: 'url(#skB)' }) +
    PROPS.coin.draw(200, 440, .55, 0, T) +
    PROPS.padlock.draw(520, 330, .75, 0, T) +
    PROPS.calendar.draw(510, 640, .6, 0, T, { mark: 3 }) +
    skArrow(320, 300, 430, 270, 0, T, C.coral) + skTick(610, 470, 0, T, 1.3) +
    skWrite(80, 830, 'every month', 0, T, { fs: 62, col: C.coral }) + skUnder(80, 400, 850, 0, T);
  d.innerHTML = `<svg width="%d" height="%d" viewBox="0 0 %d %d">${skDefs(0)}${skPaper(null)}<g filter="url(#skRough)">${skStage(body, { cx: 300, cy: 470, rx: 300, ry: 330 })}</g>` +
    `<rect x="0" y="${%d - 96}" width="%d" height="96" fill="#1b1d2b"/><text class="P" x="36" y="${%d - 32}" font-size="46" fill="#fff">${label}</text></svg>`;
}""" % (W, H, W, H, W, H, H, W, H)

async def main():
    chrome = shutil.which('google-chrome') or shutil.which('chromium')
    out = ROOT / 'kit' / 'sketch_styles'; shutil.rmtree(out, ignore_errors=True); out.mkdir(parents=True)
    page = 'file://' + str(ROOT / 'kit' / 'props_sheet.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'], **({'executable_path': chrome} if chrome else {}))
        ctx = await b.new_context(viewport={'width': W, 'height': H})
        pg = await ctx.new_page(); await pg.goto(page)
        names = sys.argv[1:] or (await pg.evaluate('Object.keys(SK_STYLES)')) + ['yours']
        await pg.close()
        files = []
        for n in names:
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: print('PAGE ERROR:', e))
            if n != 'yours': await pg.add_init_script(f'window.SK_STYLE = {json.dumps(n)}')
            await pg.goto(page); await pg.evaluate('document.fonts.ready')
            got = await pg.evaluate('SK.name')
            label = f'yours: {got}' if n == 'yours' else n
            if n != 'yours' and got != n: print('unknown style:', n); await pg.close(); continue
            await pg.evaluate(SCENE, label); await pg.wait_for_timeout(150)
            f = out / f'{n}.png'; await pg.screenshot(path=str(f)); files.append(f); print(f.relative_to(ROOT)); await pg.close()
        await b.close()
    if files:
        ins = sum((['-i', str(f)] for f in files), [])
        n = len(files); cols = min(3, n)
        flt = ''.join(f'[{i}:v]scale=360:480[v{i}];' for i in range(n)) + ''.join(f'[v{i}]' for i in range(n)) + \
              f'xstack=inputs={n}:layout=' + '|'.join(f'{(i % cols) * 360}_{(i // cols) * 480}' for i in range(n)) + ':fill=white' if n > 1 else 'scale=360:480'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex' if n > 1 else '-vf', flt, '-frames:v', '1', str(out / 'sheet.jpg')], check=False)
        print('sheet ->', (out / 'sheet.jpg').relative_to(ROOT))

asyncio.run(main())
