// Word cues for a reel: load <script src="words.js"></script> (made by tools/words.py) before this file.
// wt(i)          start time (s) of word i (index from word_index.txt)
// wte(i)         end time of word i
// wtw('word',n)  start time of the n-th (1-based) word that starts with 'word' (punctuation ignored), e.g. wtw('സെൻഡ്')
// Times are estimates (+-0.2 s): land a big moment on wt(i), not a frame before it.
const WORDS = window.WORDS || [];
const wt = i => (WORDS[Math.max(0, Math.min(WORDS.length - 1, i))] || [0])[0];
const wte = i => (WORDS[Math.max(0, Math.min(WORDS.length - 1, i))] || [0, 0])[1];
const wClean = s => s.replace(/[.,!?:;"'()]/g, '');
function wtw(word, n = 1) {
  const w = wClean(word); let k = 0;
  for (const [s, , x] of WORDS) if (wClean(x).startsWith(w) && ++k === n) return s;
  console.warn('wtw: no word', word, n); return 0;
}
