// The host's acting: named poses that cross-fade on words, eyes + finger follow the focus, lip sync from the voice clock.
//
// Poses (use them in a scene's beats: [[time, 'pose', [targetX, targetY]?], ...]):
//   still:  rest · present · shock · thumb · secret · cheer · shrug · think · point (aims at the target)
//           hips (hands on hips, proud) · whisper (hand by the mouth) · peace (peace sign + wink) · slump (sad)
//           facepalm · thumbs2 (two thumbs up) · ta-da (both palms out)
//   moving: wave · clap · dance · nope (finger wag + head shake) · count (index jabs, one per beat)
//           mindblown (hands burst off his head) · laugh (holds his belly, bouncing) · pump (fist pump)
//           chin (strokes his chin, eyes up) · nod (yes yes)
// A pose may be a function (t, age) → pose, so it keeps moving while it holds. Fields:
//   l, r: hand points (puppet space) · hl, hr: hand shapes · point: 'L'|'R' · lean · jump · bounce · brow · shock
//   eyes: 'happy'|'closed' · wink: 'L'|'R' · face: 'grin'|'frown'
// home spot kept clear of Instagram's overlays on a 1080x1920 frame: the action buttons (x > ~925, y ~1020-1815)
// and the username + caption (y > ~1680). Keep stage props inside x < 900 in that band too.
const KJ_HOME = { x: 770, y: 1640, s: 0.6 };

const kjWave = (t, speed, size) => Math.sin(t * speed) * size;

const KJ_POSES = {
  rest: { l: [-165, -305], r: [165, -305] },
  present: { l: [-265, -430], r: [160, -310], hl: 'open' },
  shock: { l: [-200, -650], r: [200, -650], shock: 1, brow: 1, jump: 26, hl: 'open', hr: 'open' },
  thumb: { l: [-160, -305], r: [215, -575], brow: 0.5 },
  secret: { l: [-40, -600], r: [160, -310], point: 'L', brow: 0.7, lean: -6 },
  cheer: { l: [-230, -760], r: [230, -760], brow: 0.8, jump: 30, hl: 'fist', hr: 'fist', face: 'grin' },
  shrug: { l: [-250, -470], r: [250, -470], brow: 0.8, lean: 6, hl: 'open', hr: 'open' },
  think: { l: [-160, -305], r: [40, -575], brow: -0.4, lean: 7 },

  // new still poses
  hips: { l: [-112, -292], r: [112, -292], hl: 'fist', hr: 'fist', lean: -5, brow: 0.4, face: 'grin' },
  whisper: { l: [-70, -640], r: [165, -305], hl: 'open', lean: -9, brow: 0.8, lookX: -0.8 },
  peace: { l: [-165, -305], r: [190, -700], hr: 'peace', wink: 'R', face: 'grin', lean: 5 },
  slump: { l: [-120, -230], r: [120, -230], hl: 'open', hr: 'open', lean: 4, brow: -1, face: 'frown', bob: 16, lookY: 0.7 },
  facepalm: { l: [-40, -700], r: [160, -300], hl: 'open', lean: -10, eyes: 'closed', brow: -0.8, face: 'frown' },
  thumbs2: { l: [-215, -575], r: [215, -575], brow: 0.6, face: 'grin', eyes: 'happy' },
  'ta-da': { l: [-300, -520], r: [300, -520], hl: 'open', hr: 'open', face: 'grin', brow: 1, jump: 18 },

  // new moving poses
  wave: (t) => ({ l: [-165, -305], r: [230 + kjWave(t, 14, 45), -720], hr: 'open', lean: 4 + kjWave(t, 14, 3), face: 'grin', brow: 0.6 }),
  clap: (t) => {
    const k = 0.5 + 0.5 * Math.cos(t * 20);
    return { l: [lerp(-34, -170, k), -470], r: [lerp(34, 170, k), -470], hl: 'open', hr: 'open', eyes: 'happy', face: 'grin', bounce: (1 - k) * 8 };
  },
  dance: (t) => {
    const k = Math.sin(t * 9);
    return { l: [-220, -500 - k * 230], r: [220, -500 + k * 230], hl: 'fist', hr: 'fist', lean: k * 9, face: 'grin', eyes: 'happy', bounce: Math.abs(k) * 22 };
  },
  nope: (t) => ({ l: [-165, -305], r: [150 + kjWave(t, 16, 40), -650], hr: 'point', lean: kjWave(t, 10, 9), brow: -0.6, face: 'frown' }),
  count: (t, age) => {
    const jab = Math.max(0, Math.sin(age * 10)) * 30;
    return { l: [-200, -420], r: [190, -690 - jab], hr: 'point', hl: 'open', brow: 0.7, lean: 3 };
  },
  mindblown: (t, age) => {
    const out = E.outCubic(clamp(age / 0.35));
    return { l: [lerp(-130, -300, out), lerp(-800, -900, out)], r: [lerp(130, 300, out), lerp(-800, -900, out)], hl: 'open', hr: 'open', shock: 1, brow: 1, jump: 22 };
  },
  laugh: (t) => ({ l: [-90, -330], r: [90, -330], hl: 'open', hr: 'open', eyes: 'happy', face: 'grin', lean: kjWave(t, 7, 6), bounce: Math.abs(kjWave(t, 14, 14)) }),
  pump: (t) => ({ l: [-165, -305], r: [200, -640 - Math.max(0, Math.sin(t * 11)) * 150], hr: 'fist', face: 'grin', brow: 0.8, bounce: Math.max(0, Math.sin(t * 11)) * 10 }),
  chin: (t) => ({ l: [-150, -320], r: [36 + kjWave(t, 6, 14), -590 + kjWave(t + 1, 6, 8)], hr: 'fist', lean: 8, brow: 0.9, lookX: 0.5, lookY: -0.9 }),
  nod: (t) => ({ l: [-165, -305], r: [165, -305], bounce: Math.abs(kjWave(t, 12, 12)), lean: kjWave(t, 12, 2), face: 'grin', brow: 0.5 }),
};

function kjBlink(t) {
  const phase = (t * 0.37 + 0.2) % 1;
  return phase < 0.05 ? Math.sin((phase / 0.05) * Math.PI) : 0;
}

function kjBreath(t) {
  return Math.sin(t * 4.2) * 4 - envAt(t) * 7;
}

// the hand that reaches toward a scene point, in the puppet's local space
function kjAim(at, target) {
  const dx = (target[0] - at.x) / at.s;
  const dy = (target[1] - at.y) / at.s;
  const side = dx < 0 ? -1 : 1;
  const sx = side * 104;
  const sy = -488;
  const angle = Math.atan2(dy - sy, dx - sx);
  return { side, hand: [sx + Math.cos(angle) * 190, sy + Math.sin(angle) * 190] };
}

function kjPoseAt(name, at, target, t, age) {
  if (name === 'point' && target) {
    const aim = kjAim(at, target);
    const left = aim.side < 0;
    return {
      l: left ? aim.hand : KJ_POSES.rest.l,
      r: left ? KJ_POSES.rest.r : aim.hand,
      point: left ? 'L' : 'R',
      lean: left ? -4 : 4,
    };
  }
  const pose = KJ_POSES[name] || KJ_POSES.rest;
  return typeof pose === 'function' ? pose(t, age) : pose;
}

function kjMixHand(a, b, k) {
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
}

// beats: [[time, pose, [targetX, targetY]?], ...] in time order
function kjPerform(K, t, beats, place = KJ_HOME) {
  window.__kjT = t;
  let i = 0;
  while (i + 1 < beats.length && t >= beats[i + 1][0]) i++;
  const now = beats[i];
  const before = beats[Math.max(0, i - 1)];
  const age = t - now[0];
  const k = E.outBack(clamp(age / 0.26));
  const a = kjPoseAt(before[1], place, before[2], t, t - before[0]);
  const b = kjPoseAt(now[1], place, now[2], t, age);
  const target = now[2];
  const lookX = target ? clamp((target[0] - place.x) / 380, -1, 1) : b.lookX || 0;
  const lookY = target ? clamp((target[1] - (place.y - 720 * place.s)) / 420, -1, 1) : b.lookY || 0;
  const jump = (b.jump || 0) * Math.sin(Math.PI * clamp(age / 0.4)) + (b.bounce || 0) * k;

  drawHost(K, place.x, place.y - jump, place.s, {
    handL: kjMixHand(a.l, b.l, k),
    handR: kjMixHand(a.r, b.r, k),
    point: b.point,
    shapeL: b.hl || (b.point === 'L' ? 'point' : null),
    shapeR: b.hr || (b.point === 'R' ? 'point' : null),
    shock: b.shock && age < 1.1 ? 1 : 0,
    brow: (b.brow || 0) + envAt(t) * 0.2,
    tilt: lerp(a.lean || 0, b.lean || 0, k) + noise1(t * 1.3) * 2,
    bob: kjBreath(t) + (b.bob || 0),
    blink: kjBlink(t),
    mouth: visAt(t).mouth,
    eyes: b.eyes,
    wink: b.wink,
    face: b.face,
    lookX,
    lookY,
  });
}
