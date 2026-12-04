// The host: a full-body flat-vector puppet that acts on the right side of every reel.
// Origin = between the feet, 920 px tall at s = 1. Make it yours in brand/brand.js (BRAND.host):
//   colors: any key of KJ below (skin, hair, teal = hoodie, orange = shirt panel, beige = trousers...)
//   glasses: true/false · logo: true/false (your brand logo as a round badge on the chest)
// Internal names keep the "kj" prefix (kjPerform, KJ_HOME...): they are code names, not a character.
const KJ = Object.assign({ skin: '#C68A5E', skinD: '#A96E46', hair: '#241A17', teal: '#3f6ee8', tealD: '#2c53b8', orange: '#FDC93C', beige: '#6b7085', beigeD: '#555a6e', ink: '#1C1F3B', white: '#FFFDF8' },
  ((window.BRAND || {}).host || {}).colors || {});
const KJ_OPT = Object.assign({ glasses: false, logo: true }, (window.BRAND || {}).host || {});

function kjShape(K, pts, fill) {
  K.beginPath();
  K.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 6) K.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]);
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

function kjLeg(K, side) {
  fillRR(K, side * 58 - 24, -190, 48, 160, 22, KJ.skin);
  fillRR(K, side * 58 - 26, -78, 52, 46, 12, KJ.white);
  kjOval(K, side * 70, -24, 52, 26, KJ.ink);
  fillRR(K, side * 70 - 50, -14, 100, 14, 7, KJ.white);
  // beige shorts with pocket and hem
  kjShape(K, [0, -305, side * 50, -305, side * 100, -305, side * 108, -298, side * 112, -250, side * 112, -200, side * 110, -162, side * 60, -158, side * 18, -162, side * 18, -170, side * 10, -220, 0, -240], KJ.beige);
  kjStroke(K, [side * 24, -174, side * 60, -170, side * 104, -175], KJ.beigeD, 7);
  kjStroke(K, [side * 70, -266, side * 78, -232, side * 104, -226], KJ.beigeD, 6);
}

// shape: 'point' | 'thumb' (default) | 'open' | 'fist' | 'peace'
function kjArm(K, side, hand, shape) {
  const sx = side * 104, sy = -488;
  const ex = (sx + hand[0]) / 2 + side * 34, ey = (sy + hand[1]) / 2 + 34;
  kjStroke(K, [sx, sy, ex, ey, hand[0], hand[1]], KJ.tealD, 62);
  kjStroke(K, [sx, sy, ex, ey, hand[0], hand[1]], KJ.teal, 50);
  const a = Math.atan2(hand[1] - ey, hand[0] - ex);
  kjHand(K, side, hand, a, shape || 'thumb');
}

function kjFinger(K, hand, angle, length, width) {
  kjStroke(K, [hand[0], hand[1], hand[0] + Math.cos(angle) * length, hand[1] + Math.sin(angle) * length], KJ.skin, width);
}

function kjHand(K, side, hand, a, shape) {
  if (shape === 'open') {
    for (let i = 0; i < 4; i++) kjFinger(K, hand, a + (i - 1.5) * 0.34, 50, 15);
    kjFinger(K, hand, a + side * 1.3, 34, 15);
  }
  if (shape === 'peace') {
    kjFinger(K, hand, a - 0.22, 60, 16);
    kjFinger(K, hand, a + 0.22, 60, 16);
  }
  kjOval(K, hand[0], hand[1], shape === 'fist' ? 31 : 28, shape === 'fist' ? 31 : 28, KJ.skin);
  if (shape === 'fist') kjStroke(K, [hand[0] - 14, hand[1] - 8, hand[0] + 14, hand[1] - 8], KJ.skinD, 5);
  if (shape === 'point') kjFinger(K, hand, a, 58, 19);
  if (shape === 'thumb') kjStroke(K, [hand[0], hand[1], hand[0] - side * 18, hand[1] - 22], KJ.skin, 18);
}

function kjBody(K) {
  // hood behind the neck, open hoodie, orange shirt
  kjOval(K, 0, -520, 122, 56, KJ.tealD);
  kjShape(K, [-70, -540, -130, -535, -140, -470, -126, -276, -60, -262, 60, -262, 126, -276, 140, -470, 130, -535, 70, -540, 30, -548, -30, -548, -70, -540], KJ.teal);
  kjShape(K, [-44, -540, -62, -450, -62, -350, -54, -276, -20, -268, 20, -268, 54, -276, 62, -350, 62, -450, 44, -540, 20, -514, -20, -514, -44, -540], KJ.orange);
  fillRR(K, -28, -574, 56, 54, 20, KJ.skinD);
  for (const s of [-1, 1]) {
    kjStroke(K, [s * 50, -530, s * 66, -420, s * 56, -282], KJ.tealD, 8);
    kjStroke(K, [s * 44, -518, s * 40, -474, s * 46, -442], KJ.white, 6);
    kjStroke(K, [s * 82, -352, s * 100, -340, s * 112, -312], KJ.tealD, 7);
  }
  kjChestLogo(K);
}

// your brand logo printed on the shirt as a round badge below the hoodie strings (brand/logo.png, loaded by host_shim.js;
// skipped if it is missing or BRAND.host.logo is false). BRAND.host.logoCrop = [x, y, size] as fractions of the image.
function kjChestLogo(K) {
  const im = IMG.kjLogo;
  if (!KJ_OPT.logo || !im || !im.naturalWidth) return;
  const W = im.naturalWidth, H = im.naturalHeight, [cx, cy, cs] = KJ_OPT.logoCrop || [0, 0, 1], side = Math.min(W, H) * cs;
  K.save();
  K.beginPath();
  K.arc(0, -378, 38, 0, TAU);
  K.fillStyle = KJ.ink;
  K.fill();
  K.clip();
  K.drawImage(im, cx * W, cy * H, side, side, -38, -416, 76, 76);
  K.restore();
  K.beginPath();
  K.arc(0, -378, 38, 0, TAU);
  K.strokeStyle = '#FFFFFF';
  K.lineWidth = 4;
  K.stroke();
}

function kjEyeArc(K, x, y, happy) {
  kjStroke(K, happy ? [x - 22, y + 6, x, y - 16, x + 22, y + 6] : [x - 22, y, x, y + 8, x + 22, y], KJ.ink, 8);
}

function kjEye(K, side, st) {
  const x = side * 60, y = -722;
  const winking = st.wink === (side < 0 ? 'L' : 'R');
  const arc = winking ? 'happy' : st.eyes;
  if (arc === 'happy' || arc === 'closed') {
    kjEyeArc(K, x, y, arc === 'happy');
    kjGlasses(K, x, y, st);
    return;
  }
  const open = 1 - clamp(st.blink || 0);
  const wide = 1 + 0.16 * (st.shock || 0);
  kjOval(K, x, y, 30 * wide, 32 * wide * open + 2, KJ.white);
  if (open > 0.2) {
    const px = x + 11 * (st.lookX || 0), py = y + 11 * (st.lookY || 0);
    kjOval(K, px, py, 16, 18 * open, KJ.ink);
    kjOval(K, px + 6, py - 7, 5, 5 * open, KJ.white);
  }
  kjGlasses(K, x, y, st);
}

// round glasses (BRAND.host.glasses) + the eyebrow above them
function kjGlasses(K, x, y, st) {
  if (KJ_OPT.glasses) {
    K.beginPath();
    K.arc(x, y, 50, 0, TAU);
    K.strokeStyle = KJ.ink;
    K.lineWidth = 10;
    K.stroke();
  }
  const lift = 16 * (st.brow || 0) + 12 * (st.shock || 0);
  kjStroke(K, [x - 28, y - 62 - lift, x, y - 78 - lift, x + 28, y - 62 - lift], KJ.hair, 11);
}

function kjHead(K, st) {
  for (const s of [-1, 1]) {
    kjOval(K, s * 150, -706, 28, 34, KJ.skin);
    kjOval(K, s * 150, -706, 14, 19, KJ.skinD);
  }
  kjShape(K, [0, -880, 108, -880, 152, -810, 152, -716, 152, -618, 88, -558, 0, -556, -88, -558, -152, -618, -152, -716, -152, -810, -108, -880, 0, -880], KJ.skin);
  kjShape(K, [-150, -752, -176, -860, -100, -926, -10, -914, 20, -950, 70, -938, 64, -910, 140, -900, 170, -830, 150, -752, 128, -800, 100, -822, 62, -824, 20, -800, -20, -838, -50, -812, -96, -828, -132, -800, -150, -752], KJ.hair);
  kjEye(K, -1, st);
  kjEye(K, 1, st);
  kjStroke(K, [-10, -728, 0, -736, 10, -728], KJ.ink, 8);
  kjOval(K, 0, -668, 15, 11, KJ.skinD);
  const m = clamp(st.mouth || 0);
  if (st.shock) {
    kjOval(K, 0, -612, 22, 28, '#5A2020');
  } else if (m > 0.1) {
    kjOval(K, 0, -618, 32, 8 + 18 * m, '#5A2020');
    kjOval(K, 0, -609 + 5 * m, 17, 5 + 5 * m, '#D96A62');
  } else if (st.face === 'grin') {
    kjShape(K, [-50, -634, -30, -634, 30, -634, 50, -634, 40, -592, 0, -578, 0, -578, -40, -592, -50, -634, -50, -634, -50, -634, -50, -634], '#5A2020');
    fillRR(K, -36, -634, 72, 14, 6, KJ.white);
  } else if (st.face === 'frown') {
    kjStroke(K, [-34, -604, 0, -630, 34, -604], '#5A2020', 8);
  } else {
    kjStroke(K, [-40, -628, 0, -592, 40, -628], '#5A2020', 8);
  }
}

// st: { handL, handR (local points), point: 'L' | 'R', shapeL, shapeR ('point' | 'thumb' | 'open' | 'fist' | 'peace'),
//       tilt, bob, lookX, lookY, blink, brow, shock, mouth, eyes ('happy' | 'closed'), wink ('L' | 'R'), face ('grin' | 'frown') }
function drawHost(K, x, y, s, st = {}) {
  K.save();
  K.translate(x, y);
  K.scale(s, s);
  kjLeg(K, -1);
  kjLeg(K, 1);
  K.translate(0, st.bob || 0);
  kjBody(K);
  K.save();
  K.translate(0, -560);
  K.rotate((st.tilt || 0) * D2R);
  K.translate(0, 560);
  kjHead(K, st);
  K.restore();
  kjArm(K, -1, st.handL || [-170, -300], st.shapeL || (st.point === 'L' ? 'point' : 'thumb'));
  kjArm(K, 1, st.handR || [170, -300], st.shapeR || (st.point === 'R' ? 'point' : 'thumb'));
  K.restore();
}

