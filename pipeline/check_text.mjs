// Every language must have the same lines as English, of the same kind.
import { T } from '../site/js/text.js';
const bad = [], optional = ['her'];
for (const [lang, t] of Object.entries(T)) {
  for (const k in T.en) if (!(k in t)) bad.push(`${lang}: "${k}" is missing`); else if (typeof t[k] !== typeof T.en[k] || Array.isArray(t[k]) && t[k].length !== T.en[k].length) bad.push(`${lang}: "${k}" has a different shape`);
  for (const k in t) if (!(k in T.en) && !optional.includes(k)) bad.push(`${lang}: "${k}" is not used`);
  for (const k in t.her || {}) if (!(k in T.en)) bad.push(`${lang}: her "${k}" is not used`);
}
console.log(bad.join('\n') || `${Object.keys(T).length} languages, ${Object.keys(T.en).length} lines each: all there`);
process.exit(bad.length ? 1 : 0);
