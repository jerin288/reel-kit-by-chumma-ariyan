// Prop library for sketch reels: every object drawn once, accurately, then reused in every reel.
// Load after kit/sketch.js (and kit/icons/tabler.js if you use skIcon). Needs the reel's C, pr, eo, clamp.
//
//   PROPS.flame.draw(x, y, s, t0, t, opts)   centred on (x, y), about 300 px across at s = 1, drawn on from t0
//   skIcon('plug', x, y, size, t0, t, opts)  any of the 5500 Tabler icons, pencil-drawn at screen size
//   python3 tools/icons.py search <word>     find an icon;  python3 tools/props.py kit  renders the stranger-test sheet
//
// Also: calendar, appIcon, coin, simCard, padlock, keralaHouse, skyline, gavel, document (Object.assign at the bottom).
// Rules: real proportions and the details that make the object what it is; if a stranger could name it something
// else, add a detail or a small handwritten label. A new prop goes in here (not only in the reel) once it passes
// the stranger test, with a label = what a stranger should say.

// ---- path helpers: move/scale SVG path data in screen space (so hatching and line widths stay the same size)
function skPath(d, x, y, s = 1, ox = 0, oy = 0) {
  const tok = d.match(/[MmLlHhVvCcSsQqTtAaZz]|-?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g) || [];
  const n = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  const X = v => +(x + (v - ox) * s).toFixed(2), Y = v => +(y + (v - oy) * s).toFixed(2), R = v => +(v * s).toFixed(2);
  let out = [], i = 0, cmd = 'M';
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) { cmd = tok[i++]; out.push(cmd); if (/[Zz]/.test(cmd)) continue; }
    const U = cmd.toUpperCase(), rel = cmd !== U, k = n[U], a = tok.slice(i, i + k).map(Number); i += k;
    if (a.length < k) break;
    if (U === 'A') out.push(R(a[0]), R(a[1]), a[2], a[3], a[4], rel ? R(a[5]) : X(a[5]), rel ? R(a[6]) : Y(a[6]));
    else if (U === 'H') out.push(rel ? R(a[0]) : X(a[0]));
    else if (U === 'V') out.push(rel ? R(a[0]) : Y(a[0]));
    else a.forEach((v, j) => out.push(rel ? R(v) : (j % 2 ? Y(v) : X(v))));
    if (U === 'M') cmd = rel ? 'l' : 'L';
  }
  return out.join(' ');
}
// a Tabler icon drawn on part by part, centred on (cx, cy), `size` px tall; fill: one url for all parts or {partIndex: url}
function skIcon(name, cx, cy, size, t0, t, { col = SK_INK, w = 6, dur = .7, fill = null } = {}) {
  const parts = (typeof TABLER !== 'undefined' && TABLER[name]) || [];
  if (!parts.length) return `<text x="${cx}" y="${cy}" fill="red" font-size="30" text-anchor="middle">icon? ${name}</text>`;
  const s = size / 24, step = dur / parts.length;
  return parts.map((d, i) => pen(skPath(d, cx, cy, s, 12, 12), t0 + i * step * .8, Math.max(.2, step * 1.4), t,
    { w, col, fill: fill && typeof fill === 'object' ? (fill[i] || 'none') : (fill || 'none'), fillOp: .9 })).join('');
}

// ---- the library. Local drawings are made around (0, 0); P() places them.
const P = (d, x, y, s) => skPath(d, x, y, s);
const PROPS = {
  flame: { label: 'fire / flame', draw(x, y, s = 1, t0 = 0, t = 0, { col = C.coral } = {}) {
    const f = Math.sin(t * 14) * 6, g = Math.cos(t * 11) * 4, k = 1.6;   // flickering tip + inner flame
    const outer = `M0 40 C-46 40 -52 -6 -30 -34 C-24 -14 -12 -12 -12 -24 C-14 -56 ${4 + f} -74 ${6 + f} -96 C30 -66 54 -30 44 6 C40 30 22 40 0 40Z`;
    const inner = `M0 34 C-22 34 -26 8 -12 -8 C-8 4 2 -2 0 -14 C${4 + g} -30 ${10 + g} -38 ${10 + g} -46 C26 -22 26 6 18 22 C12 32 6 34 0 34Z`;
    return pen(P(outer, x, y + 28 * s * k, s * k), t0, .5, t, { w: 6, col, fill: 'url(#skC)' }) +
      pen(P(inner, x, y + 28 * s * k, s * k), t0 + .35, .4, t, { w: 5, col: C.y, fill: 'url(#skY)' });
  } },
  pillow: { label: 'pillow', draw(x, y, s = 1, t0 = 0, t = 0) {
    const w = 360, h = 170, c = 38, X0 = -w / 2, Y0 = -h / 2;
    const body = `M${X0 + 8} ${Y0 + 14} Q0 ${Y0 - c} ${-X0 - 8} ${Y0 + 14} Q${-X0 + c} 0 ${-X0 - 8} ${-Y0 - 14} Q0 ${-Y0 + c} ${X0 + 8} ${-Y0 - 14} Q${X0 - c} 0 ${X0 + 8} ${Y0 + 14}Z`;
    const ears = `M${X0 + 8} ${Y0 + 14} l-18 -18 M${-X0 - 8} ${Y0 + 14} l18 -18 M${-X0 - 8} ${-Y0 - 14} l18 18 M${X0 + 8} ${-Y0 - 14} l-18 18`;
    const creases = `M-70 -40 q16 40 0 80 M70 -40 q-16 40 0 80 M-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0`;
    return pen(P(body, x, y, s), t0, .6, t, { w: 6, fill: 'url(#skB)', fillOp: .45 }) + pen(P(ears, x, y, s), t0 + .45, .2, t, { w: 5 }) +
      pen(P(creases, x, y, s), t0 + .55, .3, t, { w: 4 });
  } },
  handlebar: { label: 'bike handlebar with phone holder', draw(x, y, s = 1, t0 = 0, t = 0) {   // origin = top of the stem
    let o = pen(P('M-160 15 Q-100 15 -60 0 L60 0 Q100 15 160 15', x, y, s), t0, .5, t, { w: 12, col: C.ink });
    o += pen(P('M-205 3 L-150 3 Q-140 15 -150 27 L-205 27 Q-215 15 -205 3Z M150 3 L205 3 Q215 15 205 27 L150 27 Q140 15 150 3Z', x, y, s), t0 + .35, .4, t, { w: 5, col: C.ink, fill: 'url(#skH)' });
    o += pen(P('M-140 23 L-180 55 M140 23 L180 55', x, y, s), t0 + .6, .25, t, { w: 6, col: C.ink });                       // brake levers
    o += pen(P('M-130 5 L-170 -125 M-200 -145 a32 24 -20 1 0 64 -10 a32 24 -20 1 0 -64 10', x, y, s), t0 + .7, .4, t, { w: 5, col: C.ink });   // mirror
    o += pen(P('M0 0 L0 85 M-30 85 h60', x, y, s), t0 + .5, .3, t, { w: 10, col: C.ink });                                  // stem
    o += pen(P('M-50 0 L-50 -30 L50 -30 L50 0', x, y, s), t0 + .8, .3, t, { w: 6, col: C.blue });                           // holder clamp
    return o;
  } },
  sun: { label: 'sun', draw(x, y, s = 1, t0 = 0, t = 0) {
    const r = 80 * s; let o = pen(`M${x + r} ${y} A${r} ${r} 0 1 1 ${x + r * .98} ${y - r * .2}`, t0, .5, t, { w: 6, col: C.ink, fill: 'url(#skY)' });
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + t * .4;
      o += pen(`M${x + Math.cos(a) * (r + 14 * s)} ${y + Math.sin(a) * (r + 14 * s)} L${x + Math.cos(a) * (r + 46 * s)} ${y + Math.sin(a) * (r + 46 * s)}`, t0 + .4 + i * .04, .2, t, { w: 6, col: C.y }); }
    return o;
  } },
  phone: { label: 'smartphone', draw(x, y, s = 1, t0 = 0, t = 0, { screen = 'url(#skH)', w = 6 } = {}) {   // 200 x 400 at s = 1
    let o = pen(P('M-84 -200 L84 -200 Q100 -200 100 -184 L100 184 Q100 200 84 200 L-84 200 Q-100 200 -100 184 L-100 -184 Q-100 -200 -84 -200Z', x, y, s), t0, .6, t, { w, col: C.ink });
    o += pen(P('M-86 -170 L86 -170 L86 172 L-86 172Z', x, y, s), t0 + .35, .35, t, { w: 3, col: C.ink, fill: screen, fillOp: .35 });   // screen
    o += pen(P('M-6 -186 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M102 -110 L102 -60 M-102 -120 L-102 -90 M-102 -70 L-102 -40', x, y, s), t0 + .5, .25, t, { w: 5, col: C.ink });   // camera, side buttons
    o += pen(P('M-34 186 L34 186', x, y, s), t0 + .6, .15, t, { w: 5, col: C.ink });
    return o;
  } },
  charger: { label: 'phone charger (plug and cable)', draw(x, y, s = 1, t0 = 0, t = 0) {   // wall plug brick + 2 pins, cable, USB-C end
    let o = pen(P('M-150 -90 L-150 -120 M-110 -90 L-110 -120', x, y, s), t0, .2, t, { w: 9, col: C.ink });                 // pins
    o += pen(P('M-180 -90 L-80 -90 Q-70 -90 -70 -80 L-70 10 Q-70 20 -80 20 L-180 20 Q-190 20 -190 10 L-190 -80 Q-190 -90 -180 -90Z', x, y, s), t0 + .15, .45, t, { w: 6, col: C.ink, fill: 'url(#skH)', fillOp: .5 });
    o += pen(P('M-130 20 L-130 40 C-130 140 60 60 90 130 L110 170', x, y, s), t0 + .5, .5, t, { w: 6, col: C.ink });        // cable
    o += pen(P('M95 160 L135 150 L150 205 L110 215Z M130 205 L135 225 L150 221 L145 201', x, y, s), t0 + .9, .3, t, { w: 5, col: C.ink, fill: 'url(#skH)' });   // USB-C head
    o += pen(P('M-140 -55 l-12 26 h16 l-12 26', x, y, s), t0 + .7, .25, t, { w: 6, col: C.y });                              // bolt on the brick
    return o;
  } },
  thermometer: { label: 'thermometer', draw(x, y, s = 1, t0 = 0, t = 0, { level = .5, hot = false } = {}) {   // 380 tall, bulb at the bottom
    const c = hot ? C.coral : C.blue, f = hot ? 'url(#skC)' : 'url(#skB)';
    let o = pen(P('M-24 140 L-24 -170 Q-24 -198 0 -198 Q24 -198 24 -170 L24 140 A44 44 0 1 1 -24 140', x, y, s), t0, .6, t, { w: 6 });
    const top = 130 - level * 290;
    o += pen(P(`M-12 150 L-12 ${top} L12 ${top} L12 150`, x, y, s), t0 + .4, .3, t, { w: 3, col: c, fill: f });
    o += pen(P('M0 182 m-30 0 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0', x, y, s), t0 + .4, .3, t, { w: 3, col: c, fill: f });
    o += pen(P('M24 -140 h16 M24 -80 h16 M24 -20 h16 M24 40 h16 M24 100 h16', x, y, s), t0 + .5, .3, t, { w: 4 });
    return o;
  } },
  battery: { label: 'battery', draw(x, y, s = 1, t0 = 0, t = 0, { level = .6, col = C.g } = {}) {   // upright phone battery with + terminal
    let o = pen(P('M-70 -150 L70 -150 Q80 -150 80 -140 L80 150 Q80 160 70 160 L-70 160 Q-80 160 -80 150 L-80 -140 Q-80 -150 -70 -150Z M-30 -150 L-30 -172 L30 -172 L30 -150', x, y, s), t0, .6, t, { w: 6 });
    const bars = Math.round(level * 4);
    for (let i = 0; i < bars; i++) o += pen(P(`M-56 ${126 - i * 70} L56 ${126 - i * 70} L56 ${76 - i * 70} L-56 ${76 - i * 70}Z`, x, y, s), t0 + .45 + i * .12, .2, t, { w: 4, col, fill: 'url(#skG)' });
    o += pen(P('M-14 -112 h28 M0 -126 v28', x, y, s), t0 + .4, .2, t, { w: 5 });                                            // + sign
    return o;
  } },
  tower: { label: 'mobile tower', draw(x, y, s = 1, t0 = 0, t = 0, { waves = true } = {}) {   // lattice mast, antenna panels, signal arcs
    let o = pen(P('M-70 170 L-14 -150 M70 170 L14 -150 M-14 -150 L14 -150', x, y, s), t0, .45, t, { w: 6 });
    o += pen(P('M-62 125 L50 70 M62 125 L-50 70 M-48 70 L36 0 M48 70 L-36 0 M-34 0 L24 -70 M34 0 L-24 -70 M-22 -70 L14 -130 M22 -70 L-14 -130', x, y, s), t0 + .35, .5, t, { w: 3.5 });   // cross bracing
    o += pen(P('M-40 -150 L-40 -110 L-26 -110 L-26 -150Z M26 -150 L26 -110 L40 -110 L40 -150Z M-7 -185 L-7 -150 L7 -150 L7 -185Z', x, y, s), t0 + .7, .3, t, { w: 4, fill: 'url(#skH)' });   // antenna panels
    if (waves) for (let i = 0; i < 3; i++) { const r = (40 + i * 34) * s;
      o += pen(`M${x - r * .7} ${y - 160 * s - r * .7} A${r} ${r} 0 0 1 ${x + r * .7} ${y - 160 * s - r * .7}`, t0 + .9 + i * .12, .25, t, { w: 5, col: C.blue }); }
    return o;
  } },
  router: { label: 'wifi router', draw(x, y, s = 1, t0 = 0, t = 0) {   // box, two antennas, front LEDs, wifi arcs
    let o = pen(P('M-150 0 L150 0 Q165 0 165 15 L165 70 Q165 85 150 85 L-150 85 Q-165 85 -165 70 L-165 15 Q-165 0 -150 0Z', x, y, s), t0, .5, t, { w: 6, fill: 'url(#skH)', fillOp: .35 });
    o += pen(P('M-110 0 L-130 -120 M110 0 L130 -120', x, y, s), t0 + .35, .3, t, { w: 9 });
    [-90, -55, -20, 15].forEach((lx, i) => o += pen(P(`M${lx} 42 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0`, x, y, s), t0 + .55 + i * .06, .15, t, { w: 4, col: C.g, fill: C.g }));
    for (let i = 0; i < 3; i++) { const r = (36 + i * 34) * s, cy = y - 40 * s;
      o += pen(`M${x - r * .75} ${cy - r * .66} A${r} ${r} 0 0 1 ${x + r * .75} ${cy - r * .66}`, t0 + .7 + i * .12, .25, t, { w: 6, col: C.blue }); }
    return o;
  } },
};

// ---- added 2026-12-02 (from the free-AI reel, stranger-tested 12/12) + the SIM-binding reel's props
Object.assign(PROPS, {
  calendar: { label: 'calendar', draw(x, y, s = 1, t0 = 0, t = 0, { title = 'FREE', mark = -1, tfs = 42, big = '' } = {}) {   // 370 x 300
    let o = pen(P('M-170 -120 L170 -120 Q185 -120 185 -105 L185 150 Q185 165 170 165 L-170 165 Q-185 165 -185 150 L-185 -105 Q-185 -120 -170 -120Z', x, y, s), t0, .5, t, { w: 6, fill: '#fffdf6', fillOp: 1 });
    o += pen(P('M-185 -50 L185 -50', x, y, s), t0 + .3, .2, t, { w: 5 }) + (t >= t0 + .35 ? `<path d="${P('M-182 -117 L182 -117 L182 -52 L-182 -52Z', x, y, s)}" fill="url(#skC)" opacity="${pr(t, t0 + .35, t0 + .6)}"/>` : '');
    o += pen(P('M-110 -150 L-110 -95 M110 -150 L110 -95', x, y, s), t0 + .4, .2, t, { w: 12 });
    if (t >= t0 + .4) o += `<text class="P" x="${x}" y="${y - 70 * s}" text-anchor="middle" font-size="${tfs * s}" fill="${C.ink}">${title}</text>`;
    if (big) { if (t >= t0 + .5) o += `<text class="P" x="${x}" y="${y + 120 * s}" text-anchor="middle" font-size="${150 * s}" fill="${C.coral}">${big}</text>`; return o; }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c + 1, cx = x + (-150 + c * 50) * s, cy = y + (-5 + r * 55) * s;
      if (t >= t0 + .5 + n * .01) o += `<text class="CV" x="${cx}" y="${cy + 12 * s}" text-anchor="middle" font-size="${34 * s}" fill="${n == mark + 1 ? C.coral : C.grey}">${n}</text>`; }
    if (mark >= 0 && t >= t0 + .7) { const cx = x + (-150 + (mark % 7) * 50) * s, cy = y + (-5 + Math.floor(mark / 7) * 55) * s; o += skCircle(cx, cy, 30 * s, 26 * s, t0 + .7, t, C.coral, 5); }
    return o;
  } },
  appIcon: { label: 'chat app icon', draw(x, y, s = 1, t0 = 0, t = 0, { col = C.ink } = {}) {   // 200 x 200 rounded square with a speech bubble
    let o = pen(P('M-70 -100 L70 -100 Q100 -100 100 -70 L100 70 Q100 100 70 100 L-70 100 Q-100 100 -100 70 L-100 -70 Q-100 -100 -70 -100Z', x, y, s), t0, .4, t, { w: 6, col, fill: col, fillOp: .92 });
    o += pen(P('M-58 -40 Q-58 -62 -36 -62 L36 -62 Q58 -62 58 -40 L58 12 Q58 34 36 34 L-2 34 L-34 62 L-26 34 L-36 34 Q-58 34 -58 12Z', x, y, s), t0 + .3, .35, t, { w: 5, col: '#fffdf6', fill: '#fffdf6' });
    if (t >= t0 + .6) [-26, 0, 26].forEach(d => o += `<circle cx="${x + d * s}" cy="${y - 14 * s}" r="${7 * s}" fill="${col}"/>`);
    return o;
  } },
  coin: { label: 'rupee coin', draw(x, y, s = 1, t0 = 0, t = 0, { txt = '₹' } = {}) {
    return pen(P('M60 0 A60 60 0 1 1 59.5 -7', x, y, s), t0, .35, t, { w: 6, fill: 'url(#skY)' }) + pen(P('M46 0 A46 46 0 1 1 45.5 -6', x, y, s), t0 + .2, .3, t, { w: 3 }) +
      (t >= t0 + .3 ? `<text class="P" x="${x}" y="${y + (txt.length > 1 ? 13 : 20) * s}" text-anchor="middle" font-size="${(txt.length > 1 ? 40 : 58) * s}" fill="${C.ink}">${txt}</text>` : '');
  } },
  simCard: { label: 'SIM card', draw(x, y, s = 1, t0 = 0, t = 0, { col = C.ink } = {}) {   // 220 x 300, cut corner, gold chip
    let o = pen(P('M-110 -150 L55 -150 L110 -95 L110 140 Q110 150 100 150 L-100 150 Q-110 150 -110 140 L-110 -140 Q-110 -150 -100 -150Z', x, y, s), t0, .5, t, { w: 7, col, fill: '#fffdf6', fillOp: 1 });
    o += pen(P('M-62 -45 L62 -45 Q72 -45 72 -35 L72 75 Q72 85 62 85 L-62 85 Q-72 85 -72 75 L-72 -35 Q-72 -45 -62 -45Z', x, y, s), t0 + .3, .35, t, { w: 5, col, fill: 'url(#skY)', fillOp: 1 });
    o += pen(P('M0 -45 L0 85 M-72 -2 L-20 -2 M20 -2 L72 -2 M-72 42 L-20 42 M20 42 L72 42 M-20 -45 L-20 85 M20 -45 L20 85', x, y, s), t0 + .55, .3, t, { w: 3.5, col });
    return o;
  } },
  padlock: { label: 'padlock', draw(x, y, s = 1, t0 = 0, t = 0, { open = 0, col = C.coral } = {}) {   // 200 x 260; open 0..1 lifts the shackle
    const up = open * 50;
    let o = pen(P(`M-55 ${-10 - up * .2} L-55 ${-75 - up} A55 55 0 0 1 55 ${-75 - up} L55 ${-10 - up * (open > 0 ? 1.4 : 0)}`, x, y, s), t0, .35, t, { w: 18, col });
    o += pen(P('M-80 -12 L80 -12 Q100 -12 100 8 L100 120 Q100 140 80 140 L-80 140 Q-100 140 -100 120 L-100 8 Q-100 -12 -80 -12Z', x, y, s), t0 + .2, .4, t, { w: 8, col, fill: col == C.g ? 'url(#skG)' : 'url(#skC)', fillOp: 1 });
    o += pen(P('M-16 50 A16 16 0 1 1 16 50 L8 58 L8 95 L-8 95 L-8 58Z', x, y, s), t0 + .5, .25, t, { w: 5, col: C.ink, fill: C.ink });
    return o;
  } },
  keralaHouse: { label: 'house with a tiled roof and a coconut tree', draw(x, y, s = 1, t0 = 0, t = 0) {   // ~420 x 330, origin = ground centre of the house
    const Q = d => P(d, x, y, s);
    let o = pen(Q('M-120 0 L-120 -110 M120 0 L120 -110 M-150 0 L150 0'), t0, .3, t, { w: 6 });
    o += pen(Q('M-175 -105 Q-182 -118 -170 -120 L-105 -205 L105 -205 L170 -120 Q182 -118 175 -105 Z'), t0 + .2, .45, t, { w: 6, fill: 'url(#skC)', fillOp: .7 });   // sloped tiled roof, upturned eaves
    o += pen(Q('M-150 -140 L150 -140 M-128 -170 L128 -170'), t0 + .5, .25, t, { w: 3 });                                                                // tile rows
    o += pen(Q('M-45 -205 L0 -258 L45 -205 Z M-25 -215 L0 -244 L25 -215'), t0 + .55, .3, t, { w: 5, fill: 'url(#skY)' });                               // gable
    o += pen(Q('M-85 -105 L-85 0 M85 -105 L85 0 M-25 0 L-25 -70 L25 -70 L25 0 M-70 -80 L-45 -80 L-45 -50 L-70 -50 Z M45 -80 L70 -80 L70 -50 L45 -50 Z'), t0 + .7, .4, t, { w: 5 });   // pillars, door, windows
    const sw = Math.sin(t * 1.3) * 6;
    o += pen(Q(`M205 0 Q190 -110 ${222 + sw * .3} -250`), t0 + .4, .4, t, { w: 9, col: '#8a6a3c' });                                                        // coconut tree trunk
    o += pen(Q('M200 -40 h14 M197 -90 h14 M200 -140 h14 M206 -190 h14'), t0 + .7, .2, t, { w: 3, col: '#8a6a3c' });
    const tx = 222 + sw * .3, ty = -250;
    o += pen([[-120, 40], [-80, -30], [0, -55], [80, -30], [120, 45], [40, 70]].map(([dx, dy]) => `M${tx} ${ty} Q${tx + dx * .5 + sw} ${ty + dy - 30} ${tx + dx} ${ty + dy}`).map(d => skPath(d, x, y, s)).join(' '), t0 + .75, .45, t, { w: 6, col: C.g });
    o += pen(Q(`M${tx - 12} ${ty + 14} m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M${tx + 10} ${ty + 16} m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0`), t0 + 1, .2, t, { w: 4, fill: '#8a6a3c' });
    return o;
  } },
  skyline: { label: 'city skyline with a very tall tower (Dubai)', draw(x, y, s = 1, t0 = 0, t = 0) {   // ~420 x 440, origin = ground centre
    const Q = d => P(d, x, y, s);
    let o = pen(Q('M-210 0 L210 0'), t0, .2, t, { w: 6 });
    o += pen(Q('M-40 0 L-40 -110 L-28 -110 L-28 -200 L-16 -200 L-16 -290 L-6 -290 L0 -400 L6 -290 L16 -290 L16 -200 L28 -200 L28 -110 L40 -110 L40 0'), t0 + .15, .6, t, { w: 6, fill: 'url(#skB)', fillOp: .5 });   // stepped needle tower
    o += pen(Q('M-190 0 L-190 -120 L-130 -120 L-130 0 M-125 0 L-125 -170 L-70 -170 L-70 0 M70 0 L70 -150 L125 -150 L125 0'), t0 + .4, .5, t, { w: 5 });
    o += pen(Q('M140 0 L140 -230 Q215 -150 205 0 M140 -230 L140 -250'), t0 + .6, .4, t, { w: 5, fill: 'url(#skH)', fillOp: .4 });                          // sail-shaped hotel
    let w = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) w += `M${-178 + j * 26} ${-100 + i * 24} h10 M${-114 + j * 26} ${-150 + i * 30} h10 M${82 + j * 24} ${-130 + i * 30} h10 `;
    o += pen(Q(w), t0 + .8, .3, t, { w: 4 });
    return o;
  } },
  gavel: { label: "judge's gavel", draw(x, y, s = 1, t0 = 0, t = 0, { rot = 0 } = {}) {   // ~320 x 280: round sound block, head resting on it, handle up-right
    const Q = d => P(d, x, y, s), px = x + 210 * s, py = y - 30 * s;    // pivot = end of the handle (rot < 0 lifts the head)
    let o = pen(Q('M-110 130 L110 130 L95 100 L-95 100 Z M-110 130 L-110 145 L110 145 L110 130'), t0, .35, t, { w: 6, fill: '#8a6a3c', fillOp: .5 });
    o += `<g transform="rotate(${rot} ${px} ${py})">` +
      pen(Q('M-45 -5 L45 -5 Q55 -5 55 5 L55 90 Q55 100 45 100 L-45 100 Q-55 100 -55 90 L-55 5 Q-55 -5 -45 -5Z M-55 20 L55 20 M-55 75 L55 75'), t0 + .2, .45, t, { w: 6, fill: '#8a6a3c', fillOp: .65 }) +
      pen(Q('M55 48 L210 -30'), t0 + .5, .3, t, { w: 16, col: '#6d5230' }) + pen(Q('M210 -30 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0'), t0 + .7, .15, t, { w: 6, col: '#6d5230', fill: '#6d5230' }) + `</g>`;
    return o;
  } },
  chain: { label: 'metal chain', draw(x, y, s = 1, t0 = 0, t = 0, { n = 4, col = C.ink } = {}) {   // interlocking links along x, 80 px apart
    let o = ''; for (let i = 0; i < n; i++) { const cx = (i - (n - 1) / 2) * 80, v = i % 2, h = v ? 12 : 34;
      o += pen(P(`M${cx - 30} ${-h} L${cx + 30} ${-h} A${h} ${h} 0 0 1 ${cx + 30} ${h} L${cx - 30} ${h} A${h} ${h} 0 0 1 ${cx - 30} ${-h}Z`, x, y, s), t0 + i * .1, .3, t, { w: v ? 12 : 10, col }); }
    return o;
  } },
  group: { label: 'group of people', draw(x, y, s = 1, t0 = 0, t = 0) {   // three head-and-shoulder figures, middle one in front
    let o = '';
    [[-70, 10, .85, C.blue], [70, 10, .85, C.g], [0, 0, 1, C.coral]].forEach(([dx, dy, k, c], i) => {
      const d = `M${dx + 32 * k} ${dy - 60 * k} A${32 * k} ${32 * k} 0 1 1 ${dx + 31.5 * k} ${dy - 66 * k} M${dx - 62 * k} ${dy + 70 * k} Q${dx - 62 * k} ${dy - 12 * k} ${dx} ${dy - 12 * k} Q${dx + 62 * k} ${dy - 12 * k} ${dx + 62 * k} ${dy + 70 * k} Z`;
      o += pen(P(d, x, y, s), t0 + i * .15, .4, t, { w: 6, col: SK_INK, fill: c, fillOp: .55 }); });
    return o;
  } },
  document: { label: 'official document with a seal', draw(x, y, s = 1, t0 = 0, t = 0, { head = 'DoT' } = {}) {   // 260 x 340
    const Q = d => P(d, x, y, s);
    let o = pen(Q('M-130 -170 L80 -170 L130 -120 L130 170 L-130 170 Z M80 -170 L80 -120 L130 -120'), t0, .5, t, { w: 6, fill: '#fffdf6', fillOp: 1 });
    if (t >= t0 + .3) o += `<text class="P" x="${x - 100 * s}" y="${y - 110 * s}" font-size="${44 * s}" fill="${C.ink}">${head}</text>`;
    o += pen(Q('M-100 -60 L100 -60 M-100 -20 L100 -20 M-100 20 L60 20 M-100 60 L80 60'), t0 + .4, .4, t, { w: 4, col: C.grey });
    o += pen(Q('M110 120 A40 40 0 1 1 109.5 115'), t0 + .7, .3, t, { w: 6, col: C.coral, fill: 'url(#skC)' }) + pen(Q('M50 150 l-10 40 l20 -14 l20 14 l-10 -40'), t0 + .9, .2, t, { w: 5, col: C.coral });
    return o;
  } },
});

// ---- added 2026-12-02 for the Google Photos video-maker reel: Kerala photos (in a polaroid), speaker, scissors, film strip
// photoScene(kind, cx, cy, w, h, t0, t): a drawn Kerala photo inside a w x h box: 'sadya' | 'houseboat' | 'beach'
function photoScene(kind, cx, cy, w, h, t0, t) {
  const x0 = cx - w / 2, y0 = cy - h / 2, X = v => x0 + v * w, Y = v => y0 + v * h, q = d => d;
  let o = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${kind == 'beach' ? '#ffe2c4' : kind == 'houseboat' ? '#dbe8ff' : '#fff1c4'}"/>`;
  if (kind == 'sadya') {                     // banana leaf with rice, curries and a pappadam
    o += pen(`M${X(.06)} ${Y(.62)} Q${X(.3)} ${Y(.18)} ${X(.94)} ${Y(.3)} Q${X(.8)} ${Y(.9)} ${X(.06)} ${Y(.62)}Z`, t0, .4, t, { w: 4, col: C.g, fill: '#7cc48a', fillOp: .9 });
    o += pen(`M${X(.1)} ${Y(.6)} Q${X(.5)} ${Y(.42)} ${X(.9)} ${Y(.34)}`, t0 + .2, .3, t, { w: 3, col: '#2f7a45' });
    o += pen(`M${X(.42)} ${Y(.62)} q${w * .1} ${-h * .2} ${w * .2} 0 Z`, t0 + .3, .25, t, { w: 3, col: SK_INK, fill: '#ffffff' });   // rice
    [[.26, .5, C.y], [.33, .38, C.coral], [.55, .34, '#b56b2a'], [.7, .42, C.y], [.76, .56, C.coral]].forEach(([a, b, c], i) =>
      o += pen(`M${X(a) + w * .045} ${Y(b)} a${w * .045} ${w * .045} 0 1 0 -${w * .09} 0 a${w * .045} ${w * .045} 0 1 0 ${w * .09} 0`, t0 + .35 + i * .05, .2, t, { w: 3, col: SK_INK, fill: c }));
    o += pen(`M${X(.2) + w * .08} ${Y(.66)} a${w * .08} ${w * .06} 0 1 0 -${w * .16} 0 a${w * .08} ${w * .06} 0 1 0 ${w * .16} 0`, t0 + .5, .2, t, { w: 3, col: SK_INK, fill: '#f3d9a0' });   // pappadam
  } else if (kind == 'houseboat') {          // Alappuzha kettuvallam: curved hull, woven roof, water, palm
    o += pen(`M${X(0)} ${Y(.82)} q${w * .1} ${-h * .04} ${w * .2} 0 t${w * .2} 0 t${w * .2} 0 t${w * .2} 0 t${w * .2} 0`, t0, .35, t, { w: 3, col: C.blue });
    o += pen(`M${X(.08)} ${Y(.55)} Q${X(.5)} ${Y(.8)} ${X(.94)} ${Y(.5)} L${X(.86)} ${Y(.7)} Q${X(.5)} ${Y(.86)} ${X(.16)} ${Y(.7)} Z`, t0 + .1, .4, t, { w: 4, col: SK_INK, fill: '#8a6a3c', fillOp: .8 });
    o += pen(`M${X(.22)} ${Y(.6)} Q${X(.5)} ${Y(.18)} ${X(.8)} ${Y(.58)} Z`, t0 + .3, .35, t, { w: 4, col: SK_INK, fill: '#e3c27a', fillOp: .95 });
    o += pen(`M${X(.32)} ${Y(.48)} Q${X(.5)} ${Y(.38)} ${X(.68)} ${Y(.47)} M${X(.28)} ${Y(.55)} Q${X(.5)} ${Y(.48)} ${X(.74)} ${Y(.54)}`, t0 + .5, .2, t, { w: 2.5, col: '#8a6a3c' });
    o += pen(`M${X(.9)} ${Y(.45)} Q${X(.88)} ${Y(.25)} ${X(.84)} ${Y(.1)} M${X(.84)} ${Y(.1)} q${-w * .1} ${h * .02} ${-w * .14} ${h * .1} M${X(.84)} ${Y(.1)} q${w * .08} ${h * .02} ${w * .12} ${h * .1} M${X(.84)} ${Y(.1)} q${-w * .02} ${-h * .06} ${-w * .1} ${-h * .04}`, t0 + .55, .3, t, { w: 3, col: C.g });
  } else {                                   // beach sunset: half sun on the sea, waves, palm
    o += pen(`M${X(.3)} ${Y(.6)} A${w * .2} ${w * .2} 0 0 1 ${X(.7)} ${Y(.6)} Z`, t0, .35, t, { w: 4, col: C.coral, fill: C.coral, fillOp: .85 });
    o += pen(`M${X(0)} ${Y(.6)} L${X(1)} ${Y(.6)}`, t0 + .2, .2, t, { w: 3, col: SK_INK });
    o += `<rect x="${x0}" y="${Y(.6)}" width="${w}" height="${h * .4}" fill="#9cc1f0" opacity="${pr(t, t0 + .2, t0 + .4)}"/>`;
    o += pen(`M${X(.08)} ${Y(.72)} q${w * .06} ${-h * .04} ${w * .12} 0 M${X(.5)} ${Y(.8)} q${w * .06} ${-h * .04} ${w * .12} 0 M${X(.25)} ${Y(.9)} q${w * .06} ${-h * .04} ${w * .12} 0`, t0 + .3, .25, t, { w: 3, col: '#fff' });
    o += pen(`M${X(.88)} ${Y(.98)} Q${X(.86)} ${Y(.5)} ${X(.78)} ${Y(.2)} M${X(.78)} ${Y(.2)} q${-w * .12} ${h * .02} ${-w * .16} ${h * .12} M${X(.78)} ${Y(.2)} q${w * .1} ${0} ${w * .16} ${h * .1} M${X(.78)} ${Y(.2)} q${-w * .04} ${-h * .08} ${-w * .12} ${-h * .06}`, t0 + .4, .3, t, { w: 4, col: '#2f5b3a' });
  }
  return `<g>${o}</g>` + `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="${SK_INK}" stroke-width="4"/>`;
}
Object.assign(PROPS, {
  polaroid: { label: 'instant photo print (polaroid)', draw(x, y, s = 1, t0 = 0, t = 0, { kind = 'sadya', rot = 0 } = {}) {   // 240 x 290 print
    const w = 240 * s, h = 290 * s;
    return `<g transform="rotate(${rot} ${x} ${y})">` + pen(`M${x - w / 2} ${y - h / 2} h${w} v${h} h${-w}Z`, t0, .3, t, { w: 5, fill: '#fffdf6', fillOp: 1 }) +
      (t >= t0 + .15 ? photoScene(kind, x, y - h * .09, w * .86, h * .66, t0 + .15, t) : '') + `</g>`;
  } },
  speaker: { label: 'loudspeaker box', draw(x, y, s = 1, t0 = 0, t = 0, { beat = 0 } = {}) {   // 200 x 300 cabinet, two cones; beat 0..1 pumps the woofer
    const Q = d => P(d, x, y, s), b = 1 + beat * .08;
    let o = pen(Q('M-90 -150 L90 -150 Q100 -150 100 -140 L100 140 Q100 150 90 150 L-90 150 Q-100 150 -100 140 L-100 -140 Q-100 -150 -90 -150Z'), t0, .45, t, { w: 6, fill: 'url(#skH)', fillOp: .5 });
    o += pen(Q('M30 -85 A30 30 0 1 1 29.6 -90 M12 -85 A12 12 0 1 1 11.8 -87'), t0 + .3, .3, t, { w: 5, fill: '#fffdf6' });
    o += `<g transform="translate(${x} ${y + 50 * s}) scale(${b}) translate(${-x} ${-y - 50 * s})">` + pen(Q('M68 50 A68 68 0 1 1 67.4 41 M40 50 A40 40 0 1 1 39.6 45 M14 50 A14 14 0 1 1 13.8 48'), t0 + .4, .4, t, { w: 6, col: C.ink, fill: '#fffdf6' }) + `</g>`;
    return o;
  } },
  scissors: { label: 'scissors', draw(x, y, s = 1, t0 = 0, t = 0, { open = .4, col = C.coral } = {}) {   // blades open by angle; pivot at (x, y)
    const a = 8 + open * 22, blade = r => `<g transform="rotate(${r} ${x} ${y})">` + pen(P('M0 0 L150 -10 Q160 0 150 6 L0 12 Z', x, y, s), t0, .3, t, { w: 5, col: SK_INK, fill: '#e8ecf3', fillOp: 1 }) +
      pen(P('M0 6 L-96 38 M-96 40 A38 26 0 1 1 -96.5 36', x, y, s), t0 + .2, .35, t, { w: 9, col }) + `</g>`;
    return blade(-a) + `<g transform="scale(1 -1) translate(0 ${-2 * y})">${blade(-a)}</g>` + `<circle cx="${x}" cy="${y}" r="${7 * s}" fill="${SK_INK}"/>`;
  } },
  filmStrip: { label: 'film strip', draw(x, y, s = 1, t0 = 0, t = 0, { frames = ['sadya', 'houseboat', 'beach'], shift = 0 } = {}) {   // horizontal strip, frames 200 x 150 each
    const fw = 220 * s, fh = 200 * s, n = frames.length, W = n * fw, x0 = x - W / 2 - shift * s;
    let o = pen(`M${x0} ${y - fh / 2} h${W} v${fh} h${-W}Z`, t0, .4, t, { w: 5, fill: SK_INK, fillOp: .95 });
    if (t >= t0 + .2) { for (let i = 0; i < n * 5; i++) { const hx = x0 + (i + .3) * fw / 5; o += `<rect x="${hx}" y="${y - fh / 2 + 8 * s}" width="${18 * s}" height="${14 * s}" rx="3" fill="#efede7"/><rect x="${hx}" y="${y + fh / 2 - 22 * s}" width="${18 * s}" height="${14 * s}" rx="3" fill="#efede7"/>`; }
      frames.forEach((k, i) => o += photoScene(k, x0 + (i + .5) * fw, y, fw * .84, fh * .62, t0 + .3 + i * .1, t)); }
    return o;
  } },
});

// ---- added 2026-12-03 for the AI Awaaz reel: studio mic, keyboard, mixer faders, shop shutter, hourglass (from free-ai reel)
Object.assign(PROPS, {
  mic: { label: 'studio microphone on a stand', draw(x, y, s = 1, t0 = 0, t = 0) {   // ~200 x 420: grille capsule, yoke, stand, base
    const Q = d => P(d, x, y, s);
    let o = pen(Q('M-55 -190 Q-55 -240 0 -240 Q55 -240 55 -190 L55 -60 Q55 -10 0 -10 Q-55 -10 -55 -60 Z'), t0, .5, t, { w: 7, fill: 'url(#skH)', fillOp: .8 });
    o += pen(Q('M-55 -170 L55 -170 M-55 -140 L55 -140 M-55 -110 L55 -110 M-55 -80 L55 -80 M-25 -235 L-25 -15 M0 -240 L0 -10 M25 -235 L25 -15'), t0 + .35, .35, t, { w: 3 });   // grille mesh
    o += pen(Q('M-75 -110 Q-75 30 0 30 Q75 30 75 -110'), t0 + .5, .3, t, { w: 7 });                                                          // yoke
    o += pen(Q('M0 30 L0 160 M-80 175 Q0 150 80 175 Q0 195 -80 175 Z'), t0 + .65, .35, t, { w: 8, fill: '#8a8ea3', fillOp: .5 });           // stand + base
    return o;
  } },
  keyboard: { label: 'computer keyboard', draw(x, y, s = 1, t0 = 0, t = 0, { press = -1 } = {}) {   // 440 x 160, press = index of a lit key
    const Q = d => P(d, x, y, s);
    let o = pen(Q('M-210 -75 L210 -75 Q220 -75 220 -65 L220 70 Q220 80 210 80 L-210 80 Q-220 80 -220 70 L-220 -65 Q-220 -75 -210 -75Z'), t0, .45, t, { w: 6, fill: 'url(#skH)', fillOp: .5 });
    if (t >= t0 + .3) { let k = 0;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 11; c++) { const kx = x + (-195 + c * 36 + r * 9) * s, ky = y + (-60 + r * 38) * s, lit = k++ == press;
        o += `<rect x="${kx}" y="${ky}" width="${30 * s}" height="${30 * s}" rx="${5 * s}" fill="${lit ? C.coral : '#fffdf6'}" stroke="${SK_INK}" stroke-width="2.5" opacity="${pr(t, t0 + .3 + c * .02, t0 + .5 + c * .02)}"/>`; }
      o += `<rect x="${x - 110 * s}" y="${y + 52 * s}" width="${220 * s}" height="${22 * s}" rx="${5 * s}" fill="#fffdf6" stroke="${SK_INK}" stroke-width="2.5" opacity="${pr(t, t0 + .5, t0 + .7)}"/>`; }   // space bar
    return o;
  } },
  faders: { label: 'audio mixer sliders (faders)', draw(x, y, s = 1, t0 = 0, t = 0, { vals = [.5, .7], labels = ['SPEED', 'PITCH'] } = {}) {   // channel strips with a knob each
    let o = ''; vals.forEach((v, i) => { const cx = x + (i - (vals.length - 1) / 2) * 150 * s, top = y - 150 * s, bot = y + 150 * s;
      o += pen(`M${cx - 55 * s} ${top - 40 * s} h${110 * s} v${340 * s} h${-110 * s}Z`, t0 + i * .1, .35, t, { w: 5, fill: 'url(#skH)', fillOp: .4 });
      o += pen(`M${cx} ${top} L${cx} ${bot}`, t0 + .2 + i * .1, .25, t, { w: 8, col: SK_INK });
      for (let k = 0; k <= 4; k++) o += `<line x1="${cx + 18 * s}" y1="${lerp(bot, top, k / 4)}" x2="${cx + 34 * s}" y2="${lerp(bot, top, k / 4)}" stroke="${SK_INK}" stroke-width="3" opacity="${pr(t, t0 + .3, t0 + .5)}"/>`;
      if (t >= t0 + .35) { const ky = lerp(bot, top, v); o += `<rect x="${cx - 32 * s}" y="${ky - 16 * s}" width="${64 * s}" height="${32 * s}" rx="${6 * s}" fill="${C.coral}" stroke="${SK_INK}" stroke-width="4"/><line x1="${cx - 22 * s}" y1="${ky}" x2="${cx + 22 * s}" y2="${ky}" stroke="#fff" stroke-width="3"/>`;
        o += `<text class="P" x="${cx}" y="${bot + 32 * s}" text-anchor="middle" font-size="${30 * s}" fill="${SK_INK}">${labels[i] || ''}</text>`; } });
    return o;
  } },
  shutter: { label: 'shop with a rolling metal shutter', draw(x, y, s = 1, t0 = 0, t = 0, { down = .6, sign = 'SHOP' } = {}) {   // 400 x 420 shop front; down 0..1 pulls the shutter
    const Q = d => P(d, x, y, s), top = -150, bot = 210, h = (bot - top) * down;
    let o = pen(Q('M-200 -210 L200 -210 L200 210 M-200 -210 L-200 210 M-230 210 L230 210'), t0, .4, t, { w: 7 });
    o += pen(Q('M-200 -210 L200 -210 L200 -150 L-200 -150 Z'), t0 + .25, .3, t, { w: 6, fill: 'url(#skY)', fillOp: 1 });
    if (t >= t0 + .4) o += `<text class="P" x="${x}" y="${y - 168 * s}" text-anchor="middle" font-size="${34 * s}" fill="${SK_INK}">${sign}</text>`;
    o += pen(Q('M-200 -150 L200 -150 M-175 -150 L-175 210 M175 -150 L175 210'), t0 + .35, .3, t, { w: 5 });
    if (h > 1) { let sl = `<rect x="${x - 175 * s}" y="${y + top * s}" width="${350 * s}" height="${h * s}" fill="#c9ccd6" stroke="${SK_INK}" stroke-width="5"/>`;
      for (let yy = top + 18; yy < top + h; yy += 18) sl += `<line x1="${x - 175 * s}" y1="${y + yy * s}" x2="${x + 175 * s}" y2="${y + yy * s}" stroke="${SK_INK}" stroke-width="2.5" opacity=".6"/>`;
      sl += `<rect x="${x - 40 * s}" y="${y + (top + h - 22) * s}" width="${80 * s}" height="${14 * s}" rx="4" fill="${SK_INK}"/>`; o += sl; }
    return o;
  } },
  hourglass: { label: 'hourglass (sand timer)', draw(x, y, s = 1, t0 = 0, t = 0) {
    const k = ((t - t0) / 5) % 1, Q = d => P(d, x, y, s);
    let o = pen(Q('M-72 -122 L72 -122 L72 -100 L-72 -100Z M-72 100 L72 100 L72 122 L-72 122Z'), t0, .35, t, { w: 6, fill: 'url(#skH)' });
    o += pen(Q('M-60 -100 L-60 100 M60 -100 L60 100'), t0 + .2, .25, t, { w: 5 });
    o += pen(Q('M-44 -100 Q-44 -22 -7 0 Q-44 22 -44 100 M44 -100 Q44 -22 7 0 Q44 22 44 100'), t0 + .3, .4, t, { w: 5 });
    if (t >= t0 + .6) { o += `<path d="${Q(`M${-34 * (1 - k) - 4} ${-66 + 60 * k} L${34 * (1 - k) + 4} ${-66 + 60 * k} L0 -6Z`)}" fill="${C.y}" stroke="${C.ink}" stroke-width="2"/>`;
      o += `<path d="${Q(`M-40 96 Q0 ${96 - 74 * k - 6} 40 96Z`)}" fill="${C.y}" stroke="${C.ink}" stroke-width="2"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 92 * s}" stroke="${C.y}" stroke-width="${4 * s}"/>`; }
    return o;
  } },
});

// ---- added 2026-12-03 for the TZRat reel: rat, watching eye, laptop, PIN pad, toggle switch
Object.assign(PROPS, {
  rat: { label: 'rat', draw(x, y, s = 1, t0 = 0, t = 0, { col = '#8a8ea3' } = {}) {   // side view facing right, ~360 x 200, origin = belly centre
    const Q = d => P(d, x, y, s), tw = Math.sin(t * 5) * 10;
    let o = pen(Q(`M-110 20 C-160 30 -190 ${-10 + tw} -230 ${-40 + tw} C-250 ${-55 + tw} -265 ${-45 + tw} -270 ${-30 + tw}`), t0, .4, t, { w: 6, col: '#c98a8a' });   // tail
    o += pen(Q('M-120 30 C-130 -50 -40 -90 40 -70 C80 -62 110 -45 140 -20 L175 -5 Q182 2 172 8 L120 30 C60 48 -60 50 -120 30 Z'), t0 + .2, .5, t, { w: 6, fill: col, fillOp: .7 });   // body + snout
    o += pen(Q('M70 -58 C55 -110 110 -115 105 -62'), t0 + .5, .3, t, { w: 6, fill: '#f2b8b8', fillOp: 1 });                                       // ear
    o += `<circle cx="${x + 120 * s}" cy="${y - 28 * s}" r="${7 * s}" fill="${SK_INK}" opacity="${pr(t, t0 + .6, t0 + .7)}"/><circle cx="${x + 176 * s}" cy="${y + 1 * s}" r="${7 * s}" fill="#e06b7a" opacity="${pr(t, t0 + .6, t0 + .7)}"/>`;
    o += pen(Q('M160 0 L215 -15 M160 4 L218 8 M158 8 L205 26'), t0 + .7, .2, t, { w: 3 });                                                         // whiskers
    o += pen(Q('M-80 40 l-10 22 M-40 45 l-5 22 M60 42 l5 22 M95 34 l10 20'), t0 + .75, .2, t, { w: 5 });                                          // feet
    return o;
  } },
  eye: { label: 'watching eye', draw(x, y, s = 1, t0 = 0, t = 0, { look = 0, blink = 0, col = C.coral } = {}) {   // 240 x 130 almond; look -1..1 moves the iris, blink 0..1 closes the lids
    const Q = d => P(d, x, y, s), h = 62 * (1 - blink);
    let o = pen(Q(`M-120 0 Q0 ${-h * 1.6} 120 0 Q0 ${h * 1.6} -120 0 Z`), t0, .4, t, { w: 7, fill: '#ffffff', fillOp: 1 });
    if (blink < .85 && t >= t0 + .3) o += `<circle cx="${x + look * 45 * s}" cy="${y}" r="${38 * s * (1 - blink * .5)}" fill="${col}" stroke="${SK_INK}" stroke-width="4"/><circle cx="${x + look * 45 * s}" cy="${y}" r="${16 * s}" fill="${SK_INK}"/><circle cx="${x + (look * 45 - 10) * s}" cy="${y - 12 * s}" r="${7 * s}" fill="#fff"/>`;
    o += pen(Q(`M-70 ${-h * .95} l-16 -26 M-25 ${-h * 1.15} l-6 -28 M25 ${-h * 1.15} l6 -28 M70 ${-h * .95} l16 -26`), t0 + .4, .2, t, { w: 5 });   // lashes
    return o;
  } },
  laptop: { label: 'laptop computer', draw(x, y, s = 1, t0 = 0, t = 0, { screen = '#20232b' } = {}) {   // ~360 x 260, origin = hinge centre
    const Q = d => P(d, x, y, s);
    let o = pen(Q('M-150 -220 L150 -220 Q160 -220 160 -210 L160 0 L-160 0 L-160 -210 Q-160 -220 -150 -220 Z'), t0, .45, t, { w: 6, fill: '#c9ccd6', fillOp: .8 });
    o += pen(Q('M-140 -205 L140 -205 L140 -15 L-140 -15 Z'), t0 + .25, .3, t, { w: 4, fill: screen, fillOp: 1 });
    o += pen(Q('M-185 0 L185 0 L200 30 Q200 38 190 38 L-190 38 Q-200 38 -200 30 Z M-40 18 L40 18'), t0 + .4, .4, t, { w: 6, fill: '#dcd8e6', fillOp: 1 });
    return o;
  } },
  pinpad: { label: 'phone PIN keypad', draw(x, y, s = 1, t0 = 0, t = 0, { lit = -1 } = {}) {   // 3 x 4 round keys with digits, lit = index pressed
    let o = ''; const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''];
    keys.forEach((d, i) => { if (!d) return; const cx = x + ((i % 3) - 1) * 95 * s, cy = y + (Math.floor(i / 3) - 1.5) * 95 * s, on = i == lit;
      o += pen(`M${cx + 38 * s} ${cy} A${38 * s} ${38 * s} 0 1 1 ${cx + 37.6 * s} ${cy - 5 * s}`, t0 + i * .03, .25, t, { w: 4, fill: on ? C.coral : '#fffdf6', fillOp: 1 });
      if (t >= t0 + .2 + i * .03) o += `<text class="P" x="${cx}" y="${cy + 13 * s}" text-anchor="middle" font-size="${36 * s}" fill="${on ? '#fff' : SK_INK}">${d}</text>`; });
    return o;
  } },
  toggle: { label: 'on/off toggle switch', draw(x, y, s = 1, t0 = 0, t = 0, { on = 1 } = {}) {   // 200 x 100 pill; on 0..1 slides the knob
    const c = on > .5 ? C.g : '#b8b4aa';
    let o = pen(P('M-50 -50 L50 -50 A50 50 0 0 1 50 50 L-50 50 A50 50 0 0 1 -50 -50 Z', x, y, s), t0, .35, t, { w: 6, fill: c, fillOp: 1 });
    if (t >= t0 + .3) o += `<circle cx="${x + lerp(-50, 50, on) * s}" cy="${y}" r="${40 * s}" fill="#fffdf6" stroke="${SK_INK}" stroke-width="5"/>`;
    if (t >= t0 + .3) o += `<text class="P" x="${x + lerp(30, -30, on) * s}" y="${y + 12 * s}" text-anchor="middle" font-size="${32 * s}" fill="#fff">${on > .5 ? 'ON' : 'OFF'}</text>`;
    return o;
  } },
});
