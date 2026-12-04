// Follower-goal end card: shown, never spoken. Load after kit/sketch.js (needs C, pr, eo, pop, pen, skWrite, skTape).
// Numbers and handle come from brand/brand.js (BRAND.handle, BRAND.follow = {now, goal, line}): update `now` as you grow,
// raise `goal` when you reach it. Set BRAND.follow = null to turn the card off.
const FOLLOW = (window.BRAND || {}).follow === null ? null : Object.assign({ now: 0, goal: 100, line: 'GOAL ആകാൻ നിങ്ങളും കൂടെ' },
  (window.BRAND || {}).follow || {}, { handle: (window.BRAND || {}).handle || '@yourchannel' });
// followCard(t, t0): a pencil card that drops in at t0 (put t0 ~2.5 s before the reel ends), with a tapped Follow button,
// a progress bar that fills to now/goal and the goal written at its end. Draw it last in the stage, before the host.
function followCard(t, t0, { x = 300, y = 1290 } = {}) {
  if (!FOLLOW || t < t0) return '';
  const k = pop(t, t0, .45), fill = eo(pr(t, t0 + .5, t0 + 1.4)), n = Math.round(FOLLOW.now * fill), frac = FOLLOW.now / FOLLOW.goal;
  const tap = t >= t0 + .35 && t < t0 + .6, W = 460, bx = x - 190, bw = 380;
  let o = `<rect x="0" y="560" width="1080" height="1140" fill="#efede7" opacity="${.75 * pr(t, t0, t0 + .3)}"/>`;
  o += `<g transform="translate(${x} ${y}) scale(${k}) rotate(-2) translate(${-x} ${-y})">`;
  o += `<rect x="${x - W / 2}" y="${y - 200}" width="${W}" height="400" rx="22" fill="#fffdf6" stroke="${C.ink}" stroke-width="5" filter="url(#pShadow)"/>` + skTape(x - 40, y - 214, 80, -4);
  o += `<text class="P" x="${x}" y="${y - 135}" text-anchor="middle" font-size="34" fill="${C.ink}">${FOLLOW.handle}</text>`;
  o += `<g transform="translate(${x} ${y - 60}) scale(${tap ? .92 : 1})"><rect x="-120" y="-36" width="240" height="72" rx="36" fill="${C.coral}" stroke="${C.ink}" stroke-width="4"/><text class="P" y="12" text-anchor="middle" font-size="36" fill="#fff">Follow</text></g>`;
  if (t >= t0 + .2 && t < t0 + 1) { const f = eo(pr(t, t0 + .2, t0 + .4)) * (1 - pr(t, t0 + .7, t0 + 1));
    o += `<g transform="translate(${x + 60 + (1 - f) * 80} ${y - 20 + (1 - f) * 60}) scale(.85)" opacity="${f}"><path d="M0 0 L-10 -60 Q-10 -72 0 -72 Q10 -72 10 -60 L12 -20 L30 -24 Q44 -24 44 -8 L40 30 Q36 50 16 50 L-6 50 Q-24 50 -30 34 L-44 4 Q-48 -8 -36 -10 L-14 -4Z" fill="#fff6e8" stroke="${C.ink}" stroke-width="4"/></g>`; }
  o += `<rect x="${bx}" y="${y + 40}" width="${bw}" height="30" rx="15" fill="#e3ded2" stroke="${C.ink}" stroke-width="3"/>`;
  o += `<rect x="${bx}" y="${y + 40}" width="${Math.max(30, bw * frac * fill)}" height="30" rx="15" fill="${C.y}" stroke="${C.ink}" stroke-width="3"/>`;
  o += `<circle cx="${bx + bw * frac * fill}" cy="${y + 55}" r="${10 + 4 * Math.sin(t * 12)}" fill="${C.coral}" opacity="${fill > .05 ? .9 : 0}"/>`;
  o += `<text class="P" x="${bx}" y="${y + 115}" font-size="40" fill="${C.coral}">${n}</text><text class="P" x="${bx + bw}" y="${y + 115}" text-anchor="end" font-size="40" fill="${C.ink}">${FOLLOW.goal}</text>`;
  o += skWrite(x, y + 168, FOLLOW.line.replace('GOAL', FOLLOW.goal), t0 + 1.2, t, { fs: 34, cls: 'H6', anchor: 'middle', col: C.ink, cps: 30, max: 420 });
  return o + `</g>`;
}
