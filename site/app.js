{
const $ = id => document.getElementById(id);
const T = {
  en: {
    title: 'Where did my childhood weather go?', grew: 'I grew up in', born: 'Born in', pic: 'Make a picture', copy: 'Copy the sentence', copied: 'Copied', failed: 'Copy failed: select the text instead',
    save: 'Press and hold the picture, or right-click it, to save it.', close: 'Close', near: 'Zoom to my town', world: 'See the whole world', other: 'العربية',
    head: d => `Your childhood weather now lives in ${d}`, stay: h => `Your childhood weather still lives in ${h}`, none: d => `No town has your childhood weather any more. ${d} comes closest`,
    sub: (h, a, b, km, dir, up, dt) => `The years ${a} to ${b} in ${h} felt like this place does today: ${km} km ${dir}${up}. ${h} itself is now ${dt}.`,
    substay: (h, dt) => `${h} is now ${dt} than in your childhood, but its weather is still about as close to those years as anywhere else’s.`,
    warm: x => `${x}°C warmer`, cool: x => `${x}°C cooler`, up: m => ` and ${m} m higher up`, down: m => ` and ${m} m lower down`,
    dirs: ['to the north', 'to the northeast', 'to the east', 'to the southeast', 'to the south', 'to the southwest', 'to the west', 'to the northwest'],
    why: 'A typical day in each season, from its low to its high, and the season’s rain', sea: ['Winter', 'Spring', 'Summer', 'Autumn'], k1: h => `${h} in your childhood`, k2: d => `${d} today`, k3: h => `${h} today`, mm: 'mm',
    how: [['How it finds the place', 'It compares highs, lows and rain in all four seasons across 26,000 towns, and picks the nearest one that matches your years from age 5 to 14. Brighter dots on the map match better.'],
      ['How sure it is', 'Think of an area, not one exact town. When we rebuilt childhoods from only odd or only even years, 76% of answers landed within 150 km of each other. In a test with no climate change to find, it still moved 14% of towns; for children of the 1970s it moves 88%.'],
      ['What it leaves out', '“Today” means 2013 to 2022. Wind, humidity and snow are not compared. Very local weather, such as a sea breeze or a city’s own heat, is smoothed over.']],
    src: 'Weather: ERA5 reanalysis, contains modified Copernicus Climate Change Service information, through WeatherBench 2. Neither the European Commission nor ECMWF is responsible for any use of it. Towns: © OpenStreetMap contributors, Overture Maps Foundation. Heights: Terrain Tiles on AWS. Coastlines: Natural Earth.',
    nores: 'No town found. Try another spelling, or a larger town nearby.', err: 'The weather data did not load. Check your connection and reload the page.', say: (h, y, d) => `I grew up in ${h}, born in ${y}. My childhood weather now lives in ${d}.`, saystay: (h, y) => `I grew up in ${h}, born in ${y}. My childhood weather still lives there.`,
    aria: (h, d) => `Map with an arrow from ${h} to ${d}`
  },
  ar: {
    title: 'أين ذهب طقس طفولتي؟', grew: 'نشأتُ في', born: 'مولود عام', pic: 'اصنع صورة', copy: 'انسخ الجملة', copied: 'تم النسخ', failed: 'تعذّر النسخ، حدّد النص وانسخه',
    save: 'اضغط مطوّلاً على الصورة، أو انقر بالزر الأيمن، لحفظها.', close: 'إغلاق', near: 'قرّب إلى بلدتي', world: 'شاهد العالم كله', other: 'English',
    head: d => `طقس طفولتك يعيش اليوم في ${d}`, stay: h => `طقس طفولتك ما زال يعيش في ${h}`, none: d => `لم يبقَ طقس طفولتك في أي بلدة، وأقربها إليه ${d}`,
    sub: (h, a, b, km, dir, up, dt) => `كانت ${h} بين ${a} و${b} تشبه هذا المكان اليوم، وهو على بعد ${km} كم ${dir}${up}. أما ${h} نفسها فهي الآن ${dt}.`,
    substay: (h, dt) => `${h} الآن ${dt} مما كانت في طفولتك، لكن طقسها ما زال قريباً من تلك السنوات بقدر أي مكان آخر.`,
    warm: x => `أدفأ بمقدار ${x} درجة`, cool: x => `أبرد بمقدار ${x} درجة`, up: m => `، وأعلى بنحو ${m} م`, down: m => `، وأخفض بنحو ${m} م`,
    dirs: ['شمالاً', 'إلى الشمال الشرقي', 'شرقاً', 'إلى الجنوب الشرقي', 'جنوباً', 'إلى الجنوب الغربي', 'غرباً', 'إلى الشمال الغربي'],
    why: 'يوم معتاد في كل فصل، من أبرد ساعاته إلى أدفئها، مع مطر الفصل', sea: ['الشتاء', 'الربيع', 'الصيف', 'الخريف'], k1: h => `${h} في طفولتك`, k2: d => `${d} اليوم`, k3: h => `${h} اليوم`, mm: 'مم',
    how: [['كيف نجد المكان', 'نقارن الحرارة العظمى والصغرى والمطر في الفصول الأربعة عبر 26 ألف بلدة، ثم نختار أقرب بلدة تشبه سنواتك من الخامسة إلى الرابعة عشرة. كلما كانت النقطة أشد صفرة كان التشابه أكبر.'],
      ['ما مدى الثقة؟', 'فكّر في منطقة لا في بلدة بعينها. حين أعدنا بناء الطفولة من السنوات الفردية وحدها ثم الزوجية وحدها، وقعت 76% من الإجابات ضمن 150 كم من بعضها. وفي اختبار بلا أي تغيّر مناخي نقلت الطريقة 14% من البلدات خطأً، أما طقس السبعينيات فتنقله في 88% منها.'],
      ['ما الذي لا نحسبه', '«اليوم» هنا يعني 2013 إلى 2022. لا نقارن الرياح والرطوبة والثلج. والطقس شديد المحلية، كنسيم البحر أو حرارة المدينة نفسها، يظهر مخففاً.']],
    src: 'الطقس: إعادة التحليل ERA5، وتتضمن معلومات معدّلة من خدمة كوبرنيكوس لتغير المناخ عبر WeatherBench 2، ولا تتحمل المفوضية الأوروبية ولا ECMWF مسؤولية استخدامها. البلدات: © المساهمون في OpenStreetMap ومؤسسة Overture Maps. الارتفاعات: Terrain Tiles على AWS. السواحل: Natural Earth.',
    nores: 'لم نجد هذه البلدة. جرّب كتابتها بالحروف اللاتينية، أو اختر مدينة أكبر قريبة.', err: 'لم تُحمّل بيانات الطقس. تحقق من الاتصال ثم أعد تحميل الصفحة.', say: (h, y, d) => `نشأتُ في ${h}، مواليد ${y}. طقس طفولتي يعيش اليوم في ${d}.`, saystay: (h, y) => `نشأتُ في ${h}، مواليد ${y}. طقس طفولتي ما زال يعيش هناك.`,
    aria: (h, d) => `خريطة عليها سهم من ${h} إلى ${d}`
  }
};
let lang = 'en'; try { lang = localStorage.lang || ((navigator.language || '').startsWith('ar') ? 'ar' : 'en'); } catch { lang = (navigator.language || '').startsWith('ar') ? 'ar' : 'en'; }
if (!T[lang]) lang = 'en';
let D, land, keys, home = -1, year = 1970, res = null, world = false, prog = 1, raf = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const t = () => T[lang];

/* ---------- data ---------- */
const un = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0655\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/['’`ʻ-]/g, ' ').replace(/\s+/g, ' ').trim();
async function load() {
  const r = await fetch('data.json'); if (!r.ok) throw Error(r.status);
  const total = 6.6e6, rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; $('load').firstChild.style.width = Math.min(100, n / total * 100) + '%'; }
  const d = JSON.parse(await new Blob(parts).text());
  for (const [k, A] of [['lat', Int16Array], ['lon', Int16Array], ['alt', Int16Array], ['temp', Int16Array], ['rain', Uint16Array], ['sd', Uint8Array], ['dT', Int8Array], ['rR', Uint8Array]]) d[k] = un(d[k], A);
  const l = await fetch('land.json'); if (!l.ok) throw Error(l.status);
  land = await l.json(); D = d; D.n = d.towns.length;
  keys = d.towns.map(w => [norm(w[0]), norm(w[1]), norm(w[2])]);
}
const name = i => (lang === 'ar' && D.towns[i][1]) || D.towns[i][0];
const country = i => { const c = D.towns[i][3]; if (!c || /^X/.test(c) && c !== 'XK') return ''; try { return new Intl.DisplayNames([lang], { type: 'region' }).of(c); } catch { return c; } };
const full = i => { const c = country(i); return c ? name(i) + (lang === 'ar' ? '، ' : ', ') + c : name(i); };
const lat = i => D.lat[i] / 100, lon = i => D.lon[i] / 100, rad = Math.PI / 180;
const km = (a, b) => 12742 * Math.asin(Math.sqrt(Math.sin((lat(a) - lat(b)) * rad / 2) ** 2 + Math.cos(lat(a) * rad) * Math.cos(lat(b) * rad) * Math.sin((lon(a) - lon(b)) * rad / 2) ** 2));

/* Weather of town i: 4 seasons, winter first, each [high, low, rain mm]. born = null means today. */
function weather(i, born) {
  const E = D.eras, e = born == null ? 0 : Math.max(0, Math.min(E.length - 1.0001, (born + 5 - E[0]) / 5)), e0 = Math.floor(e), w = e - e0, o = [];
  for (let s = 0; s < 4; s++) {
    let hi = D.temp[i * 8 + s * 2] / 100, lo = D.temp[i * 8 + s * 2 + 1] / 100, mm = D.rain[i * 4 + s] / 10;
    if (born != null) {
      const g = v => { const b = (i * E.length + e0) * 8 + s * 2 + v; return (D.dT[b] * (1 - w) + D.dT[b + 8] * w) / 20; }, q = (i * E.length + e0) * 4 + s;
      hi += g(0); lo += g(1); mm *= (D.rR[q] * (1 - w) + D.rR[q + 4] * w) / 100;
    }
    o.push([hi, lo, mm]);
  }
  return o;
}
/* Difference in units of the town's own year-to-year swings, then the nearest town among the good matches. */
function match(i, born) {
  const c = weather(i, born), v = [], sd = [];
  for (let s = 0; s < 4; s++) { v.push(c[s][0], c[s][1], Math.sqrt(c[s][2])); for (let k = 0; k < 3; k++) sd.push(40 / D.sd[i * 12 + s * 3 + k]); }
  const d = new Float32Array(D.n); let m = 1e9;
  for (let j = 0; j < D.n; j++) {
    let q = 0;
    for (let s = 0; s < 4; s++) q += ((D.temp[j * 8 + s * 2] / 100 - v[s * 3]) * sd[s * 3]) ** 2 + ((D.temp[j * 8 + s * 2 + 1] / 100 - v[s * 3 + 1]) * sd[s * 3 + 1]) ** 2 + ((Math.sqrt(D.rain[j * 4 + s] / 10) - v[s * 3 + 2]) * sd[s * 3 + 2]) ** 2;
    d[j] = Math.sqrt(q / 12);
    if (d[j] < m && (j === i || km(i, j) > 20)) m = d[j];
  }
  const lim = Math.max(m * 1.25, .35); let b = i, k = 1e9;
  if (d[i] > lim) for (let j = 0; j < D.n; j++) if (d[j] <= lim) { const x = km(i, j); if (x > 20 && x < k) { k = x; b = j; } }
  return { d, best: b, km: b === i ? 0 : k, min: m, then: c, stay: b === i, none: b !== i && m > 1.15 };
}

/* ---------- map ---------- */
const merc = y => Math.log(Math.tan(Math.PI / 4 + Math.max(-78, Math.min(80, y)) * rad / 2)) / rad;
function draw(cx, W, H, p, wide, font = 15) {
  const hx = lon(home), hy = merc(lat(home)); let bx = lon(res.best), by = merc(lat(res.best));
  if (bx - hx > 180) bx -= 360; if (hx - bx > 180) bx += 360;
  let k, mx, my;
  if (wide) { k = Math.max(W / 360, H / 190); mx = W >= 360 * k - 1 ? 10 : (hx + bx) / 2; my = 25; }
  else { const sx = Math.max(Math.abs(hx - bx) * 1.9, 7), sy = Math.max(Math.abs(hy - by) * 2.1, 6); k = Math.min(W / sx, H / sy); mx = (hx + bx) / 2; my = (hy + by) / 2; }
  const X = x => W / 2 + (x - mx) * k, Y = y => H / 2 - (y - my) * k;
  cx.fillStyle = '#6cc3ee'; cx.fillRect(0, 0, W, H);
  cx.fillStyle = '#f6fbfd'; cx.beginPath();
  for (const off of [-360, 0, 360]) for (const r of land) {
    let a = 1e9, b = -1e9; for (let i = 0; i < r.length; i += 8) { if (r[i] < a) a = r[i]; if (r[i] > b) b = r[i]; }
    if (X(b + off) < -W * .3 || X(a + off) > W * 1.3) continue;
    for (let i = 0; i < r.length; i += 2) { const x = X(r[i] + off), y = Y(merc(r[i + 1])); i ? cx.lineTo(x, y) : cx.moveTo(x, y); }
    cx.closePath();
  }
  cx.fill('evenodd');
  // every town, brighter where today's weather is closer to that childhood
  const lim = Math.max(res.min * 1.25, .35), rr = Math.max(wide ? 1.4 : 3, Math.min(9, k / 14)), lay = [[], [], [], []];
  for (let j = 0; j < D.n; j++) { const q = res.d[j] / lim; lay[q <= 1 ? 3 : q <= 1.5 ? 2 : q <= 2.2 ? 1 : 0].push(j); }
  lay.forEach((L, n) => {
    cx.fillStyle = ['#c3dbe8', '#e6dc9b', '#f3cf45', '#ffc400'][n]; const r = rr * [.55, .8, 1, 1.35][n]; cx.beginPath();
    for (const j of L) for (const off of [-360, 0, 360]) { const x = X(lon(j) + off), y = Y(merc(lat(j))); if (x < -9 || x > W + 9 || y < -9 || y > H + 9) continue; cx.moveTo(x + r, y); cx.arc(x, y, r, 0, 7); }
    cx.fill(); if (n === 3) { cx.strokeStyle = '#0c2a4d'; cx.lineWidth = Math.max(.7, r / 7); cx.stroke(); }
  });
  const x0 = X(hx), y0 = Y(hy), x1 = X(bx), y1 = Y(by), L = Math.hypot(x1 - x0, y1 - y0), S = font / 15, sun = 21 * S;
  const cxx = (x0 + x1) / 2 + (y1 - y0) * .22, cy = (y0 + y1) / 2 - (x1 - x0) * .22, at = u => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * cxx + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * cy + u * u * y1];
  if (!res.stay && L > 4) {
    cx.strokeStyle = '#0c2a4d'; cx.lineWidth = 4 * S; cx.lineCap = 'round'; cx.setLineDash([1, 10 * S]); cx.beginPath(); cx.moveTo(x0, y0);
    for (let u = 0; u <= p; u += .02) cx.lineTo(...at(u)); cx.stroke(); cx.setLineDash([]);
  }
  const [sx, sy] = res.stay ? [x0, y0] : at(p);
  cx.save(); cx.translate(sx, sy); cx.rotate(p * 1.6); cx.strokeStyle = '#0c2a4d'; cx.lineWidth = 3 * S; cx.fillStyle = '#ffd21f';
  cx.beginPath(); for (let a = 0; a < 24; a++) { const r = a % 2 ? sun * .8 : sun * 1.25, g = a / 24 * Math.PI * 2; cx.lineTo(Math.cos(g) * r, Math.sin(g) * r); } cx.closePath(); cx.lineJoin = 'round'; cx.stroke(); cx.fill(); cx.restore();
  if (!res.stay) { cx.fillStyle = '#d93a24'; cx.strokeStyle = '#fff'; cx.lineWidth = 3 * S; cx.beginPath(); cx.arc(x0, y0, 9 * S, 0, 7); cx.fill(); cx.stroke(); }
  // labels: home, destination, then a few large towns for orientation
  const used = []; cx.textBaseline = 'middle'; cx.direction = lang === 'ar' ? 'rtl' : 'ltr'; cx.lineJoin = 'round';
  const put = (s, x, y, size, w, gap, order = [[1, 0], [-1, 0], [0, 1], [0, -1]]) => {
    cx.font = `${w} ${size}px Alexandria,"Segoe UI",Tahoma,sans-serif`; const tw = cx.measureText(s).width;
    for (const [dx, dy] of order) {
      const l = dx ? (dx > 0 ? x + gap : x - gap - tw) : x - tw / 2, tp = y + dy * (gap + size * .5) - size * .7, b = [l - 5, tp, l + tw + 5, tp + size * 1.4];
      if (b[0] < 4 || b[2] > W - 4 || b[1] < 4 || b[3] > H - 4 || used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1])) continue;
      used.push(b); cx.textAlign = 'left'; cx.strokeStyle = '#f6fbfd'; cx.lineWidth = size / 3.2; cx.fillStyle = '#0c2a4d'; cx.strokeText(s, l, tp + size * .7); cx.fillText(s, l, tp + size * .7); return true;
    }
    return false;
  };
  used.push([x0 - 12 * S, y0 - 12 * S, x0 + 12 * S, y0 + 12 * S]); if (p === 1) used.push([x1 - sun, y1 - sun, x1 + sun, y1 + sun]);
  if (!res.stay && p === 1) put(name(res.best), x1, y1, 21 * S, 800, sun * 1.3 + 7);
  put(name(home), x0, y0, 17 * S, 600, res.stay ? sun * 1.3 + 7 : 19 * S, [[x1 > x0 ? -1 : 1, 0], [0, y1 > y0 ? -1 : 1], [0, y1 > y0 ? 1 : -1], [x1 > x0 ? 1 : -1, 0]]);
  if (!wide && p === 1) for (let j = 0, n = 0; j < D.n && n < 7; j++) { // towns are sorted by population
    if (j === home || j === res.best) continue; const x = X(lon(j)), y = Y(merc(lat(j))); if (x < W * .16 || x > W * .95 || y < 20 || y > H - 20) continue;
    if (used.some(u => Math.abs((u[0] + u[2]) / 2 - x) < 105 * S && Math.abs((u[1] + u[3]) / 2 - y) < 52 * S)) continue;
    if (put(name(j), x, y, 13.5 * S, 400, 8 * S)) n++;
  }
}
function paint() {
  if (!res) return; const c = $('map'), r = c.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
  if (c.width !== Math.round(r.width * q) || c.height !== Math.round(r.height * q)) { c.width = Math.round(r.width * q); c.height = Math.round(r.height * q); }
  const x = c.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0); draw(x, r.width, r.height, prog, world);
}
function travel() {
  cancelAnimationFrame(raf); if (still || res.stay) { prog = 1; return paint(); }
  const s = performance.now(); const f = n => { const u = Math.min(1, Math.max(0, n - s) / 1100); prog = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; if (u === 1) prog = 1; paint(); if (u < 1) raf = requestAnimationFrame(f); };
  raf = requestAnimationFrame(f);
}

/* ---------- page ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const avg = w => w.reduce((a, s) => a + s[0] + s[1], 0) / 8;
function words() {
  const L = t(), h = name(home), d = full(res.best), now = weather(home), dt = Math.round((avg(now) - avg(res.then)) * 10) / 10, diff = dt >= 0 ? L.warm(dt.toFixed(1)) : L.cool((-dt).toFixed(1));
  $('head').textContent = res.stay ? L.stay(h) : res.none ? L.none(d) : L.head(d);
  let dl = lon(res.best) - lon(home); if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
  const f1 = lat(home) * rad, f2 = lat(res.best) * rad, br = Math.atan2(Math.sin(dl * rad) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl * rad)) / rad;
  const up = Math.round((D.alt[res.best] - D.alt[home]) / 10) * 10, dir = L.dirs[Math.round(((br + 360) % 360) / 45) % 8];
  $('sub').textContent = res.stay ? L.substay(h, diff) : L.sub(h, year + 5, year + 14, Math.round(res.km).toLocaleString('en'), dir, up >= 100 ? L.up(up) : up <= -100 ? L.down(-up) : '', diff);
  $('map').setAttribute('aria-label', L.aria(h, d)); $('view').textContent = world ? L.near : L.world; $('view').hidden = false; $('acts').hidden = false;
  // seasons
  const rows = [[res.then, '#d93a24', L.k1(h)]]; if (!res.stay) rows.push([weather(res.best), '#ffc400', L.k2(name(res.best))]); rows.push([now, '#0c2a4d', L.k3(h)]);
  const all = rows.flatMap(r => r[0].flatMap(s => [s[0], s[1]])), lo = Math.min(...all) - 1, hi = Math.max(...all) + 1, pc = v => (v - lo) / (hi - lo) * 100;
  $('whyh').textContent = L.why; $('key').innerHTML = rows.map(r => `<span><b style="background:${r[1]}"></b>${esc(r[2])}</span>`).join('');
  $('sea').innerHTML = L.sea.map((n, s) => `<div><h4>${n}</h4>${rows.map(r => { const [a, b, mm] = r[0][s]; return `<div class="row"><div class="trk"><i style="left:${pc(b)}%;width:${pc(a) - pc(b)}%;background:${r[1]}"></i></div><span dir="ltr">${Math.round(b)}° – ${Math.round(a)}°</span><span>${Math.round(mm)} ${L.mm}</span></div>`; }).join('')}</div>`).join('');
  $('why').hidden = false;
}
function chrome() {
  const L = t(); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = L.title;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = L[e.dataset.t]); $('lang').textContent = L.other; $('lang').lang = lang === 'ar' ? 'en' : 'ar';
  $('how').innerHTML = L.how.map(x => `<div><h4>${x[0]}</h4><p>${x[1]}</p></div>`).join(''); $('src').textContent = L.src;
}
const slug = i => { const s = keys[i][0].replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return s ? `${s}-${(D.towns[i][3] || 'xx').toLowerCase()}` : ''; };
function go(i, animate = true) {
  home = i; res = match(home, year); $('town').value = full(home); $('town').setCustomValidity(''); words(); animate ? travel() : paint();
  const s = slug(home); if (s) try { history.replaceState(null, '', `#${s}-${year}`); } catch {}
}
function fromHash() {
  const m = location.hash.slice(1).match(/^(.+)-(\d{4})$/); if (!m) return false;
  const y = +m[2], i = D.towns.findIndex((_, j) => slug(j) === m[1]); if (i < 0 || y < 1955 || y > 2000) return false;
  year = y; $('year').value = y; go(i); return true;
}

/* town search */
let hits = [], sel = 0;
function find(q) {
  q = norm(q); if (!q) return []; const a = [], b = [];
  for (let i = 0; i < D.n && a.length < 8; i++) { const k = keys[i]; if (k.some(s => s.startsWith(q))) a.push(i); else if (b.length < 8 && k.some(s => s.includes(' ' + q))) b.push(i); }
  return a.concat(b).slice(0, 8);
}
function show() {
  const l = $('list'), open = document.activeElement === $('town') && $('town').value.trim() !== '' && hits !== null; l.hidden = !open; $('town').setAttribute('aria-expanded', open);
  if (!open) return $('town').removeAttribute('aria-activedescendant');
  l.innerHTML = hits.length ? hits.map((i, n) => `<li role="option" id="o${n}" aria-selected="${n === sel}"><span>${esc(name(i))}</span><span>${esc(country(i))}</span></li>`).join('') : `<li>${t().nores}</li>`;
  hits.length ? $('town').setAttribute('aria-activedescendant', 'o' + sel) : $('town').removeAttribute('aria-activedescendant');
}
const pick = n => { if (hits && hits[n] != null) { const i = hits[n]; hits = null; $('list').hidden = true; $('town').setAttribute('aria-expanded', false); go(i); $('town').blur(); } };
$('town').addEventListener('input', () => { if (!D) return; hits = find($('town').value); sel = 0; show(); });
$('town').addEventListener('focus', () => $('town').select());
$('town').addEventListener('blur', () => { $('list').hidden = true; $('town').setAttribute('aria-expanded', false); if (home >= 0) $('town').value = full(home); });
$('town').addEventListener('keydown', e => {
  if (e.isComposing || !hits) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { sel = (sel + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; show(); $('o' + sel)?.scrollIntoView({ block: 'nearest' }); } }
  else if (e.key === 'Enter') { e.preventDefault(); pick(sel); } else if (e.key === 'Escape') $('town').blur();
});
$('list').addEventListener('pointerdown', e => e.preventDefault());
$('list').addEventListener('click', e => { const li = e.target.closest('[role=option]'); if (li) pick(+li.id.slice(1)); });
$('form').addEventListener('submit', e => e.preventDefault());
$('year').innerHTML = Array.from({ length: 46 }, (_, i) => `<option>${2000 - i}</option>`).join(''); $('year').value = year;
$('year').addEventListener('change', () => { year = +$('year').value; if (home >= 0) go(home); });
$('lang').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.lang = lang; } catch {} chrome(); if (res) { $('town').value = full(home); words(); paint(); } });
$('view').addEventListener('click', () => { world = !world; $('view').textContent = world ? t().near : t().world; paint(); });
const sentence = () => res.stay ? t().saystay(name(home), year) : t().say(name(home), year, full(res.best));
$('copy').addEventListener('click', async () => {
  const b = $('copy'); try { await navigator.clipboard.writeText(sentence()); b.textContent = t().copied; } catch { b.textContent = t().failed; } setTimeout(() => b.textContent = t().copy, 2000);
});
$('pic').addEventListener('click', () => {
  const c = document.createElement('canvas'), W = 1200, H = 1200, top = 400; c.width = W; c.height = H; const x = c.getContext('2d');
  x.save(); x.translate(0, top); x.beginPath(); x.rect(0, 0, W, H - top); x.clip(); draw(x, W, H - top, 1, false, 24); x.restore();
  x.fillStyle = '#0c2a4d'; x.fillRect(0, 0, W, top); const rtl = lang === 'ar', X = rtl ? W - 64 : 64; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left'; x.textBaseline = 'alphabetic';
  x.fillStyle = '#fff'; let size = 62, lines; const wrap = () => { x.font = `800 ${size}px Alexandria,Tahoma,sans-serif`; lines = ['']; for (const w of sentence().split(' ')) { const n = lines.length - 1, s = lines[n] ? lines[n] + ' ' + w : w; if (x.measureText(s).width > W - 128) lines.push(w); else lines[n] = s; } };
  wrap(); while (lines.length > 3 && size > 30) { size -= 3; wrap(); }
  lines.forEach((s, i) => x.fillText(s, X, 64 + size + i * size * 1.32)); x.fillStyle = '#ffd21f'; x.font = '600 28px Alexandria,Tahoma,sans-serif'; x.fillText(t().title, X, top - 40);
  $('img').src = c.toDataURL('image/png'); $('img').alt = sentence(); $('dlg').showModal();
});
$('close').addEventListener('click', () => $('dlg').close());
addEventListener('hashchange', () => { if (D) fromHash(); });
const ro = new ResizeObserver(paint); ro.observe($('map'));
chrome();
load().then(() => {
  $('load').hidden = true;
  if (!fromHash()) { const k = lang === 'ar' ? 'baghdad-iq' : 'toulouse-fr'; go(D.towns.findIndex((_, i) => slug(i) === k)); }
  document.fonts?.ready.then(paint);
}).catch(e => { console.error(e); $('load').hidden = true; $('head').textContent = t().err; });
}
