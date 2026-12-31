// The childhood view of the window: the same seasonal averages, drawn the way a child would, in wax crayon.
// Lines wobble a little differently on every redraw, and everything can be drawn stroke by stroke.
export const HAND = '"Playpen Sans Arabic",Alexandria,"Segoe Print",Tahoma,sans-serif';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), TAU = Math.PI * 2;
const rnd = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/* wax: colour that skips over the grain of the paper */
let grain = null; const waxes = new WeakMap();
function wax(cx, color) {
  if (!grain) {
    grain = document.createElement('canvas'); grain.width = grain.height = 220; const g = grain.getContext('2d'), im = g.createImageData(220, 220);
    for (let y = 0; y < 220; y++) for (let x = 0; x < 220; x++) { const c = rnd((x >> 1) + (y >> 1) * 113, 1), f = rnd(x + y * 223, 2), i = (y * 220 + x) * 4; im.data[i + 3] = c < .2 ? 50 + f * 70 : 165 + f * 90; }
    g.putImageData(im, 0, 0);
  }
  if (!waxes.has(cx)) waxes.set(cx, {}); const W = waxes.get(cx);
  if (!W[color]) { const c = document.createElement('canvas'); c.width = c.height = 220; const g = c.getContext('2d'); g.drawImage(grain, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, 220, 220); W[color] = cx.createPattern(c, 'repeat'); }
  return W[color];
}
/* a crayon in the hand: amp is how much it shakes, seed which shake, e how much of the stroke is drawn so far */
export function crayon(cx, s, seed) {
  let n = 0;
  const c = {
    e: 1,
    line(pts, color, w = 5, amp = 1.5) {
      if (c.e <= 0) return; const id = ++n, step = 13 * s, P = [];
      for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [x, y] = pts[i + 1], k = Math.max(1, Math.round(Math.hypot(x - a, y - b) / step)); for (let j = i ? 1 : 0; j <= k; j++) P.push([a + (x - a) * j / k, b + (y - b) * j / k]); }
      const m = Math.max(2, Math.ceil(P.length * Math.min(1, c.e))), q = (i, o) => (rnd(id * 57 + i, o) - .5) * 2 * amp * s + (rnd(id * 57 + i, o + seed + 3) - .5) * amp * s; // mostly the same hand, slightly alive
      cx.strokeStyle = wax(cx, color); cx.lineWidth = w * s; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath();
      for (let i = 0; i < m; i++) { const x = P[i][0] + q(i, 1), y = P[i][1] + q(i, 2); if (!i) cx.moveTo(x, y); else { const l = P[i - 1], a = l[0] + q(i - 1, 1), b = l[1] + q(i - 1, 2); cx.quadraticCurveTo(a, b, (a + x) / 2, (b + y) / 2); if (i === m - 1) cx.lineTo(x, y); } }
      cx.stroke();
    },
    // colours a shape in with one hurried zigzag that does not quite respect the outline
    fill(poly, color, { gap = 7, tilt = -.5, w = 6.5, over = 4 } = {}) {
      if (c.e <= 0) return; const C = Math.cos(tilt), S = Math.sin(tilt), R = poly.map(([x, y]) => [x * C + y * S, -x * S + y * C]), id = ++n; let lo = 1e9, hi = -1e9; for (const p of R) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
      const runs = []; let k = 0;
      for (let y = lo + gap * s * .4; y < hi; y += gap * s, k++) {
        const X = []; for (let i = 0; i < R.length; i++) { const [a, b] = R[i], [x, z] = R[(i + 1) % R.length]; if ((b <= y) !== (z <= y)) X.push(a + (y - b) / (z - b) * (x - a)); } X.sort((a, b) => a - b);
        for (let i = 0; i + 1 < X.length; i += 2) { const j = o => (rnd(id * 31 + k, o) - .35) * over * s + (rnd(id * 31 + k, o + seed + 5) - .5) * 1.6 * s, A = [X[i] - j(7 + i), y], B = [X[i + 1] + j(8 + i), y + gap * s * .45]; (runs[i / 2] ||= []).push(...(k % 2 ? [B, A] : [A, B])); }
      }
      cx.strokeStyle = wax(cx, color); cx.lineWidth = w * s; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath();
      for (const r of runs) if (r) { const m = Math.ceil(r.length * Math.min(1, c.e)); let last = null; for (let i = 0; i < m; i++) { const [a, b] = r[i], x = a * C - b * S, y = a * S + b * C; last && Math.abs(b - last) < gap * s * 2.5 ? cx.lineTo(x, y) : cx.moveTo(x, y); last = b; } }
      cx.stroke();
    }
  };
  return c;
}
export const ring = (x, y, r, k = 1, from = 0, n = 18) => Array.from({ length: n + 2 }, (_, i) => { const a = from + i / n * TAU; return [x + Math.cos(a) * r, y + Math.sin(a) * r * k]; });
export function sun(c, x, y, r, { turn = 0, face = false, ray = '#ff9d1c', rays = 12, w = 5 } = {}) {
  c.fill(ring(x, y, r).slice(0, 18), '#ffcb1f', { gap: 5.5, w: 6.5, over: 3 }); c.line(ring(x, y, r, 1, -1), ray, w);
  for (let i = 0; i < rays; i++) { const a = turn + i / rays * TAU, l = i % 2 ? 1.62 : 1.85; c.line([[x + Math.cos(a) * r * 1.28, y + Math.sin(a) * r * 1.28], [x + Math.cos(a) * r * l, y + Math.sin(a) * r * l]], ray, w, 1); }
  if (face) { for (const d of [-.32, .32]) c.line([[x + d * r, y - .22 * r], [x + d * r, y - .04 * r]], '#7a4a17', w * .85, .5); c.line([[-.42, .2], [-.22, .4], [0, .46], [.22, .4], [.42, .2]].map(([a, b]) => [x + a * r, y + b * r]), '#7a4a17', w * .85, .8); }
}

/* o: ms (shake), base and sky (0..1, how much of the place and of its weather is drawn), rtl, me (the word), who labels the child */
export function drawing(cx, W, H, w, season, o) {
  const [hi, lo, mm] = w[season], t = (hi + lo) / 2, year = w.reduce((a, q) => a + q[2], 0), mean = w.reduce((a, q) => a + q[0] + q[1], 0) / 8, cold = Math.min(...w.map(q => q[1]));
  const s = Math.min(H / 470, W / 620, 1.7), snow = t < 2, palm = mean > 19, wet = mm >= 110 && !snow, c = crayon(cx, s, Math.floor(o.ms / 190) % 3), base = o.base ?? 1, sky = o.sky ?? 1;
  const B = (a, b) => c.e = clamp((base - a) / (b - a)), K = (a, b) => c.e = Math.min(clamp((sky - a) / (b - a)), base > .3 ? 1 : 0);
  cx.save(); cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); if (o.rtl) { cx.translate(W, 0); cx.scale(-1, 1); } cx.globalCompositeOperation = 'multiply';
  const gy = H * .86, G = x => gy - Math.sin(x / W * 5 + .6) * 13 * s, wide = W > 760 * s, X = wide ? W * .3 : W * .25;
  // the sky is a band of blue along the top, as every child knows
  K(0, .45); const deep = (.2 - Math.min(.1, mm / 3000)) * H; const edge = W - 185 * s; c.fill([[-20, -20], [edge + 26 * s, -20], [edge, deep * .8], [W * .5, deep], [W * .3, deep * .8], [-20, deep * 1.1]], snow || wet ? '#a9b8cc' : t > 27 ? '#6fc4ee' : '#58aeea', { gap: 13, w: 10, tilt: .08, over: 0 });
  // the ground: greener the more it rains in a year, white when it snows
  B(0, .3); const lush = year > 600 ? '#57b354' : year > 300 ? '#9cbf4a' : '#e6b04f', land = []; for (let x = -20; x <= W + 20; x += 40) land.push([x, G(x)]);
  c.fill([...land, [W + 20, H + 20], [-20, H + 20]], snow ? '#c9dcef' : lush, { gap: 11, w: 9, tilt: -.16, over: 0 }); c.line(land, snow ? '#9db9d8' : year > 600 ? '#2f8a3c' : year > 300 ? '#7c9a2f' : '#c98a2b', 6);
  // the house
  const y = G(X) + 4 * s, u = s * 1.12, at = L => L.map(([a, b]) => [X + a * u, y + b * u]);
  B(.25, .42); c.line(at([[-62, 0], [-60, -78], [61, -80], [62, 0], [-62, 0]]), '#23407a', 5.5); B(.4, .56); c.line(at([[-80, -74], [2, -134], [80, -78], [-80, -74]]), '#c22c22', 6); c.fill(at([[-74, -78], [2, -130], [74, -80]]), snow ? '#e9b9b5' : '#e5463a', { gap: 8 });
  B(.52, .64); c.line(at([[12, 0], [13, -46], [40, -46], [40, 0]]), '#8a5230', 5); c.fill(at([[14, 0], [15, -44], [38, -44], [38, 0]]), '#b9773f', { gap: 7, tilt: 1.4 });
  B(.58, .7); c.line(at([[-44, -58], [-43, -28], [-12, -28], [-13, -59], [-44, -58]]), '#23407a', 4.5); c.line(at([[-28, -58], [-28, -28]]), '#23407a', 4); c.line(at([[-44, -43], [-12, -43]]), '#23407a', 4); if (t < 12) c.fill(at([[-42, -56], [-42, -30], [-14, -30], [-14, -57]]), '#ffd84a', { gap: 6 });
  if (t < 12) { B(.5, .6); c.line(at([[38, -106], [38, -128], [52, -128], [52, -96]]), '#23407a', 5); K(.3, .8); c.line(Array.from({ length: 30 }, (_, i) => { const a = i / 29; return [X + (46 + a * 46 + Math.cos(a * 17) * 11) * u, y + (-138 - a * 44 + Math.sin(a * 17) * 11) * u]; }), '#8d9bab', 4); }
  // the tree
  const T = X + 142 * u, ty = G(T) + 4 * s, tr = L => L.map(([a, b]) => [T + a * u, ty + b * u]);
  B(.66, .8); if (palm) { c.line(tr([[0, 0], [5, -40], [13, -84], [16, -112]]), '#8a5230', 13, 2); for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; B(.74 + i * .03, .82 + i * .03); c.line(tr([[16, -112], [16 + Math.cos(a) * 30, -126 + Math.sin(a) * 18], [16 + Math.cos(a) * 58, -106 + Math.sin(a) * 26]]), '#2f8a3c', 8, 2); } }
  else { c.line(tr([[-3, 0], [-1, -62]]), '#8a5230', 12, 2); c.line(tr([[-1, -46], [-20, -74]]), '#8a5230', 6); c.line(tr([[-1, -50], [20, -80]]), '#8a5230', 6);
    if (t > 5) { const fall = season === 3 && cold < 9; K(.1, .7); const crown = tr(Array.from({ length: 20 }, (_, i) => { const a = i / 19 * TAU, r = 40 + (i % 3) * 6; return [Math.cos(a) * r * 1.05, -98 + Math.sin(a) * r * .85]; })); c.fill(crown, fall ? '#f08a2c' : '#4fae52', { gap: 8, w: 7.5 }); c.line(crown, fall ? '#c25a1c' : '#2f8a3c', 5, 2.5); if (fall) for (let i = 0; i < 6; i++) c.line(tr([[-44 + i * 18, -6 + i % 2 * 7], [-38 + i * 18, -4 + i % 2 * 7]]), '#f08a2c', 6); } }
  // the sun, big in a corner, or behind the rain
  const up = clamp((t + 2) / 30); K(.2, .6); sun(c, W - (72 + 14 * up) * s, (76 + 8 * up) * s, (30 + 22 * up) * s, { face: true, w: 6, turn: .1, ray: t > 24 ? '#ff7a1c' : '#ffab24' });
  // clouds and what falls from them
  const clouds = snow || wet ? 3 : mm > 45 ? 2 : mm > 12 ? 1 : 0; for (let i = 0; i < clouds; i++) { K(.3 + i * .08, .6 + i * .08); const a = W * (wide ? [.5, .7, .2][i] : [.47, .2, .7][i]), b = H * (wide ? [.2, .27, .15][i] : [.26, .17, .36][i]), z = s * (1.1 - i * .12), P = []; for (let j = 0; j <= 28; j++) { const g = j / 28 * TAU; P.push([a + Math.cos(g) * (60 + Math.abs(Math.sin(g * 3)) * 12) * z, b + Math.sin(g) * (25 + Math.abs(Math.sin(g * 3)) * 11) * z]); } if (wet || snow) c.fill(P, '#b4c3d6', { gap: 9 }); c.line(P, wet ? '#5b7391' : '#7fa8cf', 5); }
  const N = Math.min(90, Math.round(mm * .3)), drip = o.ms / (snow ? 9000 : 1700); K(.55, .85); if (c.e > 0) for (let i = 0; i < N * c.e; i++) { const a = (i * .7548777 + .13) % 1, b = (i * i * .5698403 + (o.still ? 0 : drip * (.8 + i % 4 * .1))) % 1, x = a * W, z = H * .3 + b * (gy - H * .32); const e = c.e; c.e = 1; snow ? c.line(ring(x, z, 3 * s, 1, 0, 5), '#7fa8cf', 3.5, .6) : c.line([[x, z], [x - 4 * s, z + 15 * s]], '#2f7fd0', 4, .8); c.e = e; }
  // me
  const M = wide ? W * .6 : W * .74, my = G(M) + 6 * s, v = s * 1.05, me = L => L.map(([a, b]) => [M + a * v, my + b * v]), kite = !wet && !snow && t > 6;
  B(.8, .9); c.line(ring(M, my - 74 * v, 14 * v), '#23407a', 4.5, 1); c.line(me([[-5, -77], [-5, -74]]), '#23407a', 4, .3); c.line(me([[5, -77], [5, -74]]), '#23407a', 4, .3); c.line(me([[-6, -68], [0, -65], [6, -69]]), '#c22c22', 3.5, .5);
  for (const i of [-9, -3, 3, 9]) c.line(me([[i, -87], [i * 1.35, -95]]), '#8a5230', 4, .8);
  B(.86, .96); c.line(me([[-9, -58], [-11, -29], [11, -29], [9, -58], [-9, -58]]), snow || t < 10 ? '#7a4fc0' : '#e5463a', 5); c.fill(me([[-8, -57], [-10, -30], [10, -30], [8, -57]]), snow || t < 10 ? '#9a74d8' : '#ff8a5c', { gap: 6 }); c.line(me([[-6, -28], [-7, 0], [-14, 0]]), '#3d5f9e', 6.5); c.line(me([[6, -28], [7, 0], [14, 0]]), '#3d5f9e', 6.5);
  c.line(me([[-4, -48], [-24, wet ? -40 : -34]]), '#23407a', 4.5); c.line(me([[4, -48], [24, wet || kite ? -64 : -36]]), '#23407a', 4.5);
  K(.5, .9); const sway = o.still ? 0 : Math.sin(o.ms / 1300);
  if (wet) { c.line(me([[24, -58], [24, -122]]), '#8a5230', 4.5); const U = me([[-30, -108], [-18, -134], [4, -150], [24, -154], [44, -150], [66, -134], [78, -108], [60, -114], [42, -108], [24, -114], [6, -108], [-12, -114], [-30, -108]]); c.fill(U, '#ff6fa3', { gap: 8 }); c.line(U, '#c93a72', 5); }
  else if (kite) { const kx = M + (wide ? 150 : 34) * s + sway * 16 * s, ky = H * (wide ? .36 : .4) + Math.cos((o.still ? 0 : o.ms) / 1700) * 8 * s, D = [[0, -34], [24, -4], [0, 34], [-24, -4], [0, -34]].map(([a, b]) => [kx + a * s, ky + b * s]); c.line([[M + 24 * v, my - 64 * v], [(M + kx) / 2 + 16 * s, (my + ky) / 2 + 6 * s], [kx, ky + 34 * s]], '#23407a', 2.6, 1); c.fill(D.slice(0, 4), '#4aa8ff', { gap: 7 }); c.line(D, '#c22c22', 5); c.line([[kx, ky - 34 * s], [kx, ky + 34 * s]], '#c22c22', 3.5); c.line([[kx, ky + 34 * s], [kx - 12 * s, ky + 48 * s], [kx + 4 * s, ky + 60 * s], [kx - 8 * s, ky + 74 * s]], '#ff9d1c', 5); }
  else if (snow) { const q = M + 74 * v, g = G(q) + 4 * s; c.line(ring(q, g - 22 * v, 23 * v), '#6f8fb5', 5); c.line(ring(q, g - 58 * v, 15 * v), '#6f8fb5', 5); c.line([[q, g - 58 * v], [q + 13 * v, g - 55 * v]], '#ff8a1f', 5, .5); c.line([[q - 5 * v, g - 63 * v], [q - 5 * v, g - 61 * v]], '#23407a', 4, .2); c.line([[q - 12 * v, g - 44 * v], [q + 12 * v, g - 43 * v]], '#e5463a', 7); }
  // and the word for it, with an arrow
  B(.94, 1); const ax = M - 62 * v, ay = my - 104 * v; if (c.e > 0) c.line([[ax + 8 * v, ay + 12 * v], [ax + 18 * v, ay + 26 * v], [ax + 38 * v, ay + 30 * v]], '#c22c22', 3.5, .8);
  cx.restore();
  if (o.me && c.e > 0) { cx.save(); cx.globalAlpha = c.e; cx.fillStyle = '#c22c22'; cx.font = `700 ${25 * s}px ${HAND}`; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; cx.direction = o.rtl ? 'rtl' : 'ltr'; cx.translate(o.rtl ? W - ax : ax, ay + 3 * s); cx.rotate(o.rtl ? .07 : -.07); cx.fillText(o.me, 0, 0); cx.restore(); }
}
