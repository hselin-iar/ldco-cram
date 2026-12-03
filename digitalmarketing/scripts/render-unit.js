// Renders every diagram of one unit (with card ids) into a standalone HTML page, to eyeball legibility in a browser or headless screenshot.
// Usage: node scripts/render-unit.js N out.html [--start=K] [--count=M]   (K/M select a slice of the unit's diagrams)
const fs = require('fs'), path = require('path');
const DRAW = require('../diagrams.js');
const [n, out] = process.argv.slice(2);
const opt = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? +a.split('=')[1] : d; };
const w = { CRAM: [] };
new Function('window', fs.readFileSync(path.join(__dirname, '..', 'content', `unit${n}.js`), 'utf8'))(w);
const items = [];
for (const u of w.CRAM) for (const t of u.topics) for (const c of t.cards) (c.dg || []).forEach((s) => items.push([c.id, s]));
const start = opt('start', 0), count = opt('count', 1e9);
const css = path.join(__dirname, '..', 'styles.css');
const html = `<!doctype html><html data-theme="dark"><head><meta charset="utf-8"><link rel="stylesheet" href="file://${css}"><style>body{padding:16px;background:var(--bg)}h6{color:#9cc3ff;font:12px monospace;margin:14px 0 4px}</style></head><body>` +
  items.slice(start, start + count).map(([id, s], i) => `<h6>#${start + i} ${id}</h6>${DRAW.figure(s)}`).join('') + '</body></html>';
fs.writeFileSync(out, html);
console.log(`${items.length} diagrams in unit ${n}; wrote ${Math.min(count, Math.max(0, items.length - start))} to ${out}`);
