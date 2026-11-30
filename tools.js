/* LDCO interactive tools: Lab → Tools, and inside cards (card.viz).
   window.LDCOTOOLS = { ids, title(id), desc(id), mount(el, id), unmount(el), _calc }
   Every tool shows its working step by step, the way an exam answer is written. The calculators are pure functions
   (exported as _calc) so they can be tested in Node; the UI is plain DOM with event delegation on the mount element.
   Depends on window.LDCO (logic.js). No libraries, no network. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const L = G.LDCO;

  // ---------- small helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const SUBS = { 2: '₂', 8: '₈', 10: '₁₀', 16: '₁₆' };
  const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const sup = (n) => String(n).split('').map((c) => SUP[c] ?? c).join('');
  const sub = (n) => String(n).split('').map((c) => ('0123456789'.includes(c) ? '₀₁₂₃₄₅₆₇₈₉'['0123456789'.indexOf(c)] : c)).join('');
  const DIG = '0123456789ABCDEF';
  const padL = (s, n, ch = '0') => String(s).padStart(n, ch);
  const num = (x, d = 4) => { if (!isFinite(x)) return String(x); const v = +(+x).toFixed(d); return Object.is(v, -0) ? '0' : String(v); };
  const isPow2 = (x) => Number.isFinite(x) && x >= 1 && Number.isInteger(Math.log2(x));
  const lg = (x) => Math.round(Math.log2(x));
  const P2 = (k) => 2n ** BigInt(k);
  const blen = (x) => (x === 0n ? 0 : x.toString(2).length);
  // n/d as a Number without overflowing when n or d has more than 1023 bits
  const ratNum = (n, d) => {
    if (n === 0n) return 0;
    const sh = 64 - (blen(n) - blen(d));
    const q = sh >= 0 ? Number((n << BigInt(sh)) / d) : Number(n / (d << BigInt(-sh)));
    const h = Math.trunc(-sh / 2);
    return q * 2 ** h * 2 ** (-sh - h);
  };
  const invertBits = (s) => [...s].map((c) => (c === '0' ? '1' : '0')).join('');
  const uerr = (m) => { const e = new Error(m); e.user = true; return e; };
  const PAL = ['var(--accent)', 'var(--good)', 'var(--link)', 'var(--c-kw)', 'var(--bad)', 'var(--c-pre)', 'var(--c-num)', 'var(--c-str)'];
  function toInt(v, lo, hi, name) {
    const t = String(v ?? '').trim().replace(/[−–]/g, '-');
    if (!/^[+-]?\d+$/.test(t)) throw uerr(`${name}: type a whole number.`);
    const n = parseInt(t, 10);
    if (n < lo || n > hi) throw uerr(`${name} must be between ${lo} and ${hi}.`);
    return n;
  }
  function toNum(v, name, { min = -Infinity, allowBlank = false } = {}) {
    const t = String(v ?? '').trim().replace(/[−–]/g, '-');
    if (!t && allowBlank) return null;
    const n = Number(t);
    if (!t || !isFinite(n)) throw uerr(`${name}: type a number.`);
    if (n < min) throw uerr(`${name} must be at least ${min}.`);
    return n;
  }

  // ---------- HTML builders ----------
  const tbl = (head, rows, o = {}) => `<div class="ldt-tw"><table class="ldt-t${o.cls ? ' ' + o.cls : ''}">${o.cap ? `<caption>${o.cap}</caption>` : ''}${head ? `<thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map((r) => (Array.isArray(r) ? `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>` : `<tr class="${r.cls || ''}">${r.cells.map((c) => `<td>${c}</td>`).join('')}</tr>`)).join('')}</tbody></table></div>`;
  const seg = (f, opts, cur, label) => `<div class="ldt-grp"><span class="ldt-lab">${esc(label)}</span><div class="ldt-seg" role="group" aria-label="${esc(label)}">${opts.map(([v, t]) => { const on = String(v) === String(cur); return `<button type="button" class="${on ? 'on' : ''}" aria-pressed="${on}" data-a="set" data-f="${f}" data-v="${esc(v)}">${t}</button>`; }).join('')}</div></div>`;
  const inp = (f, val, label, o = {}) => `<label class="ldt-in"><span>${esc(label)}</span><input type="text" data-f="${f}" value="${esc(val)}" placeholder="${esc(o.ph || '')}" spellcheck="false" autocomplete="off" autocapitalize="off"${o.mode ? ` inputmode="${o.mode}"` : ''} style="width:${o.w || 10}em"></label>`;
  const sel = (f, opts, cur, label) => `<label class="ldt-in"><span>${esc(label)}</span><select data-f="${f}">${opts.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const btn = (a, label, o = {}) => `<button type="button" class="ldt-btn${o.cls ? ' ' + o.cls : ''}" data-a="${a}"${o.v != null ? ` data-v="${esc(o.v)}"` : ''}${o.title ? ` title="${esc(o.title)}" aria-label="${esc(o.title)}"` : ''}${o.pressed != null ? ` aria-pressed="${o.pressed}"` : ''}${o.dis ? ' disabled' : ''}>${label}</button>`;
  const box = (title, body, cls = '') => `<section class="ldt-box${cls ? ' ' + cls : ''}">${title ? `<h5>${title}</h5>` : ''}${body}</section>`;
  const steps = (arr) => `<ol class="ldt-steps">${arr.filter(Boolean).map((x) => `<li>${x}</li>`).join('')}</ol>`;
  const exRow = (vals, label = 'Examples') => `<div class="ldt-grp"><span class="ldt-lab">${esc(label)}</span><div class="ldt-exs">${vals.map(([v, t]) => btn('ex', esc(t ?? v), { v, cls: 'sm' })).join('')}</div></div>`;
  const code = (s) => `<code class="ldt-c">${s}</code>`;
  // chunk strip: [{t, b}] (top / bottom) or {pt:true} for the binary point
  const chunks = (items) => `<div class="ldt-chunks">${items.map((x) => (x.pt ? '<span class="pt">.</span>' : `<span class="ch"><b>${esc(x.t)}</b><i>${esc(x.b)}</i></span>`)).join('')}</div>`;
  // bit fields: [{label, bits, note, color}]
  const bitFields = (fields, small) => `<div class="ldt-bits${small ? ' sm' : ''}">${fields.map((f) => `<div class="ldt-bf" style="--c:${f.color}"><div class="h">${f.label}</div><div class="b">${[...f.bits].map((b) => `<span>${b}</span>`).join('')}</div><div class="n">${f.note || ''}</div></div>`).join('')}</div>`;
  // proportional address split: [{label, w, note, color}]
  const fieldSplit = (fields, total) => `<div class="ldt-split" role="img" aria-label="${esc(fields.map((f) => `${f.label} ${f.w} bits`).join(', '))}">${fields.filter((f) => f.w > 0).map((f) => `<div style="--c:${f.color};flex-grow:${Math.max(f.w, total / 10)}"><b>${f.label}</b><span>${f.w} bit${f.w === 1 ? '' : 's'}</span><i>${f.note || ''}</i></div>`).join('')}</div>`;

  // ---------- waveform (timing diagram) ----------
  // sigs: [{name, segs:[[t0,t1,v]]}] with v = 0 | 1 | 'x', or {name, bus:[[t0,t1,label]]}; edges: [{t, label}]
  function segsFrom(events, T) { // events [[t, v]] sorted, first at t = 0
    const out = [];
    events.forEach(([t, v], i) => { const t1 = i + 1 < events.length ? events[i + 1][0] : T; if (t1 > t) out.push([t, t1, v]); });
    return out;
  }
  function waveSVG(sigs, T, edges, label) {
    const LW = 64, U = Math.max(26, Math.min(64, Math.floor(700 / Math.max(T, 1)))), RH = 30, top = 22;
    const W = LW + T * U + 10, H = top + sigs.length * RH + 4;
    const X = (t) => +(LW + t * U).toFixed(1);
    let g = '';
    for (const e of edges) g += `<line class="w-edge" x1="${X(e.t)}" x2="${X(e.t)}" y1="${top - 6}" y2="${H - 2}"/><text class="w-et" x="${X(e.t)}" y="${top - 9}">${esc(e.label)}</text>`;
    sigs.forEach((s, r) => {
      const y0 = top + r * RH, yh = y0 + 5, yl = y0 + RH - 7, ym = (yh + yl) / 2;
      g += `<text class="w-name" x="${LW - 8}" y="${ym + 4}">${esc(s.name)}</text>`;
      if (s.bus) {
        for (const [t0, t1, v] of s.bus) {
          const x0 = X(t0), x1 = X(t1), k = Math.min(4, (x1 - x0) / 2);
          g += `<path class="w-bus" d="M${x0},${ym}L${x0 + k},${yh}H${x1 - k}L${x1},${ym}L${x1 - k},${yl}H${x0 + k}Z"/>`;
          if (x1 - x0 >= 14) g += `<text class="w-bt" x="${(x0 + x1) / 2}" y="${ym + 4}">${esc(v)}</text>`;
        }
        return;
      }
      let d = '', prev = null;
      for (const [t0, t1, v] of s.segs) {
        const x0 = X(t0), x1 = X(t1);
        if (v === 'x') { g += `<rect class="w-x" x="${x0}" y="${yh}" width="${(x1 - x0).toFixed(1)}" height="${yl - yh}"/>`; d += `M${x0},${yh}H${x1}M${x0},${yl}H${x1}`; prev = 'x'; continue; }
        const y = v ? yh : yl;
        if (prev !== null && prev !== v) d += `M${x0},${yh}V${yl}`;
        d += `M${x0},${y}H${x1}`;
        prev = v;
      }
      g += `<path class="w-line${s.cls ? ' ' + s.cls : ''}" d="${d}"/>`;
    });
    return `<div class="ldt-wave"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">${g}</svg></div>`;
  }

  // =====================================================================================
  // 1. Number-base converter
  // =====================================================================================
  const BNAME = { 2: 'binary', 8: 'octal', 10: 'decimal', 16: 'hexadecimal' };
  const GK = { 2: 1, 8: 3, 16: 4 };
  function parseNumeral(str, base) {
    let s = String(str ?? '').trim().replace(/[\s_]/g, '').replace(/[−–]/g, '-').toUpperCase();
    s = s.replace(/^\((.*)\)(₂|₈|₁₀|₁₆|\d+)?$/, '$1');
    let neg = false;
    if (s[0] === '-' || s[0] === '+') { neg = s[0] === '-'; s = s.slice(1); }
    if (base === 16) s = s.replace(/^0X/, '');
    if (base === 2) s = s.replace(/^0B/, '');
    if (!s) throw uerr('Type a number.');
    if (!/^[0-9A-F]*\.?[0-9A-F]*$/.test(s) || s === '.') throw uerr('Use digits and at most one point (.), e.g. 1101.101');
    for (const ch of s.replace('.', '')) if (DIG.indexOf(ch) >= base) throw uerr(`"${ch}" is not a base-${base} digit (allowed: ${DIG.slice(0, base).split('').join(' ')}).`);
    let [ip, fp = ''] = s.split('.');
    ip = ip.replace(/^0+(?=.)/, '') || '0';
    fp = fp.replace(/0+$/, '');
    return { neg: neg && (ip !== '0' || fp !== ''), ip, fp, s: ip + (fp ? '.' + fp : '') };
  }
  // binary <-> octal <-> hex by grouping (both bases in {2, 8, 16})
  function groupConv(n, from, to) {
    let expand = null, bi = n.ip, bf = n.fp;
    if (from !== 2) {
      const k = GK[from];
      const d2b = (ch) => padL(DIG.indexOf(ch).toString(2), k);
      expand = [...[...n.ip].map((ch) => ({ t: ch, b: d2b(ch) })), ...(n.fp ? [{ pt: true }, ...[...n.fp].map((ch) => ({ t: ch, b: d2b(ch) }))] : [])];
      bi = [...n.ip].map(d2b).join('');
      bf = [...n.fp].map(d2b).join('');
    }
    bi = bi.replace(/^0+(?=.)/, '');
    bf = bf.replace(/0+$/, '');
    const bin = bi + (bf ? '.' + bf : '');
    if (to === 2) return { out: bin, expand, bin, groups: null };
    const g = GK[to];
    const ipP = padL(bi, Math.ceil(bi.length / g) * g);
    const fpP = bf ? bf + '0'.repeat((g - (bf.length % g)) % g) : '';
    const gi = ipP.match(new RegExp('.{' + g + '}', 'g')) || [];
    const gf = fpP ? fpP.match(new RegExp('.{' + g + '}', 'g')) : [];
    const groups = [...gi.map((x) => ({ t: x, b: DIG[parseInt(x, 2)] })), ...(gf.length ? [{ pt: true }, ...gf.map((x) => ({ t: x, b: DIG[parseInt(x, 2)] }))] : [])];
    const di = gi.map((x) => DIG[parseInt(x, 2)]).join('').replace(/^0+(?=.)/, '') || '0';
    const df = gf.map((x) => DIG[parseInt(x, 2)]).join('').replace(/0+$/, '');
    return { out: di + (df ? '.' + df : ''), expand, bin, groups };
  }
  function baseConvert(str, from, to, fd = 8) {
    const n = typeof str === 'string' ? parseNumeral(str, from) : str;
    const sg = n.neg ? '-' : '';
    if (from === to) return { out: sg + n.s, exact: true };
    if (from !== 10 && to !== 10) return { out: sg + groupConv(n, from, to).out, exact: true };
    const c = L.convert(n.s, from, to, to === 10 ? 120 : fd);
    return { out: sg + c.out.replace('…', ''), exact: c.exact && !c.out.includes('…') };
  }
  function baseWorkHTML(n, from, to, fd) {
    const nm = `(${n.s})${SUBS[from]}`;
    const res = baseConvert(n, from, to, fd);
    const ans = (o) => `<p class="ldt-ans">${n.neg ? '−' : ''}${nm} = ${n.neg ? '−' : ''}(${esc(o.replace(/^-/, ''))})${SUBS[to]}${res.exact ? '' : ' (approx.)'}</p>`;
    let h = '', how;
    if (from !== 10 && to !== 10) {
      const g = groupConv(n, from, to);
      let k = 1;
      if (g.expand) { h += `<p><b>Step ${k++}.</b> Write each ${BNAME[from]} digit as ${GK[from]} bits:</p>${chunks(g.expand)}`; }
      if (to === 2) h += `<p><b>Step ${k++}.</b> Drop leading 0s of the integer part and trailing 0s of the fraction: ${code(g.bin)}</p>`;
      else h += `<p><b>Step ${k++}.</b> ${g.expand ? `Binary ${code(g.bin)}. Regroup` : 'Group the bits'} in ${GK[to]}s outwards from the binary point (pad the integer part with 0s on the left, the fraction with 0s on the right) and write each group as one ${BNAME[to]} digit:</p>${chunks(g.groups)}`;
      how = g.expand ? (to === 2 ? `${GK[from]} bits per digit` : `via binary: ${GK[from]} bits per digit, then groups of ${GK[to]}`) : `group bits in ${GK[to]}s`;
      return { html: h + ans(g.out), how, out: res.out, exact: true };
    }
    if (to === 10) {
      const rows = [];
      const B = BigInt(from);
      [...n.ip].forEach((ch, i) => { const p = n.ip.length - 1 - i, d = DIG.indexOf(ch), w = B ** BigInt(p); rows.push([`${ch}${d >= 10 ? ` (${d})` : ''}`, `${from}${sup(p)} = ${w}`, `${d} × ${w} = ${BigInt(d) * w}`]); });
      [...n.fp].forEach((ch, i) => { const k = i + 1, d = DIG.indexOf(ch), den = B ** BigInt(k); rows.push([`${ch}${d >= 10 ? ` (${d})` : ''}`, `${from}${sup(-k)} = ${L.ratToDecimal({ num: 1n, den }, 60)}`, `${d} × ${from}${sup(-k)} = ${L.ratToDecimal({ num: BigInt(d), den }, 60)}`]); });
      h += `<p><b>Sum of weights:</b> multiply each digit by ${from}<sup>position</sup> (positions …2, 1, 0 left of the point, −1, −2, … right of it) and add.</p>`;
      h += tbl(['Digit', 'Weight', 'Digit × weight'], rows);
      h += `<p>Sum = ${rows.filter((r) => !/^0 /.test(r[0]) && r[0] !== '0').map((r) => r[2].split(' = ')[1]).join(' + ') || '0'} = <b>${esc(res.out.replace(/^-/, ''))}</b></p>`;
      return { html: h + ans(res.out), how: 'sum of weights', out: res.out, exact: res.exact };
    }
    // from decimal
    const c = L.convert(n.s, 10, to, fd);
    if (n.ip !== '0') {
      const R = c.int.rows;
      h += `<p><b>Integer part ${n.ip}:</b> divide by ${to} repeatedly; the remainders read <b>bottom → top</b> are the digits.</p>`;
      h += tbl(['Divide', 'Quotient', 'Remainder'], R.map((r, i) => [r.div, r.q, `${r.r}${i === 0 ? ' ← LSD' : ''}${i === R.length - 1 ? ' ← MSD' : ''}`]));
      h += `<p>Integer part = ${code(c.int.digits)}</p>`;
    } else h += '<p><b>Integer part</b> is 0.</p>';
    if (n.fp) {
      const R = c.frac.rows;
      h += `<p><b>Fraction part 0.${n.fp}:</b> multiply by ${to} repeatedly; the integer parts read <b>top → bottom</b> are the digits.</p>`;
      h += tbl(['Multiply', 'Result', 'Digit'], R.map((r) => [r.mul, r.res, r.d]));
      h += `<p>Fraction part = ${code('.' + c.frac.digits)}${c.frac.exact ? '' : ` <span class="ldt-note">(does not terminate: stopped after ${fd} digits)</span>`}</p>`;
    }
    return { html: h + ans(res.out), how: n.fp ? '÷ for the integer, × for the fraction' : `repeated ÷ ${to}`, out: res.out, exact: res.exact };
  }

  // =====================================================================================
  // 2. IEEE 754
  // =====================================================================================
  const IEEE = { 32: { name: 'single', e: 8, m: 23, bias: 127, hex: 8 }, 64: { name: 'double', e: 11, m: 52, bias: 1023, hex: 16 } };
  function parseDec(str) {
    const t = String(str ?? '').trim().replace(/[−–]/g, '-').replace(/[\s_,]/g, '').toLowerCase().replace(/[×x\*]10\^/, 'e');
    let m = t.match(/^([+-]?)(inf|infinity|∞|nan)$/);
    if (m) return { neg: m[1] === '-', special: m[2] === 'nan' ? 'nan' : 'inf' };
    m = t.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d{1,4}))?$/);
    if (!m || !(m[2] || m[3])) return null;
    let n = BigInt(((m[2] || '') + (m[3] || '')) || '0'), den = 10n ** BigInt((m[3] || '').length);
    const ex = +(m[4] || 0);
    if (Math.abs(ex) > 1000) return null;
    if (ex > 0) n *= 10n ** BigInt(ex); else den *= 10n ** BigInt(-ex);
    return { neg: m[1] === '-', num: n, den };
  }
  function roundDiv(n, d) { // round half to even
    const q = n / d, r = n % d;
    if (2n * r > d || (2n * r === d && (q & 1n))) return { q: q + 1n, exact: false, up: true };
    return { q, exact: r === 0n, up: false };
  }
  function ieeeEnc(str, P = 32) {
    const F = IEEE[P], r = parseDec(str);
    if (!r) throw uerr('Type a decimal number such as -12.375, 0.1, 6.02e23, inf or nan.');
    const ones = (k) => '1'.repeat(k), zeros = (k) => '0'.repeat(k);
    const S = r.neg ? '1' : '0';
    const fin = (o) => { o.bits = o.S + o.E + o.M; o.hex = bitsHex(o.bits); o.P = P; o.r = r; return o; };
    if (r.special === 'nan') return fin({ S: '0', E: ones(F.e), M: '1' + zeros(F.m - 1), kind: 'nan', exact: true });
    if (r.special === 'inf') return fin({ S, E: ones(F.e), M: zeros(F.m), kind: 'inf', exact: true });
    if (r.num === 0n) return fin({ S, E: zeros(F.e), M: zeros(F.m), kind: 'zero', exact: true });
    let e = blen(r.num) - blen(r.den);
    const ge = (k) => (k >= 0 ? r.num >= r.den * P2(k) : r.num * P2(-k) >= r.den);
    if (!ge(e)) e--;
    const emin = 1 - F.bias;
    const scaled = (sh) => (sh >= 0 ? roundDiv(r.num * P2(sh), r.den) : roundDiv(r.num, r.den * P2(-sh)));
    const trunc = (sh) => (sh >= 0 ? (r.num * P2(sh)) / r.den : r.num / (r.den * P2(-sh)));
    if (e >= emin) {
      const rd = scaled(F.m - e);
      let q = rd.q, ee = e;
      if (q === P2(F.m + 1)) { q = P2(F.m); ee = e + 1; }
      if (ee > F.bias) return fin({ S, E: ones(F.e), M: zeros(F.m), kind: 'overflow', e, exact: false });
      const tq = trunc(F.m - e) - P2(F.m);
      return fin({ S, E: padL((ee + F.bias).toString(2), F.e), M: padL((q - P2(F.m)).toString(2), F.m), Mt: padL(tq.toString(2), F.m), kind: 'normal', e, ee, exact: rd.exact, up: rd.up });
    }
    const rd = scaled(F.m - emin), tq = trunc(F.m - emin);
    if (rd.q === P2(F.m)) return fin({ S, E: padL('1', F.e), M: zeros(F.m), Mt: padL(tq.toString(2), F.m), kind: 'normal', e, ee: emin, exact: false, up: true, fromDen: true });
    if (rd.q === 0n) return fin({ S, E: zeros(F.e), M: zeros(F.m), kind: 'underflow', e, exact: false });
    return fin({ S, E: zeros(F.e), M: padL(rd.q.toString(2), F.m), Mt: padL(tq.toString(2), F.m), kind: 'denormal', e, exact: rd.exact, up: rd.up });
  }
  function bitsHex(bits) { let h = ''; for (let i = 0; i < bits.length; i += 4) h += DIG[parseInt(bits.slice(i, i + 4), 2)]; return h; }
  // exact value of an IEEE bit pattern
  function ieeeVal(bits) {
    const P = bits.length, F = IEEE[P];
    const S = bits[0], E = bits.slice(1, 1 + F.e), M = bits.slice(1 + F.e);
    const Ev = parseInt(E, 2), Mv = BigInt('0b' + M), neg = S === '1';
    const base = { P, F, S, E, M, Ev, neg };
    if (Ev === 2 ** F.e - 1) return { ...base, kind: Mv ? 'nan' : 'inf' };
    if (Ev === 0 && !Mv) return { ...base, kind: 'zero', num: 0n, den: 1n };
    const sig = Ev === 0 ? Mv : P2(F.m) + Mv;
    const ex = (Ev === 0 ? 1 - F.bias : Ev - F.bias) - F.m;
    const num = ex >= 0 ? sig * P2(ex) : sig, den = ex >= 0 ? 1n : P2(-ex);
    return { ...base, kind: Ev === 0 ? 'denormal' : 'normal', e: Ev === 0 ? 1 - F.bias : Ev - F.bias, num, den };
  }
  function jsVal(bits) {
    const P = bits.length, dv = new DataView(new ArrayBuffer(8));
    if (P === 32) { dv.setUint32(0, parseInt(bits, 2) >>> 0); return dv.getFloat32(0); }
    dv.setUint32(0, parseInt(bits.slice(0, 32), 2) >>> 0); dv.setUint32(4, parseInt(bits.slice(32), 2) >>> 0); return dv.getFloat64(0);
  }
  function shortFloat(x, P) {
    if (!isFinite(x) || P === 64) return String(x);
    for (let p = 1; p <= 9; p++) { const s = Number(x.toPrecision(p)); if (Math.fround(s) === x) return String(s); }
    return String(x);
  }
  function parseBitsHex(input) {
    const t = String(input ?? '').trim().replace(/^0x/i, '').replace(/[\s_]/g, '');
    if (/^[01]+$/.test(t) && (t.length === 32 || t.length === 64)) return t;
    if (/^[0-9a-f]+$/i.test(t) && (t.length === 8 || t.length === 16)) return [...t].map((h) => padL(parseInt(h, 16).toString(2), 4)).join('');
    throw uerr('Type 8 hex digits (single) or 16 (double), e.g. C1460000, or the 32 / 64 bits.');
  }
  const exactDec = (neg, n, d) => { const s = L.ratToDecimal({ num: n, den: d }, 60); return (neg && n ? '−' : '') + s; };
  function fracBits(n, d, k) { // binary digits of n/d (< 1) by repeated ×2, with cycle detection
    const rows = [], seen = new Map();
    let bits = '', cyc = null;
    for (let i = 0; i < k && n; i++) {
      if (cyc === null && i < 200) { if (seen.has(n)) cyc = { from: seen.get(n), at: i }; else seen.set(n, i); }
      const p = n * 2n, b = p >= d ? 1 : 0;
      rows.push({ x: L.ratToDecimal({ num: n, den: d }, 10), p: L.ratToDecimal({ num: p, den: d }, 10), b });
      n = b ? p - d : p;
      bits += b;
    }
    return { bits, rows, exact: n === 0n, cyc };
  }
  function fieldsOf(bits, small) {
    const F = IEEE[bits.length];
    const E = bits.slice(1, 1 + F.e), M = bits.slice(1 + F.e), Ev = parseInt(E, 2);
    return bitFields([
      { label: 'Sign', bits: bits[0], note: `bit ${bits.length - 1}`, color: 'var(--bad)' },
      { label: `Exponent (${F.e})`, bits: E, note: `= ${Ev}`, color: 'var(--good)' },
      { label: `Mantissa / fraction (${F.m})`, bits: M, note: `bits ${F.m - 1}–0`, color: 'var(--link)' },
    ], small || bits.length === 64);
  }
  const hexChunks = (bits) => chunks(bits.match(/.{4}/g).map((g) => ({ t: g, b: DIG[parseInt(g, 2)] })));
  const SPECIAL_TABLE = () => tbl(['Exponent E', 'Mantissa M', 'Meaning'], [
    ['all 0s', '0', '±0 (sign decides)'], ['all 0s', '≠ 0', 'denormal: (−1)<sup>S</sup> × 0.M × 2<sup>1−bias</sup>'],
    ['1 … max−1', 'any', 'normal: (−1)<sup>S</sup> × 1.M × 2<sup>E−bias</sup>'], ['all 1s', '0', '±∞'], ['all 1s', '≠ 0', 'NaN (not a number)'],
  ], { cls: 'sm' });
  function compress(bitsAfterPoint) { // 0.000000000000001011 -> 0.0…0 (14 zeros) 1011
    const z = bitsAfterPoint.match(/^0*/)[0].length;
    return z > 12 ? `0.0…0 <span class="ldt-note">(${z} zeros)</span> ${bitsAfterPoint.slice(z)}` : '0.' + bitsAfterPoint;
  }
  function ieeeEncHTML(str, P) {
    const R = ieeeEnc(str, P), F = IEEE[P], r = R.r;
    const st = [`<b>Sign:</b> the number is ${R.S === '1' ? 'negative → S = 1' : 'positive → S = 0'}.`];
    if (R.kind === 'nan') st.push('NaN is a special value: E = all 1s and M ≠ 0 (a quiet NaN sets the first mantissa bit).');
    else if (R.kind === 'inf') st.push('Infinity is a special value: E = all 1s and M = 0.');
    else if (R.kind === 'zero') st.push('Zero cannot be normalised (there is no leading 1), so it is a special value: E = all 0s and M = 0.');
    else {
      const ip = r.num / r.den, fn = r.num % r.den;
      const ib = ip.toString(2);
      const need = Math.max(0, Math.min(F.m + 3 - R.e, 1200));
      const fb = fn ? fracBits(fn, r.den, need) : { bits: '', rows: [], exact: true };
      const fracDec = fn ? L.ratToDecimal({ num: fn, den: r.den }, 12) : '0';
      let conv = `<b>Magnitude to binary.</b> Integer part ${ip} = ${code(ib)}₂ (repeated ÷ 2)`;
      if (fn) {
        conv += `; fraction part ${fracDec} by repeated × 2 (take the integer part each time):`;
        const show = fb.rows.slice(0, 10);
        conv += tbl(['×2', 'Result', 'Bit'], show.map((x, i) => [`${x.x} × 2`, x.p, `${x.b}${i === 0 ? ' ← first bit after the point' : ''}`])) +
          (fb.rows.length > show.length ? `<p class="ldt-note">… ${fb.rows.length - show.length} more steps${fb.cyc ? `; the remainder ${fb.rows[fb.cyc.from].x} came back at step ${fb.cyc.at + 1}, so the bits ${code(fb.bits.slice(fb.cyc.from, fb.cyc.at))} repeat forever` : ''}.</p>` : (fb.cyc ? `<p class="ldt-note">The pattern repeats from here.</p>` : ''));
      } else conv += '.';
      const full = ip ? ib + (fb.bits ? '.' + fb.bits : '') + (fb.exact ? '' : '…') : compress(fb.bits) + (fb.exact ? '' : '…');
      conv += `<p>|x| = ${code(full)}₂</p>`;
      st.push(conv);
      const after = ip ? ib.slice(1) + fb.bits : fb.bits.slice(fb.bits.indexOf('1') + 1);
      if (R.kind === 'overflow') {
        st.push(`<b>Normalise:</b> 1.… × 2${sup(R.e)}. Exponent ${R.e} > ${F.bias} (largest allowed) → <b>overflow</b>: stored as ${R.S === '1' ? '−' : '+'}∞ (E all 1s, M = 0).`);
      } else if (R.kind === 'underflow') {
        st.push(`<b>Normalise:</b> 1.… × 2${sup(R.e)}: far below the smallest denormal 2${sup(1 - F.bias - F.m)} → <b>underflow</b> to ${R.S === '1' ? '−' : '+'}0.`);
      } else if (R.kind === 'denormal' || R.fromDen) {
        const lead = F.bias - 1; // fraction bits before the denormal window
        const win = (fb.bits + '0'.repeat(F.m + 2)).slice(lead, lead + F.m), rest = fb.bits.slice(lead + F.m);
        st.push(`<b>Normalise:</b> 1.${after.slice(0, 8)}… × 2${sup(R.e)}, but ${R.e} < ${1 - F.bias} (smallest normal exponent). So it is stored as a <b>denormal</b>: E = 0 and |x| = 0.M × 2${sup(1 - F.bias)}; M = the ${F.m} bits at positions 2${sup(-F.bias)} … 2${sup(1 - F.bias - F.m)}: ${code(win)}${rest.replace(/0/g, '') ? ` | ${code(rest.slice(0, 8) + '…')} dropped` : ''}.`);
        st.push(roundNote(R, rest, F));
      } else {
        st.push(`<b>Normalise:</b> move the point ${Math.abs(R.e)} place${Math.abs(R.e) === 1 ? '' : 's'} ${R.e >= 0 ? 'left' : 'right'}: |x| = ${code('1.' + (after.slice(0, F.m + 2).replace(/0+$/, '') || '0') + (after.length > F.m + 2 || !fb.exact ? '…' : ''))} × 2${sup(R.e)}`);
        const ee = R.ee ?? R.e;
        st.push(`<b>Biased exponent:</b> E = e + bias = ${ee} + ${F.bias} = ${ee + F.bias} = ${code(R.E)}₂${ee !== R.e ? ' (rounding carried into the exponent)' : ''}`);
        const m0 = (after + '0'.repeat(F.m)).slice(0, F.m), rest = after.slice(F.m);
        st.push(`<b>Mantissa:</b> the ${F.m} bits after the leading 1 (the 1 is hidden, not stored): ${code(m0)}${rest.replace(/0/g, '') || !fb.exact ? ` | rest ${code(rest.slice(0, 8) + (rest.length > 8 || !fb.exact ? '…' : ''))}` : ''}`);
        st.push(roundNote(R, rest, F));
      }
    }
    st.push(`<b>Assemble</b> S | E | M:${fieldsOf(R.bits)}Hex (group in 4s): ${hexChunks(R.bits)}<p class="ldt-ans">${esc(String(str).trim())} → ${R.S} ${R.E} ${R.M} = 0x${R.hex}</p>`);
    const V = ieeeVal(R.bits);
    if (V.kind === 'normal' || V.kind === 'denormal' || V.kind === 'zero') {
      const sv = exactDec(V.neg, V.num, V.den);
      const dn = V.num * r.den - r.num * V.den;
      const errN = ratNum(dn < 0n ? -dn : dn, V.den * r.den);
      st.push(`<b>Check:</b> the stored value is ${code(sv)}${R.exact ? ' (exact).' : ` (not exact: error ≈ ${errN ? errN.toPrecision(3) : "less than 1e-308"}; nearest ${F.name}-precision value ${shortFloat(jsVal(R.bits), P)})`}`);
    }
    return { R, html: steps(st) };
  }
  function roundNote(R, rest, F) {
    if (R.exact) return 'No bits are lost: the value is stored <b>exactly</b>.';
    const dir = R.up ? 'the dropped bits are more than half an LSB (or exactly half with an odd last bit) → <b>round up</b> (add 1 to the last mantissa bit)' : 'the dropped bits are less than half an LSB → <b>round down</b> (just drop them)';
    return `<b>Rounding</b> (IEEE default: round to nearest, ties to even): ${dir}. Stored M = ${code(R.M)}${R.Mt && R.Mt !== R.M ? `. <span class="ldt-note">If your textbook simply truncates, it writes M = ${code(R.Mt)} instead.</span>` : ''}`;
  }
  function ieeeDecHTML(input) {
    const bits = parseBitsHex(input), V = ieeeVal(bits), F = V.F;
    const st = [`<b>Split</b> the ${V.P} bits (hex 0x${bitsHex(bits)}) into fields:${fieldsOf(bits)}`];
    st.push(`<b>Sign:</b> S = ${V.S} → ${V.neg ? 'negative' : 'positive'}.`);
    let ans;
    if (V.kind === 'nan') { st.push(`E = all 1s and M ≠ 0 → <b>NaN</b> (not a number).`); ans = 'NaN'; }
    else if (V.kind === 'inf') { st.push(`E = all 1s and M = 0 → <b>${V.neg ? '−' : '+'}∞</b>.`); ans = (V.neg ? '−' : '+') + '∞'; }
    else if (V.kind === 'zero') { st.push(`E = 0 and M = 0 → <b>${V.neg ? '−' : '+'}0</b>.`); ans = (V.neg ? '−' : '+') + '0'; }
    else {
      const mt = V.M.replace(/0+$/, '');
      if (V.kind === 'denormal') {
        st.push(`<b>Exponent:</b> E = 0 with M ≠ 0 → <b>denormal</b>: no hidden 1, exponent fixed at 1 − ${F.bias} = ${1 - F.bias}.`);
        st.push(`<b>Value</b> = ${V.neg ? '−' : ''}0.${mt} × 2${sup(1 - F.bias)}`);
      } else {
        st.push(`<b>Exponent:</b> E = ${code(V.E)} = ${V.Ev} → e = ${V.Ev} − ${F.bias} = ${V.e}.`);
        st.push(`<b>Significand:</b> put back the hidden 1: 1.${mt || '0'}`);
        let shifted = '';
        if (Math.abs(V.e) <= 40) {
          const dg = '1' + mt, p = 1 + V.e;
          shifted = p <= 0 ? '0.' + '0'.repeat(-p) + dg : p >= dg.length ? dg + '0'.repeat(p - dg.length) : dg.slice(0, p) + '.' + dg.slice(p);
          shifted = ` = ${V.neg ? '−' : ''}${code(shifted)}₂`;
        }
        st.push(`<b>Value</b> = ${V.neg ? '−' : ''}1.${mt || '0'} × 2${sup(V.e)}${shifted}`);
      }
      ans = exactDec(V.neg, V.num, V.den);
      st.push(`= <b>${esc(ans)}</b>${ans.includes('…') ? ` ≈ ${shortFloat(jsVal(bits), V.P)}` : ''}`);
    }
    return { V, ans, html: steps(st) + `<p class="ldt-ans">0x${bitsHex(bits)} = ${esc(ans)}</p>` };
  }

  // =====================================================================================
  // 3. Signed binary arithmetic and codes
  // =====================================================================================
  function signedReps(x, n) {
    const R = { n, x, mag: Math.abs(x) };
    const smMax = 2 ** (n - 1) - 1, tMin = -(2 ** (n - 1));
    R.magBits = Math.abs(x).toString(2);
    const okSM = Math.abs(x) <= smMax, ok2 = x >= tMin && x <= smMax;
    const pos = padL(R.magBits, n);
    R.sm = okSM ? (x < 0 ? '1' : '0') + padL(R.magBits, n - 1) : null;
    R.ones = okSM ? (x < 0 ? invertBits(pos) : pos) : null;
    R.twos = ok2 ? (x < 0 ? padL((2 ** n + x).toString(2), n) : pos) : null;
    R.pos = Math.abs(x) < 2 ** n ? pos : null;
    return R;
  }
  function readBits(bits) {
    const n = bits.length, u = parseInt(bits, 2), neg = bits[0] === '1';
    return { n, u, sm: neg ? -parseInt(bits.slice(1) || '0', 2) : u, ones: neg ? -parseInt(invertBits(bits), 2) : u, twos: neg ? u - 2 ** n : u, negZeroSM: neg && !/1/.test(bits.slice(1)), negZeroOnes: !/0/.test(bits) };
  }
  // n-bit add with carries; a, b are bit strings
  function addCarry(a, b, cin = 0) {
    const n = a.length, cIn = new Array(n + 1);
    cIn[0] = cin;
    let sum = '';
    for (let i = 0; i < n; i++) {
      const t = +a[n - 1 - i] + +b[n - 1 - i] + cIn[i];
      sum = (t & 1) + sum;
      cIn[i + 1] = t >> 1;
    }
    return { sum, cIn, cout: cIn[n], cmsb: cIn[n - 1] };
  }
  function twosAddSub(a, b, op, n) {
    const lo = -(2 ** (n - 1)), hi = 2 ** (n - 1) - 1;
    if (a < lo || a > hi || b < lo || b > hi) throw uerr(`With ${n} bits, 2's complement holds ${lo} … ${hi}. Pick more bits or smaller numbers.`);
    const A = signedReps(a, n).twos, B = signedReps(b, n).twos;
    let addend = B, cin = 0, special = false, negB = null;
    if (op === '-') {
      if (b === lo) { addend = invertBits(B); cin = 1; special = true; } else { negB = signedReps(-b, n).twos; addend = negB; }
    }
    const r = addCarry(A, addend, cin);
    const val = readBits(r.sum).twos, trueV = op === '-' ? a - b : a + b;
    const V = r.cout ^ r.cmsb;
    return { A, B, addend, cin, special, negB, ...r, V, val, trueV, overflow: trueV < lo || trueV > hi, lo, hi };
  }
  function addTable(rowsBits, r, n, labels) {
    // carry row: carry INTO each column; the extra left cell holds the carry out
    const carry = [r.cout, ...Array.from({ length: n }, (_, k) => r.cIn[n - 1 - k])];
    const cell = (x, cls = '') => `<td class="${cls}">${x}</td>`;
    let h = `<div class="ldt-tw"><table class="ldt-add"><tbody>`;
    h += `<tr class="cy"><th scope="row">carry</th>${carry.map((c, i) => cell(i === 0 ? (c ? `<b>${c}</b>` : '0') : c, i === 0 ? 'co' : '')).join('')}</tr>`;
    rowsBits.forEach((b, k) => { h += `<tr><th scope="row">${labels[k]}</th>${cell('', 'co')}${[...b].map((x) => cell(x)).join('')}</tr>`; });
    h += `<tr class="sum"><th scope="row">sum</th>${cell(r.cout, 'co x')}${[...r.sum].map((x) => cell(x)).join('')}</tr></tbody></table></div>`;
    return h;
  }
  function parseCode(raw, type) {
    const t = String(raw ?? '').trim().replace(/[\s_]/g, '');
    if (!t) throw uerr('Type a value.');
    if (type === 'dec') { if (!/^\d+$/.test(t)) throw uerr('Decimal: digits 0-9 only (a whole number ≥ 0).'); if (t.length > 30) throw uerr('Up to 30 digits, please.'); return { v: BigInt(t) }; }
    if (!/^[01]+$/.test(t)) throw uerr('Bits: 0 and 1 only.');
    if (t.length > 100) throw uerr('Up to 100 bits, please.');
    if (type === 'bin') return { v: BigInt('0b' + t) };
    if (type === 'gray') { const g = L.grayToBin(t); return { v: BigInt('0b' + g.out), gray: t, gsteps: g.steps, gbin: g.out }; }
    const s = padL(t, Math.ceil(t.length / 4) * 4), groups = s.match(/.{4}/g);
    const digs = groups.map((g) => parseInt(g, 2) - (type === 'xs3' ? 3 : 0));
    const bad = digs.findIndex((d) => d < 0 || d > 9);
    if (bad >= 0) throw uerr(`${groups[bad]} is not a valid ${type === 'xs3' ? 'Excess-3' : 'BCD'} group (${type === 'xs3' ? '0011 … 1100' : '0000 … 1001'} only).`);
    return { v: BigInt(digs.join('').replace(/^0+(?=.)/, '')), groups, digs };
  }
  function codesOf(v) {
    const dec = v.toString(), bin = v.toString(2);
    return { dec, bin, bcd: L.toBCD(dec), xs3: L.toXS3(dec), gray: L.binToGray(bin).out };
  }

  // =====================================================================================
  // 4. Truth table
  // =====================================================================================
  const PREC = { or: 1, xor: 2, xnor: 2, and: 3, not: 4, var: 5, const: 5 };
  function showT(t) {
    switch (t.op) {
      case 'var': return t.name;
      case 'const': return String(t.v);
      case 'not': { const x = t.a[0]; return x.op === 'var' || x.op === 'const' || x.op === 'not' ? showT(x) + "'" : '(' + showT(x) + ")'"; }
      default: {
        const p = PREC[t.op];
        const side = (c, right) => { const s = showT(c); return PREC[c.op] < p || (right && PREC[c.op] === p && c.op !== t.op) ? '(' + s + ')' : s; };
        const l = side(t.a[0], false), r = side(t.a[1], true);
        if (t.op === 'and') return l + (/[0-9]$/.test(l) && /^[0-9]/.test(r) ? '·' : '') + r;
        return l + { or: ' + ', xor: ' ⊕ ', xnor: ' ⊙ ' }[t.op] + r;
      }
    }
  }
  const flat = (t, op) => (t.op === op ? [...flat(t.a[0], op), ...flat(t.a[1], op)] : [t]);
  function gateCount(t) {
    const gates = new Map();
    (function walk(x) {
      if (x.op === 'var') return x.name;
      if (x.op === 'const') return String(x.v);
      if (x.op === 'not') { const k = 'NOT(' + walk(x.a[0]) + ')'; gates.set(k, { type: 'NOT', n: 1 }); return k; }
      const parts = x.op === 'xnor' ? x.a : flat(x, x.op);
      const ks = parts.map(walk);
      const k = x.op.toUpperCase() + '(' + (x.op === 'xnor' ? ks : [...ks].sort()).join(',') + ')';
      gates.set(k, { type: x.op.toUpperCase(), n: ks.length });
      return k;
    })(t);
    return tally([...gates.values()]);
  }
  function tally(list) {
    const by = {};
    let inputs = 0;
    for (const g of list) { const k = g.type + '|' + g.n; by[k] = (by[k] || 0) + 1; inputs += g.n; }
    const order = ['NOT', 'AND', 'OR', 'XOR', 'XNOR'];
    const parts = Object.entries(by).sort((a, b) => order.indexOf(a[0].split('|')[0]) - order.indexOf(b[0].split('|')[0]) || +a[0].split('|')[1] - +b[0].split('|')[1])
      .map(([k, c]) => { const [ty, n] = k.split('|'); return `${c} × ${ty === 'NOT' ? 'NOT' : `${n}-input ${ty}`}`; });
    return { gates: list.length, inputs, text: parts.join(', ') || 'no gates (a single literal or constant)' };
  }
  function twoLevel(n, terms, form, vars) {
    // terms: implicants {v, mask}; SOP: AND per term, one OR; POS: OR per term, one AND
    const list = [], comp = new Set();
    for (const p of terms) {
      let lits = 0;
      for (let k = 0; k < n; k++) {
        const bit = 1 << (n - 1 - k);
        if (!(p.mask & bit)) continue;
        lits++;
        const neg = form === 'SOP' ? !(p.v & bit) : !!(p.v & bit);
        if (neg) comp.add(vars[k]);
      }
      if (lits >= 2) list.push({ type: form === 'SOP' ? 'AND' : 'OR', n: lits });
    }
    if (terms.length >= 2) list.push({ type: form === 'SOP' ? 'OR' : 'AND', n: terms.length });
    comp.forEach(() => list.push({ type: 'NOT', n: 1 }));
    return tally(list);
  }
  function truthCalc(expr, nvars = 'auto') {
    const t = L.parse(expr);
    let vars = [...L.varsOf(t)].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    if (nvars !== 'auto') {
      const want = L.VARS.slice(0, +nvars);
      const extra = vars.filter((v) => !want.includes(v));
      if (extra.length) throw uerr(`Uses ${extra.join(', ')}, which is not among ${want.join(', ')}.`);
      vars = want;
    }
    if (!vars.length) vars = ['A'];
    if (vars.length > 5) throw uerr(`At most 5 variables (this uses ${vars.length}: ${vars.join(', ')}).`);
    const n = vars.length;
    let subs = [];
    if (t.op === 'or') subs = flat(t, 'or');
    else if (t.op === 'and' && flat(t, 'and').some((x) => x.op === 'or')) subs = flat(t, 'and');
    subs = subs.filter((x) => x.op !== 'var' && x.op !== 'const');
    if (subs.length > 6) subs = [];
    const rows = [];
    for (let m = 0; m < 2 ** n; m++) {
      const env = {};
      vars.forEach((v, k) => { env[v] = (m >> (n - 1 - k)) & 1; });
      rows.push({ m, bits: vars.map((v) => env[v]), subs: subs.map((s) => L.evalT(s, env)), f: L.evalT(t, env) });
    }
    const ones = rows.filter((r) => r.f).map((r) => r.m), zeros = rows.filter((r) => !r.f).map((r) => r.m);
    const lit = (m, form) => vars.map((v, k) => { const b = (m >> (n - 1 - k)) & 1; return form === 'SOP' ? v + (b ? '' : "'") : v + (b ? "'" : ''); });
    const csop = ones.map((m) => lit(m, 'SOP').join('')).join(' + ') || '0';
    const cpos = zeros.map((m) => '(' + lit(m, 'POS').join(' + ') + ')').join('') || '1';
    const sop = L.minSOP(n, ones, [], vars), pos = L.minPOS(n, ones, [], vars);
    const msopTerms = L.minimise(n, ones, []).terms || [];
    const zr = L.minimise(n, zeros, []);
    const mposTerms = zeros.length && ones.length ? zr.terms || [] : [];
    return {
      t, vars, n, subs, rows, ones, zeros, csop, cpos, sop: sop.expr, pos: pos.expr, read: showT(t),
      gates: gateCount(t),
      gSOP: ones.length && zeros.length ? twoLevel(n, msopTerms, 'SOP', vars) : tally([]),
      gPOS: ones.length && zeros.length ? twoLevel(n, mposTerms, 'POS', vars) : tally([]),
    };
  }

  // =====================================================================================
  // 5. K-map
  // =====================================================================================
  function kmapParse(text, n) {
    const t = String(text ?? '').trim();
    if (!t) return { ones: [], dcs: [] };
    if (/[^\sΣΠ∏mMdDpPiI0-9,()+·.*]/.test(t)) throw uerr('Write it like Σm(1,3,5) + d(0,2)  or  ΠM(0,4) + d(6).');
    const p = L.parseMinterms(t.replace(/\bD\(/, 'd('));
    const all = [...(p.ones || p.zeros), ...p.dcs];
    const big = all.find((m) => m >= 2 ** n);
    if (big !== undefined) throw uerr(`m${big} needs ${big >= 8 ? 4 : big >= 4 ? 3 : 2} variables: switch to ${big >= 8 ? 4 : big >= 4 ? 3 : 2} variables first.`);
    const dcs = [...new Set(p.dcs)];
    const main = [...new Set(p.ones || p.zeros)];
    const clash = main.find((m) => dcs.includes(m));
    if (clash !== undefined) throw uerr(`${clash} is listed both as a term and as a don't-care.`);
    if (p.max) return { ones: Array.from({ length: 2 ** n }, (_, m) => m).filter((m) => !main.includes(m) && !dcs.includes(m)), dcs, max: true };
    return { ones: main, dcs };
  }
  const kmapText = (cells) => {
    const ones = [], dcs = [];
    cells.forEach((v, m) => { if (v === 1) ones.push(m); else if (v === 2) dcs.push(m); });
    return `Σm(${ones.join(', ')})${dcs.length ? ` + d(${dcs.join(', ')})` : ''}`;
  };
  function kmapCalc(n, cells, vars = L.VARS.slice(0, n)) {
    const ones = [], dcs = [], zeros = [];
    cells.forEach((v, m) => (v === 1 ? ones : v === 2 ? dcs : zeros).push(m));
    const sop = L.minSOP(n, ones, dcs, vars), pos = L.minPOS(n, ones, dcs, vars);
    const r1 = ones.length ? L.minimise(n, ones, dcs) : { terms: [], primes: [], essential: [] };
    const r0 = zeros.length ? L.minimise(n, zeros, dcs) : { terms: [], primes: [], essential: [] };
    return { n, vars, ones, dcs, zeros, sop, pos, r1, r0 };
  }
  // rows/cols of the map that a cube covers (as indices into the Gray-ordered layout)
  function cubeRect(n, p) {
    const Lay = L.kmapLayout(n), cb = Lay.cbits;
    const inR = Lay.rows.map((rv, i) => [rv, i]).filter(([rv]) => Lay.cols.some((cv) => (((rv << cb) | cv) & p.mask) === p.v)).map((x) => x[1]);
    const inC = Lay.cols.map((cv, i) => [cv, i]).filter(([cv]) => Lay.rows.some((rv) => (((rv << cb) | cv) & p.mask) === p.v)).map((x) => x[1]);
    return { R: inR, C: inC, nr: Lay.rows.length, nc: Lay.cols.length };
  }
  function runs(idx, len) { // contiguous runs, wrap-aware: [{a, b, openL, openR}]
    if (idx.length === len) return [{ a: 0, b: len - 1 }];
    const s = [...idx].sort((x, y) => x - y), out = [];
    let a = s[0], b = s[0];
    for (let i = 1; i < s.length; i++) { if (s[i] === b + 1) b = s[i]; else { out.push({ a, b }); a = b = s[i]; } }
    out.push({ a, b });
    if (out.length === 2 && out[0].a === 0 && out[1].b === len - 1) { out[0].openL = true; out[1].openR = true; }
    return out;
  }

  // =====================================================================================
  // 6. Flip-flops and counters
  // =====================================================================================
  const FFIN = { SR: ['S', 'R'], JK: ['J', 'K'], D: ['D'], T: ['T'] };
  function ffNext(type, i, q) {
    const flip = q === 'x' ? 'x' : 1 - q;
    switch (type) {
      case 'SR': return i.S && i.R ? 'x' : i.S ? 1 : i.R ? 0 : q;
      case 'JK': return i.J && i.K ? flip : i.J ? 1 : i.K ? 0 : q;
      case 'D': return i.D;
      case 'T': return i.T ? flip : q;
    }
    return q;
  }
  const FFCHAR = {
    SR: { eq: "Q(t+1) = S + R'Q   (with SR = 0)", head: ['S', 'R', 'Q(t+1)', 'Action'], rows: [[0, 0, 'Q(t)', 'no change'], [0, 1, '0', 'reset'], [1, 0, '1', 'set'], [1, 1, '?', 'invalid (forbidden)']], ex: [['0', '0', '0', 'X'], ['0', '1', '1', '0'], ['1', '0', '0', '1'], ['1', '1', 'X', '0']], exHead: ['Q(t)', 'Q(t+1)', 'S', 'R'] },
    JK: { eq: "Q(t+1) = JQ' + K'Q", head: ['J', 'K', 'Q(t+1)', 'Action'], rows: [[0, 0, 'Q(t)', 'no change'], [0, 1, '0', 'reset'], [1, 0, '1', 'set'], [1, 1, "Q'(t)", 'toggle']], ex: [['0', '0', '0', 'X'], ['0', '1', '1', 'X'], ['1', '0', 'X', '1'], ['1', '1', 'X', '0']], exHead: ['Q(t)', 'Q(t+1)', 'J', 'K'] },
    D: { eq: 'Q(t+1) = D', head: ['D', 'Q(t+1)', 'Action'], rows: [[0, '0', 'reset'], [1, '1', 'set']], ex: [['0', '0', '0'], ['0', '1', '1'], ['1', '0', '0'], ['1', '1', '1']], exHead: ['Q(t)', 'Q(t+1)', 'D'] },
    T: { eq: 'Q(t+1) = T ⊕ Q = TQ\' + T\'Q', head: ['T', 'Q(t+1)', 'Action'], rows: [[0, 'Q(t)', 'no change'], [1, "Q'(t)", 'toggle']], ex: [['0', '0', '0'], ['0', '1', '1'], ['1', '0', '1'], ['1', '1', '0']], exHead: ['Q(t)', 'Q(t+1)', 'T'] },
  };
  const FFEX = { SR: [{ S: 1, R: 0 }, { S: 0, R: 0 }, { S: 0, R: 1 }, { S: 1, R: 0 }, { S: 1, R: 1 }, { S: 0, R: 1 }], JK: [{ J: 1, K: 0 }, { J: 0, K: 0 }, { J: 0, K: 1 }, { J: 1, K: 1 }, { J: 1, K: 1 }, { J: 1, K: 1 }, { J: 0, K: 0 }], D: [1, 0, 0, 1, 1, 0, 1].map((D) => ({ D })), T: [1, 1, 0, 1, 0, 1, 1].map((T) => ({ T })) };
  function ffRun(type, q0, hist) {
    let q = q0;
    return hist.map((i) => { const nq = ffNext(type, i, q); const r = { i, q, nq }; q = nq; return r; });
  }
  function counterRun(o) { // {n, mod, dir:'up'|'down', sync, pulses}
    const N = 2 ** o.n;
    let s = 0;
    const seq = [{ s: 0 }];
    for (let i = 0; i < o.pulses; i++) {
      let nx, tr = null;
      if (o.dir === 'up') { nx = s + 1; if (nx >= o.mod) { if (!o.sync && o.mod < N) tr = o.mod; nx = 0; } }
      else { nx = s - 1; if (nx < 0) { if (!o.sync && o.mod < N) tr = N - 1; nx = o.mod - 1; } }
      seq.push({ s: nx, from: s, tr });
      s = nx;
    }
    return seq;
  }
  // synchronous counter design: present/next state, flip-flop inputs, minimised equations, unused-state check
  function counterDesign(o) { // {n, mod, dir, ff:'T'|'JK'}
    const n = o.n, N = 2 ** n, vars = Array.from({ length: n }, (_, k) => 'Q' + (n - 1 - k));
    const used = Array.from({ length: o.mod }, (_, s) => s);
    const next = (s) => (o.dir === 'up' ? (s + 1) % o.mod : (s - 1 + o.mod) % o.mod);
    const unused = Array.from({ length: N }, (_, s) => s).filter((s) => s >= o.mod);
    const bit = (s, k) => (s >> k) & 1;
    const inputs = []; // per FF k (Q_k): {name, ones, dcs}
    for (let k = n - 1; k >= 0; k--) {
      if (o.ff === 'T') {
        inputs.push({ name: 'T' + k, k, ones: used.filter((s) => bit(s, k) !== bit(next(s), k)), dcs: unused });
      } else {
        inputs.push({ name: 'J' + k, k, ones: used.filter((s) => !bit(s, k) && bit(next(s), k)), dcs: [...used.filter((s) => bit(s, k)), ...unused] });
        inputs.push({ name: 'K' + k, k, ones: used.filter((s) => bit(s, k) && !bit(next(s), k)), dcs: [...used.filter((s) => !bit(s, k)), ...unused] });
      }
    }
    inputs.forEach((x) => { x.expr = L.minSOP(n, x.ones, x.dcs, vars).expr; x.tree = L.parse(x.expr); });
    const exc = (s, k) => {
      const a = bit(s, k), b = bit(next(s), k);
      return o.ff === 'T' ? String(a ^ b) : `${a ? 'X' : b}${a ? (b ? '0' : '1') : 'X'}`;
    };
    const table = used.map((s) => ({ s, ns: next(s), ex: Array.from({ length: n }, (_, j) => exc(s, n - 1 - j)) }));
    const step = (s) => {
      const env = {}; vars.forEach((v, j) => { env[v] = (s >> (n - 1 - j)) & 1; });
      let ns = 0;
      for (let k = 0; k < n; k++) {
        const q = bit(s, k);
        let nq;
        if (o.ff === 'T') nq = q ^ L.evalT(inputs.find((x) => x.name === 'T' + k).tree, env);
        else { const J = L.evalT(inputs.find((x) => x.name === 'J' + k).tree, env), K = L.evalT(inputs.find((x) => x.name === 'K' + k).tree, env); nq = J && K ? 1 - q : J ? 1 : K ? 0 : q; }
        ns |= nq << k;
      }
      return ns;
    };
    const unusedPaths = unused.map((s) => { const path = [s]; let x = s; while (!used.includes(x) && path.length <= N) { x = step(x); path.push(x); } return { path, ok: used.includes(x) }; });
    const check = used.every((s) => step(s) === next(s));
    return { vars, table, inputs, unusedPaths, check, unused };
  }

  // =====================================================================================
  // 7. Cache mapping
  // =====================================================================================
  function parseSize(raw, name) {
    const t = String(raw ?? '').trim().replace(/\s+/g, '');
    let m = t.match(/^2\^(\d+)([a-z]*)$/i), v;
    if (m) v = 2 ** +m[1];
    else {
      m = t.match(/^(\d+(?:\.\d+)?)([KMGT]?)(i?B|bytes?|W|words?)?$/i);
      if (!m) throw uerr(`${name}: write a size like 64KB, 2K, 16 or 2^16.`);
      v = +m[1] * { '': 1, K: 1024, M: 2 ** 20, G: 2 ** 30, T: 2 ** 40 }[m[2].toUpperCase()];
    }
    if (!isPow2(v)) throw uerr(`${name} must be a power of 2 (got ${v}).`);
    if (v > 2 ** 48) throw uerr(`${name} is too large.`);
    return v;
  }
  const sizeStr = (v) => (v >= 2 ** 40 ? v / 2 ** 40 + ' T' : v >= 2 ** 30 ? v / 2 ** 30 + ' G' : v >= 2 ** 20 ? v / 2 ** 20 + ' M' : v >= 1024 ? v / 1024 + ' K' : String(v));
  function cacheGeom(o) { // {mem, cache, block, ways:'1'|'2'|'4'|'8'|'full'}
    const mem = parseSize(o.mem, 'Main memory'), cache = parseSize(o.cache, 'Cache size'), block = parseSize(o.block, 'Block size');
    if (cache > mem) throw uerr('The cache cannot be larger than main memory.');
    if (block > cache) throw uerr('A block cannot be larger than the cache.');
    const lines = cache / block;
    const ways = o.ways === 'full' ? lines : +o.ways;
    if (ways > lines) throw uerr(`${ways}-way needs at least ${ways} lines; this cache has ${lines}.`);
    const sets = lines / ways;
    const addrBits = lg(mem), offBits = lg(block), setBits = lg(sets), tagBits = addrBits - offBits - setBits;
    return { mem, cache, block, lines, ways, sets, addrBits, offBits, setBits, tagBits, blocks: mem / block, kind: ways === 1 ? 'direct' : sets === 1 ? 'full' : 'set' };
  }
  function parseSeq(text, fmt, limit) {
    const toks = String(text ?? '').split(/[\s,;]+/).filter(Boolean);
    if (!toks.length) throw uerr('Type a sequence, e.g. 0 8 0 6 8');
    if (toks.length > 64) throw uerr('Up to 64 accesses, please.');
    return toks.map((tk) => {
      let v;
      const t = tk.replace(/[()]/g, '');
      if (/^0x[0-9a-f]+$/i.test(t)) v = parseInt(t.slice(2), 16);
      else if (/^[0-9a-f]+h$/i.test(t)) v = parseInt(t.slice(0, -1), 16);
      else if (/^0b[01]+$/i.test(t)) v = parseInt(t.slice(2), 2);
      else if (fmt === 'hex' && /^[0-9a-f]+$/i.test(t)) v = parseInt(t, 16);
      else if (fmt === 'bin' && /^[01]+$/.test(t)) v = parseInt(t, 2);
      else if (fmt === 'dec' && /^\d+$/.test(t)) v = parseInt(t, 10);
      else throw uerr(`"${tk}" is not a ${fmt === 'hex' ? 'hex' : fmt === 'bin' ? 'binary' : 'decimal'} number.`);
      if (v >= limit) throw uerr(`${tk} is outside the range 0 … ${limit - 1}.`);
      return v;
    });
  }
  function cacheSim(g, seq, isBlock, policy) {
    const sets = Array.from({ length: g.sets }, () => ({ way: new Array(g.ways).fill(null), order: [] })); // order: FIFO insertion or LRU recency (front = victim)
    const seen = new Set(), fa = []; // fully-associative LRU of the same size, for the 3C classification
    const rows = [];
    let hits = 0;
    for (const x of seq) {
      const blk = isBlock ? x : Math.floor(x / g.block);
      const set = blk % g.sets, tag = Math.floor(blk / g.sets), S = sets[set];
      let w = S.way.indexOf(blk);
      const hit = w >= 0;
      let victim = null, kind = null;
      const faHit = fa.includes(blk);
      if (faHit) fa.splice(fa.indexOf(blk), 1);
      fa.push(blk);
      if (fa.length > g.lines) fa.shift();
      if (hit) {
        hits++;
        if (policy === 'LRU') { S.order.splice(S.order.indexOf(w), 1); S.order.push(w); }
      } else {
        kind = !seen.has(blk) ? 'compulsory' : !faHit ? 'capacity' : 'conflict';
        w = S.way.indexOf(null);
        if (w < 0) { w = S.order.shift(); victim = S.way[w]; }
        S.way[w] = blk;
        S.order.push(w);
      }
      seen.add(blk);
      rows.push({ x, blk, set, tag, hit, way: w, victim, kind, snap: sets.map((s) => s.way.slice()) });
    }
    return { rows, hits, n: seq.length };
  }

  // =====================================================================================
  // 8. Pipeline
  // =====================================================================================
  const STAGES = { 2: ['IF', 'EX'], 3: ['IF', 'ID', 'EX'], 4: ['IF', 'ID', 'EX', 'WB'], 5: ['IF', 'ID', 'EX', 'MEM', 'WB'], 6: ['IF', 'ID', 'OF', 'EX', 'MEM', 'WB'] };
  function parsePairs(text, n, what) { // "3:2, 5:1" -> {3:2, 5:1}
    const out = {};
    for (const tk of String(text ?? '').split(/[\s,;]+/).filter(Boolean)) {
      const m = tk.match(/^I?(\d+):(\d+)$/i);
      if (!m) throw uerr(`${what}: write instruction:cycles, e.g. 3:2`);
      const i = +m[1], c = +m[2];
      if (i < 1 || i > n) throw uerr(`${what}: instruction ${i} does not exist (1 … ${n}).`);
      if (c > 20) throw uerr(`${what}: at most 20 cycles each.`);
      out[i] = (out[i] || 0) + c;
    }
    return out;
  }
  function parseList(text, n, what) {
    const out = [];
    for (const tk of String(text ?? '').split(/[\s,;]+/).filter(Boolean)) {
      const m = tk.match(/^I?(\d+)$/i);
      if (!m) throw uerr(`${what}: list instruction numbers, e.g. 2, 5`);
      const i = +m[1];
      if (i < 1 || i > n) throw uerr(`${what}: instruction ${i} does not exist (1 … ${n}).`);
      out.push(i);
    }
    return [...new Set(out)];
  }
  // in-order pipeline: one instruction per stage per cycle; stalls hold an instruction in stage `hold`
  function pipeSchedule(k, n, stall = {}, branches = [], pen = 0) {
    const hold = Math.min(1, k - 2); // 0-based stage the stalled instruction waits in (ID, or IF for 2 stages)
    const st = [];
    for (let j = 0; j < n; j++) {
      const s = new Array(k);
      for (let x = 0; x < k; x++) {
        let t;
        if (x === 0) t = j === 0 ? 1 : Math.max(st[j - 1][0] + 1 + (branches.includes(j) ? pen : 0), k > 1 ? st[j - 1][1] : st[j - 1][0] + 1);
        else t = s[x - 1] + 1 + (x === hold + 1 ? stall[j + 1] || 0 : 0);
        if (j > 0 && x > 0) t = Math.max(t, x + 1 < k ? st[j - 1][x + 1] : st[j - 1][x] + 1);
        s[x] = t;
      }
      st.push(s);
    }
    return { st, cycles: n ? st[n - 1][k - 1] : 0 };
  }
  function pipeCalc(o) { // {k, n, tp, tn, delays, latch, stall, branch, pen}
    let k = o.k, tp = o.tp, tn = o.tn, delaysNote = null;
    if (o.delays && o.delays.length) {
      k = o.delays.length;
      tp = Math.max(...o.delays) + (o.latch || 0);
      tn = o.delays.reduce((a, b) => a + b, 0);
      delaysNote = true;
    }
    if (tn == null) tn = k * tp;
    const sch = pipeSchedule(k, o.n, o.stall, o.branch, o.pen);
    const ideal = k + o.n - 1, cycles = sch.cycles, stalls = cycles - ideal;
    const Tp = cycles * tp, Tideal = ideal * tp, Tn = o.n * tn;
    return { k, tp, tn, delaysNote, ...sch, ideal, stalls, Tp, Tideal, Tn, S: Tn / Tp, Sideal: Tn / Tideal, Smax: tn / tp, E: o.n / cycles, thr: o.n / Tp, cpi: cycles / o.n };
  }

  // =====================================================================================
  // Tool definitions (UI)
  // =====================================================================================
  const TOOLS = {};

  TOOLS.base = {
    title: 'Number-base converter',
    desc: 'Type a number (fractions allowed) in base 2, 8, 10 or 16: it is shown in all four bases with the exam working (repeated division / multiplication, sum of weights, grouping in 3s and 4s).',
    init: () => ({ v: '1101.101', from: 2, fd: 8 }),
    act(s, a, v) { if (a === 'ex') { const [x, b] = v.split('|'); s.v = x; s.from = +b; } },
    ctl: (s) => `${inp('v', s.v, `Number in base ${s.from}`, { ph: 'e.g. 1101.101', w: 13 })}
      ${seg('from', [[2, 'Binary'], [8, 'Octal'], [10, 'Decimal'], [16, 'Hex']], s.from, 'Input base')}
      ${sel('fd', [[4, '4'], [6, '6'], [8, '8'], [12, '12'], [16, '16']], s.fd, 'Fraction digits')}
      ${exRow([['13.625|10', '13.625₁₀'], ['1101.101|2', '1101.101₂'], ['0.1|10', '0.1₁₀'], ['3A.C|16', '3A.C₁₆'], ['725.3|8', '725.3₈']])}`,
    out(s) {
      const n = parseNumeral(s.v, s.from);
      const res = {};
      const cards = [2, 8, 10, 16].map((b) => {
        const r = b === s.from ? { out: (n.neg ? '-' : '') + n.s, exact: true } : baseConvert(n, s.from, b, s.fd);
        res[b] = r;
        return `<div class="ldt-val${b === s.from ? ' in' : ''}"><span>${BNAME[b]}${b === s.from ? ' (input)' : ''}</span><b>${r.exact ? '' : '≈ '}(${esc(r.out.replace(/^-/, '−'))})${SUBS[b]}</b></div>`;
      }).join('');
      const work = [2, 8, 10, 16].filter((b) => b !== s.from).map((b) => {
        const w = baseWorkHTML(n, s.from, b, s.fd);
        return `<details class="ldt-det" open><summary>Base ${s.from} → base ${b} <span class="ldt-note">(${w.how})</span></summary>${n.neg ? '<p class="ldt-note">Negative: convert the magnitude, then put the − sign back.</p>' : ''}${w.html}</details>`;
      }).join('');
      return `<div class="ldt-vals">${cards}</div>${work}`;
    },
  };

  TOOLS.ieee = {
    title: 'IEEE 754 encoder / decoder',
    desc: 'Decimal → IEEE 754 single (32-bit) or double (64-bit) with every step (binary, normalise, bias, mantissa, rounding), or hex/bits → decimal. Handles 0, ∞, NaN, denormals and overflow.',
    init: () => ({ mode: 'enc', P: 32, dv: '-12.375', hv: 'C1460000' }),
    act(s, a, v) { if (a === 'ex') { if (s.mode === 'enc') s.dv = v; else s.hv = v; } },
    ctl: (s) => `${seg('mode', [['enc', 'Decimal → IEEE'], ['dec', 'Hex / bits → decimal']], s.mode, 'Direction')}
      ${s.mode === 'enc' ? `${seg('P', [[32, 'Single (32)'], [64, 'Double (64)']], s.P, 'Precision')}${inp('dv', s.dv, 'Decimal number', { ph: 'e.g. -12.375', w: 12 })}
      ${exRow([['-12.375'], ['0.1'], ['85.125'], ['1'], ['-0.75'], ['0'], ['1e-40', '1e−40 (denormal)'], ['3.5e38', '3.5e38 (overflow)'], ['inf'], ['nan']])}`
      : `${inp('hv', s.hv, 'Hex (8 / 16 digits) or bits (32 / 64)', { ph: 'e.g. C1460000', w: 22 })}
      ${exRow([['C1460000'], ['3F800000'], ['42AA4000'], ['BF400000'], ['00000000'], ['80000000'], ['7F800000', '7F800000 (+∞)'], ['7FC00000', '7FC00000 (NaN)'], ['00000001', '00000001 (denormal)'], ['3FB999999999999A', '0.1 (double)']])}`}`,
    out(s) {
      const body = s.mode === 'enc' ? ieeeEncHTML(s.dv, s.P).html : ieeeDecHTML(s.hv).html;
      const F = IEEE[s.mode === 'enc' ? s.P : 32];
      return body + `<details class="ldt-det"><summary>Formats and special values</summary>${tbl(['Format', 'Sign', 'Exponent', 'Mantissa', 'Bias'], [['Single (32)', '1', '8', '23', '127'], ['Double (64)', '1', '11', '52', '1023']], { cls: 'sm' })}${SPECIAL_TABLE()}<p class="ldt-note">Value of a normal number = (−1)<sup>S</sup> × 1.M × 2<sup>E − ${F.bias}</sup>.</p></details>`;
    },
  };

  TOOLS.arith = {
    title: 'Signed binary & codes',
    desc: "n-bit sign-magnitude, 1's and 2's complement; add or subtract in 2's complement with carries and the overflow flag; BCD, Excess-3 and Gray codes; BCD addition.",
    init: () => ({ sub: 'rep', n: 8, x: '-13', rb: '11110011', a: '45', b: '-27', op: '+', ct: 'dec', cv: '59', bx: '58', by: '67' }),
    ctl(s) {
      const top = seg('sub', [['rep', 'Representations'], ['add', "2's complement add / sub"], ['codes', 'BCD / XS-3 / Gray'], ['bcd', 'BCD addition']], s.sub, 'Mode');
      if (s.sub === 'rep') return `${top}${seg('n', [[4, '4-bit'], [8, '8-bit'], [16, '16-bit']], s.n, 'Width')}${inp('x', s.x, 'Decimal value', { ph: 'e.g. -13', w: 8 })}${inp('rb', s.rb, 'or read a bit pattern', { ph: 'e.g. 11110011', w: 14 })}`;
      if (s.sub === 'add') return `${top}${seg('n', [[4, '4-bit'], [8, '8-bit'], [16, '16-bit']], s.n, 'Width')}${inp('a', s.a, 'A (decimal)', { w: 6 })}${seg('op', [['+', 'A + B'], ['-', 'A − B']], s.op, 'Operation')}${inp('b', s.b, 'B (decimal)', { w: 6 })}`;
      if (s.sub === 'codes') return `${top}${seg('ct', [['dec', 'Decimal'], ['bin', 'Binary'], ['gray', 'Gray'], ['bcd', 'BCD'], ['xs3', 'Excess-3']], s.ct, 'Input is')}${inp('cv', s.cv, 'Value', { w: 14 })}`;
      return `${top}${inp('bx', s.bx, 'First number (decimal)', { w: 8 })}${inp('by', s.by, 'Second number (decimal)', { w: 8 })}`;
    },
    out(s) {
      const n = s.n;
      if (s.sub === 'rep') {
        let h = '';
        const lim = 2 ** (n + 2);
        if (String(s.x).trim()) {
          const x = toInt(s.x, -lim, lim, 'Value');
          const R = signedReps(x, n), smMax = 2 ** (n - 1) - 1;
          const st = [`|${x}| = ${R.mag} = ${code(R.magBits)}₂${R.pos ? `; as ${n} bits: ${code(R.pos)}` : ''}`];
          st.push(R.sm ? `<b>Sign-magnitude:</b> sign bit ${x < 0 ? '1 (negative)' : '0 (positive)'} followed by the magnitude in ${n - 1} bits → ${code(R.sm)}` : `<b>Sign-magnitude / 1's:</b> ${x} is outside ±${smMax} → not representable in ${n} bits.`);
          if (R.sm) st.push(x < 0 ? `<b>1's complement:</b> invert every bit of +${R.mag} (${R.pos}) → ${code(R.ones)}` : `<b>1's complement:</b> positive numbers are the same in all three forms → ${code(R.ones)}`);
          if (R.twos) {
            if (x < 0 && R.ones) st.push(`<b>2's complement:</b> 1's complement + 1: ${code(R.ones)} + 1 = ${code(R.twos)} <span class="ldt-note">(shortcut: from the right, copy bits up to and including the first 1, invert the rest)</span>`);
            else if (x < 0) st.push(`<b>2's complement:</b> −2${sup(n - 1)} is the one extra negative value: ${code(R.twos)} <span class="ldt-note">(no sign-magnitude / 1's form exists)</span>`);
            else st.push(`<b>2's complement:</b> ${code(R.twos)}`);
          } else st.push(`<b>2's complement:</b> ${x} is outside ${-(2 ** (n - 1))} … ${smMax} → overflow, not representable in ${n} bits.`);
          h += box(`${x} in ${n} bits`, steps(st) + tbl(['Form', `${n}-bit pattern`, 'Hex', 'Range'], [
            ['Sign-magnitude', R.sm ? code(R.sm) : '—', R.sm ? bitsHex(padL(R.sm, Math.ceil(n / 4) * 4)) : '', `−${smMax} … +${smMax} (two zeros)`],
            ["1's complement", R.ones ? code(R.ones) : '—', R.ones ? bitsHex(padL(R.ones, Math.ceil(n / 4) * 4)) : '', `−${smMax} … +${smMax} (two zeros)`],
            ["2's complement", R.twos ? code(R.twos) : '—', R.twos ? bitsHex(padL(R.twos, Math.ceil(n / 4) * 4)) : '', `−${2 ** (n - 1)} … +${smMax} (one zero)`],
          ]));
        }
        const rb = String(s.rb || '').replace(/[\s_]/g, '');
        if (rb) {
          if (!/^[01]{2,32}$/.test(rb)) throw uerr('Bit pattern: 2 to 32 bits of 0 and 1.');
          const B = readBits(rb), neg = rb[0] === '1';
          const st = [`Unsigned: ${code(rb)} = ${B.u}`, neg ? `MSB = 1 → negative in all three signed forms.` : 'MSB = 0 → positive: the same value in all forms.'];
          if (neg) {
            st.push(`<b>Sign-magnitude:</b> magnitude = remaining ${rb.length - 1} bits ${code(rb.slice(1))} = ${-B.sm} → <b>${B.negZeroSM ? '−0' : B.sm}</b>`);
            st.push(`<b>1's complement:</b> invert → ${code(invertBits(rb))} = ${-B.ones} → <b>${B.negZeroOnes ? '−0' : B.ones}</b>`);
            st.push(`<b>2's complement:</b> invert and add 1 → ${code(padL((2 ** rb.length - B.u).toString(2), rb.length).slice(-rb.length))} = ${-B.twos} → <b>${B.twos}</b> <span class="ldt-note">(or: −2${sup(rb.length - 1)} + rest = −${2 ** (rb.length - 1)} + ${B.u - 2 ** (rb.length - 1)})</span>`);
          }
          h += box(`Read ${rb} (${rb.length} bits)`, steps(st));
        }
        return h || '<p class="ldt-note">Type a value or a bit pattern.</p>';
      }
      if (s.sub === 'add') {
        const lim = 2 ** n;
        const a = toInt(s.a, -lim, lim, 'A'), b = toInt(s.b, -lim, lim, 'B');
        const r = twosAddSub(a, b, s.op, n);
        const st = [`A = ${a} → ${code(r.A)}${a < 0 ? " (2's complement of +" + -a + ')' : ''}`, `B = ${b} → ${code(r.B)}${b < 0 ? " (2's complement of +" + -b + ')' : ''}`];
        let labels, rowsB;
        if (s.op === '-') {
          if (r.special) { st.push(`A − B = A + B' + 1. (B = −2${sup(n - 1)} has no ${n}-bit negative, so add the inverted bits ${code(r.addend)} with carry-in 1, as the hardware does.)`); labels = ['A', "B' (+1 carry-in)"]; }
          else { st.push(`A − B = A + (2's complement of B): invert ${code(r.B)} → ${code(invertBits(r.B))}, add 1 → ${code(r.negB)} (= ${-b})`); labels = ['A', "−B (2's c.)"]; }
        } else labels = ['A', 'B'];
        rowsB = [r.A, r.addend];
        st.push(`<b>Add</b> column by column from the right (the carry row shows the carry <i>into</i> each column; the leftmost cell is the carry out):${addTable(rowsB, r, n, labels)}`);
        st.push(`<b>Carry out</b> C${sub(n)} = ${r.cout} → ${r.cout ? 'discarded (it is not part of an n-bit result)' : 'none'}.`);
        st.push(`<b>Overflow</b> V = (carry into MSB) ⊕ (carry out of MSB) = ${r.cmsb} ⊕ ${r.cout} = <b>${r.V}</b>${r.V ? ' → OVERFLOW: the true answer does not fit' : ' → no overflow'}. <span class="ldt-note">Same rule in words: overflow only when both numbers added have the same sign and the sum has the other sign.</span>`);
        const neg = r.sum[0] === '1';
        st.push(neg ? `<b>Result</b> ${code(r.sum)}: MSB = 1 → negative; its 2's complement is ${code(padL(((2 ** n - parseInt(r.sum, 2)) % 2 ** n).toString(2), n))} = ${-r.val} → <b>${r.val}</b>` : `<b>Result</b> ${code(r.sum)}: MSB = 0 → positive → <b>+${r.val}</b>`);
        if (r.V) st.push(`<span class="ldt-err">The true answer ${a} ${s.op === '-' ? '−' : '+'} ${b} = ${r.trueV} is outside ${r.lo} … ${r.hi}, so the ${n}-bit result ${r.val} is wrong. Use more bits.</span>`);
        else st.push(`Check: ${a} ${s.op === '-' ? '−' : '+'} ${b} = ${r.trueV} ✓`);
        return box(`${a} ${s.op === '-' ? '−' : '+'} ${b} in ${n}-bit 2's complement`, steps(st)) + box('Flags', tbl(['C (carry)', 'V (overflow)', 'N (sign)', 'Z (zero)'], [[r.cout, r.V, r.sum[0], /1/.test(r.sum) ? 0 : 1]], { cls: 'sm' }));
      }
      if (s.sub === 'codes') {
        const p = parseCode(s.cv, s.ct);
        const c = codesOf(p.v);
        const st = [];
        if (s.ct === 'gray') st.push(`<b>Gray → binary:</b> the MSB is copied, then each binary bit = previous binary bit ⊕ next Gray bit:<br>${p.gsteps.map(esc).join('<br>')}<br>Binary = ${code(p.gbin)} = ${c.dec}`);
        if (s.ct === 'bcd' || s.ct === 'xs3') st.push(`<b>${s.ct === 'bcd' ? 'BCD' : 'Excess-3'} → decimal:</b> each 4-bit group is one decimal digit${s.ct === 'xs3' ? ' (subtract 3)' : ''}:` + tbl(['Group', ...(s.ct === 'xs3' ? ['Value', '− 3'] : []), 'Digit'], p.groups.map((g, i) => [code(g), ...(s.ct === 'xs3' ? [parseInt(g, 2), p.digs[i]] : []), p.digs[i]])) + `Decimal = ${c.dec}`);
        if (s.ct === 'bin') st.push(`Binary ${code(c.bin)} = ${c.dec}₁₀ (sum of weights; see the base converter for the working).`);
        if (s.ct !== 'bin' && s.ct !== 'gray') st.push(`<b>Decimal → binary:</b> ${c.dec}₁₀ = ${code(c.bin)}₂ (repeated ÷ 2; see the base converter for the table).`);
        st.push(`<b>BCD (8421):</b> each decimal digit separately as 4 bits:` + tbl(['Digit', ...[...c.dec]], [['BCD', ...c.bcd.split(' ').map(code)]]) + `BCD = ${code(c.bcd)}`);
        st.push(`<b>Excess-3:</b> each digit + 3, then 4-bit binary:` + tbl(['Digit', ...[...c.dec]], [['+ 3', ...[...c.dec].map((d) => +d + 3)], ['XS-3', ...c.xs3.split(' ').map(code)]]) + `Excess-3 = ${code(c.xs3)}`);
        if (s.ct !== 'gray') {
          const g = L.binToGray(c.bin);
          st.push(`<b>Binary → Gray:</b> copy the MSB, then each Gray bit = XOR of neighbouring binary bits:<br>${g.steps.map(esc).join('<br>')}<br>Gray = ${code(g.out)}`);
        }
        return box(`${esc(String(s.cv).trim())} (${{ dec: 'decimal', bin: 'binary', gray: 'Gray', bcd: 'BCD', xs3: 'Excess-3' }[s.ct]})`, steps(st)) +
          box('Summary', tbl(['Decimal', 'Binary', 'BCD', 'Excess-3', 'Gray'], [[c.dec, code(c.bin), code(c.bcd), code(c.xs3), code(c.gray)]], { cls: 'sm' }) + `<p class="ldt-note">BCD is not binary: ${c.dec} needs ${c.bcd.replace(/ /g, '').length} bits in BCD but ${c.bin.length} in binary. Gray codes of neighbouring numbers differ in exactly one bit.</p>`);
      }
      // BCD addition
      const x = String(s.bx).trim(), y = String(s.by).trim();
      if (!/^\d{1,12}$/.test(x) || !/^\d{1,12}$/.test(y)) throw uerr('Type two whole decimal numbers (up to 12 digits).');
      const r = L.bcdAdd(x, y), w = Math.max(x.length, y.length);
      const st = [`Write both numbers in BCD: ${x} = ${code(L.toBCD(x.padStart(w, '0')))}, ${y} = ${code(L.toBCD(y.padStart(w, '0')))}`,
        `Add digit by digit from the right. If a 4-bit sum is more than 9 (invalid BCD) or produces a carry, <b>add 0110 (6)</b> to correct it and carry 1 to the next digit:` +
        tbl(['Digit (from right)', 'Working'], r.rows.map((row, i) => [i + 1, esc(row)])),
        `Result: ${code(r.out)} = <b>${r.dec}</b> (check: ${x} + ${y} = ${BigInt(x) + BigInt(y)} ${BigInt(r.dec) === BigInt(x) + BigInt(y) ? '✓' : '✗'})`];
      return box(`${x} + ${y} in BCD`, steps(st));
    },
  };

  TOOLS.truth = {
    title: 'Truth table & canonical forms',
    desc: "Type a Boolean expression (A'B + C(D⊕A), ' or ~ for NOT, + for OR, ⊕ or ^ for XOR, ⊙ for XNOR): truth table, Σm / ΠM lists, canonical SOP / POS, minimal forms and gate counts.",
    init: () => ({ e: "A'B + C(D⊕A)", nv: 'auto' }),
    act(s, a, v) { if (a === 'ex') s.e = v; if (a === 'sym') s.e = (s.e || '') + v; },
    ctl: (s) => `${inp('e', s.e, 'F =', { ph: "e.g. A'B + C(D⊕A)", w: 22 })}
      <div class="ldt-grp"><span class="ldt-lab">Insert</span><div class="ldt-exs">${["'", '⊕', '⊙', '(', ')', '+'].map((c) => btn('sym', c, { v: c, cls: 'sm', title: 'Insert ' + c })).join('')}</div></div>
      ${sel('nv', [['auto', 'Variables used'], ['2', 'A, B'], ['3', 'A, B, C'], ['4', 'A, B, C, D']], s.nv, 'Variables')}
      ${exRow([["A'B + C(D⊕A)"], ["AB + A'C + BC"], ['(A + B)(A\' + C)'], ['A ⊕ B ⊕ C'], ["(AB)' + C'"], ["A'B'C' + AB'C + ABC'"]])}`,
    out(s) {
      const R = truthCalc(s.e, s.nv);
      const head = ['m', ...R.vars, ...R.subs.map((x) => esc(showT(x))), '<b>F</b>'];
      const rows = R.rows.map((r) => ({ cls: r.f ? 'one' : '', cells: [r.m, ...r.bits, ...r.subs, `<b>${r.f}</b>`] }));
      const V = R.vars.join(',');
      const gl = (g) => `${g.gates} gate${g.gates === 1 ? '' : 's'}, ${g.inputs} gate input${g.inputs === 1 ? '' : 's'}: ${g.text}`;
      return `<p class="ldt-note">Read as: F = ${esc(R.read)}</p>` +
        `<div class="ldt-cols">${box('Truth table', tbl(head, rows, { cls: 'tt' }))}<div class="ldt-stack">` +
        box('Minterms and maxterms', `<p>F(${V}) = <b>Σm(${R.ones.join(', ')})</b></p><p>F(${V}) = <b>ΠM(${R.zeros.join(', ')})</b></p><p class="ldt-note">Σm lists the rows where F = 1; ΠM lists the rows where F = 0. Together they cover all ${2 ** R.n} rows.</p>`) +
        box('Canonical forms', `<p><b>SOP</b> (one minterm per 1, a variable is primed where its bit is 0):</p><p>${code(esc(R.csop))}</p><p><b>POS</b> (one maxterm per 0, a variable is primed where its bit is 1):</p><p>${code(esc(R.cpos))}</p>`) +
        box('Minimal forms', `<p>SOP: ${code(esc(R.sop))}</p><p>POS: ${code(esc(R.pos))}</p><p class="ldt-note">Use the K-map tool to see the loops${R.n > 4 ? ' (2-4 variables)' : ''}.</p>`) +
        box('Gate count', `<p><b>As written:</b> ${gl(R.gates)}</p><p><b>Minimal SOP</b> (AND-OR): ${gl(R.gSOP)}</p><p><b>Minimal POS</b> (OR-AND): ${gl(R.gPOS)}</p><p class="ldt-note">NOT gates counted once per complemented input; shared subexpressions counted once; chains of the same gate merged into one multi-input gate.</p>`) +
        `</div></div>`;
    },
  };

  TOOLS.kmap = {
    title: 'K-map minimiser',
    desc: "Click cells (or use the arrow keys and Enter) to cycle 0 → 1 → X, or type Σm(…) + d(…) / ΠM(…). Shows the loops, prime and essential implicants, and the minimal SOP and POS.",
    init: () => { const s = { n: 4, text: 'Σm(1, 2, 4, 7, 8, 12, 13, 14)', show: 'SOP', terr: null }; s.cells = new Array(16).fill(0); [1, 2, 4, 7, 8, 12, 13, 14].forEach((m) => { s.cells[m] = 1; }); return s; },
    inp(s, f) {
      if (f !== 'text') return;
      try { const p = kmapParse(s.text, s.n); s.cells = new Array(2 ** s.n).fill(0); p.ones.forEach((m) => { s.cells[m] = 1; }); p.dcs.forEach((m) => { s.cells[m] = 2; }); s.terr = null; }
      catch (e) { s.terr = e.message; }
    },
    act(s, a, v) {
      if (a === 'cell') { s.cells[+v] = (s.cells[+v] + 1) % 3; s.text = kmapText(s.cells); s.terr = null; }
      if (a === 'nv') { const n = +v; s.cells = Array.from({ length: 2 ** n }, (_, m) => s.cells[m] || 0); s.n = n; s.text = kmapText(s.cells); s.terr = null; }
      if (a === 'clear') { s.cells = new Array(2 ** s.n).fill(0); s.text = kmapText(s.cells); s.terr = null; }
      if (a === 'ex') { const [n, t] = v.split('|'); s.n = +n; s.text = t; s.cells = new Array(2 ** s.n).fill(0); TOOLS.kmap.inp(s, 'text'); }
    },
    key(e) {
      const c = e.target.closest && e.target.closest('[data-a="cell"]');
      if (!c) return;
      const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (!d) return;
      e.preventDefault();
      const grid = c.closest('.ldt-kmap'), nr = +grid.dataset.nr, nc = +grid.dataset.nc;
      const r = (+c.dataset.r + d[0] + nr) % nr, k = (+c.dataset.c + d[1] + nc) % nc;
      const t = grid.querySelector(`[data-r="${r}"][data-c="${k}"]`);
      if (t) t.focus();
    },
    ctl: (s) => `<div class="ldt-grp"><span class="ldt-lab">Variables</span><div class="ldt-seg" role="group" aria-label="Variables">${[2, 3, 4].map((n) => `<button type="button" class="${s.n === n ? 'on' : ''}" aria-pressed="${s.n === n}" data-a="nv" data-v="${n}">${n}</button>`).join('')}</div></div>
      ${inp('text', s.text, 'Function', { ph: 'Σm(1,3,5) + d(0,2)  or  ΠM(0,4)', w: 24 })}
      ${seg('show', [['SOP', 'Loop the 1s (SOP)'], ['POS', 'Loop the 0s (POS)']], s.show, 'Show')}
      ${btn('clear', 'Clear')}
      ${exRow([['4|Σm(1,2,4,7,8,12,13,14)', 'Σm(1,2,4,7,8,12,13,14)'], ['4|Σm(0,2,5,7,8,10,13,15)', 'Σm(0,2,5,7,8,10,13,15)'], ['4|Σm(1,3,7,11,15)+d(0,2,5)', 'with don\'t cares'], ['3|ΠM(0,3,5)', 'ΠM(0,3,5)'], ['4|Σm(0,1,2,5,6,7,8,9,10,14)', 'cyclic-ish']])}`,
    out(s) {
      const n = s.n, Lay = L.kmapLayout(n), nr = Lay.rows.length, nc = Lay.cols.length;
      const R = kmapCalc(n, s.cells);
      const sopMode = s.show === 'SOP';
      const terms = sopMode ? (R.sop.terms || []) : (R.pos.terms || []);
      const rv = n === 2 ? 'A' : n === 3 ? 'A' : 'AB', cv = n === 2 ? 'B' : n === 3 ? 'BC' : 'CD';
      const g = (x, b) => padL(x.toString(2), b);
      const CW = 58, CH = 50, HW = 56, HH = 30;
      let cells = `<div class="corner"><span>${rv}</span><span>${cv}</span></div>`;
      Lay.cols.forEach((c) => { cells += `<div class="ch">${g(c, Lay.cbits)}</div>`; });
      Lay.rows.forEach((r, i) => {
        cells += `<div class="rh">${g(r, Lay.rbits)}</div>`;
        Lay.cols.forEach((c, j) => {
          const m = (r << Lay.cbits) | c, v = s.cells[m];
          const lits = R.vars.map((x, k) => x + (((m >> (n - 1 - k)) & 1) ? '' : "'")).join('');
          cells += `<button type="button" class="cell v${v}" data-a="cell" data-v="${m}" data-r="${i}" data-c="${j}" aria-label="m${m} ${lits}: ${v === 2 ? "don't care" : v}"><b>${v === 2 ? 'X' : v}</b><i>${m}</i></button>`;
        });
      });
      // loops
      const W = nc * CW, H = nr * CH;
      let svg = '';
      terms.forEach((p, k) => {
        const rect = cubeRect(n, p), ins = 9 + (k % 4) * 2;
        for (const a of runs(rect.R, nr)) for (const b of runs(rect.C, nc)) {
          let x0 = b.a * CW + ins, x1 = (b.b + 1) * CW - ins, y0 = a.a * CH + ins, y1 = (a.b + 1) * CH - ins;
          if (b.openL) x0 -= CW; if (b.openR) x1 += CW; if (a.openL) y0 -= CH; if (a.openR) y1 += CH;
          svg += `<rect class="loop" style="--c:${PAL[k % PAL.length]}" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="14"/>`;
        }
      });
      const grid = `<div class="ldt-kmap" data-nr="${nr}" data-nc="${nc}" style="grid-template-columns:${HW}px repeat(${nc},${CW}px);grid-template-rows:${HH}px repeat(${nr},${CH}px)">${cells}<svg class="loops" style="left:${HW}px;top:${HH}px" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${svg}</svg></div>`;
      // explanation
      const r = sopMode ? R.r1 : R.r0, target = sopMode ? R.ones : R.zeros;
      const T = (p) => (sopMode ? L.termSOP(n, p, R.vars) : L.termPOS(n, p, R.vars));
      const cov = (p) => p.cells.filter((m) => target.includes(m));
      const ess = r.essential || [];
      const rows = terms.map((p, k) => ({ cells: [`<span class="sw" style="--c:${PAL[k % PAL.length]}"></span>`, code(esc(T(p))), p.cells.join(', '), cov(p).join(', '), ess.some((e) => e.v === p.v && e.mask === p.mask) ? 'yes' : (terms.length && !r.one ? 'chosen' : '') ] }));
      const expr = sopMode ? R.sop.expr : R.pos.expr;
      const word = sopMode ? '1' : '0';
      let expl;
      if (!target.length) expl = `<p>There are no ${word}s, so F = ${sopMode ? '0' : '1'}.</p>`;
      else if (r.one) expl = `<p>Every cell is ${word} or X: one loop covers the whole map, F = ${sopMode ? '1' : '0'}.</p>`;
      else {
        const others = (r.primes || []).filter((p) => !terms.some((t) => t.v === p.v && t.mask === p.mask));
        expl = steps([
          `<b>Prime implicants</b> (largest possible loops of 1, 2, 4, 8 adjacent ${word}s / Xs, wrapping round the edges): ${(r.primes || []).map((p) => code(esc(T(p)))).join(', ')}`,
          `<b>Essential</b> (the only loop covering some ${word}): ${ess.length ? ess.map((p) => `${code(esc(T(p)))} (only loop for m${p.cells.find((m) => target.includes(m) && (r.primes || []).filter((q) => (m & q.mask) === q.v).length === 1)})`).join(', ') : 'none'}`,
          terms.length > ess.length ? `<b>Cover the rest</b> with the fewest, largest loops: ${terms.filter((p) => !ess.some((e) => e.v === p.v && e.mask === p.mask)).map((p) => code(esc(T(p)))).join(', ')}${others.length ? ` (not needed: ${others.map((p) => code(esc(T(p)))).join(', ')})` : ''}` : (others.length ? `The essential loops already cover every ${word}; ${others.map((p) => code(esc(T(p)))).join(', ')} ${others.length === 1 ? 'is' : 'are'} not needed.` : ''),
          sopMode ? 'Each loop → a product term: keep the variables that do not change inside the loop (1 → A, 0 → A\').' : 'Each loop of 0s → a sum term: keep the variables that do not change, complemented (0 → A, 1 → A\').',
        ]);
      }
      const fn = `F(${R.vars.join(',')}) = Σm(${R.ones.join(', ')})${R.dcs.length ? ` + d(${R.dcs.join(', ')})` : ''} = ΠM(${R.zeros.join(', ')})${R.dcs.length ? ` · D(${R.dcs.join(', ')})` : ''}`;
      return `${s.terr ? `<p class="ldt-err">${esc(s.terr)}</p>` : ''}<p class="ldt-note">${esc(fn)}</p>
        <div class="ldt-cols">${box(`${n}-variable K-map <span class="ldt-note">(Gray order: neighbours differ in one bit)</span>`, grid)}
        <div class="ldt-stack">${box('Minimal expressions', `<p class="ldt-ans">SOP: F = ${esc(R.sop.expr)}</p><p class="ldt-ans">POS: F = ${esc(R.pos.expr)}</p>`)}
        ${box(`How the ${s.show} is found`, expl)}</div></div>
        ${terms.length ? box(`${sopMode ? 'Product' : 'Sum'} terms in F = ${esc(expr)}`, tbl(['', 'Term', 'Cells in loop', `${word}s covered`, 'Essential'], rows)) : ''}`;
    },
  };

  TOOLS.ff = {
    title: 'Flip-flops & counters',
    desc: 'Clock an SR, JK, D or T flip-flop step by step and watch Q, Q\' and the timing diagram, with its characteristic and excitation tables; or step an asynchronous (ripple) or synchronous up/down MOD-N counter.',
    init: () => ({ mode: 'ff', type: 'JK', inv: { S: 0, R: 0, J: 1, K: 0, D: 1, T: 1 }, q0: 0, hist: [], csync: 'async', cdir: 'up', cn: 3, cmod: '8', cff: 'T', cp: 0 }),
    act(s, a, v) {
      if (a === 'type') { s.type = v; s.hist = []; }
      if (a === 'tog') s.inv[v] = s.inv[v] ? 0 : 1;
      if (a === 'clk' && s.hist.length < 24) s.hist.push(Object.fromEntries(FFIN[s.type].map((k) => [k, s.inv[k]])));
      if (a === 'undo') s.hist.pop();
      if (a === 'clear') s.hist = [];
      if (a === 'q0') s.q0 = s.q0 ? 0 : 1;
      if (a === 'ex') s.hist = FFEX[s.type].map((x) => ({ ...x }));
      if (a === 'cn') { s.cn = +v; s.cmod = String(2 ** s.cn); s.cp = 0; }
      if (a === 'cstep') s.cp = Math.min(s.cp + 1, 40);
      if (a === 'cback') s.cp = Math.max(s.cp - 1, 0);
      if (a === 'ccycle') { const m = parseInt(s.cmod, 10); s.cp = Math.min(s.cp + (m > 0 ? m : 2 ** s.cn), 40); }
      if (a === 'creset') s.cp = 0;
    },
    ctl(s) {
      const top = seg('mode', [['ff', 'Flip-flop'], ['counter', 'Counter']], s.mode, 'Mode');
      if (s.mode === 'ff') {
        return `${top}<div class="ldt-grp"><span class="ldt-lab">Type</span><div class="ldt-seg" role="group" aria-label="Flip-flop type">${['SR', 'JK', 'D', 'T'].map((t) => `<button type="button" class="${s.type === t ? 'on' : ''}" aria-pressed="${s.type === t}" data-a="type" data-v="${t}">${t}</button>`).join('')}</div></div>
          <div class="ldt-grp"><span class="ldt-lab">Inputs for the next clock edge</span><div class="ldt-exs">${FFIN[s.type].map((k) => btn('tog', `${k} = <b>${s.inv[k]}</b>`, { v: k, pressed: !!s.inv[k], cls: 'tog', title: `${k} is ${s.inv[k]}: press to toggle` })).join('')}</div></div>
          <div class="ldt-grp"><span class="ldt-lab">Clock</span><div class="ldt-exs">${btn('clk', 'Clock ↑ (apply edge)', { cls: 'pri', dis: s.hist.length >= 24 })}${btn('undo', 'Undo', { dis: !s.hist.length })}${btn('clear', 'Clear')}${btn('q0', `Initial Q = ${s.q0}`, { title: 'Toggle the initial state Q before the first edge' })}${btn('ex', 'Example sequence')}</div></div>`;
      }
      return `${top}${seg('csync', [['async', 'Asynchronous (ripple)'], ['sync', 'Synchronous']], s.csync, 'Type')}${seg('cdir', [['up', 'Up'], ['down', 'Down']], s.cdir, 'Direction')}
        <div class="ldt-grp"><span class="ldt-lab">Bits</span><div class="ldt-seg" role="group" aria-label="Bits">${[2, 3, 4].map((n) => `<button type="button" class="${s.cn === n ? 'on' : ''}" aria-pressed="${s.cn === n}" data-a="cn" data-v="${n}">${n}</button>`).join('')}</div></div>
        ${inp('cmod', s.cmod, `MOD-N (2 … ${2 ** s.cn})`, { w: 5, mode: 'numeric' })}
        ${s.csync === 'sync' ? seg('cff', [['T', 'T flip-flops'], ['JK', 'JK flip-flops']], s.cff, 'Design with') : ''}
        <div class="ldt-grp"><span class="ldt-lab">Clock</span><div class="ldt-exs">${btn('cstep', 'Clock pulse', { cls: 'pri', dis: s.cp >= 40 })}${btn('ccycle', 'Run one full cycle', { dis: s.cp >= 40 })}${btn('cback', 'Back', { dis: !s.cp })}${btn('creset', 'Reset to 0')}</div></div>`;
    },
    out(s) { return s.mode === 'ff' ? ffOut(s) : counterOut(s); },
  };
  const qs = (q) => (q === 'x' ? '?' : String(q));
  function ffOut(s) {
    const run = ffRun(s.type, s.q0, s.hist), C = FFCHAR[s.type], ins = FFIN[s.type];
    const last = run[run.length - 1];
    const q = last ? last.nq : s.q0;
    const state = `<div class="ldt-q"><div><span>Q</span><b class="${q === 'x' ? 'x' : q ? 'hi' : 'lo'}">${qs(q)}</b></div><div><span>Q'</span><b class="${q === 'x' ? 'x' : q ? 'lo' : 'hi'}">${q === 'x' ? '?' : 1 - q}</b></div>${last ? `<p class="ldt-note">Last edge: ${ins.map((k) => `${k}=${last.i[k]}`).join(', ')}, Q ${qs(last.q)} → ${qs(last.nq)}${last.nq === 'x' ? (s.type === 'SR' ? ' (S = R = 1 is forbidden: the state is indeterminate)' : ' (unknown, because Q was unknown)') : ''}</p>` : '<p class="ldt-note">Set the inputs, then press Clock ↑.</p>'}</div>`;
    const T = Math.max(run.length, 6);
    const ev = (fn) => segsFrom(run.length ? run.map((r, i) => [i, fn(r)]) : [[0, 0]], T);
    const qEv = [[0, s.q0]];
    run.forEach((r, i) => qEv.push([i + 0.5 + 0.06, r.nq]));
    const sigs = [{ name: 'CLK', segs: segsFrom(Array.from({ length: T }, (_, i) => [[i, 0], [i + 0.5, 1]]).flat(), T), cls: 'clk' },
      ...ins.map((k) => ({ name: k, segs: ev((r) => r.i[k]), cls: 'in' })),
      { name: 'Q', segs: segsFrom(qEv, T), cls: 'q' },
      { name: "Q'", segs: segsFrom(qEv.map(([t, v]) => [t, v === 'x' ? 'x' : 1 - v]), T), cls: 'qn' }];
    const wave = waveSVG(sigs, T, run.map((_, i) => ({ t: i + 0.5, label: '↑' + (i + 1) })), `Timing diagram of the ${s.type} flip-flop`);
    const hlC = last ? C.rows.findIndex((r) => ins.every((k, j) => r[j] === last.i[k])) : -1;
    const hlE = last && last.q !== 'x' && last.nq !== 'x' ? last.q * 2 + last.nq : -1;
    const charT = tbl(C.head, C.rows.map((r, i) => ({ cls: i === hlC ? 'hl' : '', cells: r })));
    const exT = tbl(C.exHead, C.ex.map((r, i) => ({ cls: i === hlE ? 'hl' : '', cells: r })));
    const histT = run.length ? tbl(['Edge', ...ins, 'Q(t)', 'Q(t+1)', "Q'(t+1)"], run.map((r, i) => [i + 1, ...ins.map((k) => r.i[k]), qs(r.q), `<b>${qs(r.nq)}</b>`, r.nq === 'x' ? '?' : 1 - r.nq])) : '';
    return `<div class="ldt-cols">${box(`${s.type} flip-flop (positive-edge triggered)`, state)}${box('Characteristic equation', `<p class="ldt-ans">${esc(C.eq)}</p>`)}</div>
      ${box('Timing diagram <span class="ldt-note">(inputs are sampled at each rising edge; Q changes just after it)</span>', wave)}
      <div class="ldt-cols">${box('Characteristic table', charT)}${box('Excitation table <span class="ldt-note">(inputs needed for a transition)</span>', exT)}</div>
      ${histT ? box('Edge by edge', histT) : ''}`;
  }
  function counterOut(s) {
    const n = s.cn, N = 2 ** n;
    const mod = toInt(s.cmod, 2, N, 'MOD-N');
    const sync = s.csync === 'sync', dir = s.cdir;
    const seq = counterRun({ n, mod, dir, sync, pulses: s.cp });
    const bits = (v) => padL(v.toString(2), n);
    const cur = seq[seq.length - 1].s;
    // waveform: async = negative edge, sync = positive edge
    const T = Math.max(s.cp + 1, 8), d = 0.07;
    const clk = segsFrom(Array.from({ length: T }, (_, i) => (sync ? [[i, 0], [i + 0.5, 1]] : [[i, 1], [i + 0.5, 0]])).flat(), T);
    const ev = Array.from({ length: n }, () => [[0, 0]]); // per bit k
    const valEv = [[0, 0]];
    seq.slice(1).forEach((x, i) => {
      const e = i + 0.5;
      if (sync) { for (let k = 0; k < n; k++) if (((x.from ^ x.s) >> k) & 1) ev[k].push([e + d, (x.s >> k) & 1]); valEv.push([e + d, x.s]); return; }
      const mid = x.tr ?? x.s, ch = x.from ^ mid;
      let tl = e;
      for (let k = 0; k < n; k++) if ((ch >> k) & 1) { tl = e + (k + 1) * d; ev[k].push([tl, (mid >> k) & 1]); valEv.push([tl, null]); }
      if (x.tr != null) { const tc = tl + 0.08; for (let k = 0; k < n; k++) if (((mid ^ x.s) >> k) & 1) ev[k].push([tc, (x.s >> k) & 1]); valEv.push([tc, null]); }
    });
    // bus lane: value at each event time
    const times = [...new Set([0, ...ev.flat().map((e) => e[0])])].sort((a, b) => a - b);
    const valAt = (t) => ev.reduce((acc, e, k) => { let v = 0; for (const [tt, vv] of e) if (tt <= t) v = vv; return acc | (v << k); }, 0);
    const bus = times.map((t, i) => [t, i + 1 < times.length ? times[i + 1] : T, String(valAt(t))]);
    const sigs = [{ name: 'CLK', segs: clk, cls: 'clk' }, ...Array.from({ length: n }, (_, k) => ({ name: 'Q' + k, segs: segsFrom(ev[k], T), cls: 'q' })), { name: 'Count', bus }];
    const wave = waveSVG(sigs, T, seq.slice(1).map((_, i) => ({ t: i + 0.5, label: (sync ? '↑' : '↓') + (i + 1) })), `Waveforms of the ${n}-bit counter`);
    const rows = seq.map((x, i) => ({ cls: i === seq.length - 1 ? 'hl' : '', cells: [i === 0 ? 'start' : i, ...[...bits(x.s)], x.s, x.tr != null ? `<span class="ldt-note">glitch ${bits(x.tr)} → ${dir === 'up' ? 'CLR' : 'LOAD'}</span>` : ''] }));
    const seqT = tbl(['Pulse', ...Array.from({ length: n }, (_, j) => 'Q' + (n - 1 - j)), 'Count', 'Note'], rows);
    const order = Array.from({ length: mod }, (_, i) => (dir === 'up' ? i : (mod - i) % mod)).map((v) => v);
    let info;
    if (!sync) {
      const ones = [...bits(mod)].map((b, j) => (b === '1' ? 'Q' + (n - 1 - j) : null)).filter(Boolean);
      info = steps([
        `${n} T flip-flops with T = 1 (or JK with J = K = 1), <b>negative-edge triggered</b>; each one toggles when its clock input falls.`,
        `FF0 is clocked by CLK; FF<i>k</i> is clocked by ${dir === 'up' ? 'Q<sub>k−1</sub> (up count)' : "Q'<sub>k−1</sub> (down count)"}. The change ripples from bit to bit, so the outputs settle one flip-flop delay after another (exaggerated in the waveform).`,
        mod < N ? (dir === 'up' ? `MOD-${mod}: when the count reaches ${mod} = ${bits(mod)}, a NAND of ${ones.join(', ')} (the outputs that are 1) drives CLEAR, so ${bits(mod)} exists only for a moment and the counter shows 0 … ${mod - 1}.` : `MOD-${mod} down: when the count wraps from 0 to ${bits(N - 1)}, a gate detects it and loads ${mod - 1} = ${bits(mod - 1)} (PRESET / CLEAR), giving ${mod - 1} … 0.`) : `MOD-${N}: the full ${n}-bit count, no reset logic.`,
        `Sequence: ${order.join(' → ')} → ${order[0]} …; output frequency of Q${n - 1} = f<sub>CLK</sub> ÷ ${mod}${mod === N ? ` (each stage divides by 2)` : ''}.`,
        `Maximum clock: the ripple must settle within one period, so t<sub>clk</sub> ≥ ${n} × t<sub>pd</sub>${mod < N ? ' (+ the reset gate)' : ''}.`,
      ]);
    } else {
      const D = counterDesign({ n, mod, dir, ff: s.cff });
      const head = ['Present ' + D.vars.join(''), 'Next ' + D.vars.join(''), ...D.vars.map((v) => (s.cff === 'T' ? 'T' + v.slice(1) : `J${v.slice(1)}K${v.slice(1)}`))];
      const tab = tbl(head, D.table.map((r) => ({ cls: r.s === cur ? 'hl' : '', cells: [`${bits(r.s)} (${r.s})`, `${bits(r.ns)} (${r.ns})`, ...r.ex] })));
      const eqs = D.inputs.map((x) => `${x.name} = ${x.expr}`);
      info = steps([
        `All ${n} flip-flops share the clock (<b>positive-edge triggered</b>), so every output changes together: no ripple, no glitches.`,
        `<b>State / excitation table</b> (${s.cff === 'T' ? 'T = 1 where the bit must change' : "JK from the excitation table: 0→0: 0X, 0→1: 1X, 1→0: X1, 1→1: X0"}):${tab}`,
        D.unused.length ? `Unused states ${D.unused.join(', ')} are don't-cares (X) in the K-maps.` : 'All states are used.',
        `<b>Minimised inputs</b> (K-map on ${D.vars.join(', ')}): ${eqs.map((e) => code(esc(e))).join(', ')}`,
        D.unused.length ? `<b>Self-starting check</b> (what the unused states do with these equations): ${D.unusedPaths.map((p) => `${p.path.join(' → ')}${p.ok ? '' : ' (locks out!)'}`).join('; ')}${D.unusedPaths.every((p) => p.ok) ? ' → self-starting.' : ' → not self-starting: redesign the unused-state entries.'}` : '',
      ]);
    }
    return `<div class="ldt-cols">${box(`${sync ? 'Synchronous' : 'Asynchronous (ripple)'} MOD-${mod} ${dir} counter, ${n} bits`, `<div class="ldt-q"><div><span>Count</span><b class="hi">${bits(cur)}</b></div><div><span>Decimal</span><b class="hi">${cur}</b></div><p class="ldt-note">${s.cp} clock pulse${s.cp === 1 ? '' : 's'} applied${s.cp >= 40 ? ' (limit reached: reset to continue)' : ''}.</p></div>`)}${box('Sequence', seqT)}</div>
      ${box('Waveforms', wave)}${box('How it works', info)}`;
  }

  TOOLS.cache = {
    title: 'Cache mapping simulator',
    desc: 'Direct, set-associative or fully associative cache with FIFO or LRU: address split into tag / index / offset, a hit-miss table with the cache contents after every access, hit ratio and average access time.',
    init: () => ({ mem: '1KB', cache: '64B', block: '16B', ways: '1', pol: 'LRU', seq: '0 8 0 6 8 3 0 4', smode: 'block', fmt: 'dec', tc: '10', tm: '100', model: 'sim' }),
    act(s, a, v) {
      if (a === 'ex') {
        const E = {
          d: { mem: '1KB', cache: '64B', block: '16B', ways: '1', seq: '0 8 0 6 8 3 0 4', smode: 'block', fmt: 'dec' },
          s2: { mem: '1KB', cache: '64B', block: '16B', ways: '2', seq: '0 8 0 6 8 3 0 4', smode: 'block', fmt: 'dec' },
          f: { mem: '1KB', cache: '64B', block: '16B', ways: 'full', seq: '0 8 0 6 8 3 0 4', smode: 'block', fmt: 'dec' },
          a: { mem: '64KB', cache: '2KB', block: '16B', ways: '2', seq: '0x1234 0x2234 0x1238 0x3234 0x1234 0x12F0', smode: 'addr', fmt: 'hex' },
        }[v];
        Object.assign(s, E);
      }
    },
    ctl: (s) => `${inp('mem', s.mem, 'Main memory', { w: 6 })}${inp('cache', s.cache, 'Cache size', { w: 6 })}${inp('block', s.block, 'Block (line) size', { w: 6 })}
      ${seg('ways', [['1', 'Direct'], ['2', '2-way'], ['4', '4-way'], ['8', '8-way'], ['full', 'Fully assoc.']], s.ways, 'Mapping')}
      ${seg('pol', [['FIFO', 'FIFO'], ['LRU', 'LRU']], s.pol, 'Replacement')}
      ${seg('smode', [['block', 'Block numbers'], ['addr', 'Addresses']], s.smode, 'Sequence of')}
      ${sel('fmt', [['dec', 'decimal'], ['hex', 'hex'], ['bin', 'binary']], s.fmt, 'Numbers are')}
      ${inp('seq', s.seq, 'Sequence', { w: 26, ph: 'e.g. 0 8 0 6 8' })}
      ${inp('tc', s.tc, 'Cache time (ns)', { w: 5, mode: 'decimal' })}${inp('tm', s.tm, 'Main memory time (ns)', { w: 5, mode: 'decimal' })}
      ${seg('model', [['sim', 'Simultaneous'], ['hier', 'Hierarchical']], s.model, 'Access model')}
      ${exRow([['d', 'Direct, 4 lines'], ['s2', '2-way'], ['f', 'Fully assoc.'], ['a', '64 KB / 2 KB, hex addresses']])}`,
    out(s) {
      const g = cacheGeom(s);
      const isBlock = s.smode === 'block';
      const seq = parseSeq(s.seq, s.fmt, isBlock ? g.blocks : g.mem);
      const sim = cacheSim(g, seq, isBlock, s.pol);
      const idxName = g.kind === 'direct' ? 'LINE' : 'SET';
      const geo = steps([
        `Address bits = log₂(${sizeStr(g.mem)}) = <b>${g.addrBits}</b>`,
        `Offset (word / byte in block) = log₂(${sizeStr(g.block)}) = <b>${g.offBits}</b>`,
        `Lines in cache = ${sizeStr(g.cache)} ÷ ${sizeStr(g.block)} = <b>${g.lines}</b>${g.kind === 'set' ? `; sets = ${g.lines} ÷ ${g.ways} ways = <b>${g.sets}</b>` : ''}`,
        g.kind === 'full' ? 'Fully associative: no index field (a block can go in any line).' : `${g.kind === 'direct' ? 'Line' : 'Set'} index = log₂(${g.sets}) = <b>${g.setBits}</b> bits`,
        `Tag = ${g.addrBits} − ${g.setBits} − ${g.offBits} = <b>${g.tagBits}</b> bits`,
        `Blocks in main memory = ${sizeStr(g.mem)} ÷ ${sizeStr(g.block)} = ${g.blocks}; ${g.kind === 'full' ? 'any block can use any line' : `block j goes to ${g.kind === 'direct' ? 'line' : 'set'} j mod ${g.sets}`}`,
        `Tag directory = ${g.lines} lines × ${g.tagBits} tag bits = <b>${g.lines * g.tagBits}</b> bits${g.lines * g.tagBits >= 8192 ? ` (${num(g.lines * g.tagBits / 8192, 3)} KB)` : ''} (plus a valid bit per line)`,
      ]);
      const hiB = g.addrBits - 1;
      const split = fieldSplit([
        { label: 'TAG', w: g.tagBits, note: g.tagBits ? `${hiB}–${g.setBits + g.offBits}` : '', color: 'var(--accent)' },
        { label: idxName, w: g.setBits, note: g.setBits ? `${g.setBits + g.offBits - 1}–${g.offBits}` : '', color: 'var(--good)' },
        { label: 'OFFSET', w: g.offBits, note: g.offBits ? `${g.offBits - 1}–0` : '', color: 'var(--link)' },
      ], g.addrBits);
      const colored = (x) => { const b = padL(x.toString(2), g.addrBits); return `<span class="ab"><b class="t">${b.slice(0, g.tagBits)}</b><b class="i">${b.slice(g.tagBits, g.tagBits + g.setBits)}</b><b class="o">${b.slice(g.tagBits + g.setBits)}</b></span>`; };
      const showAll = g.lines <= 16;
      const lineName = (set, w) => (g.kind === 'direct' ? 'L' + set : g.kind === 'full' ? 'W' + w : `S${set}.${w}`);
      const colsH = showAll ? Array.from({ length: g.sets }, (_, st) => Array.from({ length: g.ways }, (_, w) => lineName(st, w))).flat() : ['Set contents after'];
      const hexA = (x) => (s.fmt === 'hex' ? '0x' + x.toString(16).toUpperCase() : s.fmt === 'bin' ? x.toString(2) : String(x));
      const rows = sim.rows.map((r, i) => {
        const cont = showAll
          ? r.snap.map((ways, st) => ways.map((b, w) => (b == null ? '<span class="ldt-note">–</span>' : st === r.set && w === r.way ? `<b class="${r.hit ? 'hit' : 'mis'}">${b}</b>` : String(b)))).flat()
          : [`${idxName.toLowerCase()} ${r.set}: ${r.snap[r.set].map((b) => (b == null ? '–' : b)).join(', ')}`];
        return [i + 1, ...(isBlock ? [] : [hexA(r.x), colored(r.x)]), r.blk, g.kind === 'full' ? '–' : r.set, r.tag, r.hit ? '<b class="hit">Hit</b>' : `<b class="mis">Miss</b> <span class="ldt-note">${r.kind}</span>`, r.victim == null ? '' : `B${r.victim} out`, ...cont];
      });
      const head = ['#', ...(isBlock ? [] : ['Address', 'Tag | index | offset']), 'Block', g.kind === 'direct' ? 'Line' : 'Set', 'Tag', 'Result', 'Replaced', ...colsH];
      const h = sim.hits / sim.n;
      const tc = toNum(s.tc, 'Cache time', { min: 0 }), tm = toNum(s.tm, 'Main memory time', { min: 0 });
      const avg = s.model === 'sim' ? h * tc + (1 - h) * tm : h * tc + (1 - h) * (tc + tm);
      const avgT = s.model === 'sim'
        ? `T<sub>avg</sub> = h·t<sub>c</sub> + (1 − h)·t<sub>m</sub> = ${num(h)} × ${tc} + ${num(1 - h)} × ${tm} = <b>${num(avg)} ns</b>`
        : `T<sub>avg</sub> = h·t<sub>c</sub> + (1 − h)·(t<sub>c</sub> + t<sub>m</sub>) = ${num(h)} × ${tc} + ${num(1 - h)} × (${tc} + ${tm}) = <b>${num(avg)} ns</b>`;
      const kinds = ['compulsory', 'conflict', 'capacity'].map((k) => [k, sim.rows.filter((r) => r.kind === k).length]).filter((x) => x[1]);
      const finalGrid = tbl([g.kind === 'direct' ? 'Line' : 'Set', ...Array.from({ length: g.ways }, (_, w) => 'Way ' + w)].slice(0, g.kind === 'direct' ? 2 : g.ways + 1),
        sim.rows.length ? sim.rows[sim.rows.length - 1].snap.map((ways, st) => ({ cells: [st, ...ways.map((b) => (b == null ? '<span class="ldt-note">empty</span>' : `B${b} <span class="ldt-note">tag ${Math.floor(b / g.sets)}</span>`))] })).filter((r, i) => g.sets <= 32 || sim.rows.some((x) => x.set === i)) : [], { cls: 'sm' });
      return `<div class="ldt-cols">${box('Address format', split + geo)}${box('Result', `<p>Hits = <b>${sim.hits}</b>, misses = <b>${sim.n - sim.hits}</b> out of ${sim.n}${kinds.length ? ` <span class="ldt-note">(${kinds.map(([k, c]) => `${c} ${k}`).join(', ')})</span>` : ''}</p><p>Hit ratio h = ${sim.hits}/${sim.n} = <b>${num(h)}</b> (${num(h * 100, 2)}%), miss ratio = ${num(1 - h)}</p><p>${avgT}</p><p class="ldt-note">${s.model === 'sim' ? 'Simultaneous: cache and memory are searched together, so a miss costs only t<sub>m</sub>.' : 'Hierarchical: memory is accessed only after the cache misses, so a miss costs t<sub>c</sub> + t<sub>m</sub>.'} ${g.ways > 1 ? `${s.pol}: ${s.pol === 'LRU' ? 'replace the block used longest ago' : 'replace the block that came in first'}.` : 'Direct mapping: no choice, the line is fixed.'}</p>`)}</div>
        ${box(`Access by access <span class="ldt-note">(block = ${isBlock ? 'given' : `⌊address ÷ ${g.block}⌋`}, ${g.kind === 'full' ? 'tag = block' : `${idxName.toLowerCase()} = block mod ${g.sets}, tag = ⌊block ÷ ${g.sets}⌋`}; ${showAll ? 'columns on the right show every line after the access' : 'the last column shows the accessed set after the access'})</span>`, tbl(head, rows, { cls: 'cache' }))}
        ${box('Final cache contents', finalGrid)}`;
    },
  };

  TOOLS.pipe = {
    title: 'Pipeline timing & speed-up',
    desc: 'k stages, n instructions, clock period, optional stage delays, stalls and branch penalties → space-time chart, pipelined vs non-pipelined time, speed-up, efficiency and throughput with the formulas substituted.',
    init: () => ({ k: '5', n: '6', tp: '10', tn: '', names: '', delays: '', latch: '0', stall: '', branch: '', pen: '2', view: 'instr' }),
    act(s, a, v) {
      if (a === 'ex') {
        const E = {
          basic: { k: '4', n: '6', tp: '10', tn: '', delays: '', latch: '0', stall: '', branch: '', names: '' },
          delays: { k: '4', n: '100', tp: '', tn: '', delays: '60, 50, 90, 80', latch: '10', stall: '', branch: '', names: '' },
          stall: { k: '5', n: '6', tp: '10', tn: '', delays: '', latch: '0', stall: '3:2', branch: '', names: '' },
          branch: { k: '5', n: '7', tp: '10', tn: '', delays: '', latch: '0', stall: '', branch: '2', pen: '2', names: '' },
        }[v];
        Object.assign(s, E);
      }
    },
    ctl: (s) => `${inp('k', s.k, 'Stages k', { w: 4, mode: 'numeric' })}${inp('n', s.n, 'Instructions n', { w: 5, mode: 'numeric' })}${inp('tp', s.tp, 'Clock period tₚ (ns)', { w: 6, mode: 'decimal' })}
      ${inp('tn', s.tn, 'Non-pipelined time per instr. tₙ (blank = k·tₚ)', { w: 6, mode: 'decimal' })}
      ${inp('delays', s.delays, 'or stage delays (ns, optional)', { w: 12, ph: 'e.g. 60, 50, 90, 80' })}${inp('latch', s.latch, 'Latch delay (ns)', { w: 4, mode: 'decimal' })}
      ${inp('names', s.names, 'Stage names (optional)', { w: 14, ph: 'IF, ID, EX, MEM, WB' })}
      ${inp('stall', s.stall, 'Stalls (instr:cycles)', { w: 8, ph: 'e.g. 3:2' })}${inp('branch', s.branch, 'Branch instructions', { w: 7, ph: 'e.g. 2, 5' })}${inp('pen', s.pen, 'Branch penalty (cycles)', { w: 4, mode: 'numeric' })}
      ${seg('view', [['instr', 'Rows = instructions'], ['stage', 'Rows = stages']], s.view, 'Chart')}
      ${exRow([['basic', '4 stages, 6 instructions'], ['delays', 'Unequal stage delays'], ['stall', 'Data-hazard stall'], ['branch', 'Branch penalty']])}`,
    out(s) {
      const delays = String(s.delays || '').trim() ? String(s.delays).split(/[\s,;]+/).filter(Boolean).map((x) => { const v = Number(x); if (!isFinite(v) || v <= 0) throw uerr('Stage delays: positive numbers separated by commas.'); return v; }) : null;
      if (delays && (delays.length < 2 || delays.length > 10)) throw uerr('Stage delays: give 2 to 10 values.');
      const k = delays ? delays.length : toInt(s.k, 2, 10, 'Stages k');
      const n = toInt(s.n, 1, 100000, 'Instructions n');
      const tp = delays ? null : toNum(s.tp, 'Clock period', { min: 0.0001 });
      const tn = delays ? null : toNum(s.tn, 'Non-pipelined time', { min: 0.0001, allowBlank: true });
      const latch = delays ? toNum(s.latch || '0', 'Latch delay', { min: 0 }) : 0;
      const stall = parsePairs(s.stall, n, 'Stalls'), branch = parseList(s.branch, n, 'Branches').filter((i) => i < n);
      const pen = branch.length ? toInt(s.pen || '0', 0, 20, 'Branch penalty') : 0;
      const R = pipeCalc({ k, n, tp, tn, delays, latch, stall, branch, pen });
      let names = String(s.names || '').split(/[\s,;]+/).filter(Boolean);
      if (names.length !== k) names = STAGES[k] || Array.from({ length: k }, (_, i) => 'S' + (i + 1));
      // chart (first 30 instructions)
      const nn = Math.min(n, 30), C = pipeSchedule(k, nn, stall, branch, pen), cyc = C.cycles;
      const grid = Array.from({ length: nn }, () => new Array(cyc + 1).fill(null));
      C.st.forEach((row, j) => {
        row.forEach((t, x) => { grid[j][t] = { x }; });
        for (let x = 1; x < k; x++) for (let t = row[x - 1] + 1; t < row[x]; t++) grid[j][t] = { stall: true, x: x - 1 };
        if (j > 0 && branch.includes(j)) for (let t = C.st[j - 1][0] + 1; t < row[0]; t++) grid[j][t] = { flush: true };
      });
      const cellOf = (c) => (!c ? '' : c.stall ? `<span class="pc stall" title="stalled in ${names[c.x]}">stall</span>` : c.flush ? '<span class="pc flush" title="branch penalty: fetch delayed">—</span>' : `<span class="pc" style="--c:${PAL[c.x % PAL.length]}">${esc(names[c.x])}</span>`);
      const cycH = Array.from({ length: cyc }, (_, i) => i + 1);
      let chart;
      if (s.view === 'instr') chart = tbl(['', ...cycH], grid.map((row, j) => [`I${j + 1}${branch.includes(j + 1) ? ' <span class="ldt-note">(br)</span>' : ''}`, ...cycH.map((t) => cellOf(row[t]))]), { cls: 'pipe' });
      else chart = tbl(['', ...cycH], names.map((nm, x) => [esc(nm), ...cycH.map((t) => { const j = grid.findIndex((row) => row[t] && !row[t].stall && !row[t].flush && row[t].x === x); return j >= 0 ? `<span class="pc" style="--c:${PAL[j % PAL.length]}">I${j + 1}</span>` : ''; })]), { cls: 'pipe' });
      const f = (x) => num(x, 4);
      const tpS = f(R.tp), tnS = f(R.tn);
      const st = [];
      if (R.delaysNote) st.push(`Stage delays ${delays.join(', ')} ns: t<sub>p</sub> = max(stage delay) + latch = ${Math.max(...delays)} + ${latch} = <b>${tpS} ns</b>; t<sub>n</sub> = sum of stage delays = <b>${tnS} ns</b> (no latches without a pipeline).`);
      else st.push(`t<sub>p</sub> = ${tpS} ns; t<sub>n</sub> = ${tn == null ? `k × t<sub>p</sub> = ${k} × ${tpS} = ` : ''}<b>${tnS} ns</b>`);
      st.push(`<b>Pipelined time</b> = (k + n − 1) × t<sub>p</sub> = (${k} + ${n} − 1) × ${tpS} = ${R.ideal} × ${tpS} = <b>${f(R.Tideal)} ns</b>${R.stalls ? `; with ${R.stalls} stall cycle${R.stalls === 1 ? '' : 's'}: (${R.ideal} + ${R.stalls}) × ${tpS} = <b>${f(R.Tp)} ns</b>` : ''}`);
      st.push(`<b>Non-pipelined time</b> = n × t<sub>n</sub> = ${n} × ${tnS} = <b>${f(R.Tn)} ns</b>`);
      st.push(`<b>Speed-up</b> S = n·t<sub>n</sub> / ((k + n − 1)·t<sub>p</sub>) = ${f(R.Tn)} / ${f(R.Tideal)} = <b>${f(R.Sideal)}</b>${R.stalls ? `; with stalls ${f(R.Tn)} / ${f(R.Tp)} = <b>${f(R.S)}</b>` : ''}. As n → ∞, S<sub>max</sub> = t<sub>n</sub> / t<sub>p</sub> = <b>${f(R.Smax)}</b>${Math.abs(R.tn - k * R.tp) < 1e-9 ? ' (= k)' : ''}`);
      st.push(`<b>Efficiency</b> η = n / (k + n − 1${R.stalls ? ' + stalls' : ''}) = ${n} / ${R.cycles} = <b>${f(R.E)}</b> (${num(R.E * 100, 2)}% of stage-cycles busy)${!R.stalls && Math.abs(R.tn - k * R.tp) < 1e-9 ? ' = S / k' : ''}`);
      st.push(`<b>Throughput</b> = n / total time = ${n} / ${f(R.Tp)} ns = <b>${num(R.thr, 6)} instructions/ns</b> = ${num(R.thr * 1000, 3)} MIPS`);
      st.push(`CPI = ${R.cycles} / ${n} = ${num(R.cpi, 4)} (→ 1 as n grows)`);
      return `${box(`Space-time chart <span class="ldt-note">(${cyc} cycles${n > nn ? `, first ${nn} of ${n} instructions shown` : ''}; ${R.stalls ? 'shaded cells are stalls' : 'no stalls'})</span>`, chart)}
        ${box('Working', steps(st))}
        <p class="ldt-note">Stalls: instruction i waits in ${names[Math.min(1, k - 2)]} for the given cycles (data hazard) and every later instruction waits behind it. Branch: the instruction after a branch is fetched “penalty” cycles late.</p>`;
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
    if (!L) { el.textContent = 'The logic engine (logic.js) is not loaded.'; return; }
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
        if (t.tagName !== 'INPUT' || !t.dataset || !t.dataset.f) return;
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
.ldt-btn.tog { font-family: var(--mono); }
.ldt-btn.tog[aria-pressed="true"] { border-color: var(--good); background: color-mix(in srgb, var(--good) 20%, var(--panel-2)); }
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
.ldt-t td { padding: 3px 9px; border: 1px solid var(--line); text-align: center; white-space: nowrap; }
.ldt-t.sm td { font-size: .8rem; white-space: normal; }
.ldt-t tr.hl td { background: color-mix(in srgb, var(--accent) 20%, transparent); }
.ldt-t.tt tr.one td { background: color-mix(in srgb, var(--good) 13%, transparent); }
.ldt-t .hit { color: var(--good); } .ldt-t .mis { color: var(--bad); }
.ldt-det { background: var(--panel-2); border-radius: 8px; padding: 8px 14px; }
.ldt-det > summary { cursor: pointer; font-weight: 600; color: var(--strong); padding: 2px 0; }
.ldt-det[open] > summary { margin-bottom: 6px; }
.ldt-vals { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap: 8px; }
.ldt-val { background: var(--panel-2); border-radius: 8px; padding: 8px 12px; display: flex; flex-direction: column; gap: 2px; min-width: 0; border: 1px solid transparent; }
.ldt-val.in { border-color: var(--accent); }
.ldt-val span { font-size: .74rem; color: var(--muted); text-transform: capitalize; }
.ldt-val b { font: 600 .98rem var(--mono); color: var(--strong); overflow-wrap: anywhere; }
.ldt-chunks { display: flex; flex-wrap: wrap; gap: 4px; align-items: stretch; margin: 6px 0; }
.ldt-chunks .ch { display: flex; flex-direction: column; align-items: center; border: 1px solid var(--line-2); border-radius: 5px; overflow: hidden; font-family: var(--mono); }
.ldt-chunks .ch b { padding: 2px 7px; background: var(--panel); font-weight: 500; }
.ldt-chunks .ch i { padding: 2px 7px; font-style: normal; font-weight: 700; color: var(--accent); }
.ldt-chunks .pt { align-self: center; font: 700 1.3rem var(--mono); color: var(--strong); }
.ldt-bits { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
.ldt-bf { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.ldt-bf .h { font-size: .74rem; font-weight: 600; color: var(--c); }
.ldt-bf .b { display: flex; flex-wrap: wrap; }
.ldt-bf .b span { width: 1.3em; text-align: center; font: 600 .86rem/1.7 var(--mono); border: 1px solid var(--c); margin-right: -1px; background: color-mix(in srgb, var(--c) 18%, transparent); }
.ldt-bits.sm .ldt-bf .b span { width: 1.05em; font-size: .74rem; }
.ldt-bf .n { font-size: .72rem; color: var(--muted); }
.ldt-split { display: flex; max-width: 560px; margin: 4px 0 10px; border-radius: 6px; overflow: hidden; border: 1px solid var(--line-2); }
.ldt-split > div { display: flex; flex-direction: column; align-items: center; padding: 6px 4px; background: color-mix(in srgb, var(--c) 22%, transparent); border-right: 1px solid var(--line-2); min-width: 4.5em; flex-basis: 0; }
.ldt-split > div:last-child { border-right: 0; }
.ldt-split b { color: var(--c); font-size: .8rem; } .ldt-split span { font: 600 .9rem var(--mono); } .ldt-split i { font-style: normal; font-size: .72rem; color: var(--muted); }
.ldt .ab { font-family: var(--mono); } .ldt .ab b { font-weight: 600; }
.ldt .ab .t { color: var(--accent); } .ldt .ab .i { color: var(--good); } .ldt .ab .o { color: var(--link); }
.ldt-add { border-collapse: collapse; font: 600 .95rem var(--mono); margin: 6px 0; }
.ldt-add th { font: .76rem var(--sans); color: var(--muted); text-align: right; padding: 1px 10px 1px 0; white-space: nowrap; }
.ldt-add td { width: 1.5em; text-align: center; padding: 1px 0; }
.ldt-add tr.cy td { color: var(--mid); font-size: .78rem; }
.ldt-add td.co { color: var(--muted); }
.ldt-add tr.sum td { border-top: 2px solid var(--line-2); color: var(--strong); }
.ldt-add tr.sum td.x { color: var(--muted); text-decoration: line-through; }
.ldt-kmap { display: grid; position: relative; width: max-content; font-family: var(--mono); }
.ldt-kmap .corner { position: relative; border-bottom: 1px solid var(--line-2); border-right: 1px solid var(--line-2); font-size: .76rem; color: var(--muted); }
.ldt-kmap .corner span:first-child { position: absolute; left: 4px; bottom: 2px; } .ldt-kmap .corner span:last-child { position: absolute; right: 4px; top: 2px; }
.ldt-kmap .ch, .ldt-kmap .rh { display: flex; align-items: center; justify-content: center; font-size: .8rem; color: var(--muted); }
.ldt-kmap .cell { position: relative; border: 1px solid var(--line); margin: 0 -1px -1px 0; background: var(--panel); color: var(--text); cursor: pointer; padding: 0; font: inherit; }
.ldt-kmap .cell b { font-size: 1.05rem; } .ldt-kmap .cell i { position: absolute; right: 3px; bottom: 1px; font-size: .62rem; font-style: normal; color: var(--muted); }
.ldt-kmap .cell.v0 b { color: var(--muted); font-weight: 400; } .ldt-kmap .cell.v1 b { color: var(--strong); } .ldt-kmap .cell.v2 b { color: var(--mid); }
.ldt-kmap .cell:hover { background: var(--panel-2); }
.ldt-kmap .loops { position: absolute; pointer-events: none; overflow: hidden; }
.ldt-kmap .loop { fill: color-mix(in srgb, var(--c) 10%, transparent); stroke: var(--c); stroke-width: 2.5; }
.ldt .sw { display: inline-block; width: 14px; height: 14px; border-radius: 4px; border: 2.5px solid var(--c); vertical-align: middle; }
.ldt-q { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; }
.ldt-q > div { display: flex; flex-direction: column; align-items: center; }
.ldt-q span { font-size: .76rem; color: var(--muted); }
.ldt-q b { font: 700 1.5rem var(--mono); } .ldt-q b.hi { color: var(--good); } .ldt-q b.lo { color: var(--muted); } .ldt-q b.x { color: var(--bad); }
.ldt-q p { flex-basis: 100%; margin: 0; }
.ldt-wave { overflow-x: auto; max-width: 100%; }
.ldt-wave svg { display: block; }
.ldt-wave .w-name { fill: var(--text); font: 600 12px var(--mono); text-anchor: end; }
.ldt-wave .w-et { fill: var(--muted); font: 10px var(--mono); text-anchor: middle; }
.ldt-wave .w-edge { stroke: var(--line-2); stroke-dasharray: 3 3; }
.ldt-wave .w-line { fill: none; stroke: var(--text); stroke-width: 1.8; }
.ldt-wave .w-line.clk { stroke: var(--muted); } .ldt-wave .w-line.in { stroke: var(--link); } .ldt-wave .w-line.q { stroke: var(--good); } .ldt-wave .w-line.qn { stroke: var(--c-kw); }
.ldt-wave .w-x { fill: color-mix(in srgb, var(--bad) 25%, transparent); }
.ldt-wave .w-bus { fill: color-mix(in srgb, var(--accent) 14%, transparent); stroke: var(--accent); stroke-width: 1.2; }
.ldt-wave .w-bt { fill: var(--text); font: 11px var(--mono); text-anchor: middle; }
.ldt-t.pipe td { padding: 2px 3px; min-width: 2.6em; }
.ldt-t.pipe td:first-child { text-align: left; padding: 2px 8px; }
.ldt .pc { display: block; padding: 1px 4px; border-radius: 4px; font-size: .78rem; background: color-mix(in srgb, var(--c) 24%, transparent); }
.ldt .pc.stall { background: repeating-linear-gradient(45deg, color-mix(in srgb, var(--bad) 30%, transparent) 0 4px, transparent 4px 8px); color: var(--bad); font-weight: 600; }
.ldt .pc.flush { color: var(--mid); background: color-mix(in srgb, var(--mid) 14%, transparent); }
.ldt-t.cache td { font-size: .8rem; }
`;
  function injectStyle(doc) {
    if (!doc || doc.getElementById('ldt-style')) return;
    const st = doc.createElement('style');
    st.id = 'ldt-style';
    st.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(st);
  }

  const IDS = ['base', 'ieee', 'arith', 'truth', 'kmap', 'ff', 'cache', 'pipe'];
  G.LDCOTOOLS = {
    ids: IDS,
    title: (id) => (TOOLS[id] ? TOOLS[id].title : undefined),
    desc: (id) => (TOOLS[id] ? TOOLS[id].desc : ''),
    mount,
    unmount,
    _calc: { parseNumeral, groupConv, baseConvert, parseDec, ieeeEnc, ieeeVal, ieeeEncHTML, ieeeDecHTML, parseBitsHex, jsVal, signedReps, readBits, twosAddSub, parseCode, codesOf, truthCalc, showT, gateCount, kmapParse, kmapCalc, kmapText, cubeRect, runs, ffNext, ffRun, counterRun, counterDesign, parseSize, cacheGeom, parseSeq, cacheSim, pipeSchedule, pipeCalc, TOOLS, STATE },
  };
})();
