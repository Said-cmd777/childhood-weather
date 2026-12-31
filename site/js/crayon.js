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
const CHALK = { '#23407a': '#f6f5ec', '#7a4a17': '#2b3440', '#8d9bab': '#dfe4ea', '#5b7391': '#dfe9f5', '#a9b8cc': '#8fa3bb', '#3d5f9e': '#cfe0ff', '#c22c22': '#ff8d70', '#8a5230': '#d9a06b', '#2f8a3c': '#8be08f', '#6f8fb5': '#ffffff', '#9db9d8': '#ffffff', '#c9dcef': '#dbe8f5', '#7fa8cf': '#ffffff', '#2f7fd0': '#9fd0ff' };
export function crayon(cx, s, seed, chalk) {
  let n = 0; const tone = v => chalk ? CHALK[v] || v : v;
  const c = {
    e: 1,
    line(pts, color, w = 5, amp = 1.5) {
      if (c.e <= 0) return; const id = ++n, step = 13 * s, P = [];
      for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [x, y] = pts[i + 1], k = Math.max(1, Math.round(Math.hypot(x - a, y - b) / step)); for (let j = i ? 1 : 0; j <= k; j++) P.push([a + (x - a) * j / k, b + (y - b) * j / k]); }
      const m = Math.max(2, Math.ceil(P.length * Math.min(1, c.e))), q = (i, o) => (rnd(id * 57 + i, o) - .5) * 2 * amp * s + (rnd(id * 57 + i, o + seed + 3) - .5) * amp * s; // mostly the same hand, slightly alive
      cx.strokeStyle = wax(cx, tone(color)); cx.lineWidth = w * s; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath();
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
      cx.strokeStyle = wax(cx, tone(color)); cx.lineWidth = w * s; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath();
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
  const s = Math.min(H / 470, W / 620, 1.7), snow = t < 2, palm = mean > 19, wet = mm >= 110 && !snow, c = crayon(cx, s, Math.floor(o.ms / 190) % 3, o.kid === 'boy'), boy = o.kid === 'boy', girl = o.kid === 'girl', beat = o.still ? 700 : o.ms, base = o.base ?? 1, sky = o.sky ?? 1;
  const B = (a, b) => c.e = clamp((base - a) / (b - a)), K = (a, b) => c.e = Math.min(clamp((sky - a) / (b - a)), base > .3 ? 1 : 0);
  cx.save(); cx.fillStyle = o.paper || '#fff'; cx.fillRect(0, 0, W, H); if (girl) { cx.fillStyle = '#f9cfe0'; for (let y = 34 * s; y < H; y += 30 * s) cx.fillRect(0, y, W, 1.4); } if (o.rtl) { cx.translate(W, 0); cx.scale(-1, 1); } cx.globalCompositeOperation = boy ? 'source-over' : 'multiply';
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
  if (girl) { B(.6, .72); const hx = X + 0 * u, hy = y - 98 * u, q = 11 * u; c.line([[hx, hy + q], [hx - q * 1.3, hy - q * .1], [hx - q * .7, hy - q], [hx, hy - q * .3], [hx + q * .7, hy - q], [hx + q * 1.3, hy - q * .1], [hx, hy + q]], '#fff', 5, .4); for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) { const fx = W * (.05 + i * .128), fy = G(fx) + (18 + i * 13 % 26) * s; if (snow) continue; B(.6 + i * .04, .7 + i * .04); c.line([[fx, fy], [fx, fy - 17 * s]], '#2f8a3c', 4); c.line(ring(fx, fy - 23 * s, 7 * s, 1, i, 7), ['#e5469b', '#9a54d8', '#ff7a4a'][i % 3], 6); c.line([[fx - 1, fy - 23 * s], [fx + 1, fy - 23 * s]], '#ffcb1f', 7, .2); } }
  if (boy && wide) { B(.62, .78); const gx = W * .8, g = G(gx) + 5 * s, p = L => L.map(([a, b]) => [gx + a * s, g + b * s]); for (let i = 1; i < 6; i++) c.line(p([[i * 21, -78], [i * 21 + (3 - i) * 3, -4]]), '#8d9bab', 2, .8); for (let i = 1; i < 4; i++) c.line(p([[2, -78 + i * 20], [124, -78 + i * 20]]), '#8d9bab', 2, .8); c.line(p([[0, 0], [0, -80], [126, -80], [126, 0]]), '#fff', 7); }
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
  const M = wide ? W * .6 : W * .79, dry = !wet && !snow, hopping = boy ? wet : girl && dry, leap = hopping && base >= .97 ? Math.max(0, Math.sin(beat / 190)) * 13 * s : 0, floor = G(M) + 6 * s, my = floor - leap, v = s * 1.05, me = L => L.map(([a, b]) => [M + a * v, my + b * v]), kite = !wet && !snow && t > 6;
  B(.8, .9); c.line(ring(M, my - 74 * v, 14 * v), '#23407a', 4.5, 1); c.line(me([[-5, -77], [-5, -74]]), '#23407a', 4, .3); c.line(me([[5, -77], [5, -74]]), '#23407a', 4, .3); c.line(me([[-6, -68], [0, -65], [6, -69]]), '#c22c22', 3.5, .5);
  if (!boy && !girl) { for (const i of [-9, -3, 3, 9]) c.line(me([[i, -87], [i * 1.35, -95]]), '#8a5230', 4, .8);
  B(.86, .96); c.line(me([[-9, -58], [-11, -29], [11, -29], [9, -58], [-9, -58]]), snow || t < 10 ? '#7a4fc0' : '#e5463a', 5); c.fill(me([[-8, -57], [-10, -30], [10, -30], [8, -57]]), snow || t < 10 ? '#9a74d8' : '#ff8a5c', { gap: 6 }); c.line(me([[-6, -28], [-7, 0], [-14, 0]]), '#3d5f9e', 6.5); c.line(me([[6, -28], [7, 0], [14, 0]]), '#3d5f9e', 6.5);
  c.line(me([[-4, -48], [-24, wet ? -40 : -34]]), '#23407a', 4.5); c.line(me([[4, -48], [24, wet || kite ? -64 : -36]]), '#23407a', 4.5); }
  K(.5, .9); const sway = o.still ? 0 : Math.sin(o.ms / 1300);
  if (boy || girl) child(); else if (wet) { c.line(me([[24, -58], [24, -122]]), '#8a5230', 4.5); const U = me([[-30, -108], [-18, -134], [4, -150], [24, -154], [44, -150], [66, -134], [78, -108], [60, -114], [42, -108], [24, -114], [6, -108], [-12, -114], [-30, -108]]); c.fill(U, '#ff6fa3', { gap: 8 }); c.line(U, '#c93a72', 5); }
  else if (kite) { const kx = M + (wide ? 150 : 34) * s + sway * 16 * s, ky = H * (wide ? .36 : .4) + Math.cos((o.still ? 0 : o.ms) / 1700) * 8 * s, D = [[0, -34], [24, -4], [0, 34], [-24, -4], [0, -34]].map(([a, b]) => [kx + a * s, ky + b * s]); c.line([[M + 24 * v, my - 64 * v], [(M + kx) / 2 + 16 * s, (my + ky) / 2 + 6 * s], [kx, ky + 34 * s]], '#23407a', 2.6, 1); c.fill(D.slice(0, 4), '#4aa8ff', { gap: 7 }); c.line(D, '#c22c22', 5); c.line([[kx, ky - 34 * s], [kx, ky + 34 * s]], '#c22c22', 3.5); c.line([[kx, ky + 34 * s], [kx - 12 * s, ky + 48 * s], [kx + 4 * s, ky + 60 * s], [kx - 8 * s, ky + 74 * s]], '#ff9d1c', 5); }
  else if (snow) { const q = M + 74 * v, g = G(q) + 4 * s; c.line(ring(q, g - 22 * v, 23 * v), '#6f8fb5', 5); c.line(ring(q, g - 58 * v, 15 * v), '#6f8fb5', 5); c.line([[q, g - 58 * v], [q + 13 * v, g - 55 * v]], '#ff8a1f', 5, .5); c.line([[q - 5 * v, g - 63 * v], [q - 5 * v, g - 61 * v]], '#23407a', 4, .2); c.line([[q - 12 * v, g - 44 * v], [q + 12 * v, g - 43 * v]], '#e5463a', 7); }
  // and the word for it, with an arrow
  B(.94, 1); const side = M - 90 * v > T + 34 * u, ax = M - (side ? 62 : 26) * v, ay = floor - (side ? 104 : 160) * v; if (c.e > 0) c.line(side ? [[ax + 8 * v, ay + 12 * v], [ax + 18 * v, ay + 26 * v], [ax + 38 * v, ay + 30 * v]] : [[ax, ay + 12 * v], [ax + 3 * v, ay + 34 * v], [ax + 13 * v, ay + 54 * v]], '#c22c22', 3.5, .8);
  function child() { // the two other children, each with their own games for sun, rain and snow
    const navy = '#23407a', L = (p, col = navy, w = 4.5, q = 1) => c.line(me(p), col, w, q), F = (p, col, gap = 6) => c.fill(me(p), col, { gap }), warm = snow || t < 10;
    if (boy) {
      B(.8, .9); F([[-15, -80], [-12, -93], [0, -98], [12, -93], [15, -80]], '#ff5a1f', 5); L([[-15, -80], [-12, -93], [0, -98], [12, -93], [15, -80], [30, -77]], '#ff5a1f', 5);
      B(.86, .96); const shirt = [[-10, -58], [-12, -30], [12, -30], [10, -58]], col = wet ? '#ffcb1f' : warm ? '#58b7ff' : '#ffd12e'; F(shirt, col); L([...shirt, shirt[0]], col, 5); if (dry) { L([[-3, -51], [-3, -38]], '#c22c22', 3.5, .3); L([[3, -51], [7, -45], [3, -38]], '#c22c22', 3.5, .3); } F([[-11, -30], [-12, -18], [12, -18], [11, -30]], '#3d5f9e', 5);
      const kick = dry && base >= .97 ? Math.max(0, Math.sin(beat / 330)) : 0; L([[-6, -18], [-7, 0], [-14, 0]]); L(dry ? [[6, -18], [12 + kick * 10, -9 - kick * 5], [19 + kick * 12, -4 - kick * 11]] : [[6, -18], [7, 0], [14, 0]]); if (wet || snow) { L([[-7, -9], [-7, 0], [-15, 0]], '#ff5a1f', 8, .5); L([[7, -9], [7, 0], [15, 0]], '#ff5a1f', 8, .5); }
      L([[-9, -52], [-26, wet ? -68 : -40]]); L([[9, -52], [26, wet ? -68 : snow ? -70 : -44]]);
      K(.5, .9); if (dry && c.e > 0) { const u = (beat / 1037) % 1, bx = M + (44 + Math.sin(u * Math.PI) * 16) * v, by = floor - (12 + Math.sin(u * Math.PI) * 74) * v, r = 11 * v; c.line(ring(bx, by, r), navy, 4, .6); c.line(ring(bx, by, r * .4, 1, u * 6, 5), navy, 4, .3); for (let i = 0; i < 5; i++) { const g = u * 6 + i / 5 * TAU; c.line([[bx + Math.cos(g) * r * .45, by + Math.sin(g) * r * .45], [bx + Math.cos(g) * r * .9, by + Math.sin(g) * r * .9]], navy, 3, .2); } }
      if (wet) { c.fill(ring(M, floor + 3 * s, 44 * s, .2).slice(0, 18), '#2f7fd0', { gap: 5 }); c.line(ring(M, floor + 3 * s, 46 * s, .2), '#2f7fd0', 4); const z = 1 - leap / (13 * s); for (const d of [-1, 1]) for (const q of [26, 40, 54]) c.line([[M + d * q * .7 * s, floor - 4 * s], [M + d * q * s, floor - (10 + z * (62 - q) * .7) * s]], '#2f7fd0', 4); }
      if (snow) { snowman(74); const u = (beat / 1500) % 1; c.line(ring(M + (28 + u * 120) * v, my - (70 + Math.sin(u * Math.PI) * 40 - u * 40) * v, 5 * v, 1, 0, 6), '#6f8fb5', 5, .4); }
      if (!snow) { K(.55, .95); const px = W * (wide ? .47 : .5) + Math.sin(beat / 1900) * 34 * s, py = H * .36 + Math.cos(beat / 1500) * 12 * s, p = L => L.map(([a, b]) => [px + a * s, py + b * s]); c.line(p([[-26, 12], [30, -12], [-6, 22], [-26, 12]]), navy, 4); c.line(p([[30, -12], [-14, 15], [-12, 30], [-6, 22]]), navy, 4); c.line(p([[-40, 22], [-54, 27]]), '#8d9bab', 3); c.line(p([[-64, 30], [-78, 32]]), '#8d9bab', 3); }
    } else {
      const hair = '#7a3b1d', swing = leap / s * .5; B(.8, .9); L([[-14, -76], [-12, -90], [0, -95], [12, -90], [14, -76]], hair, 7); for (const d of [-1, 1]) { L([[d * 13, -84], [d * 25, -76 - swing], [d * 27, -60 - swing * 1.8]], hair, 8); L([[d * 13, -86], [d * 22, -93], [d * 22, -81], [d * 13, -86], [d * 7, -93]], '#e5469b', 5, .5); }
      B(.86, .96); const gown = [[-5, -59], [-21, -22], [21, -22], [5, -59]], col = warm ? '#9a54d8' : '#e5469b'; F(gown, warm ? '#c79af0' : '#ff9ccb', 5.5); L([...gown, gown[0]], col, 5); L([[-20, -25], [-13, -19], [-7, -25], [0, -19], [7, -25], [13, -19], [20, -25]], col, 4, .4); L([[-6, -20], [-6, 0], [-12, 0]]); L([[6, -20], [6, 0], [12, 0]]);
      L([[-6, -50], [-26, dry ? -40 : -36]]); L([[6, -50], [26, wet ? -64 : dry ? -40 : -36]]);
      K(.5, .9); if (dry) { const g = Math.cos(beat / 190 + Math.PI / 2), m = -44 + (o.still ? -74 : g * 74), P = []; for (let i = 0; i <= 12; i++) { const a = i / 12, h = Math.sin(a * Math.PI) ** .6; P.push([-26 + a * 52 + (a - .5) * h * 34, -40 + (m + 40) * h]); } c.line(P.map(([a, b]) => [M + a * v, floor - leap * .3 + b * v]), '#ff7a4a', 4, .5); }
      if (wet) { L([[26, -58], [26, -122]], '#8a5230'); const U = me([[-28, -108], [-16, -134], [6, -150], [26, -154], [46, -150], [68, -134], [80, -108], [62, -114], [44, -108], [26, -114], [8, -108], [-10, -114], [-28, -108]]); c.fill(U, '#c79af0', { gap: 8 }); c.line(U, '#9a54d8', 5); for (const [a, b] of [[4, -128], [28, -136], [52, -126]]) c.line(ring(M + a * v, my + b * v, 3 * v, 1, 0, 6), '#e5469b', 5, .3); }
      if (snow) { snowman(74); const q = M + 74 * v, g = G(q) + 4 * s; c.line([[q - 2 * v, g - 74 * v], [q - 13 * v, g - 82 * v], [q - 12 * v, g - 68 * v], [q + 12 * v, g - 82 * v], [q + 12 * v, g - 68 * v], [q - 2 * v, g - 74 * v]], '#e5469b', 5, .4); }
      if (!snow) { K(.55, .95); const bx = W * (wide ? .47 : .5) + Math.sin(beat / 1700) * 38 * s, by = H * .4 + Math.sin(beat / 700) * 14 * s, f = o.still ? .9 : .35 + .65 * Math.abs(Math.cos(beat / 210)); for (const d of [-1, 1]) { const w1 = [[0, 0], [d * 15 * f, -19], [d * 27 * f, -14], [d * 22 * f, 1], [0, 2]].map(([a, b]) => [bx + a * s, by + b * s]), w2 = [[0, 2], [d * 18 * f, 6], [d * 16 * f, 19], [0, 5]].map(([a, b]) => [bx + a * s, by + b * s]); c.fill(w1, '#c79af0', { gap: 5 }); c.line(w1, '#9a54d8', 4); c.line(w2, '#e5469b', 4); } c.line([[bx, by - 8 * s], [bx, by + 12 * s]], '#5a1746', 5); }
      if (wet) { K(.7, 1); ['#ff6b6b', '#ffb03a', '#ffe14a', '#6fd08c', '#6fb7ff', '#b98af0'].forEach((col, i) => { const r = (wide ? W * .14 : W * .3) - i * 8 * s; c.line(Array.from({ length: 21 }, (_, j) => { const a = Math.PI + j / 20 * Math.PI; return [W * (wide ? .84 : .5) + Math.cos(a) * r, G(W * .8) + Math.sin(a) * r * (wide ? 1.05 : 1.5)]; }), col, 7.5, 1); }); }
    }
  }
  function snowman(d) { const q = M + d * v, g = G(q) + 4 * s; c.line(ring(q, g - 22 * v, 23 * v), '#6f8fb5', 5); c.line(ring(q, g - 58 * v, 15 * v), '#6f8fb5', 5); c.line([[q, g - 58 * v], [q + 13 * v, g - 55 * v]], '#ff8a1f', 5, .5); c.line([[q - 5 * v, g - 63 * v], [q - 5 * v, g - 61 * v]], '#23407a', 4, .2); c.line([[q - 12 * v, g - 44 * v], [q + 12 * v, g - 43 * v]], '#e5463a', 7); }
  cx.restore();
  if (o.me && c.e > 0) { cx.save(); cx.globalAlpha = c.e; cx.fillStyle = o.red || '#c22c22'; cx.font = `700 ${25 * s}px ${HAND}`; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; cx.direction = o.rtl ? 'rtl' : 'ltr'; cx.translate(o.rtl ? W - ax : ax, ay + 3 * s); cx.rotate(o.rtl ? .07 : -.07); cx.fillText(o.me, 0, 0); cx.restore(); }
}
