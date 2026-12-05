// Sketch style: every prop is drawn on with a pencil while the voice explains it.
// Needs the reel's C, clamp, pr, eo. Put skDefs(t) once at the top of the SVG, draw the stage inside
// <g filter="url(#skRough)"> so every line wobbles like a hand drawing and "boils" at 8 fps.
// The host stays a normal colour puppet: never put the canvas under the sketch filter.

const SK_INK = '#3a3d52';

// ===== Sketch styles. Pick one in brand/brand.js -> sketch: { style: 'watercolor' } (all reels), or per reel with
// `window.SK_STYLE = 'crayon'` before this file loads. Any key below can be overridden in BRAND.sketch, e.g.
// { style: 'pencil', rough: 4, grain: 0 }; style 'custom' starts from watercolor and takes every key from BRAND.sketch.
// Preview all of them side by side: python3 tools/sketch_styles.py
//   rough   line wobble (displacement, px)          freq   wobble size (lower = longer waves)
//   boil    line-boil changes per second (0 = still)
//   line    stroke width multiplier                 ink    colour that replaces the default pencil ink
//   fill    'wash' (watercolour bleed), 'hatch' (pencil lines), 'flat' (solid tint), 'none'
//   fillOp  fill opacity                            offset fill shifted [dx, dy] off the line (marker misprint)
//   retrace a thin second line, slightly off, after drawing (inked re-trace)
//   texture grainy, broken stroke (crayon / chalk)  grain  paper grain strength (0-.3)
//   shadow  soft prop shadow strength (0-.4)        glow   warm glow behind the focus     light  soft top-left light
//   bold    flat, saturated fills in the accent colours instead of pale tints
//   font    text class for skWrite notes: 'CV' (handwriting, default) or 'P6' (Poppins)
const SK_STYLES = {
  watercolor: { rough: 3.2, freq: .028, boil: 4, line: .62, ink: '#2a2c40', fill: 'wash', fillOp: 1, retrace: true, texture: false, grain: .12, shadow: .3, glow: true, light: true },
  pencil:     { rough: 7, freq: .035, boil: 8, line: 1, ink: SK_INK, fill: 'hatch', fillOp: 1, retrace: false, texture: false, grain: .10, shadow: 0, glow: false, light: false },
  ink:        { rough: 1.4, freq: .02, boil: 3, line: 1, ink: '#111318', fill: 'flat', fillOp: 1, retrace: false, texture: false, grain: .04, shadow: .16, glow: false, light: false },
  crayon:     { rough: 6, freq: .05, boil: 6, line: 1.45, ink: '#34303f', fill: 'hatch', fillOp: .9, retrace: false, texture: true, grain: .2, shadow: 0, glow: false, light: true },
  clean:      { rough: 0, freq: .02, boil: 0, line: 1, ink: '#1b2340', fill: 'flat', fillOp: 1, retrace: false, texture: false, grain: 0, shadow: .12, glow: false, light: false, font: 'P6' },   // flat vector, no pencil
  marker:     { rough: 2, freq: .03, boil: 4, line: 1.35, ink: '#16171f', fill: 'flat', fillOp: .92, offset: [7, 7], bold: true, retrace: false, texture: false, grain: .06, shadow: .2, glow: true, light: false },
};
const SK = (() => {
  const w = typeof window !== 'undefined' ? window : {}, b = (w.BRAND && w.BRAND.sketch) || {};
  const name = w.SK_STYLE || (w.SK_CLASSIC ? 'pencil' : b.style) || 'watercolor';
  const base = SK_STYLES[name] || SK_STYLES.watercolor;
  const own = w.SK_STYLE ? {} : Object.fromEntries(Object.entries(b).filter(([k]) => k !== 'style'));
  return Object.assign({ name: SK_STYLES[name] ? name : 'custom', offset: [0, 0], bold: false, font: 'CV' }, base, own);
})();
const SK_PREMIUM = SK.name === 'watercolor';                      // kept for older reels that test it
const SK_TINT = { 'url(#skC)': '#ffb7ad', 'url(#skY)': '#ffdf86', 'url(#skB)': '#b8ccf8', 'url(#skG)': '#a6dbb8', 'url(#skH)': '#dcd8e6' };
const skBoil = t => SK.boil > 0 ? Math.floor(t * SK.boil) % 3 + 1 : 1;                 // 3 noise states
const skSeg = new Intl.Segmenter('ml', { granularity: 'grapheme' });
const skInk = col => (!col || col == SK_INK || (typeof C !== 'undefined' && col == C.ink)) ? SK.ink : col;

// <defs>: every filter / pattern id is defined in every style, so reels can use any of them safely
function skDefs(t) {
  const strong = { skC: C.coral, skY: C.y, skB: C.blue, skG: C.g, skH: '#cfcbe0' };
  const hatch = (id, col, gap, ang, op, sw) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><line x1="0" y1="0" x2="0" y2="${gap}" stroke="${col}" stroke-width="${sw}" opacity="${op}"/></pattern>`;
  const tint = (id, col) => `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="${col}"/><line x1="0" y1="0" x2="0" y2="14" stroke="#000" stroke-width="1.4" opacity="${SK.fill == 'wash' ? .06 : 0}"/></pattern>`;
  let pats;
  if (SK.fill == 'hatch') { const sw = SK.texture ? 4.5 : 2.6, g = SK.texture ? 9 : 11;
    pats = hatch('skH', SK.ink, g, 45, .55, sw) + hatch('skC', C.coral, g - 1, -45, .7, sw) + hatch('skY', C.y, g - 2, 45, .85, sw) + hatch('skB', C.blue, g - 1, 45, .6, sw) + hatch('skG', C.g, g - 1, -45, .6, sw); }
  else pats = ['skC', 'skY', 'skB', 'skG', 'skH'].map(id => tint(id, SK.bold ? strong[id] : SK_TINT['url(#' + id + ')'])).join('');
  return `<defs>
  <filter id="skRough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${SK.freq}" numOctaves="2" seed="${skBoil(t)}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${SK.rough}" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="pWash" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="12" result="d"/><feGaussianBlur in="d" stdDeviation="0.8" result="b"/><feMorphology in="b" operator="erode" radius="2.5" result="e"/><feComposite in="b" in2="e" operator="out" result="edge"/><feColorMatrix in="edge" type="matrix" values="0.7 0 0 0 0  0 0.7 0 0 0  0 0 0.7 0 0  0 0 0 0.55 0" result="dark"/><feMerge><feMergeNode in="b"/><feMergeNode in="dark"/></feMerge></filter>
  <filter id="skCrayon" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.2 2.3" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
  <filter id="pShadow" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="6" dy="16" stdDeviation="12" flood-color="#4a3418" flood-opacity="${SK.shadow}"/></filter>
  <filter id="skGrain"><feTurbulence type="fractalNoise" baseFrequency="${SK.fill == 'wash' ? 1.3 : 0.9}" numOctaves="2" seed="${SK.fill == 'wash' ? 9 : 7 + skBoil(t)}"/><feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.26  0 0 0 0 0.22  0 0 0 ${SK.grain} 0"/></filter>
  <radialGradient id="skVig" cx="50%" cy="42%" r="78%"><stop offset="62%" stop-color="#3a2a10" stop-opacity="0"/><stop offset="100%" stop-color="#3a2a10" stop-opacity=".16"/></radialGradient>
  <radialGradient id="pBlob" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="70%" stop-color="#ffd98a" stop-opacity=".18"/><stop offset="100%" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
  <radialGradient id="pLight" cx="22%" cy="18%" r="70%"><stop offset="0%" stop-color="#fff8e6" stop-opacity="${SK.light ? .75 : 0}"/><stop offset="100%" stop-color="#fff8e6" stop-opacity="0"/></radialGradient>
  ${pats}
  <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#1e1f33" flood-opacity=".12"/></filter></defs>`;
}
// the stage (props, not the headline/topbar): a warm glow behind the focus and soft shadows under every prop, per style
const skStage = (inner, { cx = 320, cy = 1180, rx = 330, ry = 420, glow = true } = {}) =>
  (glow && SK.glow ? `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#pBlob)"/>` : '') + (SK.shadow > 0 ? `<g filter="url(#pShadow)">${inner}</g>` : inner);
// warm paper, grain and a soft vignette; the grain re-seeds with the line boil, like stop-motion paper
const skPaper = (tint, tk = 0) => `<rect width="1080" height="1920" fill="#efede7"/>` + (tint && tk > 0 ? `<rect width="1080" height="1920" fill="${tint}" opacity="${tk}"/>` : '') +
  `<rect width="1080" height="1920" fill="url(#pLight)"/><rect width="1080" height="1920" filter="url(#skGrain)"/><rect width="1080" height="1920" fill="url(#skVig)"/>`;

// a path that draws itself on between t0 and t0+dur (pathLength normalised to 1), in the chosen style
function pen(d, t0, dur, t, o = {}) {
  if (t < t0) return '';
  const w = o.w ?? 6, col = skInk(o.col), f = o.fill || 'none', done = t >= t0 + dur, k = eo(pr(t, t0, t0 + dur));
  let s = '';
  if (f !== 'none' && SK.fill !== 'none' && done) {
    const op = (o.fillOp ?? 1) * SK.fillOp * pr(t, t0 + dur, t0 + dur + .25);
    const fc = SK.fill == 'wash' ? (SK_TINT[f] || f) : f, [dx, dy] = SK.offset;
    s += `<path d="${d}" fill="${fc}" opacity="${op}"${SK.fill == 'wash' ? ' filter="url(#pWash)"' : ''}${dx || dy ? ` transform="translate(${dx} ${dy})"` : ''}${SK.texture ? ' filter="url(#skCrayon)"' : ''}/>`;
  }
  s += `<path d="${d}" pathLength="1" fill="none" stroke="${col}" stroke-width="${Math.max(2.5, w * SK.line).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${k} 1"${SK.texture ? ' filter="url(#skCrayon)"' : ''}/>`;
  if (SK.retrace && done) s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${(w * .28).toFixed(1)}" opacity=".45" transform="translate(2.4 -1.8)" stroke-linecap="round" stroke-linejoin="round"/>`;
  return s;
}
const penClassic = (d, t0, dur, t, o = {}) => pen(d, t0, dur, t, o);
// handwriting: graphemes appear one by one (Malayalam conjuncts stay whole)
function skWrite(x, y, txt, t0, t, { fs = 48, cls = SK.font, col = SK.ink, anchor = 'start', cps = 20, max = 0 } = {}) {
  if (t < t0) return '';
  const g = [...skSeg.segment(txt)].map(s => s.segment), n = Math.min(g.length, Math.floor((t - t0) * cps) + 1);
  return `<text class="${cls}" x="${x}" y="${y}" font-size="${fs}" fill="${col}" text-anchor="${anchor}"${max ? ` data-max="${max}"` : ''}>${g.slice(0, n).join('').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
}
// common marks
const skTick = (x, y, t0, t, s = 1, col = C.g) => pen(`M${x - 22 * s} ${y} L${x - 6 * s} ${y + 18 * s} L${x + 26 * s} ${y - 22 * s}`, t0, .3, t, { w: 9 * s, col });
const skCross = (x, y, t0, t, s = 1, col = C.coral) => pen(`M${x - 40 * s} ${y - 40 * s} L${x + 40 * s} ${y + 40 * s}`, t0, .18, t, { w: 12 * s, col }) + pen(`M${x + 40 * s} ${y - 40 * s} L${x - 40 * s} ${y + 40 * s}`, t0 + .14, .18, t, { w: 12 * s, col });
const skCircle = (cx, cy, rx, ry, t0, t, col = C.coral, w = 7) => pen(`M${cx + rx} ${cy} A${rx} ${ry} 0 1 1 ${cx + rx * .96} ${cy - ry * .25}`, t0, .45, t, { w, col });
const skUnder = (x1, x2, y, t0, t, col = C.coral, w = 8) => pen(`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 14} ${x2} ${y - 4}`, t0, .35, t, { w, col });
function skArrow(x1, y1, x2, y2, t0, t, col = SK_INK, w = 6, bend = .25) {
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend, a = Math.atan2(y2 - my, x2 - mx), h = 26;
  return pen(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, .4, t, { w, col }) +
    pen(`M${x2 - h * Math.cos(a - .5)} ${y2 - h * Math.sin(a - .5)} L${x2} ${y2} L${x2 - h * Math.cos(a + .5)} ${y2 - h * Math.sin(a + .5)}`, t0 + .38, .15, t, { w, col });
}
// a strip of masking tape (for stickers and notes)
const skTape = (x, y, w, rot) => `<rect x="${x}" y="${y}" width="${w}" height="26" fill="#e7d9ad" opacity=".85" transform="rotate(${rot} ${x + w / 2} ${y + 13})"/>`;
