// Stress-tests the Lab drills: every drill is generated many times; each field must accept its own answer,
// the worked solution must be present, diagrams must render, and nothing may throw.
// Usage: node scripts/check-drills.js [drill ids...] [-n 300]
const { load, drillFiles } = require('./_env.js');
const DRAW = require('../diagrams.js');
const args = process.argv.slice(2);
const ni = args.indexOf('-n');
const N = ni >= 0 ? +args[ni + 1] : 300;
const want = args.filter((a, i) => a !== '-n' && i !== ni + 1);
const win = load(drillFiles());
const K = win.LABKIT;
const ids = want.length ? want : K.ORDER;
let bad = 0;
for (const id of ids) {
  const d = K.D[id];
  if (!d) { console.log(`✗ ${id}: not registered`); bad++; continue; }
  const errs = new Set();
  let sample = null;
  for (let i = 0; i < N; i++) {
    try {
      const p = d.gen();
      sample = sample || p;
      if (!p.q || typeof p.q !== 'string') errs.add('missing q');
      if (!p.sol || typeof p.sol !== 'string' || p.sol.length < 30) errs.add('missing/short sol');
      if (!Array.isArray(p.fields) || !p.fields.length) errs.add('no fields');
      for (const f of p.fields || []) {
        if (!f.label || f.ans == null || String(f.ans) === '' || /NaN|undefined|Infinity|\[object/.test(String(f.ans) + p.q + p.sol)) errs.add(`bad text/answer in field "${f.label}" (ans=${f.ans})`);
        let c; try { c = f.check(String(f.ans)); } catch (e) { errs.add(`check threw for "${f.label}": ${e.message}`); continue; }
        if (!(typeof c === 'object' ? c.ok : c)) errs.add(`field "${f.label}" rejects its own answer "${f.ans}"`);
        let c2; try { c2 = f.check('zzz?'); } catch (e) { errs.add(`check threw on junk for "${f.label}"`); continue; }
        if (typeof c2 === 'object' ? c2.ok : c2) errs.add(`field "${f.label}" accepts junk`);
      }
      (p.dg || []).forEach((s) => DRAW.render(s));
    } catch (e) { errs.add('gen threw: ' + e.message); }
  }
  console.log(`${errs.size ? '✗' : '✓'} ${id.padEnd(12)} unit ${d.unit} · ${d.sec} · ${d.title}${errs.size ? '\n    ' + [...errs].slice(0, 6).join('\n    ') : ''}`);
  if (errs.size) bad++;
}
console.log(bad ? `\n${bad} drill(s) with problems` : `\nall ${ids.length} drills OK (${N} runs each)`);
process.exit(bad ? 1 : 0);
