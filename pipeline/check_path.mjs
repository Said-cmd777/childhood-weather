// Runs the page's own matching code. node check_path.mjs [data.json] [born] -> how the weather left, for 240 towns
import fs from 'fs'; import * as C from '../site/js/climate.js';
const D = C.unpack(JSON.parse(fs.readFileSync(process.argv[2] || new URL('../site/data.json', import.meta.url)))), born = +(process.argv[3] || 1970), out = [];
let ms = 0;
for (let k = 0; k < 240; k++) {
  const i = Math.floor((k / 240) ** 2 * D.n), t = performance.now(), m = C.match(D, i, born), g = C.path(D, m); let r; while (!(r = g.next()).done); ms += performance.now() - t;
  out.push({ i, name: D.towns[i][0], left: r.value.left, stops: r.value.stops.length - 1, best: m.best });
}
const L = out.filter(x => x.left);
console.error(`born ${born}: moved ${L.length}/${out.length}; hops 1:${L.filter(x => x.stops === 1).length} 2:${L.filter(x => x.stops === 2).length} 3+:${L.filter(x => x.stops > 2).length}; ${(ms / out.length).toFixed(0)} ms each`);
if (process.argv[4]) console.log(JSON.stringify(out));
