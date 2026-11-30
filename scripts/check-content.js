// Validates content/unitN.js files: shape, unique ids, keys, diagrams render, known drill/viz ids.
// Usage: node scripts/check-content.js content/unit3.js [more files]     (no args = every content/unit*.js)
const fs = require('fs'), path = require('path');
const { load, drillFiles, ROOT } = require('./_env.js');
const DRAW = require('../diagrams.js');
const win = load(drillFiles());
const DRILLS = Object.keys(win.LABKIT.D);
const TOOLS = ['base', 'ieee', 'arith', 'truth', 'kmap', 'ff', 'cache', 'pipe'];
const KINDS = ['def', 'concept', 'list', 'method', 'algo', 'compare', 'formula', 'trace', 'pyq', 'case', 'circuit', 'ic', 'numerical', 'design', 'table'];
let files = process.argv.slice(2);
if (!files.length) files = fs.readdirSync(path.join(ROOT, 'content')).filter((f) => /^unit\d+\.js$/.test(f)).map((f) => 'content/' + f);
let total = 0;
for (const file of files) {
  const w = { CRAM: [] };
  new Function('window', fs.readFileSync(path.resolve(file), 'utf8'))(w);
  let errs = 0, cards = 0, dgs = 0;
  const bad = (m) => { errs++; console.log('  ✗', m); };
  const seen = new Set();
  const kinds = {};
  for (const u of w.CRAM) {
    for (const k of ['unit', 'title', 'cheat', 'checklist', 'topics']) if (u[k] == null) bad(`unit missing ${k}`);
    (u.cheat || []).forEach((c, i) => { if (!Array.isArray(c) || c.length !== 2) bad(`cheat[${i}] must be [term, text]`); });
    for (const t of u.topics || []) {
      if (!t.id || !t.title) bad('topic needs id,title');
      for (const c of t.cards || []) {
        cards++;
        const wh = `card ${c.id}`;
        if (!c.id || seen.has(c.id)) bad(`${wh}: missing/duplicate id`); seen.add(c.id);
        if (!KINDS.includes(c.kind)) bad(`${wh}: bad kind ${c.kind}`);
        kinds[c.kind] = (kinds[c.kind] || 0) + 1;
        if (!c.q || !c.a) bad(`${wh}: needs q and a`);
        if (!Array.isArray(c.keys) || c.keys.length < 3) bad(`${wh}: needs >= 3 keys`);
        if (c.drill && !DRILLS.includes(c.drill)) bad(`${wh}: unknown drill ${c.drill} (registered: ${DRILLS.join(', ') || 'none yet'})`);
        if (c.viz && !TOOLS.includes(c.viz)) bad(`${wh}: unknown viz ${c.viz}`);
        (c.dg || []).forEach((s, i) => { dgs++; try { DRAW.render(s); } catch (e) { bad(`${wh}: dg[${i}] ${e.message}`); } });
      }
    }
  }
  console.log(`${file}: ${cards} cards, ${dgs} diagrams, ${errs} problems  kinds: ${JSON.stringify(kinds)}`);
  total += errs;
}
process.exit(total ? 1 : 0);
