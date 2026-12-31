// The shareable film: 9:16, drawn frame by frame from the same map, then recorded in the browser.
import { draw, frame, close, glide, ease, TAIL, C, FONT, world } from './map.js';
import { drawing, HAND } from './crayon.js';
const IN = 1700, OUT = 2600, PAGE = 5600, clamp = x => Math.min(1, Math.max(0, x));
const speed = f => Math.max(1, f.end / 7000);
export const length = f => IN + f.end / speed(f) + OUT + PAGE;
export function wrap(cx, text, width, size, weight, max, font = FONT) {
  for (;; size -= 2) {
    cx.font = `${weight} ${size}px ${font}`; const L = ['']; for (const w of text.split(' ')) { const n = L.length - 1, s = L[n] ? L[n] + ' ' + w : w; if (cx.measureText(s).width > width) L.push(w); else L[n] = s; }
    if ((L.length <= max && L.every(s => cx.measureText(s).width <= width)) || size < 22) return { L, size };
  }
}
// The page from the drawing book: who, the drawing, and the memory in their own words. tt runs from 0; pass Infinity for the finished page.
export function sheet(cx, W, H, tt, ms, o) {
  const S = W / 720, m = 44 * S, X = o.rtl ? W - m : m; cx.fillStyle = world.paper; cx.fillRect(0, 0, W, H);
  const hand = (s, y, size, max, color, u, mid) => { const q = wrap(cx, s, W - 2 * m, size, 700, max, HAND), h = q.size * 1.42; cx.save(); cx.fillStyle = color; cx.textAlign = mid ? 'center' : o.rtl ? 'right' : 'left'; cx.direction = o.rtl ? 'rtl' : 'ltr'; cx.textBaseline = 'alphabetic';
    q.L.forEach((l, i) => { const e = Math.min(1, Math.max(0, u * q.L.length - i)); if (!e) return; cx.save(); cx.beginPath(); cx.rect(o.rtl ? W * (1 - e) : 0, y + i * h, W * e, h * 1.1); cx.clip(); cx.fillText(l, mid ? W / 2 : X, y + i * h + q.size); cx.restore(); }); cx.restore(); return q.L.length * h; };
  const top = 40 * S + hand(o.say1, 34 * S, 46 * S, 2, world.ink, clamp(tt / 700)) + 8 * S, low = (o.mem ? 250 : 150) * S, h = H - top - low;
  cx.save(); cx.translate(0, top); cx.beginPath(); cx.rect(0, 0, W, h); cx.clip(); drawing(cx, W, h, o.then, o.season, { ms, base: clamp((tt - 200) / 2300), sky: clamp((tt - 900) / 1900), rtl: o.rtl, me: o.me, kid: o.kid, paper: world.paper, red: world.red, still: tt === Infinity }); cx.restore();
  let y = H - low + 22 * S; if (o.mem) y += hand(o.mem, y, 48 * S, 2, world.red, clamp((tt - 2500) / 1100), true) + 4 * S;
  if (o.mem) y = Math.max(y, H - 78 * S); hand(o.say2, y, (o.mem ? 32 : 44) * S, o.mem ? 1 : 2, world.ink, clamp((tt - (o.mem ? 3300 : 2500)) / 700), true);
}
/* o: rtl, name, say1, say2, title, url */
export function still(cx, W, H, f, t, o) {
  const S = W / 720, m = 48 * S, X = o.rtl ? W - m : m, ms = t < IN ? 450 : Math.min(f.total, 450 + (t - IN) * speed(f)), top = 330 * S, foot = 90 * S, end = clamp((t - (IN + f.end / speed(f)) - 250) / 700);
  const pad = { l: 20 * S, r: 20 * S, t: top, b: foot }, a = close(f, W), b = frame(f, W - 40 * S, H - top - foot);
  draw(cx, W, H, f, { cam: glide(a, b, (t - 900) / 2300), ms, turn: t / 900, S: 1.55 * S, pad, name: o.name, rtl: o.rtl, goal: o.goal });
  const text = (s, y, size, weight, color, max = 4) => { const big = weight > 700, q = wrap(cx, s, W - 2 * m, size, big ? world.weight : weight, max, big ? world.font : FONT); cx.fillStyle = color; cx.textAlign = o.rtl ? 'right' : 'left'; cx.direction = o.rtl ? 'rtl' : 'ltr'; cx.textBaseline = 'alphabetic'; q.L.forEach((l, i) => cx.fillText(l, X, y + q.size + i * q.size * 1.28)); };
  // the panel is navy, and turns sun yellow when the answer lands
  cx.fillStyle = C.deep; cx.fillRect(0, 0, W, top); 
  if (end < 1) { cx.globalAlpha = 1 - clamp(end * 3);
    if (t < IN) { text(o.say1, 62 * S, 62 * S, 800, '#ffffff', 3); }
    else { cx.fillStyle = C.sun; cx.textAlign = o.rtl ? 'right' : 'left'; cx.textBaseline = 'alphabetic'; const y = String(o.stamp(f.year(ms))); cx.direction = o.rtl ? 'rtl' : 'ltr'; const word = !/^\d/.test(y); wrap(cx, y, W - 2 * m, (word ? 112 : 168) * S, world.weight, 1, world.font); cx.fillText(y, X, (word ? 176 : 208) * S); text(o.than(f.year(ms)), 236 * S, 30 * S, 600, '#ffffff', 1); }
    cx.globalAlpha = 1; }
  if (end > 0) { const e = ease(end); cx.save(); cx.beginPath(); cx.rect(o.rtl ? W * (1 - e) : 0, 0, W * e, top); cx.clip(); cx.fillStyle = C.sun; cx.fillRect(0, 0, W, top); text(o.say1, 44 * S, 30 * S, 600, C.deep, 1); text(o.say2, 96 * S, 58 * S, 800, C.deep, 3); cx.restore(); }
  const tt = t - (IN + f.end / speed(f) + OUT); if (tt > 0) { cx.save(); cx.translate(0, H * (1 - ease(tt / 600))); sheet(cx, W, H - foot, tt - 350, t, o); cx.restore(); }
  cx.fillStyle = C.deep; cx.fillRect(0, H - foot, W, foot); cx.fillStyle = '#fff'; cx.textBaseline = 'middle'; cx.textAlign = 'center'; cx.direction = 'ltr'; cx.font = `600 ${25 * S}px ${FONT}`; cx.fillText(o.url, W / 2, H - foot / 2);
}
export const kind = () => typeof MediaRecorder === 'undefined' ? '' : ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(k => MediaRecorder.isTypeSupported(k)) || '';
export function record(canvas, f, o, signal) {
  return new Promise((ok, no) => {
    const type = kind(); if (!type || !canvas.captureStream) return no(Error('unsupported'));
    const cx = canvas.getContext('2d'); still(cx, canvas.width, canvas.height, f, 0, o);
    const stream = canvas.captureStream(30), rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6e6 }), parts = []; let t0;
    rec.ondataavailable = e => e.data.size && parts.push(e.data); rec.onerror = () => no(Error('recording'));
    rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); signal.aborted ? no(Error('stopped')) : ok(new Blob(parts, { type: type.split(';')[0] })); };
    signal.addEventListener('abort', () => rec.state !== 'inactive' && rec.stop());
    rec.start(500);
    requestAnimationFrame(function step(n) { if (signal.aborted) return; t0 ??= n; const t = n - t0; still(cx, canvas.width, canvas.height, f, Math.min(t, length(f)), o); t < length(f) + 150 ? requestAnimationFrame(step) : rec.stop(); });
  });
}
