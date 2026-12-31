// The journey on the map. Everything is a function of one clock, so the page, the scrubber and the video draw the same film.
import { lat, lon, LAST } from './climate.js';
import { crayon, HAND } from './crayon.js';
import { WORLDS, flower } from './worlds.js';
export let world = WORLDS.none; let cloth = null;
export const C = { ...world.C };
export const FONT = 'Alexandria,"Segoe UI",Tahoma,sans-serif';
const rad = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = x => (x = clamp(x), x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
export const merc = y => Math.log(Math.tan(Math.PI / 4 + clamp(y, -78, 82) * rad / 2)) / rad;
let rings = [];
export function setLand(land) {
  rings = land.map(r => {
    const p = new Path2D(); let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (let i = 0; i < r.length; i += 2) { const x = r[i], y = merc(r[i + 1]); i ? p.lineTo(x, y) : p.moveTo(x, y); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
    p.closePath(); return { p, a, b, c, d };
  });
}
const REST = 75, HOP = 850;                    // milliseconds for a year at rest, and for a year with a move in it
export const TAIL = 1100;
// Turns a path into a film: a clock in ms, and the year and sun position at any moment.
export function plan(D, m, path) {
  const first = path.first, segs = []; let t = 500;
  const pos = i => { let x = lon(D, i); const h = lon(D, m.home); if (x - h > 180) x -= 360; if (h - x > 180) x += 360; return [x, merc(lat(D, i))]; };
  const S = path.stops.map(s => ({ ...s, at: pos(s.town) }));
  for (let y = first; y < LAST; y++) { const k = S.findIndex((s, i) => i && s.from === y + 1); segs.push({ y, t, dur: k > 0 ? HOP : REST, k }); t += k > 0 ? HOP : REST; }
  const f = { D, m, path, stops: S, end: t, total: t + TAIL, hx: S[0].at[0], hy: S[0].at[1] };
  f.year = ms => { if (ms >= t) return LAST; const s = segs.findLast(s => s.t <= ms); return s ? s.y + clamp((ms - s.t) / s.dur) : first; };
  f.when = y => { if (y >= LAST) return t; const s = segs[Math.floor(y - first)]; return s ? s.t + (y - s.y) * s.dur : 0; };
  f.sun = ms => {                               // {leg, p}: moving from stop leg-1 to stop leg, or resting on stop leg
    const s = segs.findLast(s => s.t <= ms); if (s?.k > 0 && ms < s.t + s.dur) return { leg: s.k, p: ease((ms - s.t) / s.dur), since: 1e9 };
    const y = f.year(ms); let leg = 0; S.forEach((q, i) => { if (q.from <= y + 1e-6 && i) leg = i; }); return { leg, p: 1, since: leg ? ms - f.when(S[leg].from) : 1e9 };
  };
  const X = S.map(s => s.at[0]), Y = S.map(s => s.at[1]); f.box = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
  return f;
}
// Cameras: centre in map degrees and pixels per degree.
export const frame = (f, w, h) => { const [a, b, c, d] = f.box; return { x: (a + b) / 2, y: (c + d) / 2, k: Math.min(w / Math.max((b - a) * 1.75, 6), h / Math.max((d - c) * 1.9, 5.2)) }; };
export const close = (f, w) => ({ x: f.hx, y: f.hy, k: w / 2.4 });
export const globe = (w, h) => ({ x: 10, y: 22, k: Math.max(w / 360, h / 215) });
export function glide(a, b, u) { // zooms out a little on the way when the two are far apart
  if (!a || u >= 1) return b; u = ease(u); let dx = b.x - a.x; if (dx > 180) dx -= 360; if (dx < -180) dx += 360;
  const far = Math.hypot(dx, b.y - a.y) * Math.min(a.k, b.k) / 600, k = Math.exp(Math.log(a.k) * (1 - u) + Math.log(b.k) * u) / (1 + Math.min(far, 5) * Math.sin(Math.PI * u) * .7);
  return { x: b.x - dx * (1 - u), y: a.y + (b.y - a.y) * u, k };
}
const mix = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, '0')).join('');
let TINT; export function dress(id) { world = WORLDS[id] || WORLDS.none; Object.assign(C, world.C); cloth = world.cloth?.() ?? null; const [a, b, c] = world.tint; TINT = Array.from({ length: 9 }, (_, i) => i < 5 ? mix(a, b, i / 4) : mix(b, c, (i - 4) / 4)); }
dress('none');

export function sunShape(cx, x, y, r, turn, line = r / 7) {
  cx.save(); cx.translate(x, y); cx.rotate(turn); cx.beginPath();
  for (let a = 0; a < 24; a++) { const q = a % 2 ? r * .8 : r * 1.25, g = a / 24 * Math.PI * 2; cx.lineTo(Math.cos(g) * q, Math.sin(g) * q); }
  cx.closePath(); cx.lineJoin = 'round'; cx.strokeStyle = C.deep; cx.lineWidth = line; cx.stroke(); cx.fillStyle = C.sun; cx.fill(); cx.restore();
}
/* o: cam, ms, name(i), rtl, S (scale), pad {l,r,t,b} kept clear of labels; the camera centres on what is left */
export function draw(cx, W, H, f, o) {
  const { D, m, path } = f, { cam, ms, S = 1 } = o, pad = { l: 0, r: 0, t: 0, b: 0, ...o.pad }, ox = (pad.l + W - pad.r) / 2, oy = (pad.t + H - pad.b) / 2, k = cam.k, base = cx.getTransform();
  const X = x => ox + (x - cam.x) * k, Y = y => oy - (y - cam.y) * k, year = f.year(ms), wide = k < 9 * S;
  cx.fillStyle = C.sky; cx.fillRect(0, 0, W, H);
  const seen = []; for (const off of [-360, 0, 360]) for (const r of rings) if (X(r.b + off) > -20 && X(r.a + off) < W + 20 && Y(r.d) < H + 20 && Y(r.c) > -20 && (r.b - r.a) * k > .8) seen.push([r, off]);
  const place = off => { cx.setTransform(base); cx.translate(ox + (off - cam.x) * k, oy + cam.y * k); cx.scale(k, -k); };
  cx.lineJoin = 'round'; cx.strokeStyle = C.shoal; cx.fillStyle = C.land;
  for (const [r, off] of seen) { place(off); cx.lineWidth = (wide ? 5 : 16) * S / k; cx.stroke(r.p); }
  for (const [r, off] of seen) { place(off); cx.fill(r.p); }
  if (cloth) { const p = cx.createPattern(cloth, 'repeat'), z = (wide ? .5 : 1) * S / k; p.setTransform(new DOMMatrix([z, 0, 0, z, 0, 0])); cx.fillStyle = p; for (const [r, off] of seen) { place(off); cx.fill(r.p); } }
  if (world.coast) { const [col, w, dash] = world.coast; cx.strokeStyle = col; cx.lineWidth = w * S * (wide ? .5 : 1) / k; cx.lineCap = 'round'; if (dash && !wide) cx.setLineDash(dash.map(v => v * S / k)); for (const [r, off] of seen) { place(off); cx.stroke(r.p); } cx.setLineDash([]); }
  cx.setTransform(base);
  // every town, brighter the closer its weather in this year is to that childhood
  const yi = Math.min(Math.floor(year), LAST), u = year - yi, A = path.years[yi - path.first], B = path.years[Math.min(yi + 1, LAST) - path.first], lay = TINT.map(() => []);
  const rr = Math.max((wide ? 1.1 : 2.6) * S, Math.min(8 * S, k / 15)), x0 = cam.x - ox / k - .5, x1 = cam.x + (W - ox) / k + .5;
  for (let j = 0; j < D.n; j++) {
    let lo = D.lon[j] / 100; if (lo < x0) lo += 360; if (lo > x1) lo -= 360; if (lo < x0) continue;
    const y = Y(D.my[j]); if (y < -9 || y > H + 9) continue; const s = A[j] * (1 - u) + B[j] * u; lay[Math.round(s / 255 * 8)].push(X(lo), y);
  }
  lay.forEach((L, n) => {
    if (!L.length) return; const r = rr * (.5 + n / 8 * .85); cx.fillStyle = TINT[n]; cx.beginPath();
    if (r < 1.6 * S) for (let i = 0; i < L.length; i += 2) cx.rect(L[i] - r, L[i + 1] - r, 2 * r, 2 * r); else for (let i = 0; i < L.length; i += 2) { cx.moveTo(L[i] + r, L[i + 1]); cx.arc(L[i], L[i + 1], r, 0, 7); }
    if (n === 8 && r > 3) { cx.strokeStyle = C.deep; cx.lineWidth = r / 3.5; cx.stroke(); } cx.fill();
  });
  // the trail and the sun
  const P = f.stops.map(s => [X(s.at[0]), Y(s.at[1])]), { leg, p, since } = f.sun(ms), R = 21 * S;
  const on = (i, u) => { const [a, b] = P[i - 1], [c, d] = P[i], q = [(a + c) / 2 + (d - b) * .22, (b + d) / 2 - (c - a) * .22], v = 1 - u; return [v * v * a + 2 * u * v * q[0] + u * u * c, v * v * b + 2 * u * v * q[1] + u * u * d]; };
  const c = crayon(cx, S, o.turn == null && ms >= f.total ? 0 : Math.floor(ms / 190) % 3); // the way there is drawn by hand
  for (let i = 1; i <= leg; i++) { const e = i === leg ? p : 1, Q = [P[i - 1]]; for (let u = .05; u < e; u += .05) Q.push(on(i, u)); Q.push(on(i, e)); world.trail(cx, c, Q, S, C); }
  for (let i = 1; i < leg; i++) if (world.bloom) flower(cx, ...P[i], 9 * S); else { cx.beginPath(); cx.arc(...P[i], 5.5 * S, 0, 7); cx.fillStyle = C.sun; cx.lineWidth = 2.5 * S; cx.fill(); cx.stroke(); }
  const [sx, sy] = leg ? on(leg, p) : P[0], lift = leg && p < 1 ? Math.sin(Math.PI * p) : 0, pop = since < 500 ? Math.sin(since / 500 * Math.PI) * .22 : 0, born = clamp(ms / 450 + (ms < 0 ? 0 : .001));
  if (since < 900 && !(world.burst && leg === f.stops.length - 1)) { const u = since / 900; cx.beginPath(); cx.arc(sx, sy, R * (1.2 + u * 3.4), 0, 7); cx.strokeStyle = C.sun; cx.globalAlpha = 1 - u; cx.lineWidth = 9 * S * (1 - u) + 1; cx.stroke(); cx.globalAlpha = 1; }
  if (lift > .02) { cx.beginPath(); cx.ellipse(sx, sy + R * .5 + (world.burst ? 0 : lift * 16 * S), R * .9, R * .32, 0, 0, 7); cx.fillStyle = '#0c2a4d26'; cx.fill(); }
  if (born > 0) world.mark(cx, c, sx, sy - (lift ? world.hop(p) : 0) * S, { r: R * (1 + lift * .3 + pop) * ease(born), ms, turn: o.turn, lift, dx: leg ? P[leg][0] - P[leg - 1][0] : 1 }, S, C);
  if (leg) { cx.fillStyle = C.home; cx.strokeStyle = '#fff'; cx.lineWidth = 3 * S; cx.beginPath(); cx.arc(...P[0], 9 * S, 0, 7); cx.stroke(); cx.fill(); }
  const party = () => { if (world.burst && leg && leg === f.stops.length - 1 && since < 1080) { cx.save(); world.burst(cx, sx, sy, since / 1080, S, C, o.goal || '', o.rtl); cx.restore(); } };
  // labels
  const used = (o.keep || []).map(b => [...b]); cx.textBaseline = 'middle'; cx.direction = o.rtl ? 'rtl' : 'ltr';
  const put = (s, x, y, size, w, gap, order = [[1, 0], [-1, 0], [0, 1], [0, -1]]) => {
    cx.font = `${w} ${size}px ${w > 400 ? HAND : FONT}`; const tw = cx.measureText(s).width;
    for (const [dx, dy] of order) {
      const l = dx ? (dx > 0 ? x + gap : x - gap - tw) : x - tw / 2, tp = y + dy * (gap + size * .5) - size * .7, b = [l - 5, tp, l + tw + 5, tp + size * 1.4];
      if (b[0] < pad.l + 4 || b[2] > W - pad.r - 4 || b[1] < pad.t + 4 || b[3] > H - pad.b - 4 || used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1])) continue;
      used.push(b); cx.textAlign = 'left'; cx.strokeStyle = C.halo; cx.lineWidth = size / 3.2; cx.fillStyle = C.label; cx.strokeText(s, l, tp + size * .7); cx.fillText(s, l, tp + size * .7); return true;
    }
  };
  used.push([P[0][0] - 12 * S, P[0][1] - 12 * S, P[0][0] + 12 * S, P[0][1] + 12 * S], [sx - R, sy - R, sx + R, sy + R]);
  const last = f.stops.length - 1, arrived = last > 0 && leg === last && p === 1, go = P[Math.max(1, leg)] || [P[0][0] - 1, P[0][1]];
  if (arrived) put(o.name(m.best), ...P[last], 25 * S, 700, R * 1.55 + 5 * S);
  put(o.name(m.home), ...P[0], 20 * S, 700, leg ? 17 * S : R * 1.55 + 5 * S, [[go[0] > P[0][0] ? -1 : 1, 0], [0, go[1] > P[0][1] ? -1 : 1], [0, go[1] > P[0][1] ? 1 : -1], [go[0] > P[0][0] ? 1 : -1, 0]]);
  if (leg && !arrived && p === 1) put(o.name(f.stops[leg].town), sx, sy, 17 * S, 700, R * 1.55 + 4 * S);
  if (arrived && !wide && since > 350) { cx.globalAlpha = clamp((since - 350) / 400); for (let j = 0, n = 0; j < D.n && n < 7; j++) { // sorted by population
    if (j === m.home || j === m.best) continue; let lo = D.lon[j] / 100; if (lo < x0) lo += 360; if (lo > x1) lo -= 360; const x = X(lo), y = Y(D.my[j]);
    if (x < pad.l + 30 || x > W - pad.r - 30 || y < pad.t + 20 || y > H - pad.b - 20 || used.some(u => Math.abs((u[0] + u[2]) / 2 - x) < 105 * S && Math.abs((u[1] + u[3]) / 2 - y) < 52 * S)) continue;
    if (put(o.name(j), x, y, 13.5 * S, 400, 8 * S)) n++;
  } cx.globalAlpha = 1; }
  party();
}
