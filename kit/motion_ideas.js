// Motion ideas from refs/prompt-motion (Prompt Motion library), in our house style. Used in EVERY reel.
// Needs the reel's C, clamp, pr, eo, eio, lerp, sAt, pop, esc and kit/text_motion.js (dotBounce, tmMix).
// Demo of all of them: reels/2026-11-28-demo-motion-ideas.
//
// 1. mSpinList   spinning-list hook: many problems flash past, it lands slowly on the one the reel solves
// 2. mDotPath    ONE coral dot travels through every scene (lands, becomes a knob/bullet, rides a bar, fills the frame)
// 3. mCursor     a real-feeling cursor + press ripple;  mToggle  switch whose knob can be the coral dot
// 4. MBEAT       beat grid: put every hit on a beat (VO pauses first, then the 120 BPM grid);  mBeatDots shows it
// 5. mMove       shots enter already moving and leave accelerating, with motion blur that follows the speed
// 6. mFillDot    the dot grows past all four corners (pattern interrupt / end card) and shrinks back
// 7. loop        last frame == frame 0: spin the list back up (mSpinList loop option) and pop the HOOK back in

const MBEAT = 0.5;                       // 120 BPM; bed.py drums use the same grid
// closed-form spring step 0 -> 1 with ~20% overshoot; stack one per change: base + sum(d_i * mSpring(t - t_i))
const mSpring = (x, w = 11, z = 6) => x <= 0 ? 0 : 1 - Math.exp(-z * x) * (Math.cos(w * x) + (z / w) * Math.sin(w * x));

// motion blur filter: returns [defs, attr] -> `${d}<g ${a}>...</g>`
function mBlur(id, sx, sy) {
  sx = Math.abs(sx); sy = Math.abs(sy);
  return sx + sy > .4 ? [`<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${sx.toFixed(1)} ${sy.toFixed(1)}"/></filter>`, `filter="url(#${id})"`] : ['', ''];
}

// 5. wrap a scene group so it enters moving (fast, decelerating) and exits accelerating, blur ~ speed.
// lt = scene local time, dur = scene length. from/to: 'right' | 'left' | 'up' | 'down' | null
function mMove(inner, lt, dur, { from = 'right', to = 'left', dist = 700, tin = .45, tout = .3, id = 'mv' } = {}) {
  const dir = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
  let dx = 0, dy = 0, v = 0;
  if (from && lt < tin) { const k = pr(lt, 0, tin), off = dist * Math.pow(1 - k, 3); dx += dir[from][0] * off; dy += dir[from][1] * off; v = 3 * dist * Math.pow(1 - k, 2) / tin / 30; }
  if (to && lt > dur - tout) { const k = pr(lt, dur - tout, dur), off = dist * 1.3 * k * k; dx += dir[to][0] * off; dy += dir[to][1] * off; v = 2.6 * dist * k / tout / 30; }
  const horiz = Math.abs(dx) >= Math.abs(dy), [f, a] = mBlur(id, horiz ? Math.min(30, v * .5) : 0, horiz ? 0 : Math.min(30, v * .5));
  return `${f}<g transform="translate(${dx} ${dy})" ${a}>${inner}</g>`;
}

// 1. spinning list. items = row labels; it lands (stops) on items[0] at `land` seconds.
// o.loop = [t0, t1]: from t0 the list spins back up and reaches the frame-0 position and speed at t1 (reel end).
function mListPos(t, o) {
  const land = o.land ?? 1.8, n = o.rows ?? o.items.length * 2;
  if (o.loop && t >= o.loop[0]) { const T = o.loop[1] - o.loop[0], D = n * T / land, u = pr(t, o.loop[0], o.loop[1]); return D * (Math.pow(u, 3) - 1); }
  return n * (1 - Math.pow(1 - pr(t, 0, land), 3));
}
function mSpinList(t, o) {
  const { items, x = 90, y = 985, w = 480, h = 440, rowH = 110, k = 1, fs = 34, cls = 'P6', id = 'sl' } = o;
  const cols = o.cols || [C.coral, C.blue, C.y, C.org, C.teal, C.g];
  const n = items.length, p = mListPos(t, o), v = (mListPos(t + 1 / 60, o) - mListPos(t - 1 / 60, o)) * 30, cy = y + h / 2;
  const [f, a] = mBlur(id + 'b', 0, Math.min(16, Math.abs(v) * .5));
  let rows = '';
  for (let i = Math.floor(p) - 3; i <= Math.floor(p) + 3; i++) {
    const ry = cy + (i - p) * rowH, m = ((i % n) + n) % n, sel = Math.abs(i - p) < .5 && Math.abs(v) < 1;
    rows += `<rect x="${x + 20}" y="${ry - 42}" width="${w - 40}" height="84" rx="20" fill="${sel ? C.yl : '#fff'}" stroke="${sel ? C.y : C.lg}" stroke-width="5"/>
      <circle cx="${x + 68}" cy="${ry}" r="20" fill="${cols[m % cols.length]}"/><text class="${cls}" x="${x + 108}" y="${ry + 12}" font-size="${fs}" fill="${C.ink}">${esc(items[m])}</text>`;
  }
  return `${f}<g transform="${sAt(x + w / 2, cy, k)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="#f6f4ef" stroke="${C.ink}" stroke-width="8" filter="url(#sh)"/>
    <clipPath id="${id}"><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="30"/></clipPath>
    <g clip-path="url(#${id})"><g ${a}>${rows}</g></g>
    <rect x="${x - 14}" y="${cy - 50}" width="${w + 28}" height="100" rx="26" fill="none" stroke="${C.ink}" stroke-width="6"/>
    <polygon points="${x - 30},${cy - 18} ${x - 8},${cy} ${x - 30},${cy + 18}" fill="${C.coral}"/></g>`;
}

// 2. coral dot path. keys: [[t, x, y, r, opt], ...] in time order (global seconds), positions may be functions of t.
// opt: {move: [t0, t1] glide from the previous key, arc: px lift on the way, ease: 'eio'|'eo'|'spring',
//      bounce: true (drop in with dotBounce), hide: true}. The dot holds a key until the next key's move starts.
function mDotPath(t, keys) {
  let d = null;
  for (let i = 0; i < keys.length; i++) {
    const [tk, x, y, r, o = {}] = keys[i], val = v => typeof v === 'function' ? v(t) : v;
    if (o.move && t >= o.move[0] && t < o.move[1]) {
      const p = keys[i - 1], pv = v => typeof v === 'function' ? v(o.move[0]) : v;
      const raw = pr(t, o.move[0], o.move[1]), k = o.ease === 'eo' ? eo(raw) : o.ease === 'spring' ? mSpring(raw * 1.4) : eio(raw);
      d = { x: lerp(pv(p[1]), val(x), k), y: lerp(pv(p[2]), val(y), k) - Math.sin(clamp(k) * Math.PI) * (o.arc || 0), r: lerp(pv(p[3]), val(r), k) };
    } else if (t >= (o.move ? o.move[1] : tk)) {
      d = o.hide ? null : { x: val(x), y: val(y), r: val(r), bounce: o.bounce ? t - tk : undefined };
    }
  }
  return d;
}
function mDrawDot(d, col = C.coral) {
  if (!d || d.r < .5) return '';
  if (d.bounce !== undefined) return dotBounce(d.x, d.y + d.r, d.r, 0, d.bounce, col);
  return `<circle cx="${d.x}" cy="${d.y}" r="${d.r}" fill="${col}"/>`;
}
const mFills = d => !!d && d.r > 900;    // true while the dot covers the frame (hide the host, swap ink to white)

// 3. cursor with press ripple (press 0..1)
function mCursor(x, y, press = 0) {
  const s = 1 - .12 * Math.min(1, press * 3);
  return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sh)"><path d="M0 0 L0 64 L16 49 L28 76 L40 70 L28 44 L50 44 Z" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/></g>` +
    (press > 0 ? `<circle cx="${x}" cy="${y}" r="${18 + press * 30}" fill="none" stroke="${C.coral}" stroke-width="${6 * (1 - press)}" opacity="${1 - press}"/>` : '');
}
// toggle: k = 0 off .. 1 on (feed mSpring for overshoot). knob=false when the coral dot is the knob.
// knob centre: x = lerp(cx - w/2 + 30, cx + w/2 - 30, k)
function mToggle(cx, cy, k, { w = 126, knob = true, on = C.g } = {}) {
  const kx = lerp(cx - w / 2 + 30, cx + w / 2 - 30, k);
  return `<rect x="${cx - w / 2}" y="${cy - 30}" width="${w}" height="60" rx="30" fill="${tmMix(C.lg, on, clamp(k))}"/>` + (knob ? `<circle cx="${kx}" cy="${cy}" r="22" fill="#fff"/>` : '');
}
const mKnobX = (cx, k, w = 126) => lerp(cx - w / 2 + 30, cx + w / 2 - 30, k);

// 4. beat dots: a row of n dots, each pops when its beat lands (lt local, t0 = first beat)
function mBeatDots(x, y, n, lt, t0 = 0, gap = 66) {
  let s = '';
  for (let b = 0; b < n; b++) { const tb = t0 + b * MBEAT, on = lt >= tb; s += `<circle cx="${x + b * gap}" cy="${y}" r="${on ? 12 + 8 * Math.exp(-(lt - tb) * 8) : 8}" fill="${on ? C.ink : C.lg}"/>`; }
  return s;
}
const mOnBeat = (t, t0 = 0) => t0 + Math.round((t - t0) / MBEAT) * MBEAT;   // snap a time to the grid
