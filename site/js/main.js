import { T } from './text.js';
import { unpack, decode, weather, mean, match, path, lat, lon, LAST, FIRST_BORN } from './climate.js';
import * as M from './map.js';
import { landscape, moment } from './scene.js';
import { drawing, HAND } from './crayon.js';
import { WORLDS } from './worlds.js';
import { norm, index, find } from './search.js';
import { sheet, length, record } from './film.js';

const $ = id => document.getElementById(id), t = () => kid === 'girl' && T[lang].her ? { ...T[lang], ...T[lang].her } : T[lang], rtl = () => lang === 'ar', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOME = 'https://said-cmd777.github.io/childhood-weather/', esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let kid = 'none'; try { if (WORLDS[localStorage.kid]) kid = localStorage.kid; } catch {}
let lang = 'en'; try { lang = localStorage.lang; } catch {}
if (!T[lang]) lang = (navigator.languages || [navigator.language || 'en']).map(l => l.slice(0, 2)).find(l => T[l]) || 'en';
const NEWEST = Math.max(2026, new Date().getFullYear()), fresh = () => year + 5 >= LAST || (year > 1995 && m.stay && Math.abs(mean(weather(D, home)) - mean(m.then)) < .1); // a childhood too recent to have changed
let D, K, home = -1, year = 1970, m = null, film = null, ms = 0, playing = false, world = false, cam = null, from = null, camAt = 0, job = 0, prev = 0;

/* ---------- data ---------- */
async function load() {
  const small = 'DecompressionStream' in window, size = small ? 2.45e6 : 8.4e6; // phones too old to unzip get the plain file
  const land = fetch('land.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }), r = await fetch(small ? 'data.bin' : 'data.json'); if (!r.ok) throw Error(r.status);
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; $('dawn').style.setProperty('--p', Math.min(1, n / size)); }
  const all = new Blob(parts), d = small ? decode(await new Response(all.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : unpack(JSON.parse(await all.text())); M.setLand(await land);
  d.my = Float32Array.from(d.lat, v => M.merc(v / 100)); K = index(d.towns); D = d;
}
const name = i => (rtl() && D.towns[i][1]) || D.towns[i][0];
const country = i => { const c = D.towns[i][3]; if (!c || /^X/.test(c) && c !== 'XK') return ''; try { return new Intl.DisplayNames([lang], { type: 'region' }).of(c); } catch { return c; } };
const full = i => { const c = country(i); return c ? name(i) + (rtl() ? '، ' : ', ') + c : name(i); };

/* ---------- the map ---------- */
const inset = () => { const r = $('map').getBoundingClientRect(), p = $('say').getBoundingClientRect(), side = r.width > 820; return { w: r.width, h: r.height, pad: { l: side && !rtl() ? p.right - 20 : 0, r: side && rtl() ? r.width - p.left - 20 : 0, t: side ? 0 : $('than').getBoundingClientRect().bottom - r.top + 6, b: side ? 104 : 72 } }; };
function target() { const { w, h, pad } = inset(), W = w - pad.l - pad.r; return world ? M.globe(W, h) : M.frame(film, W, h - pad.b - Math.max(60, pad.t)); }
function paint(now = performance.now()) {
  if (!film) return; const c = $('map'), { w, h, pad } = inset(), q = Math.min(2, devicePixelRatio || 1); if (!w) return;
  if (c.width !== Math.round(w * q) || c.height !== Math.round(h * q)) { c.width = Math.round(w * q); c.height = Math.round(h * q); }
  cam = M.glide(from, target(), calm ? 1 : (now - camAt) / 1500);
  const x = c.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0); const o = c.getBoundingClientRect(), keep = ['now', 'than', 'view'].map(i => { const b = $(i).getBoundingClientRect(); return [b.left - o.left - 6, b.top - o.top, b.right - o.left + 6, b.bottom - o.top]; });
  M.draw(x, w, h, film, { cam, ms, pad, keep, name, rtl: rtl(), goal: t().goal });
  const y = film.year(ms); $('now').textContent = stamp(y); $('now').classList.toggle('word', y >= LAST - .05); $('than').textContent = than(y);
  if (document.activeElement !== $('time') || playing) $('time').value = y; $('time').setAttribute('aria-valuetext', stamp(y));
}
const stamp = y => y >= LAST - .05 ? t().today : Math.round(y + 5); // a year stands for the ten around it
const than = y => { const x = Math.round((mean(weather(D, home, y)) - mean(m.then)) * 10) / 10, L = t(); return Math.abs(x) < .1 ? L.same(name(home)) : L.than(name(home), x > 0 ? L.warm(x.toFixed(1)) : L.cool((-x).toFixed(1))); };
let raf = 0; const clip = x => Math.max(0, Math.min(60, x)); // a frame can be stamped just before the click that asked for it
function tick(now) {
  raf = 0; const dt = clip(now - prev); prev = now;
  if (playing) { ms += dt; if (ms >= film.total) { ms = film.total; play(false); } }
  paint(now); if (playing || now - camAt < 1550) wake();
}
function wake() { if (!raf) raf = requestAnimationFrame(tick); }
function look() { from = cam; camAt = performance.now(); prev = camAt; wake(); }
function play(on) { playing = on; if (on && ms >= film.total) ms = 0; $('play').classList.toggle('on', on); $('play').setAttribute('aria-label', on ? t().pause : t().play); prev = performance.now(); if (on) wake(); }
function finish() { return new Promise(ok => { // works out the years in slices so the page never freezes
  const id = ++job, g = path(D, m); const slice = () => { if (id !== job) return ok(null); const s = performance.now(); let r; do r = g.next(); while (!r.done && performance.now() - s < 12); r.done ? ok(r.value) : setTimeout(slice); }; slice();
}); }

/* ---------- words ---------- */
function words() {
  const L = t(), h = name(home), d = full(m.best), dt = Math.round((mean(weather(D, home)) - mean(m.then)) * 10) / 10, diff = dt >= 0 ? L.warm(dt.toFixed(1)) : L.cool((-dt).toFixed(1));
  $('head').textContent = fresh() ? L.young(h) : m.stay ? L.stay(h) : m.none ? L.none(d) : L.head(d);
  let dl = lon(D, m.best) - lon(D, home); if (dl > 180) dl -= 360; if (dl < -180) dl += 360; const rad = Math.PI / 180;
  const a = lat(D, home) * rad, b = lat(D, m.best) * rad, br = Math.atan2(Math.sin(dl * rad) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(dl * rad)) / rad;
  const up = Math.round((D.alt[m.best] - D.alt[home]) / 10) * 10, dir = L.dirs[Math.round(((br + 360) % 360) / 45) % 8], left = film?.path.left;
  $('sub').textContent = fresh() ? L.subyoung(h) : m.stay ? L.substay(h, diff) : L.sub(h, year + 5, year + 14, Math.round(m.km).toLocaleString('en'), dir, up >= 100 ? L.up(up) : up <= -100 ? L.down(-up) : '') + (left ? L.left(h, Math.floor((left + 5) / 10) * 10, diff) : L.nowis(h, diff));
  $('map').setAttribute('aria-label', L.aria(h, d)); $('view').textContent = world ? L.near : L.world;
  // three views of the window, and the season bars under it
  const V = views(); if (which >= V.length) which = 0; $('pick').innerHTML = V.map((v, i) => `<button type="button" id="v${i}" aria-pressed="${i === which}"><i style="background:${v[1]}"></i>${esc(v[2])}</button>`).join('');
  const all = V.flatMap(r => r[0].flatMap(s => [s[0], s[1]])), lo = Math.min(...all) - 1, hi = Math.max(...all) + 1, pc = v => (v - lo) / (hi - lo) * 100;
  $('sea').innerHTML = L.sea.map((n, s) => `<div><h4>${n}</h4>${V.map(r => { const [x, y, mm] = r[0][s]; return `<div class="row"><div class="trk"><i style="left:${pc(y)}%;width:${pc(x) - pc(y)}%;background:${r[1]}"></i></div><span dir="ltr">${Math.round(y)}° – ${Math.round(x)}°</span><span>${Math.round(mm)} ${L.mm}</span></div>`; }).join('')}</div>`).join('');
  $('fiveh').textContent = L.five(h); const c = change(), r = (v, w) => Math.round(v) === Math.round(w) ? v.toFixed(1) : Math.round(v); $('felt').hidden = !c; if (c) $('felt').textContent = L.felt(L[c.k ? 'nights' : 'days'][c.s], r(c.a, c.b), r(c.b, c.a)); baseAt = 0;
}
// the days or nights that changed most since that childhood, if any did by enough to feel
const change = () => { if (fresh()) return null; const w = weather(D, home); let o = null; for (let s = 0; s < 4; s++) for (const k of [0, 1]) { const a = m.then[s][k], b = w[s][k]; if (Math.abs(b - a) >= .8 && (!o || Math.abs(b - a) > Math.abs(o.b - o.a))) o = { s, k, a, b }; } return o; };
const views = () => { const L = t(), h = name(home), V = fresh() ? [[m.then, M.C.home, L.k3(h)]] : [[m.then, M.C.home, L.k1(h)], [weather(D, home), M.C.deep, L.k3(h)]]; if (!m.stay) V.push([weather(D, m.best), M.C.sun, L.k2(name(m.best))]); return V; };
const BIRTHS = [1945, 1955, 1965, 1975, 1985];
function five() {
  const L = t(), R = BIRTHS.map(y => match(D, home, y)), far = Math.max(...R.map(r => r.km), 1);
  $('lanes').innerHTML = R.map((r, i) => `<button type="button" class="lane" data-y="${BIRTHS[i]}" aria-pressed="${BIRTHS[i] === year}" style="--d:${i * .12}s;--w:${r.stay ? 0 : 6 + 94 * r.km / far}%"><b>${L.bornin(BIRTHS[i])}</b><span class="way"><i></i>${M.world.icon}</span><span class="to">${r.stay ? L.home : `${esc(full(r.best))}<br>${Math.round(r.km).toLocaleString('en')} ${rtl() ? 'كم' : 'km'}`}</span></button>`).join('');
}
function chrome() {
  const L = t(), e = document.documentElement; e.lang = lang; e.dir = rtl() ? 'rtl' : 'ltr'; document.title = L.title;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = L[e.dataset.t]); $('time').setAttribute('aria-label', L.time); $('mem').placeholder = L.memph; $('play').setAttribute('aria-label', playing ? L.pause : L.play); $('scene').setAttribute('aria-label', L.ariawin);
  $('how').innerHTML = L.how.map(x => `<div><h4>${x[0]}</h4><p>${x[1]}</p></div>`).join('');
}

/* ---------- choosing ---------- */
const slug = i => { const s = norm(D.towns[i][0]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return s ? `${s}-${(D.towns[i][3] || 'xx').toLowerCase()}` : ''; };
async function go(i) {
  const moved = i !== home; home = i; m = match(D, i, year); $('town').value = full(home); playing = false;
  const s = slug(home); if (s) try { history.replaceState(null, '', `#${s}-${year}`); } catch {}
  film = null; words(); const p = await finish(); if (!p) return;
  film = M.plan(D, m, p); world = false; if (moved) five(); else document.querySelectorAll('.lane').forEach(b => b.setAttribute('aria-pressed', +b.dataset.y === year));
  const flat = p.first >= LAST; $('time').disabled = $('play').disabled = flat; $('time').min = flat ? LAST - 1 : p.first; $('time').max = LAST; $('t0').textContent = flat ? '' : p.first + 5; $('t1').textContent = t().today;
  $('time').style.setProperty('--cut', (p.left ? (p.left - p.first) / Math.max(1, LAST - p.first) * 100 : 100) + '%');
  words(); document.body.classList.add('ready'); { const { w, pad } = inset(); from = cam || { ...M.globe(w - pad.l - pad.r, 700) }; } camAt = performance.now(); ms = calm ? film.total : 0; calm ? paint() : play(true);
}
function fromHash() {
  const h = location.hash.slice(1).match(/^(.+)-(\d{4})$/); if (!h) return false;
  const y = +h[2], i = D.towns.findIndex((_, j) => slug(j) === h[1]); if (i < 0 || y < FIRST_BORN || y > NEWEST) return false;
  year = y; $('year').value = y; go(i); return true;
}
let hits = [], sel = 0;
function show() {
  const l = $('list'), open = document.activeElement === $('town') && $('town').value.trim() !== '' && hits !== null; l.hidden = !open; $('town').setAttribute('aria-expanded', open);
  if (!open) return $('town').removeAttribute('aria-activedescendant');
  l.innerHTML = hits.length ? hits.map((i, n) => `<li role="option" id="o${n}" aria-selected="${n === sel}"><span>${esc(name(i))}</span><span>${esc(country(i))}</span></li>`).join('') : `<li>${t().nores}</li>`;
  hits.length ? $('town').setAttribute('aria-activedescendant', 'o' + sel) : $('town').removeAttribute('aria-activedescendant');
}
const choose = n => { if (hits && hits[n] != null) { const i = hits[n]; hits = null; $('list').hidden = true; $('town').setAttribute('aria-expanded', false); go(i); $('town').blur(); } };
$('town').addEventListener('input', () => { if (!D) return; hits = find(K, $('town').value); sel = 0; show(); });
$('town').addEventListener('focus', () => $('town').select());
$('town').addEventListener('blur', () => { $('list').hidden = true; $('town').setAttribute('aria-expanded', false); if (home >= 0) $('town').value = full(home); });
$('town').addEventListener('keydown', e => {
  if (e.isComposing || !hits) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { sel = (sel + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; show(); $('o' + sel)?.scrollIntoView({ block: 'nearest' }); } }
  else if (e.key === 'Enter') { e.preventDefault(); choose(sel); } else if (e.key === 'Escape') $('town').blur();
});
$('list').addEventListener('pointerdown', e => e.preventDefault());
$('list').addEventListener('click', e => { const li = e.target.closest('[role=option]'); if (li) choose(+li.id.slice(1)); });
$('form').addEventListener('submit', e => e.preventDefault());
$('year').innerHTML = Array.from({ length: NEWEST - FIRST_BORN + 1 }, (_, i) => `<option>${NEWEST - i}</option>`).join(''); $('year').value = year;
$('year').addEventListener('change', () => { year = +$('year').value; if (home >= 0) go(home); });
$('lang').innerHTML = Object.entries(T).map(([k, v]) => `<option value="${k}" lang="${k}">${v.lang}</option>`).join(''); $('lang').value = lang;
$('lang').addEventListener('change', () => { lang = $('lang').value; try { localStorage.lang = lang; } catch {} chrome(); if (m) { $('t1').textContent = t().today; $('town').value = full(home); words(); five(); look(); } });
$('view').addEventListener('click', () => { if (!film) return; world = !world; $('view').textContent = world ? t().near : t().world; look(); });
$('play').addEventListener('click', () => film && play(!playing));
$('time').addEventListener('input', () => { if (!film) return; play(false); ms = +$('time').value >= LAST ? film.total : film.when(+$('time').value); wake(); });
$('lanes').addEventListener('click', e => { const b = e.target.closest('.lane'); if (!b) return; year = +b.dataset.y; $('year').value = year; go(home); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });

/* ---------- the window ---------- */
let which = 0, q0 = 0, seen = false, sprev = 0, baseAt = 0, skyAt = 0, shown = -1, frame = '', chosen = -1;
try { $('mem').value = localStorage.memory || ''; } catch {}
$('mem').addEventListener('input', () => { try { localStorage.memory = $('mem').value; } catch {} });
$('pick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; which = +b.id.slice(1); baseAt = 0; [...$('pick').children].forEach((c, i) => c.setAttribute('aria-pressed', i === which)); if (calm) season(performance.now()); });
$('sea').addEventListener('click', e => { const i = [...$('sea').children].indexOf(e.target.closest('#sea>div')); if (i >= 0) { q0 = chosen = i; if (calm) season(performance.now()); } });
$('scene').addEventListener('click', () => { if (!m) return; q0 = chosen = (Math.round(q0) + 1) % 4; if (calm) season(performance.now()); }); // tap the picture for the next season
function season(now) {
  const c = $('scene'), r = c.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); if (m && r.width) {
    const W = Math.round(r.width * q), H = Math.round(r.height * q); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const hand = which === 0; if (!baseAt) { baseAt = skyAt = now; frame = ''; } const base = calm ? 1 : (now - baseAt) / 2800;
    if (!calm && (!hand || base > 1)) q0 = (q0 + clip(now - sprev) / (hand ? 6500 : 4200)) % 4; sprev = now;
    const k = Math.round(q0) % 4; if (k !== shown) { shown = k; if (base > 1) skyAt = now; } $('scene').parentNode.classList.toggle('hand', hand);
    const x = c.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0); let w; const s = k;
    if (hand) { // redrawn about ten times a second, like flipping through a drawing book
      const sky = calm ? 1 : (now - skyAt - (skyAt === baseAt ? 900 : 0)) / 1700, id = [Math.floor(now / 95), W, H].join(); w = { hi: m.then[k][0], lo: m.then[k][1] };
      if (base < 1 || sky < 1 || id !== frame || calm) { frame = id; drawing(x, r.width, r.height, m.then, k, { ms: calm ? 400 : now, base, sky, rtl: rtl(), me: t().me, kid, paper: M.world.paper, red: M.world.red, still: calm }); }
    } else w = landscape(x, r.width, r.height, views()[which][0], q0, calm ? 4000 : now);
   
    $('sname').textContent = t().sea[s]; $('stemp').textContent = `${Math.round(w.lo)}° – ${Math.round(w.hi)}°`; [...$('sea').children].forEach((d, i) => d.classList.toggle('on', i === s));
  }
  if (seen && !calm) requestAnimationFrame(season);
}
const eye = new IntersectionObserver(es => es.forEach(e => { const was = seen; seen = e.isIntersecting; if (seen && !was) { sprev = performance.now(); requestAnimationFrame(season); } })); eye.observe($('scene'));
const eye2 = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in', e.isIntersecting)), { threshold: .3 }); eye2.observe($('lanes'));

/* ---------- sharing ---------- */
const says = () => [t().say1(name(home), year), fresh() ? t().say2young() : m.stay ? t().say2stay() : t().say2(full(m.best))];
const card = () => { const [say1, say2] = says(); return { rtl: rtl(), name, say1, say2, than, stamp, kid, goal: t().goal, me: t().me, mem: $('mem').value.trim(), then: m.then, season: chosen >= 0 ? chosen : change()?.s ?? 2, url: HOME.replace(/^https:..|\/$/g, '') }; };
$('copy').addEventListener('click', async () => { if (!m) return; const b = $('copy'); try { await navigator.clipboard.writeText(says().join(' ') + '\n' + HOME + location.hash); b.textContent = t().copied; } catch { b.textContent = t().failed; } setTimeout(() => b.textContent = t().copy, 2000); });
let url = '', stop = null;
const open = () => { play(false); $('msg').textContent = ''; for (const i of ['reel', 'img', 'vid', 'save', 'share', 'bar']) $(i).hidden = true; $('dlg').showModal(); };
const fonts = () => Promise.all([document.fonts?.ready, document.fonts?.load(`${M.world.weight} 40px ${M.world.font}`, says().join(' ') + '0123456789' + t().today + t().goal), document.fonts?.load(`700 40px ${HAND}`, Object.values(card()).filter(s => typeof s === 'string').join(' ') + name(home) + name(m.best))]).catch(() => {});
// phones can hand the picture or the video straight to another app
const offer = file => { if (!navigator.canShare?.({ files: [file] })) return; $('share').hidden = false; $('share').onclick = () => navigator.share({ files: [file], text: says().join(' ') + ' ' + HOME + location.hash }).catch(() => {}); };
$('card').addEventListener('click', () => $('pic').click());
$('pic').addEventListener('click', async () => {
  if (!film) return; await fonts(); open(); const c = document.createElement('canvas'), W = 1200, H = 1500, map = 420, k = card(); c.width = W; c.height = H; const x = c.getContext('2d');
  sheet(x, W, H - map, Infinity, 400, k); // the drawing on top, the map under it
  x.save(); x.translate(0, H - map); x.beginPath(); x.rect(0, 0, W, map); x.clip(); M.draw(x, W, map, film, { cam: M.frame(film, W * .8, map), ms: film.total, S: 1.7, pad: { b: 44 }, name, rtl: rtl() }); x.restore();
  x.fillStyle = M.C.deep; x.fillRect(0, H - 48, W, 48); x.fillStyle = '#fff'; x.font = `600 24px ${M.FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr'; x.fillText(k.url, W / 2, H - 23);
  $('img').src = c.toDataURL('image/png'); $('img').alt = [...says(), k.mem].join(' '); $('img').hidden = false; $('msg').textContent = t().savepic;
  const b = await new Promise(ok => c.toBlob(ok, 'image/png')); if (b && $('dlg').open && !$('img').hidden) offer(new File([b], `childhood-weather-${year}.png`, { type: b.type }));
});
$('video').addEventListener('click', async () => {
  if (!film) return; await fonts(); open(); stop = new AbortController(); const s = stop.signal, c = $('reel'); c.hidden = $('bar').hidden = false; $('msg').textContent = t().recording;
  $('bar').style.animation = 'none'; void $('bar').offsetWidth; $('bar').style.animation = `fill ${length(film)}ms linear forwards`;
  try {
    const b = await record(c, film, card(), s); if (s.aborted) return; const file = new File([b], `childhood-weather-${year}.${b.type.includes('mp4') ? 'mp4' : 'webm'}`, { type: b.type }); URL.revokeObjectURL(url); url = URL.createObjectURL(b);
    c.hidden = $('bar').hidden = true; $('vid').src = url; $('vid').hidden = false; $('vid').play().catch(() => {}); $('save').href = url; $('save').download = file.name; $('save').hidden = false; $('msg').textContent = t().saved;
    offer(file);
  } catch (e) { if (!s.aborted) { console.warn(e); c.hidden = $('bar').hidden = true; $('msg').textContent = t().novideo; } }
});
$('dlg').addEventListener('close', () => { stop?.abort(); $('vid').pause(); });
$('close').addEventListener('click', () => $('dlg').close());

/* ---------- boy, girl, or neither ---------- */
function wear() { document.documentElement.dataset.world = kid; M.dress(kid); document.querySelector('[name=theme-color]').content = M.C.sky; for (const k of ['boy', 'girl']) $(k).setAttribute('aria-pressed', k === kid); }
function become(k, e) {
  kid = kid === k ? 'none' : k; try { localStorage.kid = kid; } catch {}
  const b = e.currentTarget.getBoundingClientRect(), s = document.documentElement.style; s.setProperty('--vx', b.left + b.width / 2 + 'px'); s.setProperty('--vy', b.top + b.height / 2 + 'px');
  const change = () => { wear(); chrome(); if (m) { $('t1').textContent = t().today; words(); five(); } paint(); };
  !calm && document.startViewTransition ? document.startViewTransition(change).finished.catch(() => {}).then(() => { if (film) { ms = 0; play(true); } }) : change();
  document.fonts?.load(`${M.world.weight} 40px ${WORLDS[kid].font}`, '2018' + t().goal).then(() => wake()).catch(() => {});
}
for (const k of ['boy', 'girl']) $(k).addEventListener('click', e => become(k, e));

addEventListener('hashchange', () => { if (D) fromHash(); });
const ro = new ResizeObserver(() => wake()); ro.observe($('map'));
wear(); chrome();
load().then(() => { if (!fromHash()) { const k = { ar: 'baghdad-iq', fr: 'paris-fr', es: 'madrid-es' }[lang] || 'new-york-us'; go(D.towns.findIndex((_, i) => slug(i) === k)); } document.fonts?.ready.then(() => wake()); })
  .catch(e => { console.error(e); $('dawn').hidden = true; $('head').textContent = t().err; });
