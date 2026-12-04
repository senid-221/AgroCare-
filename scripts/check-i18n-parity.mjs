import { DICTIONARIES } from '../lib/i18n.ts';

const langs = Object.keys(DICTIONARIES);
const flat = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([key, value]) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? flat(value, prefix ? `${prefix}.${key}` : key)
      : [prefix ? `${prefix}.${key}` : key]
  );

const base = flat(DICTIONARIES.rw).sort();
let failed = false;
for (const lang of langs) {
  const keys = flat(DICTIONARIES[lang]).sort();
  const missing = base.filter((key) => !keys.includes(key));
  const extra = keys.filter((key) => !base.includes(key));
  const empty = keys.filter((key) => {
    const value = key.split('.').reduce((acc, part) => acc?.[part], DICTIONARIES[lang]);
    return typeof value !== 'string' || !value.trim();
  });
  if (missing.length || extra.length || empty.length) {
    failed = true;
    console.log(`${lang}: missing=${JSON.stringify(missing)} extra=${JSON.stringify(extra)} empty=${JSON.stringify(empty)}`);
  } else {
    console.log(`${lang}: OK (${keys.length} keys)`);
  }
}

const v = DICTIONARIES.rw.wizard.verification;
console.log('verification labels:', JSON.stringify(v));
console.log(failed ? 'PARITY_FAILED' : 'PARITY_PASSED');
process.exit(failed ? 1 : 0);
