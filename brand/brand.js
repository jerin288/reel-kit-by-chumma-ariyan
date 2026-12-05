// YOUR BRAND: everything personal lives in this folder. Edit this file, replace logo.png, add sounds to sfx/.
// Every reel loads it first (<script src="../../brand/brand.js">), so a change here applies to all your reels.
window.BRAND = {
  name: 'Your Channel',            // shown nowhere by default; for your own templates
  handle: '@yourchannel',          // on the follower card at the end of each reel
  logo: 'logo.png',                // file in brand/ (square, at least 512 px). Printed as a badge on the host's shirt

  // follower-goal end card (visual only). Set follow: null to turn it off. GOAL in `line` becomes the number.
  follow: { now: 0, goal: 100, line: 'GOAL ആകാൻ നിങ്ങളും കൂടെ' },

  // the host on the right of every reel: 'boy', 'girl' or 'robot'. Preview all three: python3 tools/host_sheet.py
  host: {
    type: 'boy',
    glasses: false,                // boy / girl
    bindi: false,                  // girl
    logo: true,                    // logo badge on the chest
    logoCrop: [0, 0, 1],           // [x, y, size] of the square part of logo.png to show (fractions of the image)
    colors: {},                    // override any colour, e.g. { top: '#e0567a', hair: '#3a2416' } (keys: kit/host.js HOST_LOOKS)
  },

  // reel colours (template look: graph paper, step dots, marker-highlighted headline)
  theme: {
    paper: '#f4f6fb', grid: '#d6deef', ink: '#1b2340',
    accent: '#6c4cf1',             // main accent: highlighted words, progress, focus
    accent2: '#13b5a6',            // second accent
    marker: '#ffe45c',             // highlighter box behind *words*
    good: '#13a35b', flash: '#ece6ff', flash2: '#fff6c2',
  },

  // how the sketch template draws: 'watercolor' (default), 'pencil', 'ink', 'crayon', 'marker', or 'clean' (no pencil:
  // flat vector lines, same layout).
  // Any key of kit/sketch.js SK_STYLES can be tuned here too, e.g. { style: 'pencil', rough: 4, grain: 0 }.
  // Your own look from a reference: style 'custom' + the keys. Preview them all: python3 tools/sketch_styles.py
  sketch: { style: 'watercolor' },

  // colours for the clean UI style (template-ui), keys in kit/ui.js: light, dark, sel (selection blue), red, green...
  ui: {},

  // voiceover: the kit does not call any TTS itself. Record or generate vo.mp3 with any tool you like
  // (your own voice, ElevenLabs, AI Awaaz, ...) and note here what you use, so Claude Code can follow it.
  voice: { tool: 'your TTS or your own voice', voiceName: '', notes: '' },
};
