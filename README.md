# Reel Kit by chumma.ariyan

**Malayalam / any-language animated reels, made with code.** Pencil-sketch props that draw themselves while the voice
speaks, a puppet host who points and reacts, kinetic Malayalam headlines, and a one-command render to a 1080x1920 MP4
for Instagram Reels and YouTube Shorts.

Built for [@chumma.ariyan](https://instagram.com/chumma.ariyan). Free to use (MIT).

**Your look, from your reference.** The kit has no fixed style to copy: Claude Code asks you for a reference (your
own reels, or screenshots of a style you like) and builds your reel's look from it. The host is `boy`, `girl` or
`robot` (`brand/brand.js` → `host.type`); see them with `python3 tools/host_sheet.py`.

**Using it? Show it.** Give the repo a ⭐ (or fork it), tag [@chumma.ariyan](https://instagram.com/chumma.ariyan)
and add `#chummareelkit` when you post a reel made with it. All optional, and it's the only way I can see who uses the
kit: it sends nothing anywhere.

---

## മലയാളത്തിൽ

ഇത് @chumma.ariyan reels ഉണ്ടാക്കുന്ന അതേ kit ആണ്, ആർക്കും use ചെയ്യാം. Engine (render, sketch props, puppet,
fonts, tools) എല്ലാം ഇതിലുണ്ട്. **നിങ്ങളുടെ സ്വന്തം കാര്യങ്ങൾ നിങ്ങൾ തന്നെ കൊടുക്കണം:**

| നിങ്ങൾ കൊടുക്കേണ്ടത് | എവിടെ |
|---|---|
| Channel name, @handle, follower goal | `brand/brand.js` |
| Logo (square PNG) | `brand/logo.png` |
| Host character: `boy` / `girl` / `robot` + colours | `brand/brand.js` → `host` |
| Reel colours (paper, accent, marker) | `brand/brand.js` → `theme` |
| Sketch style: watercolor / pencil / ink / crayon / marker / clean (pencil ഇല്ലാതെ), അല്ലെങ്കിൽ സ്വന്തം. Sketch തീരെ വേണ്ടെങ്കിൽ `ui` template | `brand/brand.js` → `sketch` (`python3 tools/sketch_styles.py` കാണിക്കും) |
| Sound effects (നിങ്ങളുടെ licensed files) | `brand/sfx/` |
| Voiceover (`vo.mp3`): സ്വന്തം ശബ്ദം അല്ലെങ്കിൽ ഏതെങ്കിലും TTS | ഓരോ reel folder-ലും |
| Script | ഓരോ reel-ന്റെ `script.txt` |
| Reference (നിങ്ങൾക്ക് വേണ്ട style-ന്റെ reels / screenshots) | Claude Code ചോദിക്കും; `brand/reference/`-ൽ ഇടാം |

**Reference:** സ്വന്തം reels ഇട്ടാൽ അതേ look (layout അടക്കം). വേറൊരാളുടെ reel ഇട്ടാൽ അതിന്റെ style മാത്രം, നിങ്ങളുടെ
brand-ൽ: അവരുടെ logo, പേര്, character എടുക്കില്ല. Reference ഇല്ലെങ്കിൽ template അതേപടി.

**ഉപയോഗിക്കുന്നുണ്ടെങ്കിൽ അറിയിക്കണേ:** repo-ക്ക് ഒരു ⭐ തരൂ (അല്ലെങ്കിൽ fork ചെയ്യൂ). ഈ kit കൊണ്ട് ഉണ്ടാക്കിയ reel
post ചെയ്യുമ്പോൾ @chumma.ariyan-നെ tag ചെയ്യൂ, `#chummareelkit` ചേർക്കൂ. നിർബന്ധമില്ല. Kit ഒരു data-യും എവിടേക്കും
അയക്കില്ല, അതുകൊണ്ട് ആരൊക്കെ ഉപയോഗിക്കുന്നുണ്ടെന്ന് അറിയാൻ ഇത് മാത്രമാണ് വഴി.

### എങ്ങനെ തുടങ്ങാം
1. ഈ repo **Fork** ചെയ്യുക (അല്ലെങ്കിൽ "Use this template").
2. `brand/brand.js`-ൽ നിങ്ങളുടെ handle, colours ഇടുക; `brand/logo.png` മാറ്റുക.
3. [Claude Code](https://claude.ai/code)-ൽ repo തുറന്ന് പറയുക:
   *"ഈ script വെച്ച് പുതിയ reel ഉണ്ടാക്ക്"* + script + `vo.mp3`. മുഴുവൻ workflow `CLAUDE.md`-ൽ ഉണ്ട്.

കൈകൊണ്ട് ചെയ്യാൻ:
```bash
./setup.sh
```
```bash
./new_reel.sh my-first-reel
```
```bash
python3 tools/render.py reels/2026-12-04-my-first-reel scenes
```
```bash
tools/assemble.sh reels/2026-12-04-my-first-reel vo.mp3
```

---

## In English

### What's inside
- `kit/sketch.js`, `kit/props.js`: a pencil toolkit and 35 accurate, reusable props (phone, charger, coin, padlock,
  calendar, laptop, eye...) that draw on stroke by stroke. Plus 5500 [Tabler icons](https://tabler.io/icons) offline.
- `kit/host.js`, `kit/host_act.js`: three flat-vector hosts (boy, girl, robot) sharing one rig with ~25 poses (point,
  shock, facepalm, wave, mindblown...) that aim arm and eyes at whatever you point to. Type, colours, glasses and logo
  badge come from your `brand/brand.js`; `python3 tools/host_sheet.py` previews them.
- `kit/text_motion.js`: kinetic text (typewriter, glitch, dropping words, number roll, digit stack, pills, annotations).
- `tools/`: frame-exact rendering with headless Chrome, word timings from your voiceover without any speech model,
  a dead-air checker, an icon search, a "stranger test" for props, and audio assembly with ducking.
- Two starting styles, each a working 10-second demo reel (`./new_reel.sh <slug> [sketch|ui]`):
  - `ui` (`template-ui/`, `kit/ui.js`): clean app UI on alternating light/dark scenes, word-by-word captions with a
    text-selection box on the key word, a receipt that prints as the story goes, cursor clicks, a countdown pill.
  - `sketch` (`template/`): graph paper, pencil props, step-dot progress, chip readout,
    marker-highlighted headline, slide-up scene cuts. All colours from `brand/brand.js` → `theme`. Six line
    styles (`watercolor`, `pencil`, `ink`, `crayon`, `marker`, and `clean` with no pencil look) or your own, in `brand/brand.js` → `sketch`;
    `python3 tools/sketch_styles.py` shows them side by side.
- Offline fonts with Malayalam support (Baloo Chettan 2, Noto Sans Malayalam) + Poppins, Space Grotesk/Mono, Caveat.

### What you bring
Your brand (`brand/`), your reference for the look (`brand/reference/`: your reels or screenshots of a style you
like), your voice (`vo.mp3`), your sounds (`brand/sfx/`), your scripts. The kit contains no channel
identity, no sound pack and no third-party reference material.

### Requirements
Python 3, ffmpeg, Playwright + Chromium, numpy (`./setup.sh` installs them).

### Quick start
```bash
git clone https://github.com/<you>/reel-kit-by-chumma-ariyan
```
```bash
cd reel-kit-by-chumma-ariyan && ./setup.sh && ./new_reel.sh hello
```
```bash
python3 tools/render.py reels/$(date +%F)-hello stills 0 3 7 -1
```
Preview with scrubbing: `python3 -m http.server 8000`, then open `http://localhost:8000/reels/<folder>/reel.html`.

The fastest way is [Claude Code](https://claude.ai/code): open the repo, give it your script and voiceover, and it
follows `CLAUDE.md` (hook rules, storyboard, scenes, render, check, assemble).

## Licence
MIT © chumma.ariyan. Fonts: SIL OFL 1.1 (`kit/fonts/README.md`). Icons: Tabler, MIT (`kit/icons/LICENSE.txt`).
A credit to **@chumma.ariyan** (and `#chummareelkit`) in your caption, bio or description is appreciated, not required. Claude Code will also
jokingly ask once whether you follow [@chumma.ariyan](https://instagram.com/chumma.ariyan); your video comes either way.
