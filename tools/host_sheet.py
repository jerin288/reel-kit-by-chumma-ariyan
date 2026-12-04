#!/usr/bin/env python3
"""Screenshot the host characters in 10 poses with your brand colours.
usage:  python3 tools/host_sheet.py [boy|girl|robot ...]   -> kit/host_<type>.png (default: all three)
"""
import sys, os, asyncio, shutil
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
    types = sys.argv[1:] or ['boy', 'girl', 'robot']
    chrome = shutil.which('google-chrome') or shutil.which('chromium')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'], **({'executable_path': chrome} if chrome else {}))
        pg = await b.new_page(viewport={'width': 2000, 'height': 1240})
        for t in types:
            await pg.goto(f'file://{ROOT}/kit/host_sheet.html?type={t}')
            await pg.wait_for_function('window.sheetOK')
            out = os.path.join(ROOT, 'kit', f'host_{t}.png'); await pg.screenshot(path=out); print(out)
        await b.close()
asyncio.run(main())
