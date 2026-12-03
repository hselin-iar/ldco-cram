/* DM interactive tools: Lab → Tools, and inside cards (card.viz).
   window.DMTOOLS = { ids, title(id), desc(id), mount(el, id), unmount(el), _calc }
   Every tool shows its working step by step, the way an exam answer is written. The calculators are pure functions
   (exported as _calc) so they can be tested in Node; the UI is plain DOM with event delegation on the mount element.
   No libraries, no network. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;

  // ---------- small helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = (x, d = 2) => { if (!isFinite(x)) return '—'; const v = +(+x).toFixed(d); return Object.is(v, -0) ? '0' : v.toLocaleString('en-IN', { maximumFractionDigits: d }); };
  const rs = (x, d = 2) => (isFinite(x) ? '₹' + num(x, d) : '—');
  const pc = (x, d = 2) => (isFinite(x) ? num(x, d) + '%' : '—');
  const uerr = (m) => { const e = new Error(m); e.user = true; return e; };
  // numbers typed like "1,00,000", "₹500", "2.5%" all parse
  function toNum(v, name, { min = 0, allowBlank = false, max = Infinity } = {}) {
    const t = String(v ?? '').trim().replace(/[₹,%\s]/g, '').replace(/[−–]/g, '-');
    if (!t && allowBlank) return null;
    const n = Number(t);
    if (!t || !isFinite(n)) throw uerr(`${name}: type a number.`);
    if (n < min) throw uerr(`${name} must be at least ${min}.`);
    if (n > max) throw uerr(`${name} must be at most ${max}.`);
    return n;
  }

  // ---------- HTML builders ----------
  const tbl = (head, rows, o = {}) => `<div class="ldt-tw"><table class="ldt-t${o.cls ? ' ' + o.cls : ''}">${o.cap ? `<caption>${o.cap}</caption>` : ''}${head ? `<thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map((r) => (Array.isArray(r) ? `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>` : `<tr class="${r.cls || ''}">${r.cells.map((c) => `<td>${c}</td>`).join('')}</tr>`)).join('')}</tbody></table></div>`;
  const seg = (f, opts, cur, label) => `<div class="ldt-grp"><span class="ldt-lab">${esc(label)}</span><div class="ldt-seg" role="group" aria-label="${esc(label)}">${opts.map(([v, t]) => { const on = String(v) === String(cur); return `<button type="button" class="${on ? 'on' : ''}" aria-pressed="${on}" data-a="set" data-f="${f}" data-v="${esc(v)}">${t}</button>`; }).join('')}</div></div>`;
  const inp = (f, val, label, o = {}) => `<label class="ldt-in"><span>${esc(label)}</span><input type="text" data-f="${f}" value="${esc(val)}" placeholder="${esc(o.ph || '')}" spellcheck="false" autocomplete="off" autocapitalize="off"${o.mode ? ` inputmode="${o.mode}"` : ''} style="width:${o.w || 10}em"></label>`;
  const area = (f, val, label, o = {}) => `<label class="ldt-in ldt-wide"><span>${esc(label)}</span><textarea data-f="${f}" rows="${o.rows || 4}" placeholder="${esc(o.ph || '')}" spellcheck="false">${esc(val)}</textarea></label>`;
  const btn = (a, label, o = {}) => `<button type="button" class="ldt-btn${o.cls ? ' ' + o.cls : ''}" data-a="${a}"${o.v != null ? ` data-v="${esc(o.v)}"` : ''}${o.title ? ` title="${esc(o.title)}" aria-label="${esc(o.title)}"` : ''}${o.dis ? ' disabled' : ''}>${label}</button>`;
  const box = (title, body, cls = '') => `<section class="ldt-box${cls ? ' ' + cls : ''}">${title ? `<h5>${title}</h5>` : ''}${body}</section>`;
  const steps = (arr) => `<ol class="ldt-steps">${arr.filter(Boolean).map((x) => `<li>${x}</li>`).join('')}</ol>`;
  const exRow = (vals, label = 'Examples') => `<div class="ldt-grp ldt-wide"><span class="ldt-lab">${esc(label)}</span><div class="ldt-exs">${vals.map(([v, t]) => btn('ex', esc(t ?? v), { v, cls: 'sm' })).join('')}</div></div>`;
  const vals = (items) => `<div class="ldt-vals">${items.map(([k, v, cls]) => `<div class="ldt-val${cls ? ' ' + cls : ''}"><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
  const fig = (spec) => (G.CRAM_DRAW ? `<div class="dgs">${G.CRAM_DRAW.figure(spec)}</div>` : '');
  const ok = (b, yes, no) => `<span class="${b ? 'ldt-ok' : 'ldt-bad'}">${b ? '✓' : '✗'} ${b ? yes : no}</span>`;

  // =====================================================================================
  // Calculators (pure)
  // =====================================================================================
  // campaign metrics: any input may be null (blank) and the metrics that need it are skipped
  function metricsCalc({ imp, reach, clicks, conv, spend, rev }) {
    const d = (a, b) => (a != null && b != null && b > 0 ? a / b : NaN);
    return {
      ctr: d(clicks, imp) * 100, cpc: d(spend, clicks), cpm: d(spend, imp) * 1000, cvr: d(conv, clicks) * 100,
      cpa: d(spend, conv), roas: d(rev, spend), roi: spend != null && rev != null && spend > 0 ? ((rev - spend) / spend) * 100 : NaN,
      freq: d(imp, reach), profit: rev != null && spend != null ? rev - spend : NaN,
    };
  }
  // CLV = purchases per year × value per purchase × lifespan (years); CAC = marketing & sales spend / new customers
  function clvCalc({ freq, value, life, margin, spend, cust }) {
    const clvRev = freq * value * life;
    const clv = margin != null ? clvRev * margin / 100 : clvRev;
    const cac = spend != null && cust ? spend / cust : NaN;
    return { clvRev, clv, cac, ratio: clv / cac };
  }
  // funnel "Awareness: 10000, Interest 4000" -> [{name, n}]
  function parseFunnel(txt) {
    const parts = String(txt || '').split(/[\n;]+|,(?=\s*[A-Za-z])/).map((x) => x.trim()).filter(Boolean);
    const out = parts.map((p) => { const m = p.match(/^(.*?)[\s:=-]+([\d,\.]+)\s*$/); if (!m) throw uerr(`Could not read "${p}": write "Stage: number".`); return { name: m[1].trim() || 'Stage', n: Number(m[2].replace(/,/g, '')) }; });
    if (out.length < 2) throw uerr('Give at least two stages.');
    if (out.length > 8) throw uerr('At most 8 stages.');
    out.forEach((s, i) => { if (!isFinite(s.n) || s.n <= 0) throw uerr(`${s.name}: needs a positive number.`); if (i && s.n > out[i - 1].n) throw uerr(`${s.name} (${s.n}) is larger than the stage above it: a funnel only narrows.`); });
    return out;
  }
  function funnelCalc(stages) {
    return stages.map((s, i) => ({ ...s, step: i ? (s.n / stages[i - 1].n) * 100 : 100, drop: i ? ((stages[i - 1].n - s.n) / stages[i - 1].n) * 100 : 0, overall: (s.n / stages[0].n) * 100 }));
  }
  // buying models: what a fixed budget buys under each model, given the expected CTR and conversion rate
  function buyingCalc({ budget, ctr, cvr, cpm, cpc, cpa, vtr, cpv }) {
    const c = ctr / 100, v = cvr / 100, r = [];
    if (cpm) { const imp = (budget / cpm) * 1000; r.push({ m: 'CPM', pay: '1,000 impressions', imp, clicks: imp * c, conv: imp * c * v }); }
    if (cpc) { const clicks = budget / cpc; r.push({ m: 'CPC / PPC', pay: 'each click', imp: c ? clicks / c : NaN, clicks, conv: clicks * v }); }
    if (cpa) { const conv = budget / cpa; r.push({ m: 'CPA', pay: 'each conversion', imp: c && v ? conv / v / c : NaN, clicks: v ? conv / v : NaN, conv }); }
    if (cpv && vtr) { const views = budget / cpv; const imp = views / (vtr / 100); r.push({ m: 'CPV', pay: 'each video view', imp, clicks: imp * c, conv: imp * c * v, views }); }
    r.forEach((x) => { x.costConv = budget / x.conv; });
    return r;
  }
  function engageCalc({ likes, comments, shares, saves, followers, reach, imps }) {
    const eng = likes + comments + shares + (saves || 0);
    return { eng, byF: followers ? (eng / followers) * 100 : NaN, byR: reach ? (eng / reach) * 100 : NaN, byI: imps ? (eng / imps) * 100 : NaN };
  }
  // YouTube: monetised playbacks × CPM / 1000 = gross ad revenue; creator keeps the revenue share (55% long-form)
  function ytCalc({ views, mon, cpm, share }) {
    const mp = views * mon / 100, gross = (mp * cpm) / 1000, net = gross * share / 100;
    return { mp, gross, net, rpm: views ? (net / views) * 1000 : NaN };
  }
  const STOP = new Set('a an the and or but if of to in on at for with by from as is are was were be been it its this that these those you your we our they their he she his her i me my not no so do does did can will just than then there here what which who how all any more most also into about over out up very has have had'.split(' '));
  function densityCalc(text, kw) {
    const words = String(text || '').toLowerCase().match(/[a-z0-9ऀ-ॿ']+/g) || [];
    const k = String(kw || '').toLowerCase().match(/[a-z0-9ऀ-ॿ']+/g) || [];
    let count = 0;
    if (k.length) for (let i = 0; i + k.length <= words.length; i++) if (k.every((w, j) => words[i + j] === w)) count++;
    const freq = {};
    for (const w of words) if (!STOP.has(w) && w.length > 2) freq[w] = (freq[w] || 0) + 1;
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8);
    return { total: words.length, count, kwLen: k.length, density: words.length ? (count * k.length / words.length) * 100 : 0, top };
  }
  function serpCalc({ title, url, desc, kw }) {
    const k = String(kw || '').trim().toLowerCase();
    const slug = String(url || '').toLowerCase();
    const has = (s) => !!k && String(s || '').toLowerCase().includes(k);
    const kwSlug = k.replace(/\s+/g, '-');
    return {
      tLen: String(title || '').length, dLen: String(desc || '').length,
      kwTitle: has(title), kwDesc: has(desc), kwUrl: !!k && (slug.includes(kwSlug) || slug.includes(k.replace(/\s+/g, ''))),
      kwFront: !!k && String(title || '').toLowerCase().indexOf(k) >= 0 && String(title || '').toLowerCase().indexOf(k) < 20,
      https: /^https:\/\//i.test(String(url || '')), urlLen: String(url || '').length,
    };
  }
  function utmBuild({ url, source, medium, campaign, term, content }) {
    const u = String(url || '').trim();
    if (!/^https?:\/\/[^\s/]+\.[^\s]+/i.test(u)) throw uerr('Website URL: start with http:// or https:// and include a domain, e.g. https://example.com/sale');
    const clean = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, '_');
    const p = [['utm_source', clean(source)], ['utm_medium', clean(medium)], ['utm_campaign', clean(campaign)], ['utm_term', clean(term)], ['utm_content', clean(content)]].filter(([, v]) => v);
    const req = ['utm_source', 'utm_medium', 'utm_campaign'].filter((k) => !p.find(([x]) => x === k));
    const [base, hash] = u.split('#');
    const q = p.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    return { out: base + (q ? (base.includes('?') ? '&' : '?') + q : '') + (hash ? '#' + hash : ''), params: p, missing: req };
  }

  // =====================================================================================
  // Tool definitions (UI)
  // =====================================================================================
  const TOOLS = {};

  TOOLS.metrics = {
    title: 'Campaign metrics (CTR, CPC, CPM, CPA, ROI, ROAS)',
    desc: 'Type what a campaign delivered: impressions, clicks, conversions, spend and revenue. Every performance metric is worked out with its formula substituted. Leave a box blank to skip the metrics that need it.',
    init: () => ({ imp: '50000', reach: '20000', clicks: '1000', conv: '50', spend: '10000', rev: '40000' }),
    act(s, a, v) {
      if (a !== 'ex') return;
      const E = { slide: { imp: '500', reach: '', clicks: '5', conv: '', spend: '', rev: '' }, cpc: { imp: '', reach: '', clicks: '100', conv: '', spend: '1000', rev: '' }, full: { imp: '50000', reach: '20000', clicks: '1000', conv: '50', spend: '10000', rev: '40000' }, loss: { imp: '200000', reach: '80000', clicks: '1600', conv: '20', spend: '24000', rev: '18000' } }[v];
      Object.assign(s, E);
    },
    ctl: (s) => `${inp('imp', s.imp, 'Impressions', { w: 8, mode: 'decimal' })}${inp('reach', s.reach, 'Reach (unique people)', { w: 8, mode: 'decimal' })}${inp('clicks', s.clicks, 'Clicks', { w: 7, mode: 'decimal' })}${inp('conv', s.conv, 'Conversions', { w: 7, mode: 'decimal' })}${inp('spend', s.spend, 'Ad spend (₹)', { w: 8, mode: 'decimal' })}${inp('rev', s.rev, 'Revenue from ads (₹)', { w: 8, mode: 'decimal' })}
      ${exRow([['slide', 'Slide: 5 clicks / 500 impressions'], ['cpc', 'Slide: ₹1000 for 100 clicks'], ['full', 'Full campaign'], ['loss', 'Loss-making campaign']])}`,
    out(s) {
      const g = (k, n) => toNum(s[k], n, { allowBlank: true });
      const I = { imp: g('imp', 'Impressions'), reach: g('reach', 'Reach'), clicks: g('clicks', 'Clicks'), conv: g('conv', 'Conversions'), spend: g('spend', 'Ad spend'), rev: g('rev', 'Revenue') };
      if (I.clicks != null && I.imp != null && I.clicks > I.imp) throw uerr('Clicks cannot exceed impressions.');
      if (I.reach != null && I.imp != null && I.reach > I.imp) throw uerr('Reach cannot exceed impressions (one person sees an ad at least once).');
      const R = metricsCalc(I), f = (x) => num(x, 0);
      const st = [];
      if (isFinite(R.ctr)) st.push(`<b>CTR</b> = Clicks ÷ Impressions × 100 = ${f(I.clicks)} ÷ ${f(I.imp)} × 100 = <b>${pc(R.ctr)}</b>`);
      if (isFinite(R.freq)) st.push(`<b>Frequency</b> = Impressions ÷ Reach = ${f(I.imp)} ÷ ${f(I.reach)} = <b>${num(R.freq)}</b> times per person`);
      if (isFinite(R.cpc)) st.push(`<b>CPC</b> = Spend ÷ Clicks = ${rs(I.spend)} ÷ ${f(I.clicks)} = <b>${rs(R.cpc)}</b> per click`);
      if (isFinite(R.cpm)) st.push(`<b>CPM</b> = Spend ÷ Impressions × 1000 = ${rs(I.spend)} ÷ ${f(I.imp)} × 1000 = <b>${rs(R.cpm)}</b> per 1,000 impressions`);
      if (isFinite(R.cvr)) st.push(`<b>Conversion rate</b> = Conversions ÷ Clicks (visitors) × 100 = ${f(I.conv)} ÷ ${f(I.clicks)} × 100 = <b>${pc(R.cvr)}</b>`);
      if (isFinite(R.cpa)) st.push(`<b>CPA</b> = Spend ÷ Conversions = ${rs(I.spend)} ÷ ${f(I.conv)} = <b>${rs(R.cpa)}</b> per conversion`);
      if (isFinite(R.roas)) st.push(`<b>ROAS</b> = Revenue ÷ Ad spend = ${rs(I.rev)} ÷ ${rs(I.spend)} = <b>${num(R.roas)} : 1</b> (₹${num(R.roas)} back for every ₹1 spent)`);
      if (isFinite(R.roi)) st.push(`<b>ROI</b> = (Revenue − Spend) ÷ Spend × 100 = (${rs(I.rev)} − ${rs(I.spend)}) ÷ ${rs(I.spend)} × 100 = <b>${pc(R.roi)}</b>${R.roi < 0 ? ' (negative: the campaign is losing money)' : ''}`);
      if (!st.length) return '<p class="ldt-note">Fill in at least two boxes (e.g. clicks and impressions).</p>';
      const cards = [['CTR', pc(R.ctr)], ['CPC', rs(R.cpc)], ['CPM', rs(R.cpm)], ['Conversion rate', pc(R.cvr)], ['CPA', rs(R.cpa)], ['ROAS', isFinite(R.roas) ? num(R.roas) + ' : 1' : '—'], ['ROI', pc(R.roi), R.roi < 0 ? 'bad' : ''], ['Frequency', isFinite(R.freq) ? num(R.freq) : '—']].filter(([, v]) => v !== '—');
      return `${vals(cards)}${box('Working', steps(st))}<p class="ldt-note">ROI here uses ad revenue as the gain (the slide definition: profit from ads vs what you spent on them). With product costs, use net profit ÷ investment × 100.</p>`;
    },
  };

  TOOLS.clv = {
    title: 'CAC vs CLV',
    desc: 'Customer lifetime value (purchases × value × lifespan) against customer acquisition cost (spend ÷ new customers). CLV should be MORE than CAC; about 3 : 1 is the usual healthy target.',
    init: () => ({ freq: '10', value: '1000', life: '1', margin: '', spend: '100000', cust: '100' }),
    act(s, a, v) {
      if (a !== 'ex') return;
      Object.assign(s, { slide: { freq: '10', value: '1000', life: '1', margin: '', spend: '100000', cust: '10000' }, healthy: { freq: '4', value: '2500', life: '3', margin: '40', spend: '200000', cust: '100' }, bad: { freq: '2', value: '800', life: '1', margin: '', spend: '150000', cust: '60' } }[v]);
    },
    ctl: (s) => `${inp('freq', s.freq, 'Purchases per year', { w: 6, mode: 'decimal' })}${inp('value', s.value, 'Value per purchase (₹)', { w: 7, mode: 'decimal' })}${inp('life', s.life, 'Customer lifespan (years)', { w: 5, mode: 'decimal' })}${inp('margin', s.margin, 'Profit margin % (optional)', { w: 5, mode: 'decimal' })}${inp('spend', s.spend, 'Marketing + sales spend (₹)', { w: 8, mode: 'decimal' })}${inp('cust', s.cust, 'New customers acquired', { w: 7, mode: 'decimal' })}
      ${exRow([['slide', 'Slide: 1000 × 10 × 1, CAC 100000 / 10000'], ['healthy', 'Healthy business'], ['bad', 'CAC too high']])}`,
    out(s) {
      const I = { freq: toNum(s.freq, 'Purchases per year'), value: toNum(s.value, 'Value per purchase'), life: toNum(s.life, 'Lifespan'), margin: toNum(s.margin, 'Margin', { allowBlank: true, max: 100 }), spend: toNum(s.spend, 'Spend', { allowBlank: true }), cust: toNum(s.cust, 'New customers', { allowBlank: true, min: 1 }) };
      const R = clvCalc(I);
      const st = [`<b>CLV</b> = Number of purchases × Value of purchase × Average customer lifespan = ${num(I.freq)} × ${rs(I.value)} × ${num(I.life)} = <b>${rs(R.clvRev)}</b> (revenue)`];
      if (I.margin != null) st.push(`Profit CLV = ${rs(R.clvRev)} × ${num(I.margin)}% = <b>${rs(R.clv)}</b>`);
      if (isFinite(R.cac)) st.push(`<b>CAC</b> = Total marketing & sales cost ÷ New customers = ${rs(I.spend)} ÷ ${num(I.cust, 0)} = <b>${rs(R.cac)}</b> per customer`);
      if (isFinite(R.ratio)) st.push(`<b>CLV : CAC</b> = ${rs(R.clv)} ÷ ${rs(R.cac)} = <b>${num(R.ratio)} : 1</b>`);
      const verdict = !isFinite(R.ratio) ? '' : R.ratio >= 3 ? ok(true, 'Healthy: each customer is worth at least 3× what it cost to win them.', '') : R.ratio > 1 ? `<span class="ldt-warn">⚠ Profitable but thin (below 3 : 1): lower CAC (better targeting, SEO, referrals) or raise CLV (retention, upselling).</span>` : ok(false, '', 'CAC ≥ CLV: you lose money on every new customer.');
      return `${vals([['CLV', rs(R.clv)], ['CAC', rs(R.cac)], ['CLV : CAC', isFinite(R.ratio) ? num(R.ratio) + ' : 1' : '—', R.ratio < 1 ? 'bad' : '']])}${box('Working', steps(st))}${verdict ? `<p>${verdict}</p>` : ''}<p class="ldt-note">Rule from the notes: CAC should be <b>less</b>, CLV should be <b>more</b>.</p>`;
    },
  };

  TOOLS.funnel = {
    title: 'Marketing funnel calculator',
    desc: 'List the people at each stage of the funnel. You get the stage-to-stage conversion, the drop-off and the overall conversion, drawn as a funnel.',
    init: () => ({ t: 'Awareness: 20000\nInterest: 6000\nConsideration: 2400\nIntent: 900\nEvaluation: 500\nPurchase: 300' }),
    act(s, a, v) { if (a === 'ex') s.t = { b2c: 'Awareness: 20000\nInterest: 6000\nConsideration: 2400\nIntent: 900\nEvaluation: 500\nPurchase: 300', aida: 'Attention: 50000\nInterest: 8000\nDesire: 2000\nAction: 400', web: 'Visitors: 10000\nProduct page: 4000\nAdd to cart: 800\nCheckout: 300\nPurchase: 200' }[v]; },
    ctl: (s) => `${area('t', s.t, 'One stage per line: "Stage: number"', { rows: 6 })}${exRow([['b2c', 'Six-stage funnel (notes)'], ['aida', 'AIDA'], ['web', 'E-commerce checkout']])}`,
    out(s) {
      const R = funnelCalc(parseFunnel(s.t));
      const rows = R.map((x, i) => [esc(x.name), num(x.n, 0), i ? pc(x.step) : '—', i ? pc(x.drop) : '—', pc(x.overall)]);
      const worst = R.slice(1).reduce((a, b) => (b.drop > a.drop ? b : a));
      return `${fig({ type: 'funnel', stages: R.map((x) => ({ t: x.name, v: num(x.n, 0) })), hl: [R.indexOf(worst)] })}
        ${tbl(['Stage', 'People', 'From previous stage', 'Drop-off', 'Of the top'], rows)}
        ${box('Reading it', steps([`Overall conversion = ${num(R[R.length - 1].n, 0)} ÷ ${num(R[0].n, 0)} × 100 = <b>${pc(R[R.length - 1].overall)}</b>`, `Biggest leak: <b>${esc(R[R.indexOf(worst) - 1].name)} → ${esc(worst.name)}</b> loses ${pc(worst.drop)}. Fix that stage first (better targeting at the top, content and reviews in the middle, retargeting and a simpler checkout at the bottom).`]))}`;
    },
  };

  TOOLS.buying = {
    title: 'Buying models compared (CPM, CPC, CPA, CPV)',
    desc: 'One budget, the same expected CTR and conversion rate: what each buying model gets you, and the cost per conversion. Shows why CPM suits awareness, CPC traffic and CPA performance.',
    init: () => ({ budget: '50000', ctr: '1', cvr: '4', cpm: '100', cpc: '8', cpa: '250', cpv: '0.5', vtr: '30' }),
    ctl: (s) => `${inp('budget', s.budget, 'Budget (₹)', { w: 8, mode: 'decimal' })}${inp('ctr', s.ctr, 'Expected CTR %', { w: 5, mode: 'decimal' })}${inp('cvr', s.cvr, 'Conversion rate %', { w: 5, mode: 'decimal' })}${inp('cpm', s.cpm, 'CPM rate (₹ per 1000)', { w: 6, mode: 'decimal' })}${inp('cpc', s.cpc, 'CPC rate (₹)', { w: 5, mode: 'decimal' })}${inp('cpa', s.cpa, 'CPA rate (₹)', { w: 5, mode: 'decimal' })}${inp('cpv', s.cpv, 'CPV rate (₹)', { w: 5, mode: 'decimal' })}${inp('vtr', s.vtr, 'View rate % (views ÷ impressions)', { w: 5, mode: 'decimal' })}`,
    out(s) {
      const I = { budget: toNum(s.budget, 'Budget', { min: 1 }), ctr: toNum(s.ctr, 'CTR', { min: 0.01, max: 100 }), cvr: toNum(s.cvr, 'Conversion rate', { min: 0.01, max: 100 }), cpm: toNum(s.cpm, 'CPM', { allowBlank: true }), cpc: toNum(s.cpc, 'CPC', { allowBlank: true }), cpa: toNum(s.cpa, 'CPA', { allowBlank: true }), cpv: toNum(s.cpv, 'CPV', { allowBlank: true }), vtr: toNum(s.vtr, 'View rate', { allowBlank: true, max: 100 }) };
      const R = buyingCalc(I);
      if (!R.length) return '<p class="ldt-note">Give at least one rate.</p>';
      const best = R.reduce((a, b) => (b.costConv < a.costConv ? b : a));
      const rows = R.map((x) => ({ cls: x === best ? 'hl' : '', cells: [`<b>${x.m}</b>`, x.pay, num(x.imp, 0), num(x.clicks, 0), num(x.conv, 1), rs(x.costConv)] }));
      const eq = I.cpm ? `Equivalent: a CPM of ${rs(I.cpm)} at ${pc(I.ctr)} CTR is an effective CPC of ${rs(I.cpm / 10 / I.ctr)} (CPC = CPM ÷ (1000 × CTR)).` : '';
      return `${tbl(['Model', 'You pay for', 'Impressions', 'Clicks', 'Conversions', 'Cost per conversion'], rows)}
        ${box('Reading it', steps([`Cheapest per conversion here: <b>${best.m}</b> at ${rs(best.costConv)}.`, eq, 'CPM: you carry the risk that nobody clicks; best for brand awareness. CPC: you pay only for traffic. CPA: the publisher carries the risk, so CPA rates are highest per unit, but you pay only for results. CPV: video views. Flat rate: fixed price for a time slot or placement.']))}`;
    },
  };

  TOOLS.social = {
    title: 'Engagement rate & YouTube earnings',
    desc: 'Social engagement rate (by followers, reach or impressions), or an estimate of YouTube ad revenue from views, monetised playbacks, CPM and the creator revenue share, with the YPP eligibility rules.',
    init: () => ({ mode: 'eng', likes: '850', comments: '60', shares: '40', saves: '50', followers: '25000', reach: '12000', imps: '18000', views: '200000', mon: '50', cpm: '120', share: '55' }),
    ctl: (s) => `${seg('mode', [['eng', 'Engagement rate'], ['yt', 'YouTube earnings']], s.mode, 'Calculate')}
      ${s.mode === 'eng' ? `${inp('likes', s.likes, 'Likes / reactions', { w: 6 })}${inp('comments', s.comments, 'Comments', { w: 6 })}${inp('shares', s.shares, 'Shares', { w: 6 })}${inp('saves', s.saves, 'Saves (optional)', { w: 6 })}${inp('followers', s.followers, 'Followers', { w: 7 })}${inp('reach', s.reach, 'Reach', { w: 7 })}${inp('imps', s.imps, 'Impressions', { w: 7 })}`
      : `${inp('views', s.views, 'Video views', { w: 8 })}${inp('mon', s.mon, 'Monetised playbacks %', { w: 5 })}${inp('cpm', s.cpm, 'Advertiser CPM (₹)', { w: 6 })}${inp('share', s.share, 'Creator revenue share %', { w: 5 })}`}`,
    out(s) {
      if (s.mode === 'eng') {
        const I = { likes: toNum(s.likes, 'Likes'), comments: toNum(s.comments, 'Comments'), shares: toNum(s.shares, 'Shares'), saves: toNum(s.saves, 'Saves', { allowBlank: true }), followers: toNum(s.followers, 'Followers', { allowBlank: true }), reach: toNum(s.reach, 'Reach', { allowBlank: true }), imps: toNum(s.imps, 'Impressions', { allowBlank: true }) };
        const R = engageCalc(I);
        const sum = `${num(I.likes, 0)} + ${num(I.comments, 0)} + ${num(I.shares, 0)}${I.saves != null ? ' + ' + num(I.saves, 0) : ''} = ${num(R.eng, 0)}`;
        return `${vals([['ER by followers', pc(R.byF)], ['ER by reach', pc(R.byR)], ['ER by impressions', pc(R.byI)]].filter(([, v]) => v !== '—'))}
          ${box('Working', steps([`Total engagements = likes + comments + shares${I.saves != null ? ' + saves' : ''} = ${sum}`, isFinite(R.byF) && `ER (followers) = ${num(R.eng, 0)} ÷ ${num(I.followers, 0)} × 100 = <b>${pc(R.byF)}</b>`, isFinite(R.byR) && `ER (reach) = ${num(R.eng, 0)} ÷ ${num(I.reach, 0)} × 100 = <b>${pc(R.byR)}</b>: fairer, it counts only people who actually saw the post`, isFinite(R.byI) && `ER (impressions) = ${num(R.eng, 0)} ÷ ${num(I.imps, 0)} × 100 = <b>${pc(R.byI)}</b>`]))}
          <p class="ldt-note">Rough guide: 1–3% by followers is average, above 3–5% is strong. Engagement rate is a key SMM KPI next to reach, impressions, CTR and conversions.</p>`;
      }
      const I = { views: toNum(s.views, 'Views'), mon: toNum(s.mon, 'Monetised %', { max: 100 }), cpm: toNum(s.cpm, 'CPM'), share: toNum(s.share, 'Revenue share', { max: 100 }) };
      const R = ytCalc(I);
      return `${vals([['Monetised playbacks', num(R.mp, 0)], ['Gross ad revenue', rs(R.gross)], ['Creator earns', rs(R.net)], ['RPM (per 1000 views)', rs(R.rpm)]])}
        ${box('Working', steps([`Monetised playbacks = views × monetised % = ${num(I.views, 0)} × ${num(I.mon)}% = <b>${num(R.mp, 0)}</b> (not every view shows an ad)`, `Gross revenue = playbacks × CPM ÷ 1000 = ${num(R.mp, 0)} × ${rs(I.cpm)} ÷ 1000 = <b>${rs(R.gross)}</b>`, `Creator share = ${rs(R.gross)} × ${num(I.share)}% = <b>${rs(R.net)}</b> (YouTube keeps the rest)`, `RPM = creator revenue ÷ views × 1000 = <b>${rs(R.rpm)}</b>. CPM is what advertisers pay; RPM is what the creator actually earns per 1000 views, so RPM < CPM.`]))}
        ${box('YouTube Partner Program (YPP) eligibility', `<ul class="ldt-ul"><li>Ad revenue tier: <b>1,000 subscribers</b> + <b>4,000 public watch hours</b> in the last 12 months, <i>or</i> 1,000 subscribers + <b>10 million Shorts views</b> in the last 90 days.</li><li>Fan-funding tier (memberships, Super Chat, Super Thanks, Shopping): 500 subscribers + 3 public uploads in 90 days + 3,000 watch hours (12 months) or 3 million Shorts views (90 days).</li><li>Also: follow the monetisation policies and community guidelines, live in an eligible country, 2-Step Verification, a linked <b>AdSense</b> account.</li><li>Revenue share: 55% to the creator on long-form ads, 45% on Shorts ad pool.</li></ul>`)}`;
    },
  };

  TOOLS.serp = {
    title: 'SERP snippet & on-page checker',
    desc: 'Write a page title, URL and meta description and see how the result looks on Google, with the on-page SEO checks: lengths, focus keyword in title, description and URL, HTTPS.',
    init: () => ({ title: 'Digital Marketing Course in Pune | Learn SEO, SMM & PPC', url: 'https://www.example.in/digital-marketing-course-pune', desc: 'Join our 3-month digital marketing course in Pune. Learn SEO, social media, Google Ads and analytics with live projects and placement support.', kw: 'digital marketing course' }),
    ctl: (s) => `${inp('kw', s.kw, 'Focus keyword', { w: 16 })}${inp('title', s.title, 'Title tag', { w: 34 })}${inp('url', s.url, 'URL', { w: 34 })}${area('desc', s.desc, 'Meta description', { rows: 3 })}`,
    out(s) {
      const R = serpCalc(s);
      let host = '', path = '';
      try { const u = new URL(s.url); host = u.hostname; path = u.pathname.split('/').filter(Boolean).join(' › '); } catch (e) { host = s.url; }
      const cut = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);
      const preview = `<div class="dm-serp"><div class="dm-serp-u">${esc(host)}${path ? ' › ' + esc(path) : ''}</div><div class="dm-serp-t">${esc(cut(s.title, 60))}</div><div class="dm-serp-d">${esc(cut(s.desc, 160))}</div></div>`;
      const checks = [
        ok(R.tLen >= 30 && R.tLen <= 60, `Title length ${R.tLen} characters (30–60 is ideal)`, `Title length ${R.tLen} characters: aim for 30–60 so it is not cut off`),
        ok(R.dLen >= 70 && R.dLen <= 160, `Meta description ${R.dLen} characters (70–160)`, `Meta description ${R.dLen} characters: aim for about 70–160`),
        ok(R.kwTitle, 'Focus keyword is in the title', 'Put the focus keyword in the title'),
        ok(R.kwFront, 'Keyword appears near the start of the title', 'Move the keyword towards the start of the title'),
        ok(R.kwDesc, 'Keyword is in the meta description (Google bolds it)', 'Use the keyword in the meta description'),
        ok(R.kwUrl, 'Keyword is in the URL slug', 'Use a short, keyword-rich URL slug with hyphens'),
        ok(R.https, 'HTTPS (secure site: a ranking signal)', 'Use HTTPS'),
        ok(R.urlLen <= 75, `URL is short (${R.urlLen} characters)`, `URL is long (${R.urlLen} characters): keep it short and readable`),
      ];
      return `${box('Google preview', preview)}${box('On-page checks', `<ul class="ldt-ul">${checks.map((c) => `<li>${c}</li>`).join('')}</ul>`)}<p class="ldt-note">The title tag and meta description are on-page (on-site) SEO. The description does not directly change ranking but a good one raises the organic CTR.</p>`;
    },
  };

  TOOLS.density = {
    title: 'Keyword density analyser',
    desc: 'Paste some page copy and a keyword: word count, keyword occurrences and density (occurrences × words in keyword ÷ total words × 100), and the most-used words. Above about 3% looks like keyword stuffing.',
    init: () => ({ kw: 'digital marketing', t: 'Small businesses no longer need a huge budget to reach new customers. With digital marketing, a local bakery can show its cakes to people nearby on Instagram, collect orders on WhatsApp and appear on Google Maps when someone searches for a birthday cake. The key is a clear plan: decide who your customers are, what you want them to do, and which channels they use every day. Post useful content regularly, reply to comments quickly and ask happy customers for reviews. Measure what works with free tools such as Google Analytics and Meta Insights, then spend more on the posts and ads that bring real orders. Over a few months these small steps build trust, traffic and steady sales for the business.' }),
    act(s, a, v) { if (a === 'ex' && v === 'stuff') { s.kw = 'cheap shoes'; s.t = 'Cheap shoes for sale! Buy cheap shoes online. Our cheap shoes are the best cheap shoes. Cheap shoes, cheap shoes, cheap shoes delivered fast.'; } },
    ctl: (s) => `${inp('kw', s.kw, 'Keyword or phrase', { w: 16 })}${area('t', s.t, 'Page text', { rows: 6 })}${exRow([['stuff', 'Keyword stuffing example']])}`,
    out(s) {
      const R = densityCalc(s.t, s.kw);
      if (!R.total) return '<p class="ldt-note">Paste some text.</p>';
      const v = R.density > 3 ? ok(false, '', `Too high (${pc(R.density)}): reads as keyword stuffing, a black-hat tactic Google penalises (Panda). Use synonyms and natural language.`) : R.density < 0.5 ? `<span class="ldt-warn">⚠ Low (${pc(R.density)}): the page may not be clearly about “${esc(s.kw)}”. Use it in the title, H1, first paragraph and a subheading.</span>` : ok(true, `Natural (${pc(R.density)}): about 1–2% is a common guide.`, '');
      return `${vals([['Total words', num(R.total, 0)], ['Keyword occurrences', num(R.count, 0)], ['Keyword density', pc(R.density), R.density > 3 ? 'bad' : '']])}
        ${box('Working', steps([`Density = occurrences × words in keyword ÷ total words × 100 = ${R.count} × ${R.kwLen} ÷ ${R.total} × 100 = <b>${pc(R.density)}</b>`]))}<p>${v}</p>
        ${R.top.length ? box('Most-used words (stop words removed)', fig({ type: 'bars', items: R.top.map(([w, n]) => [w, n]) })) : ''}`;
    },
  };

  TOOLS.utm = {
    title: 'UTM link builder (Google Analytics)',
    desc: 'Tag a link with UTM parameters so Google Analytics can tell which source, medium and campaign brought each visitor.',
    init: () => ({ url: 'https://www.example.in/diwali-sale', source: 'instagram', medium: 'social', campaign: 'diwali_sale_2026', term: '', content: 'reel_1' }),
    ctl: (s) => `${inp('url', s.url, 'Website URL', { w: 26 })}${inp('source', s.source, 'utm_source (where)', { w: 10, ph: 'google, facebook, newsletter' })}${inp('medium', s.medium, 'utm_medium (how)', { w: 9, ph: 'cpc, email, social' })}${inp('campaign', s.campaign, 'utm_campaign (why)', { w: 12, ph: 'summer_sale' })}${inp('term', s.term, 'utm_term (paid keyword)', { w: 10 })}${inp('content', s.content, 'utm_content (which ad)', { w: 10 })}`,
    out(s) {
      const R = utmBuild(s);
      const what = { utm_source: 'the site or platform that sent the visitor', utm_medium: 'the marketing channel type (cpc = paid search, email, social, display, affiliate)', utm_campaign: 'the specific promotion or campaign', utm_term: 'the paid search keyword', utm_content: 'which ad or link, to A/B test creatives' };
      return `${box('Tagged URL', `<p class="ldt-ans">${esc(R.out)}</p>`)}${R.missing.length ? `<p><span class="ldt-warn">⚠ Missing ${R.missing.join(', ')}: source, medium and campaign should always be set.</span></p>` : ''}
        ${tbl(['Parameter', 'Value', 'Tells Analytics'], R.params.map(([k, v]) => [`<code class="ldt-c">${k}</code>`, esc(v), what[k]]))}`;
    },
  };
  // =====================================================================================
  // mount / unmount
  // =====================================================================================
  const STATE = {};
  const HANDLERS = new WeakMap();
  function body(T, s) {
    try { return T.out(s); }
    catch (e) { return `<p class="ldt-err">${esc(e.user ? e.message : 'Could not work that out: ' + e.message)}</p>`; }
  }
  const keyOf = (n) => (n && n.dataset ? [n.dataset.a || '', n.dataset.f || '', n.dataset.v || ''].join('|') : '');
  function paint(ctx, outOnly) {
    const { el, T, s } = ctx;
    if (outOnly) { const o = el.querySelector('.ldt-out'); if (o) { o.innerHTML = body(T, s); return; } }
    const act = el.ownerDocument && el.ownerDocument.activeElement;
    const had = act && act !== el && el.contains(act) ? keyOf(act) : null;
    const ss = had && typeof act.selectionStart === 'number' ? [act.selectionStart, act.selectionEnd] : null;
    el.innerHTML = `<div class="ldt ldt-is-${ctx.id}"><div class="ldt-ctl">${T.ctl(s)}</div><div class="ldt-out">${body(T, s)}</div></div>`;
    if (had) {
      const n = [...el.querySelectorAll('[data-a],[data-f]')].find((x) => keyOf(x) === had);
      if (n) { n.focus({ preventScroll: true }); if (ss && n.setSelectionRange) try { n.setSelectionRange(ss[0], ss[1]); } catch (e) { /* not a text field */ } }
    }
  }
  function mount(el, id) {
    if (!el) return;
    unmount(el);
    const T = TOOLS[id];
    if (!T) { el.textContent = `Unknown tool "${id}".`; return; }
    injectStyle(el.ownerDocument);
    const s = STATE[id] || (STATE[id] = T.init());
    const ctx = { el, id, T, s };
    const h = {
      click(e) {
        const b = e.target.closest && e.target.closest('[data-a]');
        if (!b || !el.contains(b) || b.disabled) return;
        const a = b.dataset.a, v = b.dataset.v, f = b.dataset.f;
        if (a === 'set') s[f] = typeof s[f] === 'number' ? Number(v) : v;
        else if (T.act) T.act(s, a, v, b);
        paint(ctx);
      },
      input(e) {
        const t = e.target;
        if ((t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA') || !t.dataset || !t.dataset.f) return;
        s[t.dataset.f] = t.value;
        if (T.inp) T.inp(s, t.dataset.f);
        paint(ctx, true);
      },
      change(e) {
        const t = e.target;
        if (t.tagName !== 'SELECT' || !t.dataset || !t.dataset.f) return;
        const f = t.dataset.f;
        s[f] = typeof s[f] === 'number' ? Number(t.value) : t.value;
        paint(ctx);
      },
      keydown(e) {
        // keep typing / arrows / space inside the tool away from the app's global shortcuts (learn-view board, card arrows)
        if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Escape') return;
        e.stopPropagation();
        if (T.key) T.key(e, ctx);
      },
    };
    for (const k of Object.keys(h)) el.addEventListener(k, h[k]);
    HANDLERS.set(el, h);
    paint(ctx);
  }
  function unmount(el) {
    if (!el) return;
    const h = HANDLERS.get(el);
    if (!h) return;
    for (const k of Object.keys(h)) el.removeEventListener(k, h[k]);
    HANDLERS.delete(el);
    el.innerHTML = '';
  }

  // =====================================================================================
  // styles (scoped under .ldt; theme variables only)
  // =====================================================================================
  const CSS = `
.ldt { display: flex; flex-direction: column; gap: 14px; font-size: .92rem; color: var(--text); min-width: 0; }
.ldt-ctl { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: flex-end; }
.ldt-out { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.ldt-grp, .ldt-in { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.ldt-lab, .ldt-in > span { font-size: .76rem; color: var(--muted); }
.ldt-in input, .ldt-in select { font: 500 .92rem var(--mono); color: var(--text); background: var(--panel); border: 1px solid var(--line); border-radius: 7px; padding: 6px 9px; max-width: 100%; }
.ldt-in input:hover, .ldt-in select:hover { border-color: var(--line-2); }
.ldt input:focus-visible, .ldt select:focus-visible, .ldt button:focus-visible, .ldt summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.ldt-seg { display: inline-flex; flex-wrap: wrap; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; background: var(--panel); }
.ldt-seg button { background: none; border: 0; border-right: 1px solid var(--line); padding: 5px 11px; color: var(--muted); font: inherit; font-size: .84rem; cursor: pointer; }
.ldt-seg button:last-child { border-right: 0; }
.ldt-seg button:hover { color: var(--text); }
.ldt-seg button.on { background: var(--accent); color: var(--accent-ink); font-weight: 600; }
.ldt-exs { display: flex; flex-wrap: wrap; gap: 6px; }
.ldt-btn { background: var(--panel-2); color: var(--text); border: 1px solid var(--line); border-radius: 7px; padding: 5px 11px; font: inherit; font-size: .85rem; cursor: pointer; }
.ldt-btn:hover:not(:disabled) { border-color: var(--accent); }
.ldt-btn:disabled { opacity: .45; cursor: default; }
.ldt-btn.sm { padding: 2px 8px; font-size: .8rem; font-family: var(--mono); }
.ldt-btn.pri { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); font-weight: 600; }
.ldt-box { background: var(--panel-2); border-radius: 8px; padding: 10px 14px; min-width: 0; }
.ldt-box h5 { margin: 0 0 8px; font: 600 .8rem var(--sans); letter-spacing: .03em; color: var(--strong); }
.ldt-box p { margin: 4px 0; }
.ldt-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr)); gap: 12px; align-items: start; }
.ldt-stack { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.ldt-note { color: var(--muted); font-size: .84rem; }
.ldt-err { color: var(--bad); font-weight: 500; margin: 0; }
.ldt-ans { font: 600 .98rem var(--mono); color: var(--strong); margin: 8px 0 0; overflow-wrap: anywhere; }
.ldt-c { font-family: var(--mono); font-size: .86em; background: var(--code-bg); padding: 1px 5px; border-radius: 4px; overflow-wrap: anywhere; }
.ldt-steps { margin: 0; padding-left: 22px; display: flex; flex-direction: column; gap: 8px; line-height: 1.5; }
.ldt-steps li::marker { color: var(--muted); }
.ldt-tw { overflow-x: auto; max-width: 100%; margin: 6px 0; }
.ldt-t { border-collapse: collapse; font: .84rem var(--mono); }
.ldt-t th { background: var(--panel); color: var(--muted); font: 600 .76rem var(--sans); text-align: center; padding: 4px 9px; border: 1px solid var(--line); }
.ldt-t td { padding: 3px 9px; border: 1px solid var(--line); text-align: center; }
.ldt-t.sm td { font-size: .8rem; white-space: normal; }
.ldt-det { background: var(--panel-2); border-radius: 8px; padding: 8px 14px; }
.ldt-det > summary { cursor: pointer; font-weight: 600; color: var(--strong); padding: 2px 0; }
.ldt-det[open] > summary { margin-bottom: 6px; }
.ldt-vals { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap: 8px; }
.ldt-val { background: var(--panel-2); border-radius: 8px; padding: 8px 12px; display: flex; flex-direction: column; gap: 2px; min-width: 0; border: 1px solid transparent; }
.ldt-val.in { border-color: var(--accent); }
.ldt-val span { font-size: .74rem; color: var(--muted); text-transform: capitalize; }
.ldt-val b { font: 600 .98rem var(--mono); color: var(--strong); overflow-wrap: anywhere; }
.ldt-wide { flex-basis: 100%; }
.ldt-in textarea { font: 400 .9rem var(--sans); color: var(--text); background: var(--panel); border: 1px solid var(--line); border-radius: 7px; padding: 7px 9px; width: 100%; box-sizing: border-box; resize: vertical; line-height: 1.45; }
.ldt-in textarea:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.ldt-ok { color: var(--good); } .ldt-bad { color: var(--bad); } .ldt-warn { color: var(--mid); }
.ldt-val.bad b { color: var(--bad); }
.ldt-ul { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 5px; line-height: 1.45; }
.ldt-t tr.hl td { background: color-mix(in srgb, var(--accent) 16%, transparent); }
.dm-serp { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 12px 14px; max-width: 620px; font-family: arial, sans-serif; }
.dm-serp-u { font-size: .8rem; color: var(--text-2); overflow-wrap: anywhere; }
.dm-serp-t { font-size: 1.15rem; color: var(--link); margin: 3px 0; }
.dm-serp-d { font-size: .86rem; color: var(--text-2); line-height: 1.45; }
`;
  function injectStyle(doc) {
    if (!doc || doc.getElementById('ldt-style')) return;
    const st = doc.createElement('style');
    st.id = 'ldt-style';
    st.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(st);
  }


  const IDS = ['metrics', 'clv', 'funnel', 'buying', 'social', 'serp', 'density', 'utm'];
  G.DMTOOLS = {
    ids: IDS,
    title: (id) => (TOOLS[id] ? TOOLS[id].title : undefined),
    desc: (id) => (TOOLS[id] ? TOOLS[id].desc : ''),
    mount,
    unmount,
    _calc: { metricsCalc, clvCalc, parseFunnel, funnelCalc, buyingCalc, engageCalc, ytCalc, densityCalc, serpCalc, utmBuild, TOOLS, STATE },
  };
})();
