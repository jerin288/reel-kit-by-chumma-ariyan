// The host: a full-body flat-vector puppet that acts on the right side of every reel (canvas, never sketched).
// Origin = between the feet, ~920 px tall at s = 1. Pick and style it in brand/brand.js (BRAND.host):
//   type:    'boy' | 'girl' | 'robot'
//   colors:  override any colour of that type (see HOST_LOOKS below for the keys)
//   logo:    true/false, your brand/logo.png as a round badge on the chest; logoCrop = [x, y, size] (fractions)
//   glasses: true/false (boy and girl) · bindi: true/false (girl)
// All three share one rig (shoulders, hands, head pivot), so every pose in host_act.js works with every type.
// Internal names keep the "kj" prefix (kjPerform, KJ_HOME...): they are code names, not a character.

const HOST_LOOKS = {
  boy: { // polo t-shirt, jeans, sneakers, headphones round the neck, side-parted hair
    skin: '#C68A5E', skinD: '#A96E46', hair: '#1E1614', top: '#1f9d57', topD: '#157a42', accent: '#FDC93C',
    bottom: '#3b5a8c', bottomD: '#2c4470', shoe: '#FFFDF8', sole: '#FF6B5E', phones: '#1C1F3B', ink: '#1C1F3B', white: '#FFFDF8' },
  girl: { // A-line kurti with a gold border, leggings, flats, long braid, studs
    skin: '#B97B52', skinD: '#9A603C', hair: '#191210', top: '#7b52c9', topD: '#5e3ba6', accent: '#FDC93C',
    bottom: '#1C1F3B', bottomD: '#11132a', shoe: '#FF6B5E', sole: '#c94a3f', ink: '#1C1F3B', white: '#FFFDF8' },
  robot: { // rounded screen head, antenna, capsule body with a chest panel, tube arms
    shell: '#e9edf5', shellD: '#b9c1d3', metal: '#8a93a8', metalD: '#5d6680', screen: '#1C1F3B', glow: '#5ee0e6',
    accent: '#FF6B5E', ink: '#1C1F3B', white: '#FFFDF8' },
};
const KJ_OPT = Object.assign({ type: 'boy', glasses: false, bindi: false, logo: true }, (window.BRAND || {}).host || {});
if (!HOST_LOOKS[KJ_OPT.type]) KJ_OPT.type = 'boy';
const KJ = Object.assign({}, HOST_LOOKS[KJ_OPT.type], KJ_OPT.colors || {});

// ---------- drawing helpers
function kjShape(K, pts, fill) {
  K.beginPath();
  K.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 6) K.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]);
  K.closePath();
  K.fillStyle = fill;
  K.fill();
}
function kjPoly(K, pts, fill) {
  K.beginPath();
  K.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) K.lineTo(pts[i], pts[i + 1]);
  K.closePath();
  K.fillStyle = fill;
  K.fill();
}
function kjOval(K, x, y, rx, ry, fill, rot = 0) {
  K.beginPath();
  K.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  K.fillStyle = fill;
  K.fill();
}
function kjStroke(K, pts, col, w) {
  K.beginPath();
  K.moveTo(pts[0], pts[1]);
  if (pts.length === 4) K.lineTo(pts[2], pts[3]);
  else K.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
  K.strokeStyle = col;
  K.lineWidth = w;
  K.lineCap = 'round';
  K.lineJoin = 'round';
  K.stroke();
}
// point on the quadratic arm curve at u (0 = shoulder, 1 = hand)
const kjQ = (s, e, h, u) => [(1 - u) * (1 - u) * s[0] + 2 * (1 - u) * u * e[0] + u * u * h[0], (1 - u) * (1 - u) * s[1] + 2 * (1 - u) * u * e[1] + u * u * h[1]];
// the part of the arm curve from the shoulder to u, as a quadratic (control point by de Casteljau)
const kjSub = (s, e, h, u) => { const c = [s[0] + (e[0] - s[0]) * u, s[1] + (e[1] - s[1]) * u]; return [s[0], s[1], c[0], c[1], ...kjQ(s, e, h, u)]; };

// ---------- shared face parts (boy and girl)
function kjEyeArc(K, x, y, happy) {
  kjStroke(K, happy ? [x - 22, y + 6, x, y - 16, x + 22, y + 6] : [x - 22, y, x, y + 8, x + 22, y], KJ.ink, 8);
}
function kjEye(K, side, st, lashes) {
  const x = side * 60, y = -722;
  const winking = st.wink === (side < 0 ? 'L' : 'R');
  const arc = winking ? 'happy' : st.eyes;
  if (arc === 'happy' || arc === 'closed') kjEyeArc(K, x, y, arc === 'happy');
  else {
    const open = 1 - clamp(st.blink || 0), wide = 1 + 0.16 * (st.shock || 0);
    kjOval(K, x, y, 28 * wide, 32 * wide * open + 2, KJ.white);
    if (open > 0.2) {
      const px = x + 10 * (st.lookX || 0), py = y + 10 * (st.lookY || 0);
      kjOval(K, px, py, 16, 18 * open, KJ.ink);
      kjOval(K, px + 6, py - 7, 5, 5 * open, KJ.white);
    }
    if (lashes && open > 0.5) kjStroke(K, [x + side * 24, y - 22, x + side * 40, y - 34], KJ.ink, 6);
  }
  if (KJ_OPT.glasses) {
    K.beginPath();
    K.roundRect(x - 46, y - 40, 92, 80, 26);
    K.strokeStyle = KJ.ink;
    K.lineWidth = 9;
    K.stroke();
    if (side < 0) kjStroke(K, [x + 46, y - 6, x + 74, y - 6], KJ.ink, 8);
  }
}
function kjBrows(K, st, w) {
  const lift = 16 * (st.brow || 0) + 12 * (st.shock || 0), cross = (st.brow || 0) < 0 ? 8 : 0;
  for (const s of [-1, 1]) kjStroke(K, [s * 32, -778 - lift + cross, s * 62, -794 - lift, s * 92, -782 - lift], KJ.hair, w);
}
function kjMouth(K, st) {
  const m = clamp(st.mouth || 0), dark = '#5A2020';
  if (st.shock) kjOval(K, 0, -618, 22, 28, dark);
  else if (m > 0.1) { kjOval(K, 0, -624, 30, 8 + 18 * m, dark); kjOval(K, 0, -615 + 5 * m, 16, 5 + 5 * m, '#D96A62'); }
  else if (st.face === 'grin') {
    kjShape(K, [-48, -640, -30, -640, 30, -640, 48, -640, 38, -598, 0, -586, 0, -586, -38, -598, -48, -640, -48, -640, -48, -640, -48, -640], dark);
    fillRR(K, -34, -640, 68, 13, 6, KJ.white);
  } else if (st.face === 'frown') kjStroke(K, [-32, -608, 0, -634, 32, -608], dark, 8);
  else kjStroke(K, [-36, -634, 0, -602, 36, -634], dark, 8);
}

// brand logo as a round badge (brand/logo.png, loaded by host_shim.js; skipped if missing or BRAND.host.logo is false)
function kjBadge(K, x, y, r) {
  const im = IMG.kjLogo;
  if (!KJ_OPT.logo || !im || !im.naturalWidth) return;
  const W = im.naturalWidth, H = im.naturalHeight, [cx, cy, cs] = KJ_OPT.logoCrop || [0, 0, 1], side = Math.min(W, H) * cs;
  K.save();
  K.beginPath(); K.arc(x, y, r, 0, TAU); K.fillStyle = KJ.ink; K.fill(); K.clip();
  K.drawImage(im, cx * W, cy * H, side, side, x - r, y - r, 2 * r, 2 * r);
  K.restore();
  K.beginPath(); K.arc(x, y, r, 0, TAU); K.strokeStyle = KJ.white; K.lineWidth = 4; K.stroke();
}

// ---------- hands (all types; colour per type)
function kjFinger(K, hand, angle, length, width, col) {
  kjStroke(K, [hand[0], hand[1], hand[0] + Math.cos(angle) * length, hand[1] + Math.sin(angle) * length], col, width);
}
// shape: 'point' | 'thumb' (default) | 'open' | 'fist' | 'peace'
function kjHand(K, side, hand, a, shape, col, colD) {
  if (shape === 'open') {
    for (let i = 0; i < 4; i++) kjFinger(K, hand, a + (i - 1.5) * 0.34, 50, 15, col);
    kjFinger(K, hand, a + side * 1.3, 34, 15, col);
  }
  if (shape === 'peace') { kjFinger(K, hand, a - 0.22, 60, 16, col); kjFinger(K, hand, a + 0.22, 60, 16, col); }
  kjOval(K, hand[0], hand[1], shape === 'fist' ? 31 : 28, shape === 'fist' ? 31 : 28, col);
  if (shape === 'fist') kjStroke(K, [hand[0] - 14, hand[1] - 8, hand[0] + 14, hand[1] - 8], colD, 5);
  if (shape === 'point') kjFinger(K, hand, a, 58, 19, col);
  if (shape === 'thumb') kjStroke(K, [hand[0], hand[1], hand[0] - side * 18, hand[1] - 22], col, 18);
}
function kjArmPath(side, hand) {
  const s = [side * 104, -488], e = [(s[0] + hand[0]) / 2 + side * 34, (s[1] + hand[1]) / 2 + 34];
  return { s, e, a: Math.atan2(hand[1] - e[1], hand[0] - e[0]) };
}

// ---------- BOY
const HOST_BOY = {
  back(K) {},
  legs(K) {
    for (const side of [-1, 1]) {
      fillRR(K, side * 56 - 34, -300, 68, 262, 26, KJ.bottom);
      kjStroke(K, [side * 74, -280, side * 74, -80], KJ.bottomD, 5);
      fillRR(K, side * 56 - 36, -76, 72, 20, 8, KJ.bottomD);                         // hem
      kjShape(K, [side * 40, -62, side * 100, -64, side * 120, -40, side * 120, -14, side * 120, 0, side * 20, 0, side * 6, 0, side * 6, -40, side * 10, -62, side * 40, -62], KJ.shoe);
      fillRR(K, side > 0 ? 6 : -120, -14, 114, 14, 7, KJ.sole);
      kjStroke(K, [side * 40, -44, side * 64, -30, side * 90, -44], KJ.sole, 6);
    }
    fillRR(K, -98, -318, 196, 40, 14, KJ.bottom);                                      // waist
    fillRR(K, -98, -318, 196, 12, 6, KJ.bottomD);
  },
  body(K) {
    fillRR(K, -30, -580, 60, 56, 22, KJ.skinD);                                        // neck
    kjShape(K, [-70, -546, -128, -540, -136, -470, -132, -280, -70, -268, 70, -268, 132, -280, 136, -470, 128, -540, 70, -546, 30, -536, -30, -536, -70, -546], KJ.top);
    kjPoly(K, [-50, -548, 0, -502, -8, -478, -60, -524], KJ.topD);                      // collar
    kjPoly(K, [50, -548, 0, -502, 8, -478, 60, -524], KJ.topD);
    kjStroke(K, [0, -500, 0, -430], KJ.topD, 6);
    kjOval(K, 0, -474, 6, 6, KJ.white); kjOval(K, 0, -446, 6, 6, KJ.white);
    // headphones resting round the neck
    kjStroke(K, [-86, -556, 0, -476, 86, -556], KJ.phones, 14);
    for (const s of [-1, 1]) { kjOval(K, s * 88, -548, 30, 36, KJ.phones); kjOval(K, s * 88, -548, 15, 20, KJ.accent); }
    kjBadge(K, 70, -396, 30);
  },
  arm(K, side, hand, shape) {
    const { s, e, a } = kjArmPath(side, hand);
    kjStroke(K, [...s, ...e, ...hand], KJ.skinD, 46);
    kjStroke(K, [...s, ...e, ...hand], KJ.skin, 38);
    kjStroke(K, kjSub(s, e, hand, .36), KJ.topD, 66);                                 // short sleeve
    kjStroke(K, kjSub(s, e, hand, .34), KJ.top, 56);
    kjHand(K, side, hand, a, shape || 'thumb', KJ.skin, KJ.skinD);
  },
  head(K, st) {
    for (const s of [-1, 1]) { kjOval(K, s * 148, -712, 26, 32, KJ.skin); kjOval(K, s * 148, -712, 12, 18, KJ.skinD); }
    kjOval(K, 0, -722, 150, 166, KJ.skin);
    // side-parted hair with a swoop over the forehead
    kjShape(K, [-152, -730, -170, -860, -60, -930, 30, -918, 120, -910, 176, -850, 152, -730, 140, -790, 110, -820, 70, -836, 20, -840, -30, -800, -60, -830, -110, -830, -140, -790, -152, -730], KJ.hair);
    kjShape(K, [-30, -800, -10, -868, 80, -880, 140, -830, 100, -850, 40, -846, -30, -800, -30, -800, -30, -800, -30, -800], KJ.hair);
    kjBrows(K, st, 12);
    kjEye(K, -1, st); kjEye(K, 1, st);
    kjOval(K, 0, -670, 14, 10, KJ.skinD);
    kjMouth(K, st);
  },
};

// ---------- GIRL
const HOST_GIRL = {
  back(K) { // hair mass + a braid hanging behind the right shoulder
    kjOval(K, 0, -740, 166, 186, KJ.hair);
    for (let i = 0; i < 6; i++) kjOval(K, 116 + i * 4 + (i % 2 ? 8 : -8), -610 + i * 44, 30 - i * 1.5, 30, KJ.hair, (i % 2 ? .4 : -.4));
    kjOval(K, 138, -372, 14, 12, KJ.accent);
    kjStroke(K, [138, -364, 132, -340, 142, -326], KJ.hair, 12);
  },
  legs(K) {
    for (const side of [-1, 1]) {
      fillRR(K, side * 50 - 26, -260, 52, 230, 22, KJ.bottom);
      kjShape(K, [side * 30, -46, side * 84, -50, side * 104, -34, side * 104, -14, side * 104, 0, side * 16, 0, side * 6, 0, side * 6, -30, side * 12, -46, side * 30, -46], KJ.shoe);
      kjStroke(K, [side * 30, -36, side * 60, -40, side * 86, -32], KJ.sole, 5);
    }
  },
  body(K) {
    fillRR(K, -28, -580, 56, 56, 22, KJ.skinD);
    // A-line kurti down to the knees with a gold hem border and side slits
    kjShape(K, [-66, -546, -124, -540, -132, -470, -136, -360, -140, -300, -160, -200, -150, -176, 0, -168, 150, -176, 160, -200, 140, -300, 136, -360, 132, -470, 124, -540, 66, -546, 30, -540, -30, -540, -66, -546], KJ.top);
    kjShape(K, [-158, -206, -80, -196, 80, -196, 158, -206, 160, -186, 150, -176, 0, -168, -150, -176, -160, -186, -158, -206, -158, -206, -158, -206], KJ.accent);
    for (const s of [-1, 1]) kjStroke(K, [s * 150, -300, s * 156, -250, s * 158, -206], KJ.topD, 6);
    // round neckline with a gold trim and a short placket
    K.beginPath(); K.ellipse(0, -546, 54, 40, 0, 0, Math.PI); K.fillStyle = KJ.skinD; K.fill();
    K.beginPath(); K.ellipse(0, -546, 54, 40, 0, 0, Math.PI); K.strokeStyle = KJ.accent; K.lineWidth = 9; K.stroke();
    kjStroke(K, [0, -506, 0, -440], KJ.accent, 6);
    kjBadge(K, -62, -404, 28);
  },
  arm(K, side, hand, shape) {
    const { s, e, a } = kjArmPath(side, hand);
    kjStroke(K, [...s, ...e, ...hand], KJ.skinD, 42);
    kjStroke(K, [...s, ...e, ...hand], KJ.skin, 34);
    kjStroke(K, kjSub(s, e, hand, .72), KJ.topD, 58);                                 // 3/4 sleeve with a gold cuff
    kjStroke(K, kjSub(s, e, hand, .7), KJ.top, 48);
    const c = kjQ(s, e, hand, .7), c2 = kjQ(s, e, hand, .64);
    kjStroke(K, [c2[0], c2[1], c[0], c[1]], KJ.accent, 50);
    kjHand(K, side, hand, a, shape || 'thumb', KJ.skin, KJ.skinD);
  },
  head(K, st) {
    for (const s of [-1, 1]) { kjOval(K, s * 140, -706, 24, 30, KJ.skin); kjOval(K, s * 142, -680, 9, 9, KJ.accent); }
    kjOval(K, 0, -718, 142, 164, KJ.skin);
    // centre-parted hair framing the face
    kjShape(K, [-150, -660, -176, -840, -80, -920, 0, -900, 80, -920, 176, -840, 150, -660, 136, -760, 120, -820, 40, -850, 6, -846, 0, -800, -6, -846, -40, -850, -120, -820, -136, -760, -150, -660], KJ.hair);
    if (KJ_OPT.bindi) kjOval(K, 0, -790, 8, 8, KJ.sole);
    kjBrows(K, st, 8);
    kjEye(K, -1, st, true); kjEye(K, 1, st, true);
    kjOval(K, 0, -668, 12, 9, KJ.skinD);
    kjMouth(K, st);
    if (!st.shock && !(st.mouth > .1)) { kjOval(K, -84, -652, 18, 10, '#e58a7a'); kjOval(K, 84, -652, 18, 10, '#e58a7a'); }
  },
};

// ---------- ROBOT
const HOST_ROBOT = {
  back(K) {},
  legs(K) {
    for (const side of [-1, 1]) {
      fillRR(K, side * 54 - 24, -290, 48, 240, 20, KJ.metal);
      for (const y of [-240, -100]) kjStroke(K, [side * 54 - 20, y, side * 54 + 20, y], KJ.metalD, 5);
      kjOval(K, side * 54, -170, 30, 30, KJ.shellD);
      fillRR(K, side * 62 - 56, -58, 112, 58, 24, KJ.shell);
      fillRR(K, side * 62 - 56, -16, 112, 16, 8, KJ.metalD);
    }
  },
  body(K) {
    const tt = window.__kjT || 0;
    for (let i = 0; i < 3; i++) fillRR(K, -36 + i * 3, -590 + i * 16, 72 - i * 6, 14, 7, i % 2 ? KJ.metal : KJ.metalD);   // neck rings
    fillRR(K, -138, -552, 276, 290, 70, KJ.shellD);
    fillRR(K, -130, -552, 260, 278, 64, KJ.shell);
    fillRR(K, -78, -506, 156, 160, 26, KJ.screen);                                     // chest panel: badge + level bars
    kjBadge(K, 0, -458, 32);
    for (let i = 0; i < 4; i++) { const h = 30 * (.35 + .65 * Math.abs(Math.sin(tt * 3 + i * 1.3))); fillRR(K, -56 + i * 30, -356 - h, 18, h, 4, KJ.glow); }
    for (const s of [-1, 1]) kjOval(K, s * 100, -310, 9, 9, KJ.metalD);
  },
  arm(K, side, hand, shape) {
    const { s, e, a } = kjArmPath(side, hand);
    kjStroke(K, [...s, ...e, ...hand], KJ.metalD, 40);
    kjStroke(K, [...s, ...e, ...hand], KJ.metal, 30);
    kjOval(K, s[0], s[1], 34, 34, KJ.shellD);
    const m = kjQ(s, e, hand, .5);
    kjOval(K, m[0], m[1], 22, 22, KJ.shellD);
    kjHand(K, side, hand, a, shape || 'thumb', KJ.shell, KJ.metalD);
  },
  head(K, st) {
    const tt = window.__kjT || 0, lift = 8 * (st.brow || 0);
    kjStroke(K, [0, -890, 0, -960], KJ.metalD, 10);                                    // antenna with a blinking light
    kjOval(K, 0, -968, 20, 20, (Math.floor(tt * 2) % 2) ? KJ.accent : '#ffb3ab');
    for (const s of [-1, 1]) { fillRR(K, s * 160 - 18, -770, 36, 90, 14, KJ.metal); kjOval(K, s * 172, -725, 10, 10, KJ.metalD); }
    fillRR(K, -166, -900, 332, 320, 84, KJ.shellD);
    fillRR(K, -158, -900, 316, 308, 78, KJ.shell);
    fillRR(K, -126, -864, 252, 232, 56, KJ.screen);
    K.save(); K.beginPath(); K.roundRect(-126, -864, 252, 232, 56); K.clip();
    const lx = 14 * (st.lookX || 0), ly = 10 * (st.lookY || 0);
    for (const side of [-1, 1]) {
      const x = side * 54 + lx, y = -772 + ly - lift;
      const arc = st.wink === (side < 0 ? 'L' : 'R') ? 'happy' : st.eyes;
      if (arc === 'happy') kjStroke(K, [x - 26, y + 10, x, y - 18, x + 26, y + 10], KJ.glow, 12);
      else if (arc === 'closed') kjStroke(K, [x - 26, y, x + 26, y], KJ.glow, 10);
      else { const open = 1 - clamp(st.blink || 0), r = st.shock ? 34 : 26; fillRR(K, x - r * .8, y - r * open - 2, r * 1.6, 2 * r * open + 4, r * .8, KJ.glow); }
    }
    const m = clamp(st.mouth || 0), my = -684 + ly * .5;
    if (st.shock) kjOval(K, lx, my, 20, 20, KJ.glow);
    else if (m > .1) for (let i = -3; i <= 3; i++) { const h = 6 + 26 * m * Math.abs(Math.sin(i * 1.7 + tt * 20)); fillRR(K, lx + i * 15 - 5, my - h / 2, 10, h, 5, KJ.glow); }
    else if (st.face === 'grin') kjStroke(K, [lx - 46, my - 12, lx, my + 22, lx + 46, my - 12], KJ.glow, 10);
    else if (st.face === 'frown') kjStroke(K, [lx - 30, my + 10, lx, my - 12, lx + 30, my + 10], KJ.glow, 9);
    else kjStroke(K, [lx - 32, my - 8, lx, my + 10, lx + 32, my - 8], KJ.glow, 9);
    K.restore();
    kjOval(K, -100, -850, 22, 10, '#ffffff', -.5);                                      // shine
  },
};

const HOST = { boy: HOST_BOY, girl: HOST_GIRL, robot: HOST_ROBOT }[KJ_OPT.type];

// st: { handL, handR (local points), point: 'L' | 'R', shapeL, shapeR ('point' | 'thumb' | 'open' | 'fist' | 'peace'),
//       tilt, bob, lookX, lookY, blink, brow, shock, mouth, eyes ('happy' | 'closed'), wink ('L' | 'R'), face ('grin' | 'frown') }
function drawHost(K, x, y, s, st = {}) {
  K.save();
  K.translate(x, y);
  K.scale(s, s);
  HOST.legs(K);
  K.translate(0, st.bob || 0);
  const headTurn = () => { K.translate(0, -560); K.rotate((st.tilt || 0) * D2R); K.translate(0, 560); };
  K.save(); headTurn(); HOST.back(K); K.restore();          // hair behind the body moves with the head
  HOST.body(K);
  K.save(); headTurn(); HOST.head(K, st); K.restore();
  HOST.arm(K, -1, st.handL || [-170, -300], st.shapeL || (st.point === 'L' ? 'point' : 'thumb'));
  HOST.arm(K, 1, st.handR || [170, -300], st.shapeR || (st.point === 'R' ? 'point' : 'thumb'));
  K.restore();
}
