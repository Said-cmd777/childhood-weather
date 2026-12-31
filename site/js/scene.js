// "A year outside your window": a landscape drawn from four seasonal averages.
import { sunShape, C } from './map.js'; // the plain view, for today; the childhood view is in crayon.js
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function ramp(stops, v) { // [[value, '#rrggbb'], ...]
  let i = 0; while (i < stops.length - 2 && v > stops[i + 1][0]) i++;
  const [a, A] = stops[i], [b, B] = stops[i + 1], u = clamp((v - a) / (b - a)), p = hex(A), q = hex(B); return `rgb(${p.map((x, k) => Math.round(x + (q[k] - x) * u))})`;
}
const drops = Array.from({ length: 260 }, (_, i) => [i * .7548777 % 1, i * i * .5698403 % 1, .7 + i * .3247 % 1 * .6]);
// the weather at any point of the year: 0 mid-winter, 1 mid-spring, 2 mid-summer, 3 mid-autumn
export function moment(w, q) { const i = Math.floor(q) % 4, v = clamp((q % 1 - .28) / .44), u = v * v * (3 - 2 * v); // lingers in mid-season
  return [0, 1, 2].map(k => w[i][k] * (1 - u) + w[(i + 1) % 4][k] * u); }
export function landscape(cx, W, H, w, q, ms) {
  const [hi, lo, mm] = moment(w, q), t = (hi + lo) / 2, year = w.reduce((a, s) => a + s[2], 0), hot = w.reduce((a, s) => a + s[0] + s[1], 0) / 8, cold = Math.min(...w.map(s => s[1]));
  const wet = clamp(mm / 260), snow = clamp((2 - t) / 3), s = Math.min(H / 460, 1.1), g = cx.createLinearGradient(0, 0, 0, H * .85), sway = Math.sin(ms / 900);
  g.addColorStop(0, ramp([[-10, '#7f97c4'], [8, '#58b0e2'], [22, '#45b4ee'], [34, '#5db7e6']], t)); g.addColorStop(1, ramp([[-10, '#dfe7f4'], [8, '#c5e8f7'], [22, '#e4f4ee'], [30, '#ffe39a'], [38, '#ffb85c']], t));
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  const up = (1 - Math.cos(q / 4 * Math.PI * 2)) / 2; // the sun stands lowest in mid-winter
  sunShape(cx, W * .74, H * (.44 - .26 * up), (30 + 16 * up) * s, ms / 5000, 3);
  const cloud = (x, y, z) => { cx.beginPath(); for (const [a, b, r] of [[-46, 6, 22], [-16, -8, 32], [22, -2, 27], [50, 8, 18]]) { cx.moveTo(x + (a + r) * z, y + b * z); cx.arc(x + a * z, y + b * z, r * z, 0, 7); } cx.roundRect(x - 66 * z, y + 2 * z, 134 * z, 26 * z, 13 * z); cx.fill(); };
  const n = Math.round(2 + wet * 7); cx.fillStyle = ramp([[0, '#ffffff'], [1, '#a9bfd4']], wet);
  for (let i = 0; i < n; i++) { const span = W + 260; cloud((i * span / n * 1.27 + ms * (.012 + i % 3 * .005)) % span - 130, H * (.1 + (i * .37 % 1) * .17), s * (.8 + i % 3 * .28)); }
  const lush = clamp(year / 750) * .75 + clamp(mm / 200) * .25, G = (a, m, b) => ramp([[0, a], [.4, m], [1, b]], lush), white = c => snow > 0 ? ramp([[0, '#' + c.match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join('')], [1, '#ffffff']], snow * .92) : c;
  const hill = (y, a, f, o, c) => { cx.fillStyle = white(c); cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) cx.lineTo(x, H * y + Math.sin(x / W * f + o) * a * s); cx.lineTo(W, H); cx.fill(); };
  hill(.68, 26, 7, 1, G('#f3cf8e', '#e3dc92', '#a3d58f')); hill(.78, 20, 5, 3.4, G('#e9b765', '#c9ce72', '#6fbd66'));
  // the house and its tree
  const x = W * (W < 600 ? .3 : .27), y = H * .84, z = s * 1.05; cx.strokeStyle = C.deep; cx.lineWidth = 3 * s; cx.lineJoin = cx.lineCap = 'round';
  const box = (a, b, c, d, fill) => { cx.beginPath(); cx.rect(x + a * z, y + b * z, c * z, d * z); cx.fillStyle = fill; cx.fill(); cx.stroke(); };
  const tx = x + 128 * z, leaf = clamp((t - 3) / 9), autumn = clamp(1 - Math.abs(q % 4 - 3) / .8) * clamp((16 - cold) / 12);
  cx.beginPath(); cx.moveTo(tx, y); cx.quadraticCurveTo(tx + 6 * z, y - 50 * z, tx + (hot > 19 ? 14 : 2) * z, y - (hot > 19 ? 104 : 62) * z); cx.lineWidth = 9 * z; cx.stroke(); cx.lineWidth = 3 * s;
  if (hot > 19) for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6, L = 52 * z, px = tx + 14 * z, py = y - 104 * z, ex = px + Math.cos(a + sway * .04) * L, ey = py + Math.sin(a) * L * .5 + 14 * z; cx.beginPath(); cx.moveTo(px, py); cx.quadraticCurveTo((px + ex) / 2, py - 26 * z, ex, ey); cx.quadraticCurveTo((px + ex) / 2, py - 8 * z, px, py); cx.fillStyle = '#3f9d5a'; cx.fill(); cx.stroke(); }
  else { for (const a of [-.7, -.2, .35, .8]) { cx.beginPath(); cx.moveTo(tx + 2 * z, y - 56 * z); cx.lineTo(tx + (Math.sin(a) * 44 + sway) * z, y - (56 + Math.cos(a) * 44) * z); cx.stroke(); } if (leaf > .03) { cx.globalAlpha = clamp(leaf * 1.6); cx.beginPath(); for (const [a, b, r] of [[-24, -78, 26], [4, -100, 32], [30, -80, 25], [2, -72, 26]]) { cx.moveTo(tx + (a + r + sway * 1.5) * z, y + b * z); cx.arc(tx + (a + sway * 1.5) * z, y + b * z, r * z, 0, 7); } cx.stroke(); cx.fillStyle = ramp([[0, '#4fae62'], [1, '#f08a2c']], autumn); cx.fill(); cx.globalAlpha = 1; } }
  box(-62, -78, 124, 80, '#ffffff'); box(-40, -56, 34, 30, '#ffd21f'); box(14, -46, 28, 48, C.home);
  cx.beginPath(); cx.moveTo(x - 23 * z, y - 56 * z); cx.lineTo(x - 23 * z, y - 26 * z); cx.moveTo(x - 40 * z, y - 41 * z); cx.lineTo(x - 6 * z, y - 41 * z); cx.stroke();
  cx.beginPath(); cx.moveTo(x - 78 * z, y - 74 * z); cx.lineTo(x, y - 128 * z); cx.lineTo(x + 78 * z, y - 74 * z); cx.closePath(); cx.fillStyle = snow > .3 ? '#ffffff' : C.deep; cx.fill(); cx.stroke();
  hill(.88, 9, 6, 0, G('#d99a45', '#a3ba58', '#4aa35a'));
  // a kite on dry days, rain or snow on the others
  const fly = clamp(1.6 - mm / 40) * clamp((t - 6) / 6); if (fly > .02) { cx.globalAlpha = fly; const kx = W * .5 + Math.sin(ms / 1300) * 26 * s, ky = H * .3 + Math.cos(ms / 1700) * 14 * s; cx.beginPath(); cx.moveTo(kx, ky + 26 * s); cx.quadraticCurveTo(W * .44, H * .68, x + 88 * z, y); cx.lineWidth = 1.6; cx.stroke(); cx.save(); cx.translate(kx, ky); cx.rotate(.35 + sway * .16); cx.beginPath(); cx.moveTo(0, -30 * s); cx.lineTo(21 * s, -4 * s); cx.lineTo(0, 30 * s); cx.lineTo(-21 * s, -4 * s); cx.closePath(); cx.fillStyle = C.home; cx.fill(); cx.lineWidth = 3 * s; cx.stroke(); cx.restore(); cx.globalAlpha = 1; }
  const N = Math.min(drops.length, Math.round(mm * .75));
  for (let i = 0; i < N; i++) { const [a, b, v] = drops[i], f = snow > .5 ? .00009 : .00075, yy = (b + ms * f * v) % 1 * H * .94, xx = ((a + (snow > .5 ? Math.sin(ms / 900 + i) * .008 : -yy / H * .05)) % 1 + 1) % 1 * W; cx.beginPath(); if (snow > .5) { cx.arc(xx, yy, 3.4 * s * v, 0, 7); cx.fillStyle = '#fff'; cx.fill(); } else { cx.moveTo(xx, yy); cx.lineTo(xx - 3 * s, yy + 17 * s * v); cx.strokeStyle = '#1f6fae'; cx.lineWidth = 2.4 * s; cx.stroke(); } }
  return { hi, lo, mm };
}
