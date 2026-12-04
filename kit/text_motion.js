// Text motion kit (moves from the 2026-11-28 references, in house colours). Needs the reel's C, pr, eo, eio, lerp, esc (+ pop, sAt for set 2).
// Classes H6 / T6 = Baloo Chettan 2 SemiBold (600): the lighter look. No label tags ("MYTH #01" etc.).
// Never use typeText on the 0:00 HOOK frame: the hook appears whole.
const TM_SEG = new Intl.Segmenter('ml', { granularity: 'grapheme' });
const tmGraph = s => [...TM_SEG.segment(s)].map(x => x.segment);
const tmHash = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

// Typewriter by grapheme cluster (Malayalam letters never split) with a blinking blue cursor.
// Pass id to measure it later (strikeLine).
function typeText(x, y, str, t0, lt, { fs = 52, cps = 16, col = C.ink, cls = 'H6', anchor = 'start', cursor = C.blue, max = 920, id = '' } = {}) {
  if (lt < t0) return '';
  const g = tmGraph(str), n = Math.min(g.length, Math.floor((lt - t0) * cps)), done = n >= g.length;
  const blink = !done || Math.floor(lt * 2.5) % 2 == 0, hold = done && lt - t0 - g.length / cps > .6;
  return `<text ${id ? `id="${id}"` : ''} class="${cls}" x="${x}" y="${y}" font-size="${fs}" fill="${col}" text-anchor="${anchor}" data-max="${max}">${esc(g.slice(0, n).join(''))}${blink && !hold ? `<tspan fill="${cursor}" font-weight="400">|</tspan>` : ''}</text>`;
}

// Glitch-in: coral/blue RGB split + 5 jittering slices for `dur` s, then settles with a soft glow. id must be unique per frame.
function glitchText(x, y, str, t0, lt, { fs = 96, col = C.coral, cls = 'T6', anchor = 'start', glow = col, dur = .22, max = 920, id = 'g' } = {}) {
  if (lt < t0) return '';
  const q = lt - t0, on = q < dur, f = Math.floor(q * 30);
  const T = (dx, dy, c, o) => `<text class="${cls}" x="${x + dx}" y="${y + dy}" font-size="${fs}" fill="${c}" opacity="${o}" text-anchor="${anchor}" data-max="${max}">${esc(str)}</text>`;
  let s = `<filter id="gl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="${on ? 6 : 10}"/></filter>`;
  s += `<g filter="url(#gl${id})" opacity="${on ? .25 : .28 + .06 * Math.sin(lt * 5)}">${T(0, 0, glow, 1)}</g>`;
  if (on) {
    const a = 1 - q / dur, sp = 18 * a;
    s += T(-sp, 0, C.coral, .85) + T(sp, 2, C.blue, .85);
    for (let b = 0; b < 5; b++) {
      const top = y - fs * .95 + b * fs * .24, dx = (tmHash(f * 7 + b) - .5) * 60 * a;
      s += `<clipPath id="cl${id}${b}"><rect x="0" y="${top}" width="1080" height="${fs * .24 + 1}"/></clipPath><g clip-path="url(#cl${id}${b})">${T(dx, 0, col, 1)}</g>`;
    }
  } else s += T(0, 0, col, 1);
  return s;
}

// Strike-through across the text node with this id; k = 0..1 drawn. tmPost() places it after layout.
function strikeLine(id, k, col = C.coral) { return k > 0 ? `<line data-strike="${id}" data-k="${k}" stroke="${col}" stroke-width="9" stroke-linecap="round"/>` : ''; }

// Number counter roll from -> to between t0 and t1, with a small tick per frame while rolling.
function counter(x, y, from, to, t0, t1, lt, { fs = 100, col = C.g, suffix = '%', cls = 'G', anchor = 'start' } = {}) {
  const k = eio(pr(lt, t0, t1)), v = Math.round(lerp(from, to, k)), tick = lt > t0 && lt < t1 ? (1 - ((lt * 30) % 1)) * 6 : 0;
  return `<text class="${cls}" x="${x}" y="${y - tick}" font-size="${fs}" fill="${col}" text-anchor="${anchor}">${v}${suffix}</text>`;
}

// Call in render() after v.innerHTML is set (and after the data-max pass).
function tmPost(v) {
  v.querySelectorAll('line[data-strike]').forEach(l => {
    const n = document.getElementById(l.dataset.strike); if (!n) return;
    const b = n.getBBox(), k = +l.dataset.k, y = b.y + b.height * .55;
    l.setAttribute('x1', b.x - 8); l.setAttribute('x2', b.x - 8 + (b.width + 16) * k); l.setAttribute('y1', y); l.setAttribute('y2', y);
  });
}

// ===== Motion set 2 (from the second reference): word drop-in, digit stack + marker, pill stack, blur-in =====
// Also needs the reel's pop and sAt. Widths come from a hidden SVG <text>, so they match what the reel draws.
let TM_T = null; const TM_WC = {};
function tmW(str, fs, weight = 600, fam = "'Baloo Chettan 2','Poppins',sans-serif") {
  const key = str + '|' + fs + '|' + weight + '|' + fam; if (key in TM_WC) return TM_WC[key];
  if (!TM_T) {
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:10px;height:10px');
    TM_T = document.createElementNS('http://www.w3.org/2000/svg', 'text'); sv.appendChild(TM_T); document.body.appendChild(sv);
  }
  TM_T.setAttribute('style', `font-family:${fam};font-weight:${weight};font-size:${fs}px`); TM_T.textContent = str;
  const w = str == ' ' ? fs * .28 : TM_T.getComputedTextLength(); if (document.fonts.status == 'loaded') TM_WC[key] = w; return w;
}
const tmHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function tmMix(a, b, k) { const A = tmHex(a), B = tmHex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; }
// *x* = coral, *x*-suffix = coral x + plain suffix, a lone * stays literal
function tmHiSplit(w) { const m = w.match(/^\*(.+?)\*([^*]*)$/); return m ? [m[1], m[2]] : ['', w]; }

// 1. Word drop-in: each word arrives lower, larger and grey, then settles into the line in ink (highlights settle to coral).
function dropWords(x, y, line, t0, lt, { fs = 56, per = .09, dur = .34, cls = 'H6', col = C.ink, weight = 600, anchor = 'start' } = {}) {
  const ws = line.split(' '), sp = tmW(' ', fs, weight), W = ws.map(w => { const [h, r] = tmHiSplit(w); return tmW(h + r, fs, weight); });
  let cx = anchor == 'middle' ? x - (W.reduce((a, b) => a + b, 0) + sp * (ws.length - 1)) / 2 : x, s = '';
  ws.forEach((w, i) => {
    const ts = t0 + i * per, k = eo(pr(lt, ts, ts + dur));
    if (lt >= ts) {
      const [h, r] = tmHiSplit(w), dy = (1 - k) * fs * .6, sc = 1 + (1 - k) * .28, g = '#9aa0ae';
      s += `<text class="${cls}" font-size="${fs}" transform="translate(${cx} ${y + dy}) scale(${sc})" opacity="${Math.min(1, k * 2.2)}">` +
        (h ? `<tspan fill="${tmMix(g, C.coral, k)}">${esc(h)}</tspan>` : '') + `<tspan fill="${tmMix(g, col, k)}">${esc(r)}</tspan></text>`;
    }
    cx += W[i] + sp;
  });
  return s;
}
// 2. Digit stack: characters slide up one by one inside a line mask, then a highlighter swipes under them. Unique id per frame.
function digitStack(x, y, str, t0, lt, { fs = 200, per = .11, dur = .36, cls = 'P6', col = C.ink, mark = C.y, weight = 600, fam = "'Poppins',sans-serif", id = 'ds' } = {}) {
  const g = tmGraph(str); let cx = x, s = ''; const tot = g.reduce((a, c) => a + tmW(c, fs, weight, fam), 0);
  const mT = t0 + g.length * per + .05, m = eio(pr(lt, mT, mT + .3));
  if (m > 0 && mark) s += `<rect x="${x - 14}" y="${y - fs * .36}" width="${(tot + 28) * m}" height="${fs * .4}" rx="8" fill="${mark}" opacity=".9"/>`;
  s += `<clipPath id="${id}"><rect x="${x - 20}" y="${y - fs * .95}" width="${tot + 40}" height="${fs * 1.2}"/></clipPath><g clip-path="url(#${id})">`;
  g.forEach((c, i) => {
    const ts = t0 + i * per, k = eo(pr(lt, ts, ts + dur)), w = tmW(c, fs, weight, fam);
    if (lt >= ts) s += `<text class="${cls}" x="${cx}" y="${y + (1 - k) * fs * 1.05}" font-size="${fs}" fill="${col}">${esc(c)}</text>`; cx += w;
  });
  return s + `</g>`;
}
// 3. Pill: an empty placeholder pops, stretches to fit the text, then the words drop in. Stack them ~120 px apart.
function pill(x, y, text, t0, lt, { fs = 46, h = 96, fill = C.yl, stroke = C.ink } = {}) {
  if (lt < t0) return '';
  const tw = tmW(text.replace(/\*/g, ''), fs) + 72, k = pop(lt, t0, .25), st = eio(pr(lt, t0 + .18, t0 + .42)), w = lerp(120, tw, st);
  return `<g transform="${sAt(x + w / 2, y, k)}" filter="url(#sh)"><rect x="${x}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}" stroke-width="4"/></g>` +
    dropWords(x + 36, y + fs * .36, text, t0 + .38, lt, { fs, per: .07, dur: .28 });
}
// 4. Blur-in: words come out of a blur one after another. Unique id per frame.
function blurIn(x, y, line, t0, lt, { fs = 56, per = .08, dur = .45, cls = 'H6', col = C.ink, weight = 600, id = 'bi' } = {}) {
  const ws = line.split(' '), sp = tmW(' ', fs, weight); let cx = x, s = '';
  ws.forEach((w, i) => {
    const ts = t0 + i * per, k = eo(pr(lt, ts, ts + dur)), [h, r] = tmHiSplit(w), ww = tmW(h + r, fs, weight);
    if (lt >= ts) {
      const b = (1 - k) * 14;
      s += (b > .2 ? `<filter id="${id}${i}" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="${b}"/></filter>` : '') +
        `<text class="${cls}" x="${cx}" y="${y}" font-size="${fs}" opacity="${k}" ${b > .2 ? `filter="url(#${id}${i})"` : ''}>` + (h ? `<tspan fill="${C.coral}">${esc(h)}</tspan>` : '') + `<tspan fill="${col}">${esc(r)}</tspan></text>`;
    }
    cx += ww + sp;
  });
  return s;
}

// ===== Motion set 3 (from the third reference): letter cascade, bouncing dot, word effects, handwritten notes =====
// annotate() needs the Caveat font (kit/fonts/caveat/600.css) and the reel's .CV class.
// Malayalam-safe pieces: graphemes, with any piece ending in virama / ZWJ glued to the next, so conjuncts stay whole
function tmSyll(str){const g=tmGraph(str), out=[]; let cur='';
  g.forEach(c=>{cur+=c; if(!/[്‍]$/.test(c)){out.push(cur);cur='';}}); if(cur) out.push(cur); return out;}
const tmBack=(x,c=1.7)=>x<=0?0:x>=1?1:1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);
// 1. letter cascade: pieces drop in (alternately from above/below), tilted, with a vertical motion-blur smear, staggered
function letterCascade(x,y,str,t0,lt,{fs=130,per=.045,dur=.42,cls='T6',col=C.ink,alt=true,id='lc',anchor='start'}={}){
  const P=tmSyll(str), W=P.map(p=>tmW(p,fs)), tot=W.reduce((a,b)=>a+b,0); let cx=anchor=='middle'?x-tot/2:x, s='';
  P.forEach((p,i)=>{const ts=t0+i*per, q=pr(lt,ts,ts+dur), k=tmBack(q);
    if(lt>=ts){const dir=alt&&i%2?1:-1, dy=(1-k)*fs*1.4*dir, rot=(1-k)*14*dir, b=Math.max(0,(1-q*1.6))*fs*.18;
      s+=(b>.3?`<filter id="${id}${i}" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="0 ${b}"/></filter>`:'')+
        `<text class="${cls}" x="${cx}" y="${y+dy}" font-size="${fs}" fill="${col}" opacity="${Math.min(1,q*3)}" transform="rotate(${rot} ${cx+W[i]/2} ${y+dy})" ${b>.3?`filter="url(#${id}${i})"`:''}>${esc(p)}</text>`;}
    cx+=W[i];});
  return s;
}
// bouncing dot (the "period" accent): falls in, bounces twice with squash, settles
function dotBounce(cx,y,r,t0,lt,col=C.coral){
  if(lt<t0) return ''; const q=lt-t0;
  const T=[.32,.22,.14], H=[320,90,24]; let tt=q, h=0, seg=0;
  if(q<T[0]) h=H[0]*(1-Math.pow(q/T[0],2)); else {tt=q-T[0]; for(seg=1;seg<3&&tt>T[seg];seg++) tt-=T[seg]; if(seg<3){const u=tt/T[seg]; h=H[seg]*4*u*(1-u);}}
  const near=h<8&&seg<3, sq=near?1-(8-h)/8*.35:1;
  return `<ellipse cx="${cx}" cy="${y-r*sq-h}" rx="${r/sq}" ry="${r*sq}" fill="${col}"/>`;
}
// 2. word effects; each returns SVG for the word at local time lt (starts at t0)
function wordFX(kind,x,y,str,t0,lt,{fs=110,cls='T6',col=C.ink,col2=C.blue,id='w'}={}){
  if(lt<t0) return '';
  const q=lt-t0, P=tmSyll(str), W=P.map(p=>tmW(p,fs)), tot=W.reduce((a,b)=>a+b,0);
  const T=(px,py,c,extra='',txt=str)=>`<text class="${cls}" x="${px}" y="${py}" font-size="${fs}" fill="${c}" ${extra}>${esc(txt)}</text>`;
  if(kind=='stretch'){ // elastic: stretched wide + horizontal blur, springs back
    const sx=1+1.3*Math.exp(-q*7)*Math.cos(q*16), b=Math.max(0,1-q*3)*18;
    return (b>.3?`<filter id="${id}" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="${b} 0"/></filter>`:'')+
      `<g transform="translate(${x} 0) scale(${Math.max(.2,sx)} 1) translate(${-x} 0)" ${b>.3?`filter="url(#${id})"`:''}>${T(x,y,col2)}</g>`;}
  if(kind=='spin'){ // each piece flips in around its vertical axis (rotateY 450 deg)
    let cx=x, s=''; P.forEach((p,i)=>{const u=eo(pr(q,i*.07,i*.07+.6)), a=(1-u)*450*Math.PI/180, c=Math.cos(a);
      if(q>=i*.07) s+=`<g transform="translate(${cx+W[i]/2} 0) scale(${Math.abs(c)<.04?.04:c} 1) translate(${-(cx+W[i]/2)} 0)">${T(cx,y,c<0?col2:col,'',p)}</g>`; cx+=W[i];});
    return s;}
  if(kind=='bounce'){ // pieces fall with gravity and bounce, ghost trails behind
    let cx=x, s=''; P.forEach((p,i)=>{const ts=i*.06; if(q>=ts){
      const hAt=v=>{if(v<0) return 900; const T0=.3; if(v<T0) return 600*(1-Math.pow(v/T0,2)); v-=T0; if(v<.24){const u=v/.24;return 120*4*u*(1-u);} v-=.24; if(v<.14){const u=v/.14;return 30*4*u*(1-u);} return 0;};
      [.09,.06,.03].forEach((g,j)=>{const hh=hAt(q-ts-g); if(hh>20&&hh<900) s+=T(cx,y-hh,col,`opacity="${.12+j*.06}"`,p);});
      s+=T(cx,y-hAt(q-ts),col,'',p);} cx+=W[i];});
    return s;}
  if(kind=='snap'){ // no ease: just there, with red guides that fade
    const g=1-pr(q,.5,.9), top=y-fs*.78, bot=y+fs*.12, R=C.coral;
    let s=T(x,y,col);
    if(g>0) s+=`<g opacity="${g}" stroke="${R}" stroke-width="2"><line x1="${x-60}" y1="${top}" x2="${x+tot+60}" y2="${top}"/><line x1="${x-60}" y1="${bot}" x2="${x+tot+60}" y2="${bot}"/>
      <line x1="${x}" y1="${top-50}" x2="${x}" y2="${bot+50}"/><line x1="${x+tot}" y1="${top-50}" x2="${x+tot}" y2="${bot+50}"/></g>
      <g opacity="${g}" fill="#fff" stroke="${R}" stroke-width="3">${[[x,top],[x+tot,top],[x,bot],[x+tot,bot],[x+tot/2,top],[x+tot/2,bot]].map(([a,b])=>`<rect x="${a-7}" y="${b-7}" width="14" height="14"/>`).join('')}</g>`;
    return s;}
  return '';
}
// 3. handwritten annotation: the note writes on, then a curved arrow draws from the note to the target
function annotate(nx,ny,tx,ty,text,t0,lt,{fs=44,col=C.blue,bend=.35,id='an'}={}){
  if(lt<t0) return '';
  const g=tmGraph(text), n=Math.min(g.length,Math.floor((lt-t0)*28)), w=tmW(text,fs,600,"'Caveat',cursive");
  const sx=nx+w*.5, sy=ty<ny?ny-fs*.85:ny+14, mx=(sx+tx)/2, my=(sy+ty)/2, dx=tx-sx, dy=ty-sy, cx=mx-dy*bend, cy=my+dx*bend;
  const a=eio(pr(lt,t0+g.length/28,t0+g.length/28+.4)), L=Math.hypot(dx,dy)*1.25+40;
  let s=`<text class="CV" x="${nx}" y="${ny}" font-size="${fs}" fill="${col}">${esc(g.slice(0,n).join(''))}</text>`;
  if(a>0){s+=`<path d="M${sx} ${sy} Q${cx} ${cy} ${tx} ${ty}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${L*a} ${L}"/>`;
    if(a>=1){const ang=Math.atan2(ty-cy,tx-cx); const h=(d)=>`${tx-Math.cos(ang+d)*22},${ty-Math.sin(ang+d)*22}`;
      s+=`<polyline points="${h(.45)} ${tx},${ty} ${h(-.45)}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;}}
  return s;
}
