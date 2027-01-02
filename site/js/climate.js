// The data and the matching. No page code here, so it also runs in Node (see pipeline/check_path.mjs).
export const LAST = 2016, FIRST_BORN = 1945;                      // "today" is the ten years that start here
const rad = Math.PI / 180;
const un = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };

export function unpack(d) {
  for (const [k, A] of [['lat', Int16Array], ['lon', Int16Array], ['alt', Int16Array], ['temp', Int16Array], ['rain', Uint16Array], ['sd', Uint8Array], ['dT', Int8Array], ['rR', Uint8Array]]) d[k] = un(d[k], A);
  return ready(d);
}
function ready(d) {
  d.n = d.towns.length;
  d.root = Float32Array.from(d.rain, v => Math.sqrt(v / 10));
  return d;
}
// data.bin, already unzipped: the same numbers as data.json in a smaller order. pipeline/pack.py explains it.
export function decode(buf) {
  const u = new Uint8Array(buf), h = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + h))), n = H.n, d = { eras: H.eras, now: H.now, towns: [] }; let p = 4 + h;
  const o = new Uint16Array(n); for (let i = 0; i < n; i++) o[i] = u[p + i] | u[p + n + i] << 8; p += 2 * n;
  const [a, b, c, e, f] = H.towns; for (let i = 0; i < n; i++) d.towns[o[i]] = [a[i], b[i], c[i], e[i], f[i]];
  for (const [k, type, m] of H.parts) {
    const wide = type === 'i2' || type === 'u2', len = n * m, A = { i2: Int16Array, u2: Uint16Array, i1: Int8Array, u1: Uint8Array }[type], out = d[k] = new A(len), step = H.era[k] || 0;
    for (let j = 0, q = p; j < m; j++) for (let i = 0, v = 0; i < n; i++, q++) { const z = wide ? u[q] | u[q + len] << 8 : u[q]; v += z & 1 ? -(z >> 1) - 1 : z >> 1; const at = o[i] * m + j; out[at] = step && j >= step ? v + out[at - step] : v; }
    p += wide ? 2 * len : len;
  }
  return ready(d);
}
export const lat = (D, i) => D.lat[i] / 100, lon = (D, i) => D.lon[i] / 100;
export const km = (D, a, b) => 12742 * Math.asin(Math.sqrt(Math.sin((lat(D, a) - lat(D, b)) * rad / 2) ** 2 + Math.cos(lat(D, a) * rad) * Math.cos(lat(D, b) * rad) * Math.sin((lon(D, a) - lon(D, b)) * rad / 2) ** 2));

// Which two stored decades a ten-year window sits between. The last slot is today, where nothing has changed.
function slot(D, start) {
  const E = D.eras, n = E.length;
  if (start >= LAST) return [n - 1, 1];
  if (start >= E[n - 1]) return [n - 1, (start - E[n - 1]) / (LAST - E[n - 1])];
  const e = Math.max(0, (start - E[0]) / 5); return [Math.floor(e), e % 1];
}
// Weather of town i in the ten years from `start`: 4 seasons, winter first, each [high, low, rain mm].
export function weather(D, i, start = LAST) {
  const n = D.eras.length, [e, w] = slot(D, start), last = e === n - 1, o = [];
  for (let s = 0; s < 4; s++) {
    const b = (i * n + e) * 8 + s * 2, q = (i * n + e) * 4 + s;
    const g = v => (D.dT[b + v] * (1 - w) + (last ? 0 : D.dT[b + 8 + v] * w)) / 20, r = (D.rR[q] * (1 - w) + (last ? 100 : D.rR[q + 4]) * w) / 100;
    o.push([D.temp[i * 8 + s * 2] / 100 + g(0), D.temp[i * 8 + s * 2 + 1] / 100 + g(1), D.rain[i * 4 + s] / 10 * r]);
  }
  return o;
}
export const mean = w => w.reduce((a, s) => a + s[0] + s[1], 0) / 8;

const near = new Map();                         // distances from the last few homes
function dist(D, i) {
  if (!near.has(i)) { if (near.size > 4) near.clear(); near.set(i, Float32Array.from({ length: D.n }, (_, j) => km(D, i, j))); }
  return near.get(i);
}
// How far every town's weather in the ten years from `at` is from the childhood `then` of town i,
// in units of town i's own year-to-year swings. min and limit define what counts as a good match.
export function field(D, i, then, at = LAST) {
  const n = D.eras.length, [e, w] = slot(D, at), last = e === n - 1, today = last && w === 1, v = [], sd = [], d = new Float32Array(D.n), K = dist(D, i);
  for (let s = 0; s < 4; s++) { v.push(then[s][0], then[s][1], Math.sqrt(then[s][2])); for (let k = 0; k < 3; k++) sd.push(40 / D.sd[i * 12 + s * 3 + k]); }
  let min = 1e9;
  for (let j = 0; j < D.n; j++) {
    let q = 0;
    for (let s = 0; s < 4; s++) {
      let hi = D.temp[j * 8 + s * 2] / 100, lo = D.temp[j * 8 + s * 2 + 1] / 100, r = D.root[j * 4 + s];
      if (!today) {
        const b = (j * n + e) * 8 + s * 2, c = (j * n + e) * 4 + s;
        hi += (D.dT[b] * (1 - w) + (last ? 0 : D.dT[b + 8] * w)) / 20; lo += (D.dT[b + 1] * (1 - w) + (last ? 0 : D.dT[b + 9] * w)) / 20;
        r *= Math.sqrt((D.rR[c] * (1 - w) + (last ? 100 : D.rR[c + 4]) * w) / 100);
      }
      q += ((hi - v[s * 3]) * sd[s * 3]) ** 2 + ((lo - v[s * 3 + 1]) * sd[s * 3 + 1]) ** 2 + ((r - v[s * 3 + 2]) * sd[s * 3 + 2]) ** 2;
    }
    d[j] = Math.sqrt(q / 12);
    if (d[j] < min && (j === i || K[j] > 20)) min = d[j];
  }
  return { d, min, limit: Math.max(min * 1.25, .35) };
}
function nearest(D, i, f) {
  const K = dist(D, i); let b = i, k = 1e9;
  if (f.d[i] > f.limit) for (let j = 0; j < D.n; j++) if (f.d[j] <= f.limit && K[j] > 20 && K[j] < k) { k = K[j]; b = j; }
  return b;
}
// Where the childhood weather of town i, born in `born`, is today.
export function match(D, i, born) {
  const then = weather(D, i, born + 5), f = field(D, i, then), best = nearest(D, i, f);
  return { home: i, born, then, ...f, best, km: best === i ? 0 : km(D, i, best), stay: best === i, none: best !== i && f.min > 1.15 };
}
// The way there. Walks back from today one year at a time: stay in the same town while it still matches,
// otherwise take the match that keeps the route shortest, and stop at home as soon as home matches again.
// Yields after every year so the page can keep moving. Returns stops [{town, from}] and shade per year.
function between(D, home, cur, f) {
  const K = dist(D, home); let b = home, k = 1e9;
  for (let j = 0; j < D.n; j++) if (f.d[j] <= f.limit && K[j] > 20 && K[j] < k) { const x = K[j] + km(D, j, cur); if (x < k) { k = x; b = j; } }
  return b;
}
export function* path(D, m) {
  const first = Math.min(m.born + 5, LAST), years = [], stops = []; let cur = m.best;
  for (let y = LAST; y >= first; y--) {
    const f = y === LAST ? m : field(D, m.home, m.then, y), shade = new Uint8Array(D.n);
    for (let j = 0; j < D.n; j++) { const q = f.d[j] / f.limit; shade[j] = q <= 1 ? 255 : q >= 2.4 ? 0 : 230 * (2.4 - q) / 1.4; }
    years[y - first] = shade;
    if (cur !== m.home) { if (f.d[m.home] <= f.limit) cur = m.home; else if (f.d[cur] > f.limit) cur = between(D, m.home, cur, f); }
    if (stops[0]?.town === cur) stops[0].from = y; else stops.unshift({ town: cur, from: y });
    yield y;
  }
  if (stops[0].town !== m.home) stops.unshift({ town: m.home, from: first });
  return { first, years, stops, left: stops.length > 1 ? stops[1].from : null };
}
