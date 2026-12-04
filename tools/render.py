#!/usr/bin/env python3
"""Render a reel folder frame-by-frame with headless Chrome.
usage:  python3 tools/render.py reels/<name> stills 1.2 8.5 ...   -> reels/<name>/stills/*.jpg
        python3 tools/render.py reels/<name> scenes [idx ...]     -> reels/<name>/scenes/sceneNN.mp4
"""
import sys, os, shutil, subprocess, asyncio
from playwright.async_api import async_playwright
FPS = 30
async def main():
    reel = os.path.abspath(sys.argv[1]); mode = sys.argv[2]; args = sys.argv[3:]
    chrome = shutil.which('google-chrome') or shutil.which('chromium')
    async with async_playwright() as p:
        kw = {'executable_path': chrome} if chrome else {}
        b = await p.chromium.launch(args=['--allow-file-access-from-files', '--disable-web-security'], **kw)
        pg = await b.new_page(viewport={'width': 1080, 'height': 1920})
        pg.on('pageerror', lambda e: print('PAGE ERROR:', e))
        await pg.goto('file://' + os.path.join(reel, 'reel.html'))
        await pg.wait_for_function('window.kjImgOK'); await pg.evaluate('document.fonts.ready')
        scenes = await pg.evaluate('window.SCENES')
        for a, _ in scenes:  # warm every font subset
            await pg.evaluate(f'render({a + 2})'); await pg.evaluate('document.fonts.ready')
        await pg.wait_for_timeout(500)
        if mode == 'stills':
            os.makedirs(os.path.join(reel, 'stills'), exist_ok=True)
            for ts in args:
                await pg.evaluate(f'render({ts})')
                await pg.screenshot(path=os.path.join(reel, 'stills', f's_{float(ts):05.1f}.jpg'), type='jpeg', quality=88)
        else:
            os.makedirs(os.path.join(reel, 'scenes'), exist_ok=True)
            for i in ([int(x) for x in args] or range(len(scenes))):
                a, e = scenes[i]; n = round((e - a) * FPS)
                out = os.path.join(reel, 'scenes', f'scene{i:02d}.mp4'); tmp = out[:-4] + '.tmp.mp4'
                ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                                       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
                for f in range(n):
                    await pg.evaluate(f'render({a + f / FPS})'); ff.stdin.write(await pg.screenshot(type='jpeg', quality=92))
                ff.stdin.close()
                if ff.wait() == 0: os.replace(tmp, out)
                print('scene', i, 'done')
        await b.close()
asyncio.run(main())
