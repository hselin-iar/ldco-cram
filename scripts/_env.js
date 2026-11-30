// Loads the browser-side modules in Node (logic, diagrams, lab framework, drill files) so content and drills can be checked headlessly.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
function load(files) {
  const win = { CRAM: [], localStorage: { getItem() { return null; }, setItem() {} } };
  win.window = win;
  win.CRAM_DRAW = require(path.join(ROOT, 'diagrams.js'));
  win.LDCO = require(path.join(ROOT, 'logic.js'));
  const ctx = vm.createContext(win);
  for (const f of ['lab.js', ...files]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  return win;
}
// UNIT=3 node scripts/check-drills.js  -> load only drills/unit3.js (so one writer's half-finished file never blocks another's checks)
const drillFiles = () => (fs.existsSync(path.join(ROOT, 'drills')) ? fs.readdirSync(path.join(ROOT, 'drills')).filter((f) => /^unit\d+\.js$/.test(f) && (!process.env.UNIT || f === `unit${process.env.UNIT}.js`)).sort().map((f) => 'drills/' + f) : []);
module.exports = { load, drillFiles, ROOT };
