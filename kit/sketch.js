// Sketch style: every prop is drawn on with a pencil while the voice explains it.
// Needs the reel's C, clamp, pr, eo. Put skDefs(t) once at the top of the SVG, draw the stage inside
// <g filter="url(#skRough)"> so every line wobbles like a hand drawing and "boils" at 8 fps.
// The host stays a normal colour puppet: never put the canvas under the sketch filter.

const SK_INK = '#3a3d52';
// Premium look is the default: calmer boil, thinner warm lines with an inked re-trace, watercolor washes
// instead of hatching, soft warm shadows (skStage), warm light from the top left and a gold glow behind the focus.
// Prefer the older, bolder look? Set `window.SK_CLASSIC = true` before loading this file.
const SK_PREMIUM = !(typeof window !== 'undefined' && window.SK_CLASSIC);
const SK_TINT = { 'url(#skC)': '#ffb7ad', 'url(#skY)': '#ffdf86', 'url(#skB)': '#b8ccf8', 'url(#skG)': '#a6dbb8', 'url(#skH)': '#dcd8e6' };
const skBoil = t => Math.floor(t * (SK_PREMIUM ? 4 : 8)) % 3 + 1;                       // 3 noise states, swapped 8x a second
const skSeg = new Intl.Segmenter('ml', { granularity: 'grapheme' });

// <defs>: rough (wobble) filter, paper grain, vignette, hatch patterns ink/coral/gold/blue/green
function skDefs(t) {
  if (SK_PREMIUM) return skDefsPremium(t);
  const h = (id, col, gap = 11, ang = 45, op = .55) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><line x1="0" y1="0" x2="0" y2="${gap}" stroke="${col}" stroke-width="2.6" opacity="${op}"/></pattern>`;
  return `<defs>
  <filter id="skRough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${skBoil(t)}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="skGrain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${7+skBoil(t)}"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.2  0 0 0 0 0.25  0 0 0 0.10 0"/></filter>
  <radialGradient id="skVig" cx="50%" cy="45%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".2"/></radialGradient>
  ${h('skH', SK_INK)}${h('skC', C.coral, 10, -45)}${h('skY', C.y, 9, 45, .8)}${h('skB', C.blue, 10, 45)}${h('skG', C.g, 10, -45)}
  <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#1e1f33" flood-opacity=".12"/></filter></defs>`;
}
function skDefsPremium(t) {
  const pat = id => `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="${SK_TINT['url(#' + id + ')']}"/><line x1="0" y1="0" x2="0" y2="14" stroke="#000" stroke-width="1.4" opacity=".06"/></pattern>`;
  return `<defs>
  <filter id="skRough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="${skBoil(t)}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="pWash" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="12" result="d"/><feGaussianBlur in="d" stdDeviation="0.8" result="b"/><feMorphology in="b" operator="erode" radius="2.5" result="e"/><feComposite in="b" in2="e" operator="out" result="edge"/><feColorMatrix in="edge" type="matrix" values="0.7 0 0 0 0  0 0.7 0 0 0  0 0 0.7 0 0  0 0 0 0.55 0" result="dark"/><feMerge><feMergeNode in="b"/><feMergeNode in="dark"/></feMerge></filter>
  <filter id="pShadow" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="6" dy="16" stdDeviation="12" flood-color="#4a3418" flood-opacity=".3"/></filter>
  <filter id="skGrain"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0.12 0"/></filter>
  <radialGradient id="skVig" cx="50%" cy="42%" r="78%"><stop offset="62%" stop-color="#3a2a10" stop-opacity="0"/><stop offset="100%" stop-color="#3a2a10" stop-opacity=".16"/></radialGradient>
  <radialGradient id="pBlob" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="70%" stop-color="#ffd98a" stop-opacity=".18"/><stop offset="100%" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
  <radialGradient id="pLight" cx="22%" cy="18%" r="70%"><stop offset="0%" stop-color="#fff8e6" stop-opacity=".75"/><stop offset="100%" stop-color="#fff8e6" stop-opacity="0"/></radialGradient>
  ${['skC', 'skY', 'skB', 'skG', 'skH'].map(pat).join('')}
  <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#1e1f33" flood-opacity=".12"/></filter></defs>`;
}
// the stage (props, not the headline/topbar): premium adds a gold glow behind the focus and soft shadows under every prop
const skStage = (inner, { cx = 320, cy = 1180, rx = 330, ry = 420, glow = true } = {}) => !SK_PREMIUM ? inner :
  (glow ? `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#pBlob)"/>` : '') + `<g filter="url(#pShadow)">${inner}</g>`;
// warm paper, grain and a soft vignette; the grain re-seeds with the line boil, like stop-motion paper
const skPaper = (tint, tk = 0) => `<rect width="1080" height="1920" fill="#efede7"/>` + (tint && tk > 0 ? `<rect width="1080" height="1920" fill="${tint}" opacity="${tk}"/>` : '') +
  (SK_PREMIUM ? `<rect width="1080" height="1920" fill="url(#pLight)"/>` : '') + `<rect width="1080" height="1920" filter="url(#skGrain)"/><rect width="1080" height="1920" fill="url(#skVig)"/>`;

// a path that draws itself on between t0 and t0+dur (pathLength normalised to 1)
function pen(d, t0, dur, t, o = {}) {
  if (!SK_PREMIUM) return penClassic(d, t0, dur, t, o);
  if (t < t0) return '';
  const w = o.w ?? 6, col = o.col || SK_INK, f = o.fill || 'none', done = t >= t0 + dur;
  let s = '';
  if (f !== 'none' && done) s += `<path d="${d}" fill="${SK_TINT[f] || f}" opacity="${(o.fillOp ?? 1) * pr(t, t0 + dur, t0 + dur + .25)}" filter="url(#pWash)"/>`;   // watercolor wash
  s += penClassic(d, t0, dur, t, { w: Math.max(2.5, w * .62), col: col == SK_INK || col == C.ink ? '#2a2c40' : col });
  if (done) s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${(w * .28).toFixed(1)}" opacity=".45" transform="translate(2.4 -1.8)" stroke-linecap="round" stroke-linejoin="round"/>`;   // inked re-trace
  return s;
}
function penClassic(d, t0, dur, t, { w = 6, col = SK_INK, fill = 'none', fillOp = 1 } = {}) {
  if (t < t0) return '';
  const k = eo(pr(t, t0, t0 + dur));
  const f = fill !== 'none' && k >= 1 ? `<path d="${d}" fill="${fill}" opacity="${fillOp * pr(t, t0 + dur, t0 + dur + .25)}" stroke="none"/>` : '';
  return f + `<path d="${d}" pathLength="1" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${k} 1"/>`;
}
// handwriting: graphemes appear one by one (Malayalam conjuncts stay whole)
function skWrite(x, y, txt, t0, t, { fs = 48, cls = 'CV', col = SK_INK, anchor = 'start', cps = 20, max = 0 } = {}) {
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
