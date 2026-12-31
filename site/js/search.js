// Forgiving town search: accents, spaces, hyphens, the Arabic article, "province of" and small typos do not matter.
export const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0655\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىی]/g, 'ي').replace(/ک/g, 'ك').replace(/['’`ʻ-]/g, ' ').replace(/\s+/g, ' ').trim();
const PRE = /^(ولايه|مدينه|بلديه|محافظه|دايره|wilaya|province|city|ville|ciudad|provincia)( (of|de|d|du|di))? /;
// "#" starts a whole name, "|" starts at a later word; spaces are dropped
function keys(town) {
  const o = new Set();
  for (const n of town.slice(0, 3)) { const w = norm(n).split(' ').filter(Boolean); for (const v of [w, w.map(x => x.length > 4 ? x.replace(/^ال/, '') : x)]) v.forEach((_, i) => o.add((i ? '|' : '#') + v.slice(i).join(''))); }
  return [...o].join('');
}
function near(a, b, max) { // edit distance, giving up past max
  if (Math.abs(a.length - b.length) > max) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (Math.min(...c) > max) return 9; p = c; }
  return p[b.length];
}
export function index(towns) { return towns.map(keys); }
export function find(K, text, max = 8) { // towns are sorted by population
  const n = norm(text), full = n.replace(/ /g, ''), q = n.replace(PRE, '').replace(/ /g, ''); if (!full) return [];
  const a = [], b = []; for (let i = 0; i < K.length && a.length < max; i++) { if (K[i].includes('#' + full) || K[i].includes('#' + q)) a.push(i); else if (b.length < max && K[i].includes('|' + q)) b.push(i); }
  const hits = a.concat(b).slice(0, max); if (hits.length || q.length < 4) return hits;
  const lim = q.length > 7 ? 2 : 1, c = []; K.forEach((k, i) => { let d = 9; for (const s of k.split(/[#|]/)) if (s) d = Math.min(d, near(q, s, lim)); if (d <= lim) c.push([d, i]); });
  return c.sort((x, y) => x[0] - y[0] || x[1] - y[1]).slice(0, max).map(x => x[1]);
}
