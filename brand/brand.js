// YOUR BRAND: everything personal lives in this folder. Edit this file, replace logo.png, add sounds to sfx/.
// Every reel loads it first (<script src="../../brand/brand.js">), so a change here applies to all your reels.
window.BRAND = {
  name: 'Your Channel',            // shown nowhere by default; for your own templates
  handle: '@yourchannel',          // on the follower card at the end of each reel
  logo: 'logo.png',                // file in brand/ (square, at least 512 px). Printed as a badge on the host's shirt

  // follower-goal end card (visual only). Set follow: null to turn it off. GOAL in `line` becomes the number.
  follow: { now: 0, goal: 100, line: 'GOAL ആകാൻ നിങ്ങളും കൂടെ' },

  // the host puppet on the right of every reel. Change the colours so the host looks like YOUR character.
  host: {
    glasses: false,
    logo: true,                    // logo badge on the chest
    logoCrop: [0, 0, 1],           // [x, y, size] of the square part of logo.png to show (fractions of the image)
    colors: {
      skin: '#C68A5E', skinD: '#A96E46', hair: '#241A17',
      teal: '#3f6ee8', tealD: '#2c53b8',   // hoodie (light, dark)
      orange: '#FDC93C',                   // shirt panel
      beige: '#6b7085', beigeD: '#555a6e', // trousers
    },
  },

  // voiceover: the kit does not call any TTS itself. Record or generate vo.mp3 with any tool you like
  // (your own voice, ElevenLabs, AI Awaaz, ...) and note here what you use, so Claude Code can follow it.
  voice: { tool: 'your TTS or your own voice', voiceName: '', notes: '' },
};
