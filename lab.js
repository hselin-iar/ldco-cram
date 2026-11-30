/* Practice Lab + Tools for LDCO Cram.
   Framework only: the drills live in drills/unitN.js and register themselves with LABKIT.add(id, def);
   the interactive tools live in tools.js (window.LDCOTOOLS). app.js calls LAB.mount(el, helpers) for the 'lab' view.

   A drill is  { unit, sec, title, gen: () => ({ q, fields:[field], sol, dg?:[diagramSpec] }) }
   q and sol are markdown (the same renderer as the cards: tables, ``` blocks, **bold**).
   A field is { label, ans, check(input) -> bool | {ok,msg}, ph?, small?, kind?:'select', opts? }; use the helpers on LABKIT to build them.
   Works in the browser and in Node (scripts/check-drills.js), so every drill can be tested headlessly. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const DRAW = G.CRAM_DRAW;
  const L = G.LDCO;

  // ---------- randomness / small helpers ----------
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (arr, n) => shuffle(arr).slice(0, n);
  const fig = (spec) => (DRAW ? `<div class="dgs">${DRAW.figure(spec)}</div>` : '');
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const r2 = (n) => Math.round(n * 100) / 100;
  const fmt = (n) => { const v = r2(n); return Object.is(v, -0) ? '0' : String(v); };
  const fmtN = (n, d = 4) => { const v = Math.round(n * 10 ** d) / 10 ** d; return Object.is(v, -0) ? '0' : String(v); };
  const log2 = (n) => Math.round(Math.log2(n));
  const pow2 = (k) => 2 ** k;
  const bin = (n, w = 0) => n.toString(2).padStart(w, '0');
  const sizeStr = (bytes) => (bytes >= 2 ** 30 ? bytes / 2 ** 30 + ' GB' : bytes >= 2 ** 20 ? bytes / 2 ** 20 + ' MB' : bytes >= 1024 ? bytes / 1024 + ' KB' : bytes + ' B');

  // read numbers out of whatever the student typed: "(80, 25)", "x = 4.5", "−3", "7/2", "62.5%"
  function nums(s) {
    const t = String(s).replace(/[−–—]/g, '-').replace(/,(?=\d{3}\b)/g, '');
    return (t.match(/-?\d+(?:\.\d+)?(?:\/\d+)?|-?\.\d+/g) || []).map((x) => { const [a, b] = x.split('/'); return b ? +a / +b : +a; });
  }
  const near = (a, b, tol) => Math.abs(a - b) <= tol;
  const numField = (label, val, tol = 0.011, extra = {}) => ({ label, ans: fmt(val), check: (i) => { const n = nums(i); return n.length >= 1 && near(n[0], val, tol); }, ...extra });
  const intField = (label, val, extra = {}) => numField(label, val, 1e-9, extra);
  // relative tolerance, for answers that carry many digits (times, speed-ups, ratios)
  const relField = (label, val, rel = 0.01, extra = {}) => ({ label, ans: fmtN(val, 4), check: (i) => { const n = nums(i); return n.length >= 1 && Math.abs(n[0] - val) <= Math.max(Math.abs(val) * rel, 1e-9); }, ...extra });
  // free text compared after normalising case, spaces, brackets, subscripts and a trailing base marker
  const normStr = (s) => String(s).toLowerCase().replace(/[\s_()]/g, '').replace(/[₀-₉]+$/, '').replace(/[’‘]/g, "'");
  const strField = (label, ans, extra = {}) => ({ label, ans: String(ans), check: (i) => normStr(i) === normStr(ans), ...extra });
  // a bit string; exact=true insists on the same width, otherwise leading/trailing zeros do not matter
  const binField = (label, ans, extra = {}) => ({
    label, ans: String(ans), ph: extra.ph || 'bits',
    check: (i) => { const a = String(i).replace(/[\s_()]/g, '').replace(/[₀-₉]+$/, ''); if (!/^[01.]+$/.test(a)) return { ok: false, msg: 'Binary digits only.' }; return extra.exact ? a === String(ans).replace(/\s/g, '') : (L ? L.stripBin(a) === L.stripBin(String(ans).replace(/\s/g, '')) : a === ans); },
    ...extra,
  });
  // a numeral in base b (value compared exactly, so 0x1F, 1F, (1F)16 all match)
  const baseField = (label, ans, base, extra = {}) => ({ label, ans: String(ans), ph: extra.ph || `base ${base}`, check: (i) => L.sameValue(String(i).replace(/^0x/i, ''), ans, base), ...extra });
  const selField = (label, opts, ans, extra = {}) => ({ label, kind: 'select', opts, ans, check: (i) => i === ans, ...extra });
  // a Boolean expression, checked by truth table (and for minimality); form 'SOP' | 'POS'
  const exprField = (label, n, ones, dcs = [], form = 'SOP', vars, extra = {}) => {
    const v = vars || L.VARS;
    const t = form === 'POS' ? L.minPOS(n, ones, dcs, v) : L.minSOP(n, ones, dcs, v);
    return { label, ans: t.expr, ph: form === 'POS' ? "e.g. (A + B')(C + D)" : "e.g. AB' + C", check: (i) => L.checkExpr(i, n, ones, dcs, form, v), ...extra };
  };
  // list of integers or tokens in order (minterm list, sequence, hit/miss string...)
  const listField = (label, items, extra = {}) => ({
    label, ans: items.join(', '), ph: extra.ph || 'comma separated',
    check: (i) => { const got = String(i).split(/[\s,;]+/).filter(Boolean).map((x) => normStr(x)); return got.length === items.length && got.every((g, k) => g === normStr(items[k])); },
    ...extra,
  });
  const tableMd = (head, rows) => '| ' + head.join(' | ') + ' |\n|' + head.map(() => '---').join('|') + '|\n' + rows.map((r) => '| ' + r.join(' | ') + ' |').join('\n');
  const code = (s) => '```\n' + s + '\n```';

  // ---------- drills registry ----------
  const D = {};
  const ORDER = [];
  function add(id, def) { if (!D[id]) ORDER.push(id); D[id] = def; }

  G.LABKIT = { add, D, ORDER, rnd, pick, shuffle, sample, fig, gcd, r2, fmt, fmtN, log2, pow2, bin, sizeStr, nums, near, numField, intField, relField, strField, binField, baseField, selField, exprField, listField, normStr, tableMd, code };

  // ---------- state ----------
  const KEY = 'ldco-lab-v1';
  let ST;
  try { ST = JSON.parse(G.localStorage.getItem(KEY)) || {}; } catch { ST = {}; }
  ST.d = ST.d || {};
  const saveST = () => { try { G.localStorage.setItem(KEY, JSON.stringify(ST)); } catch {} };
  const S = { tab: 'practice', drill: null, mixed: null, prob: null, vals: [], res: null, shown: false, tool: null };
  let H = null; // helpers from app.js
  let root = null;

  function newProblem() {
    let id = S.drill;
    if (S.mixed) id = pick(ORDER.filter((d) => S.mixed === 'all' || D[d].unit === +S.mixed));
    S.cur = id;
    S.prob = D[id].gen();
    S.vals = S.prob.fields.map(() => '');
    S.res = null; S.shown = false;
  }
  function record(id, ok) {
    const x = (ST.d[id] = ST.d[id] || { n: 0, ok: 0, streak: 0, best: 0 });
    x.n++; if (ok) { x.ok++; x.streak++; x.best = Math.max(x.best, x.streak); } else x.streak = 0;
    saveST();
  }

  // ---------- render ----------
  function render() {
    if (!root) return;
    const tabs = `<div class="tabs lab-tabs"><button class="${S.tab === 'practice' ? 'on' : ''}" data-l="tab" data-v="practice">Practice</button><button class="${S.tab === 'tools' ? 'on' : ''}" data-l="tab" data-v="tools">Tools</button></div>`;
    root.innerHTML = `<main class="wrap lab">
      <button class="link back" data-l="home">← All units</button>
      <header class="lab-head"><div><h1>Lab</h1><p class="sub">${S.tab === 'practice' ? 'Endless exam-style numericals, checked automatically, each with the worked solution. Pick a drill or mix them.' : 'Interactive solvers and visualisers: type a value or a function and see every step of the working.'}</p></div>${tabs}</header>
      ${S.tab === 'practice' ? practiceHTML() : toolsHTML()}
    </main>`;
    if (S.tab === 'tools' && H.mountViz) H.mountViz(root);
    after();
  }

  function statLine(id) {
    const x = ST.d[id];
    if (!x || !x.n) return '<span class="muted">new</span>';
    return `<span class="muted">${x.ok}/${x.n}${x.streak > 1 ? ` · 🔥${x.streak}` : ''}</span>`;
  }
  function practiceHTML() {
    const groups = {};
    for (const id of ORDER) { const d = D[id]; (groups[d.unit + '|' + d.sec] = groups[d.unit + '|' + d.sec] || []).push(id); }
    const list = Object.entries(groups).map(([k, ids]) => {
      const [u, sec] = k.split('|');
      return `<div class="lab-sec"><div class="lab-sec-t">Unit ${u} · ${H.esc(sec)}</div>${ids.map((id) => `<a href="#" class="lab-item ${S.drill === id && !S.mixed ? 'on' : ''}" data-l="drill" data-v="${id}"><span>${H.esc(D[id].title)}</span>${statLine(id)}</a>`).join('')}</div>`;
    }).join('');
    const units = [...new Set(ORDER.map((id) => D[id].unit))];
    const mixed = `<div class="lab-sec"><div class="lab-sec-t">Mixed</div>${['all', ...units].map((u) => `<a href="#" class="lab-item ${S.mixed === String(u) ? 'on' : ''}" data-l="mixed" data-v="${u}"><span>${u === 'all' ? 'Everything' : 'All of unit ' + u}</span></a>`).join('')}</div>`;
    return `<div class="lab-grid"><aside class="lab-list">${mixed}${list}</aside><section class="lab-main">${S.prob ? problemHTML() : `<div class="covered big"><p>Pick a drill on the left.</p><p class="muted">Tip: cards with a <b>Practise</b> button jump straight to the matching drill.</p></div>`}</section></div>`;
  }
  function problemHTML() {
    const p = S.prob, d = D[S.cur], r = S.res;
    const fields = p.fields.map((f, k) => {
      const st = r ? (r[k].ok ? 'ok' : 'bad') : '';
      const inp = f.kind === 'select'
        ? `<select data-k="${k}" class="lab-in ${st}" ${r ? 'disabled' : ''}><option value="">choose…</option>${f.opts.map((o) => `<option ${S.vals[k] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`
        : `<input data-k="${k}" class="lab-in ${st}" value="${H.esc(S.vals[k])}" placeholder="${H.esc(f.ph || '')}" spellcheck="false" autocomplete="off" ${r ? 'readonly' : ''}>`;
      return `<label class="lab-f ${f.small ? 'small' : ''}"><span>${H.esc(f.label)}</span>${inp}${r && !r[k].ok ? `<em class="lab-fix">${r[k].msg ? H.esc(r[k].msg) + ' ' : ''}Answer: <code>${H.esc(f.ans)}</code></em>` : r && r[k].msg && r[k].ok ? `<em class="lab-good">${H.esc(r[k].msg)}</em>` : ''}</label>`;
    }).join('');
    const allOk = r && r.every((x) => x.ok);
    return `<div class="card lab-card">
      <div class="card-meta"><span class="kind">${H.esc(d.title)}${S.mixed ? ' · mixed' : ''}</span>${statLine(S.cur)}</div>
      <h2 class="q lab-q">${H.inline(p.q)}</h2>
      ${!r ? `<p class="muted lab-hint">Type numbers or points like (3, 4). Use − for negatives and decimals where needed; everything is checked numerically.</p>` : ''}
      <div class="lab-fields ${p.fields.length > 4 ? 'many' : ''}">${fields}</div>
      ${r ? `<div class="lab-verdict ${allOk ? 'ok' : 'bad'}">${allOk ? '✓ Correct' : S.shown && !S.tried ? 'Solution shown' : '✗ Not quite: see the working below'}</div>` : ''}
      <div class="lab-actions">
        ${r ? `<button class="btn primary" data-l="next">Next problem <kbd>Enter</kbd></button>` : `<button class="btn primary" data-l="check">Check <kbd>Enter</kbd></button><button class="btn" data-l="reveal">Show solution</button>`}
        <button class="link" data-l="skip">skip</button>
      </div>
      ${r ? `<div class="lab-sol"><h3>Worked solution</h3>${p.dg ? p.dg.map(fig).join('') : ''}<div class="a md">${H.md(p.sol)}</div></div>` : ''}
    </div>`;
  }

  function check(reveal) {
    const p = S.prob;
    S.tried = !reveal;
    S.res = p.fields.map((f, k) => {
      if (reveal) return { ok: false };
      const v = S.vals[k];
      if (!String(v).trim()) return { ok: false, msg: 'Left blank.' };
      try {
        const c = f.check(v);
        return typeof c === 'object' ? { ok: !!c.ok, msg: c.msg } : { ok: !!c };
      } catch (e) { return { ok: false, msg: e.message }; }
    });
    if (reveal) S.shown = true;
    record(S.cur, S.res.every((x) => x.ok));
    render();
  }

  // ---------- tools: interactive solvers (tools.js) ----------
  function toolsHTML() {
    const T = G.LDCOTOOLS;
    if (!T) return '<p class="muted">Tools not loaded.</p>';
    if (!S.tool || !T.ids.includes(S.tool)) S.tool = T.ids[0];
    return `<div class="chips tool-pick">${T.ids.map((k) => `<button class="chip ${S.tool === k ? 'on' : ''}" data-l="tool" data-v="${k}">${H.esc(T.title(k))}</button>`).join('')}</div>
      <section class="card tool-card"><p class="muted">${H.esc(T.desc(S.tool))}</p><div class="cgviz"><div class="cgviz-mount" data-viz="${S.tool}"></div></div></section>`;
  }

  // ---------- events ----------
  function after() {
    const first = root.querySelector('.lab-fields .lab-in:not([readonly]):not([disabled])');
    if (first && S.tab === 'practice' && !S.res) first.focus();
  }
  function onClick(e) {
    const el = e.target.closest('[data-l]');
    if (!el) return;
    e.preventDefault();
    const v = el.dataset.v;
    switch (el.dataset.l) {
      case 'home': H.home(); return;
      case 'tab': S.tab = v; break;
      case 'drill': S.drill = v; S.mixed = null; newProblem(); break;
      case 'mixed': S.mixed = v; S.drill = null; newProblem(); break;
      case 'check': check(false); return;
      case 'reveal': check(true); return;
      case 'next': case 'skip': newProblem(); break;
      case 'tool': S.tool = v; break;
    }
    render();
    (G.scrollTo || (() => {}))(0, el.dataset.l === 'next' || el.dataset.l === 'skip' || el.dataset.l === 'drill' || el.dataset.l === 'mixed' ? 0 : window.scrollY);
  }
  function onInput(e) {
    const k = e.target.dataset.k;
    if (k != null) S.vals[+k] = e.target.value;
  }
  function onKey(e) {
    if (e.key !== 'Enter' || e.isComposing) return;
    if (S.tab !== 'practice' || !S.prob) return;
    e.preventDefault();
    if (S.res) { newProblem(); render(); (G.scrollTo || (() => {}))(0, 0); return; }
    // Enter moves to the next empty field, then checks
    const ins = [...root.querySelectorAll('.lab-fields .lab-in')];
    const i = ins.indexOf(e.target);
    if (i >= 0 && i < ins.length - 1 && !ins.slice(i + 1).every((x) => x.value)) { ins[i + 1].focus(); return; }
    check(false);
  }

  G.LAB = {
    drills: D,
    order: ORDER,
    has: (id) => !!D[id],
    mount(el, helpers, opts = {}) {
      H = helpers;
      root = el;
      if (opts.drill && D[opts.drill]) { S.tab = 'practice'; S.drill = opts.drill; S.mixed = null; newProblem(); }
      else if (opts.mixed) { S.tab = 'practice'; S.mixed = String(opts.mixed); S.drill = null; newProblem(); }
      else if (opts.tab) S.tab = opts.tab;
      el.onclick = onClick;
      el.oninput = onInput;
      el.onchange = (e) => { const k = e.target.dataset.k; if (k != null) S.vals[+k] = e.target.value; };
      el.onkeydown = (e) => { if (e.target.matches('input, select')) onKey(e); else if (e.key === 'Enter' && S.res) { e.preventDefault(); newProblem(); render(); (G.scrollTo || (() => {}))(0, 0); } };
      render();
    },
    unmount() { if (root) { root.onclick = root.oninput = root.onchange = root.onkeydown = null; } root = null; },
    context() {
      if (!S.prob || S.tab !== 'practice') return null;
      return { topic: D[S.cur].title, q: S.prob.q, a: S.res ? S.prob.sol : '(student has not answered yet: guide them, do not give the final answer unless asked)', studentAnswer: S.prob.fields.map((f, k) => `${f.label}: ${S.vals[k] || '(blank)'}`).join('\n') };
    },
    stats() { return ST.d; },
  };
})();
