// The small file the page loads must hold exactly the numbers of data.json. node check_data.mjs
import fs from 'node:fs'; import zlib from 'node:zlib'; import { unpack, decode } from '../site/js/climate.js';
const f = n => fs.readFileSync(new URL('../site/' + n, import.meta.url)), b = zlib.gunzipSync(f('data.bin')), t0 = performance.now();
const A = decode(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), ms = performance.now() - t0, B = unpack(JSON.parse(f('data.json'))), bad = [];
for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const x = A[k], y = B[k]; if (k === 'towns' || k === 'eras' || k === 'now' || k === 'n' ? JSON.stringify(x) !== JSON.stringify(y) : x?.constructor !== y?.constructor || x.length !== y.length || x.some((v, i) => v !== y[i])) bad.push(k); }
console.log(bad.length ? 'different: ' + bad.join(', ') + '. Run pack.py again.' : `data.bin matches data.json, read in ${ms.toFixed(0)} ms`); process.exit(bad.length ? 1 : 0);
