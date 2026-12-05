// Clean UI style toolkit (template-ui): crisp app-like cards on alternating light / dark scenes, captions that build
// word by word with a "text selection" box on the key word, a receipt that prints as the story goes, a cursor, a
// countdown bar. No sketch filter. Needs the reel's C (or TH), clamp, pr, eo, esc and an <svg id="v"> in the page.
// Classes used: U (caption: Noto Sans Malayalam 700), UG (Space Grotesk 700), UM (Space Mono 700), UP (Poppins 600).

const UI = Object.assign({ light: '#f5f5f4', dark: '#121212', card: '#ffffff', cardD: '#1e1e1f', line: '#e4e4e7', lineD: '#2c2c2e',
  ink: '#111111', inkD: '#f5f5f5', mute: '#9a9aa0', muteD: '#6b6b70', sel: '#3b82f6', red: '#ef4444', green: '#22c55e', paper: '#fbfaf6' },
  (window.BRAND || {}).ui || {});

// ---------- text measuring (cached once fonts are loaded)
const _uiW = {};
function uiTextW(str, cls, fs) {
  const k = cls + '|' + fs + '|' + str; if (_uiW[k] != null) return _uiW[k];
  const svg = document.getElementById('v'), n = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  n.setAttribute('class', cls); n.setAttribute('font-size', fs); n.textContent = str; svg.appendChild(n);
  const w = n.getComputedTextLength(); svg.removeChild(n); if (document.fonts.status === 'loaded') _uiW[k] = w; return w;
}

// ---------- background
const uiBg = dark => `<rect width="1080" height="1920" fill="${dark ? UI.dark : UI.light}"/>`;

// ---------- "selected text" box with the two drag handles, around a word at (x, y baseline), width w, font size fs
function uiSelect(x, y, w, fs, k = 1, col = UI.sel) {
  if (k <= 0) return '';
  const top = y - fs * .86, h = fs * 1.12, ww = (w + 16) * eo(k), x0 = x - 8;
  return `<rect x="${x0}" y="${top}" width="${ww}" height="${h}" rx="6" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="3"/>` +
    `<line x1="${x0}" y1="${top}" x2="${x0}" y2="${top - 12}" stroke="${col}" stroke-width="3"/><circle cx="${x0}" cy="${top - 16}" r="8" fill="${col}"/>` +
    (k >= 1 ? `<line x1="${x0 + ww}" y1="${top + h}" x2="${x0 + ww}" y2="${top + h + 12}" stroke="${col}" stroke-width="3"/><circle cx="${x0 + ww}" cy="${top + h + 16}" r="8" fill="${col}"/>` : '');
}

// ---------- caption that builds word by word: words already said turn grey, the newest is strong, *word* gets selected.
// phrase = [t0, t1, [line1, line2]] (same format as PH). whole = true shows every word at once (the 0:00 hook).
function uiCaption(phrase, t, { cx = 540, y = 420, fs = 64, lh = 1.3, dark = false, whole = false, maxW = 940 } = {}) {
  const [a, b, raw] = phrase, lines = raw.map(l => l.replace(/\*[^*]+\*/g, m => m.replace(/ /g, '\u00a0'))), all = lines.join(' ').split(' '), n = all.length;   // *two words* = one key
  const per = Math.min(.3, (b - a - .3) / Math.max(1, n)), said = whole ? n : Math.floor((t - a) / per) + 1;
  const strong = dark ? UI.inkD : UI.ink, mute = dark ? UI.muteD : UI.mute;
  let out = '', bg = '', wi = 0;
  lines.forEach((l, li) => {
    const parts = l.split(' ').map(w => { const m = w.match(/^\*(.+?)\*(.*)$/); return m ? { t: m[1] + m[2], key: m[1], hi: true } : { t: w, hi: false }; });
    let f = fs, ws = parts.map(p => uiTextW(p.t, 'U', f)), sp = f * .3, tot = ws.reduce((s, v) => s + v, 0) + sp * (ws.length - 1);
    if (tot > maxW) { f = Math.floor(f * maxW / tot); ws = parts.map(p => uiTextW(p.t, 'U', f)); sp = f * .3; tot = ws.reduce((s, v) => s + v, 0) + sp * (ws.length - 1); }
    let x = cx - tot / 2; const yy = y + li * fs * lh;
    parts.forEach((p, j) => {
      const i = wi + j, on = i < said, newest = !whole && i === said - 1, ts = a + i * per;
      if (on) {
        const col = whole || newest || p.hi ? strong : mute, pop = newest ? 1 + .08 * (1 - pr(t, ts, ts + .15)) : 1;
        if (p.hi) bg += uiSelect(x, yy, uiTextW(p.key, 'U', f), f, whole ? 1 : pr(t, ts + .05, ts + .3));
        out += `<text class="U" x="${x}" y="${yy}" font-size="${f}" fill="${col}" transform="translate(${x} ${yy}) scale(${pop}) translate(${-x} ${-yy})">${esc(p.t)}</text>`;
      }
      x += ws[j] + sp;
    });
    wi += parts.length;
  });
  return bg + out;
}

// ---------- card with a soft shadow
function uiCard(x, y, w, h, { dark = false, r = 28, k = 1 } = {}) {
  if (k <= 0) return '';
  const s = .9 + .1 * eo(k), cx = x + w / 2, cy = y + h / 2;
  return `<g opacity="${clamp(k * 1.5)}" transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})">` +
    `<rect x="${x}" y="${y + 14}" width="${w}" height="${h}" rx="${r}" fill="#000" opacity="${dark ? .5 : .08}" filter="url(#uiBlur)"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${dark ? UI.cardD : UI.card}" stroke="${dark ? UI.lineD : UI.line}" stroke-width="2"/></g>`;
}
const uiDefs = () => `<defs><filter id="uiBlur" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>` +
  `<filter id="uiMotion" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14 0"/></filter></defs>`;

// ---------- phone lock screen with notifications that slide in (items = [[t, colour, title, line], ...])
function uiLockPhone(x, y, s, t, items, { time = '9:41', date = 'Thursday, 4 December' } = {}) {
  const W = 380 * s, H = 780 * s;
  let o = `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="${56 * s}" fill="#050505" stroke="#2a2a2a" stroke-width="${6 * s}"/>`;
  o += `<rect x="${x + W / 2 - 60 * s}" y="${y + 18 * s}" width="${120 * s}" height="${34 * s}" rx="${17 * s}" fill="#000"/>`;
  o += `<text class="UP" x="${x + W / 2}" y="${y + 110 * s}" text-anchor="middle" font-size="${20 * s}" fill="#d4d4d8">${esc(date)}</text>`;
  o += `<text class="UG" x="${x + W / 2}" y="${y + 200 * s}" text-anchor="middle" font-size="${92 * s}" fill="#fafafa">${time}</text>`;
  const shown = items.filter(it => t >= it[0]).slice(-5).reverse();
  shown.forEach((it, i) => {
    const k = eo(pr(t, it[0], it[0] + .3)), ny = y + (240 + i * 96) * s - (1 - k) * 40 * s;
    o += `<g opacity="${k}"><rect x="${x + 16 * s}" y="${ny}" width="${W - 32 * s}" height="${84 * s}" rx="${20 * s}" fill="#1f1f22"/>` +
      `<rect x="${x + 30 * s}" y="${ny + 18 * s}" width="${48 * s}" height="${48 * s}" rx="${12 * s}" fill="${it[1]}"/>` +
      `<text class="UP" x="${x + 92 * s}" y="${ny + 38 * s}" font-size="${22 * s}" fill="#fafafa">${esc(it[2])}</text>` +
      `<text class="UP" x="${x + 92 * s}" y="${ny + 66 * s}" font-size="${19 * s}" fill="#a1a1aa">${esc(it[3])}</text></g>`;
  });
  return o + `<rect x="${x + W / 2 - 70 * s}" y="${y + H - 26 * s}" width="${140 * s}" height="${8 * s}" rx="${4 * s}" fill="#e4e4e7"/>`;
}

// ---------- a receipt that prints line by line (rows = [[t, label, amount, colour?], ...]); the bottom edge is torn
function uiReceipt(x, y, w, t, title, rows, { lh = 40, fs = 24 } = {}) {
  const on = rows.filter(r => t >= r[0]), n = on.length, last = on.length ? on[on.length - 1][0] : 0;
  const grow = n ? eo(pr(t, last, last + .25)) : 1, h = 90 + (n - 1 + grow) * lh + 30;
  let zig = `M${x} ${y} H${x + w} V${y + h}`;
  for (let i = 0, k = 14; i < Math.ceil(w / k); i++) zig += ` L${x + w - i * k - k / 2} ${y + h + (i % 2 ? 0 : 12)}`;
  zig += ` L${x} ${y + h} Z`;
  let o = `<path d="${zig}" fill="${UI.paper}" stroke="#d6d3c9" stroke-width="2"/>`;
  o += `<text class="UM" x="${x + 24}" y="${y + 48}" font-size="${fs}" fill="${UI.ink}">${esc(title)}</text><line x1="${x + 24}" y1="${y + 66}" x2="${x + w - 24}" y2="${y + 66}" stroke="${UI.ink}" stroke-width="2" stroke-dasharray="6 6"/>`;
  on.forEach((r, i) => {
    const yy = y + 104 + i * lh, k = pr(t, r[0], r[0] + .2), col = r[3] || UI.ink;
    o += `<g opacity="${k}"><text class="UM" x="${x + 24}" y="${yy}" font-size="${fs * .9}" fill="${col}">${esc(r[1])}</text>` +
      `<text class="UM" x="${x + w - 24}" y="${yy}" text-anchor="end" font-size="${fs * .9}" fill="${col}">${esc(r[2])}</text></g>`;
  });
  return o;
}

// ---------- a mouse cursor; click = 0..1 progress of a click ripple
function uiCursor(x, y, click = 0) {
  let o = '';
  if (click > 0 && click < 1) o += `<circle cx="${x}" cy="${y}" r="${12 + 40 * click}" fill="none" stroke="${UI.sel}" stroke-width="4" opacity="${1 - click}"/>`;
  const s = click > 0 && click < .3 ? .9 : 1;
  return o + `<g transform="translate(${x} ${y}) scale(${s * 1.6})"><path d="M0 0 L0 26 L7 20 L12 31 L17 29 L12 18 L21 18 Z" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"/></g>`;
}
// cursor travel along points [[t, x, y], ...] with an ease between them
function uiCursorPath(t, pts, clicks = []) {
  if (t < pts[0][0]) return '';
  let i = 0; while (i + 1 < pts.length && t >= pts[i + 1][0]) i++;
  const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], k = b === a ? 1 : eo(pr(t, a[0], b[0]));
  const c = clicks.find(ct => t >= ct && t < ct + .5);
  return uiCursor(a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, c != null ? (t - c) / .5 : 0);
}

// ---------- iOS-like switch
function uiToggle(x, y, on, { k = 1 } = {}) {
  const p = on ? eo(k) : 1 - eo(k);
  return `<rect x="${x}" y="${y}" width="96" height="56" rx="28" fill="${p > .5 ? UI.green : '#d4d4d8'}"/><circle cx="${x + 28 + 40 * p}" cy="${y + 28}" r="23" fill="#fff"/>`;
}

// ---------- countdown pill at the bottom (above the caption safe zone): label + seconds left + fill
function uiTimer(t, tEnd, label, { dark = false, x = 90, y = 1590, w = 520 } = {}) {
  const left = Math.max(0, Math.ceil(tEnd - t)), f = clamp(t / tEnd);
  return `<rect x="${x}" y="${y}" width="${w}" height="56" rx="28" fill="${dark ? '#1c1c1e' : '#ffffff'}" stroke="${dark ? UI.lineD : UI.line}" stroke-width="2"/>` +
    `<rect x="${x}" y="${y}" width="${Math.max(56, w * f)}" height="56" rx="28" fill="${UI.red}" opacity=".16"/>` +
    `<circle cx="${x + 30}" cy="${y + 28}" r="8" fill="${UI.red}"/>` +
    `<text class="UP" x="${x + 52}" y="${y + 37}" font-size="24" fill="${dark ? UI.inkD : UI.ink}">${esc(label)}</text>` +
    `<text class="UM" x="${x + w - 26}" y="${y + 37}" text-anchor="end" font-size="22" fill="${dark ? UI.muteD : UI.mute}">${left}s</text>`;
}
