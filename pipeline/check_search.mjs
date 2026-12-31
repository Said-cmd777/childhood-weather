// Spellings people really type must find their town. node check_search.mjs
import fs from 'fs'; import { index, find } from '../site/js/search.js';
const T = JSON.parse(fs.readFileSync(new URL('../site/data.json', import.meta.url))).towns, t0 = performance.now(), K = index(T); let bad = 0;
const cases = { "M'Sila": ['المسيلة', 'مسيلة', 'ولاية المسيلة', 'msila', "m'sila", 'M sila', 'المسيله', 'wilaya de msila'], 'Bou Saada': ['بو سعادة', 'بوسعادة', 'bousaada'], Tissemsilt: ['تيسمسيلت'], Illizi: ['ولاية إليزي'], 'Naâma': ['النعامة', 'naama'], Djanet: ['جانت'], 'Bani Abbas': ['بني عباس'], 'In Guezzam': ['عين قزام'], 'Bordj Badji Mokhtar': ['برج باجي مختار'], Bogota: ['Bogotá', 'bogota'], 'New York': ['newyork', 'new york'], 'São Paulo': ['sao paulo'], Baghdad: ['بغداد', 'مدينة بغداد', 'bagdad'], Algiers: ['الجزائر', 'جزائر'] };
for (const [n, Q] of Object.entries(cases)) for (const q of Q) { const h = find(K, q).map(i => T[i][0]); if (!h.includes(n)) { bad++; console.log('MISS', n, '<-', q, '| got', h.slice(0, 4)); } }
let s = performance.now(); find(K, 'zzzzqqqq'); console.log(bad ? bad + ' missed' : 'all found', `| index ${(s - t0).toFixed(0)} ms, slowest search ${(performance.now() - s).toFixed(0)} ms`);
process.exit(bad ? 1 : 0);
