// Three ways to dress the page. The data and the journey never change; the materials, the traveller and the games do.
//   none  crayon on white paper, a sun            boy  street football: chalk, grass, a ball that bounces
//   girl  a sewing box: gingham, running stitch, a butterfly
import { ring, sun, HAND } from './crayon.js';
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const tile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };

export function ball(cx, x, y, r, turn, ink = '#0b2350') {
  cx.save(); cx.translate(x, y); cx.beginPath(); cx.arc(0, 0, r, 0, TAU); cx.fillStyle = '#fff'; cx.fill(); cx.save(); cx.clip(); cx.rotate(turn); cx.fillStyle = cx.strokeStyle = ink; cx.lineWidth = r * .11; cx.lineJoin = 'round';
  const penta = (a, b, q, o) => { cx.beginPath(); for (let i = 0; i < 5; i++) { const g = o + i / 5 * TAU; cx.lineTo(a + Math.cos(g) * q, b + Math.sin(g) * q); } cx.closePath(); cx.fill(); };
  penta(0, 0, r * .4, -Math.PI / 2); for (let i = 0; i < 5; i++) { const g = -Math.PI / 2 + i / 5 * TAU, X = Math.cos(g), Y = Math.sin(g); cx.beginPath(); cx.moveTo(X * r * .38, Y * r * .38); cx.lineTo(X * r * .72, Y * r * .72); cx.stroke(); penta(X * r * 1.02, Y * r * 1.02, r * .36, g + Math.PI); }
  cx.restore(); cx.beginPath(); cx.arc(0, 0, r, 0, TAU); cx.strokeStyle = ink; cx.lineWidth = r * .13; cx.stroke(); cx.restore();
}
export function butterfly(cx, x, y, r, ms, tilt = 0, calm = false) {
  const f = calm ? .92 : .3 + .7 * Math.abs(Math.cos(ms / 130)); cx.save(); cx.translate(x, y); cx.rotate(tilt); cx.lineJoin = cx.lineCap = 'round'; cx.strokeStyle = '#5a1746'; cx.lineWidth = r * .11;
  for (const s of [-1, 1]) { cx.save(); cx.scale(s * f, 1);
    cx.beginPath(); cx.moveTo(0, 0); cx.bezierCurveTo(r * .2, r * .3, r * 1.25, r * .15, r * 1.05, r * .85); cx.bezierCurveTo(r * .8, r * 1.35, r * .15, r * .9, 0, r * .1); cx.fillStyle = '#ffb3d6'; cx.fill(); cx.stroke();
    cx.beginPath(); cx.moveTo(0, r * .1); cx.bezierCurveTo(r * .1, -r * .9, r * 1.1, -r * 1.45, r * 1.5, -r * .8); cx.bezierCurveTo(r * 1.75, -r * .2, r * .9, r * .35, 0, r * .1); cx.fillStyle = '#b06ae8'; cx.fill(); cx.stroke();
    cx.fillStyle = '#ffd35c'; cx.beginPath(); cx.arc(r * 1.05, -r * .62, r * .24, 0, TAU); cx.moveTo(r * .85, r * .72); cx.arc(r * .7, r * .72, r * .15, 0, TAU); cx.fill(); cx.restore(); }
  cx.lineWidth = r * .24; cx.beginPath(); cx.moveTo(0, -r * .45); cx.lineTo(0, r * .6); cx.stroke(); cx.lineWidth = r * .08; cx.beginPath(); cx.moveTo(0, -r * .5); cx.quadraticCurveTo(-r * .1, -r, -r * .4, -r * 1.15); cx.moveTo(0, -r * .5); cx.quadraticCurveTo(r * .1, -r, r * .4, -r * 1.15); cx.stroke(); cx.restore();
}
export function flower(cx, x, y, r, petal = '#fff', line = '#d6246e', turn = 0) {
  cx.fillStyle = petal; cx.strokeStyle = line; cx.lineWidth = r * .22; cx.beginPath(); for (let i = 0; i < 6; i++) { const g = turn + i / 6 * TAU, a = x + Math.cos(g) * r * .72, b = y + Math.sin(g) * r * .72; cx.moveTo(a + r * .42, b); cx.arc(a, b, r * .42, 0, TAU); } cx.stroke(); cx.fill(); cx.beginPath(); cx.arc(x, y, r * .42, 0, TAU); cx.fillStyle = '#ffc93c'; cx.fill();
}
export function heart(cx, x, y, r, color) { cx.fillStyle = color; cx.beginPath(); cx.moveTo(x, y + r); cx.bezierCurveTo(x - r * 2, y - r * .3, x - r * .9, y - r * 1.4, x, y - r * .4); cx.bezierCurveTo(x + r * .9, y - r * 1.4, x + r * 2, y - r * .3, x, y + r); cx.fill(); }

const svg = s => `<svg viewBox="-13 -13 26 26" aria-hidden="true">${s}</svg>`;
const RAYS = Array.from({ length: 24 }, (_, a) => { const r = a % 2 ? 7.6 : 12, g = a / 12 * Math.PI; return (a ? 'L' : 'M') + (Math.cos(g) * r).toFixed(1) + ' ' + (Math.sin(g) * r).toFixed(1); }).join('') + 'Z';
const star = (r, o, X = 0, Y = 0) => Array.from({ length: 5 }, (_, i) => { const g = o + i / 5 * TAU; return (i ? 'L' : 'M') + (X + Math.cos(g) * r).toFixed(1) + ' ' + (Y + Math.sin(g) * r).toFixed(1); }).join('') + 'Z';

/* mark: the traveller. o: r, ms, turn, lift 0..1, since (ms after landing), dx (which way it is heading) */
export const WORLDS = {
  none: {
    C: { sky: '#6cc3ee', shoal: '#8fd3f4', land: '#f6fbfd', deep: '#0c2a4d', sun: '#ffd21f', home: '#d93a24', label: '#0c2a4d', halo: '#f6fbfd' }, tint: ['#c3dbe8', '#eadb8c', '#ffc400'],
    font: 'Alexandria,"Segoe UI",Tahoma,sans-serif', weight: 800, paper: '#fff', ink: '#23407a', red: '#c22c22', icon: svg(`<path d="${RAYS}"/>`),
    trail: (cx, c, Q, S, C) => c.line(Q, C.home, 5.5, 1.6), hop: p => Math.sin(Math.PI * p) * 14,
    mark(cx, c, x, y, o, S, C) { const r = o.r * .84; cx.fillStyle = C.sun; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); sun(c, x, y, r, { turn: o.turn ?? o.ms / 1400, face: true, rays: 10, w: 3.6, ray: '#e8730c' }); }
  },
  boy: {
    C: { sky: '#164a9f', shoal: '#2f6cc7', land: '#3f9c49', deep: '#0b2350', sun: '#ffd12e', home: '#ff5a1f', label: '#ffffff', halo: '#1c5a29' }, tint: ['#2f7f3a', '#a5cc4a', '#ffe53b'],
    font: 'Lalezar,Impact,Tahoma,sans-serif', weight: 400, paper: '#2b3440', ink: '#f6f5ec', red: '#ffd12e', chalk: true, coast: ['#ffffff', 2.6, null],
    cloth: () => tile(150, 8, g => { g.fillStyle = '#48aa53'; g.fillRect(0, 0, 75, 8); }),   // the way a pitch is mown
    icon: svg(`<circle r="11.4" fill="#fff" stroke="#0b2350" stroke-width="1.6"/><path class="k" d="${star(4.6, -Math.PI / 2)}"/>${[0, 1, 2, 3, 4].map(i => { const g = -Math.PI / 2 + i / 5 * TAU; return `<path class="k" d="M${(Math.cos(g) * 4.6).toFixed(1)} ${(Math.sin(g) * 4.6).toFixed(1)}L${(Math.cos(g) * 8.6).toFixed(1)} ${(Math.sin(g) * 8.6).toFixed(1)}"/><path class="k" d="${star(2.3, g + Math.PI, Math.cos(g) * 9.6, Math.sin(g) * 9.6)}"/>`; }).join('')}`),
    trail(cx, c, Q, S) { cx.strokeStyle = '#fff'; cx.lineWidth = 4.5 * S; cx.lineCap = 'round'; cx.setLineDash([11 * S, 11 * S]); cx.beginPath(); Q.forEach(q => cx.lineTo(...q)); cx.stroke(); cx.setLineDash([]); },
    hop: p => (p < .55 ? Math.sin(p / .55 * Math.PI) * 74 : p < .84 ? Math.sin((p - .55) / .29 * Math.PI) * 32 : Math.sin((p - .84) / .16 * Math.PI) * 11), // three bounces
    mark(cx, c, x, y, o, S, C) { if (o.lift < .1) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + (o.turn ?? 0) * .3; c.line([[x + Math.cos(a) * o.r * 1.18, y + Math.sin(a) * o.r * 1.18], [x + Math.cos(a) * o.r * 1.5, y + Math.sin(a) * o.r * 1.5]], C.sun, 4, 1); } ball(cx, x, y, o.r * .95, o.turn ?? o.ms / 260 * (o.lift > 0 ? 1 : 0) * Math.sign(o.dx || 1)); },
    burst(cx, x, y, u, S, C, word, rtl) { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = (40 + i * 37 % 70) * S * (1 - (1 - u) ** 3), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d + u * u * 60 * S; cx.save(); cx.translate(X, Y); cx.rotate(a + u * 9); cx.globalAlpha = clamp((1 - u) * 2.5); cx.fillStyle = [C.sun, '#fff', C.home, '#58b7ff'][i % 4]; cx.fillRect(-4 * S, -2.5 * S, 8 * S, 5 * S); cx.restore(); }
      const k = u < .25 ? 1.25 * u / .25 : u < .35 ? 1.25 - (u - .25) * 2.5 : 1; cx.save(); cx.translate(x, y - 58 * S); cx.rotate(-.08); cx.scale(k, k); cx.globalAlpha = clamp((1 - u) * 4); cx.font = `400 ${50 * S}px ${this.font}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.direction = rtl ? 'rtl' : 'ltr'; cx.lineJoin = 'round'; cx.lineWidth = 9 * S; cx.strokeStyle = C.deep; cx.strokeText(word, 0, 0); cx.fillStyle = C.sun; cx.fillText(word, 0, 0); cx.restore(); }
  },
  girl: {
    C: { sky: '#f9b4d0', shoal: '#fccfe1', land: '#fff7fa', deep: '#5a1746', sun: '#ffc93c', home: '#d6246e', label: '#5a1746', halo: '#fff7fa' }, tint: ['#efcbdd', '#d9b3ee', '#a054e6'],
    font: 'Marhey,"Baloo Bhaijaan 2",Tahoma,sans-serif', weight: 700, paper: '#fffafc', ink: '#5a1746', red: '#d6246e', ruled: true, coast: ['#e3659b', 2.4, [8, 7]],
    cloth: () => tile(44, 44, g => { g.fillStyle = '#f7a8c926'; g.fillRect(0, 0, 22, 44); g.fillRect(0, 0, 44, 22); }),        // gingham
    icon: svg('<g class="b"><path d="M0 1C2 4 10 2 9 8 7 12 1 9 0 2-1 9-7 12-9 8-10 2-2 4 0 1z" fill="#ffb3d6"/><path d="M0 1C1-7 9-12 12-7 14-2 7 3 0 1-7 3-14-2-12-7-9-12-1-7 0 1z" fill="#b06ae8"/><circle cx="8.300" cy="-5" r="1.900"/><circle cx="-8.300" cy="-5" r="1.900"/><path d="M0-4V6" stroke-width="2.600"/></g>'),
    trail(cx, c, Q, S, C) { cx.strokeStyle = C.home; cx.lineWidth = 4.2 * S; cx.lineCap = 'round'; cx.setLineDash([12 * S, 9 * S]); cx.beginPath(); Q.forEach(q => cx.lineTo(...q)); cx.stroke(); cx.setLineDash([]); },
    hop: p => Math.sin(Math.PI * p) * (34 + Math.sin(p * 19) * 13), bloom: true,                        // flutters rather than flies
    mark(cx, c, x, y, o) { const up = o.lift > 0; butterfly(cx, x, y - (up || o.turn != null ? 0 : 3), o.r * 1.02, up ? o.ms * 1.5 : o.ms / 2.4, up ? Math.sign(o.dx || 1) * .35 + Math.sin(o.ms / 170) * .14 : .1); },
    burst(cx, x, y, u, S) { for (let i = 0; i < 22; i++) { const a = i * 2.4, d = (34 + i * 41 % 80) * S * (1 - (1 - u) ** 2.4), X = x + Math.cos(a) * d + Math.sin(u * 7 + i) * 8 * S, Y = y + Math.sin(a) * d + u * u * 34 * S; cx.globalAlpha = clamp((1 - u) * 2.2); i % 3 ? flower(cx, X, Y, (5 + i % 4 * 1.6) * S, ['#fff', '#ffd9ea', '#e3ccfb'][i % 3], ['#e3659b', '#a054e6'][i % 2], u * 3) : heart(cx, X, Y, (5 + i % 4) * S, ['#d6246e', '#a054e6'][i % 2]); } cx.globalAlpha = 1; }
  }
};
export { HAND };
