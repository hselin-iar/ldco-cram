/* Unit 2 drills: Combinational Logic Design (K-maps, canonical forms, MUX/DEMUX/decoder implementation, BCD arithmetic, code converters, parallel adder). */
(function () {
  const K = window.LABKIT, L = window.LDCO;
  const { rnd, pick, shuffle, sample, intField, binField, selField, exprField, nums, tableMd, code, bin } = K;
  const V = ['A', 'B', 'C', 'D'];
  const range = (n) => [...Array(n).keys()];
  const sorted = (a) => [...a].sort((x, y) => x - y);
  const rest = (n, ...lists) => range(1 << n).filter((m) => !lists.some((l) => l.includes(m)));
  const fn = (n) => `f(${V.slice(0, n).join(', ')})`;

  // a set of numbers in any order: "Σm(1, 3, 7)", "1 3 7", "m1 + m3 + m7"
  const setField = (label, arr, extra = {}) => ({
    label, ans: sorted(arr).join(', '), ph: 'e.g. 1, 3, 7',
    check: (i) => {
      const got = sorted([...new Set(nums(i))]), want = sorted(arr);
      return got.length === want.length && got.every((g, k) => g === want[k]);
    },
    ...extra,
  });

  // ---------- K-map helpers ----------
  const SIZE = { 1: 'single cell', 2: 'pair', 4: 'quad', 8: 'octet' };
  function groupLine(n, t, dcs, form) {
    const fixed = [];
    for (let k = 0; k < n; k++) { const bit = 1 << (n - 1 - k); if (t.mask & bit) fixed.push(`${V[k]} = ${t.v & bit ? 1 : 0}`); }
    const cells = t.cells.map((m) => (dcs.includes(m) ? `${m}(X)` : String(m))).join(', ');
    return `- ${SIZE[t.cells.length]} ${form === 'POS' ? 'M' : 'm'}(${cells}): ${fixed.join(', ')} → **${t.text}**`;
  }
  function kmapSpec(n, ones, dcs, terms, cap) {
    return { type: 'kmap', n, cells: range(1 << n).map((m) => (ones.includes(m) ? '1' : dcs.includes(m) ? 'X' : '0')), groups: terms.map((t) => ({ cells: t.cells, label: t.text })), caption: cap };
  }
  // random function: avoids trivial answers (constant, single literal, too many terms)
  function randFn(n, form, withDc) {
    for (;;) {
      const N = 1 << n;
      const k = n === 3 ? rnd(3, 5) : rnd(5, 9);
      const main = sample(range(N), k);
      const dcs = withDc ? sample(range(N).filter((m) => !main.includes(m)), n === 3 ? 1 : rnd(2, 3)) : [];
      const ones = form === 'SOP' ? main : rest(n, main, dcs);
      const r = form === 'SOP' ? L.minSOP(n, ones, dcs) : L.minPOS(n, ones, dcs);
      const nt = r.terms.length;
      if (nt < 2 || nt > (n === 3 ? 3 : 4)) continue;
      if (withDc) { // the don't cares must matter: without them the answer is bigger
        const plain = form === 'SOP' ? L.minSOP(n, ones, []) : L.minPOS(n, ones, []);
        const c1 = L.cost(r.expr), c2 = L.cost(plain.expr);
        if (!c1 || !c2 || (c2.terms === c1.terms && c2.lits === c1.lits)) continue;
      }
      return { main: sorted(main), dcs: sorted(dcs), ones: sorted(ones), r };
    }
  }

  K.add('u2-ksop', {
    unit: 2, sec: 'K-map minimisation', title: 'K-map → minimal SOP (with / without don\'t cares)',
    gen: () => {
      const n = pick([3, 4, 4, 4]);
      const withDc = Math.random() < 0.45;
      const { main, dcs, ones, r } = randFn(n, 'SOP', withDc);
      const fstr = `Σm(${main.join(', ')})${dcs.length ? ` + d(${dcs.join(', ')})` : ''}`;
      const usedX = dcs.filter((d) => r.terms.some((t) => t.cells.includes(d)));
      const sol = `**Fill the map:** 1 in cells ${main.join(', ')}${dcs.length ? `, X in ${dcs.join(', ')}` : ''}, 0 elsewhere (rows/columns in Gray order 00, 01, 11, 10).\n\n` +
        `**Group the 1s** (largest groups first, fewest groups, wrap-around allowed${dcs.length ? ', an X only if it makes a group bigger' : ''}). In each group keep the variables that do not change: 1 → uncomplemented, 0 → complemented.\n\n` +
        r.terms.map((t) => groupLine(n, t, dcs, 'SOP')).join('\n') + '\n\n' +
        (dcs.length ? `Don't cares used as 1: ${usedX.length ? usedX.join(', ') : 'none'}; the rest are taken as 0.\n\n` : '') +
        `**${fn(n)} = ${r.expr}** (${r.terms.length} terms). Any other expression with the same number of terms and literals is equally minimal and is accepted.`;
      return {
        q: `Minimise **${fn(n)} = ${fstr}** using a K-map. Write the minimal SOP expression.`,
        fields: [exprField('Minimal SOP:  f =', n, ones, dcs, 'SOP'), intField('Number of product terms', r.terms.length, { small: true })],
        sol,
        dg: [kmapSpec(n, ones, dcs, r.terms, `K-map of ${fstr} with the chosen groups`)],
      };
    },
  });

  K.add('u2-kpos', {
    unit: 2, sec: 'K-map minimisation', title: 'K-map → minimal POS (with / without don\'t cares)',
    gen: () => {
      const n = pick([3, 4, 4, 4]);
      const withDc = Math.random() < 0.4;
      const { main, dcs, ones, r } = randFn(n, 'POS', withDc);
      const fstr = `ΠM(${main.join(', ')})${dcs.length ? ` · d(${dcs.join(', ')})` : ''}`;
      const sol = `**Fill the map:** 0 in the maxterm cells ${main.join(', ')}${dcs.length ? `, X in ${dcs.join(', ')}` : ''}, 1 elsewhere.\n\n` +
        `**Group the 0s.** Each group gives a sum term: a variable fixed at 0 is written uncomplemented, fixed at 1 complemented; changing variables drop out.\n\n` +
        r.terms.map((t) => groupLine(n, t, dcs, 'POS')).join('\n') + '\n\n' +
        `**${fn(n)} = ${r.expr}** (${r.terms.length} sum terms). In Σm form the same function is Σm(${ones.join(', ')})${dcs.length ? ` + d(${dcs.join(', ')})` : ''}.`;
      return {
        q: `Minimise **${fn(n)} = ${fstr}** using a K-map. Write the minimal POS expression.`,
        fields: [exprField('Minimal POS:  f =', n, ones, dcs, 'POS'), intField('Number of sum terms', r.terms.length, { small: true })],
        sol,
        dg: [{ ...kmapSpec(n, ones, dcs, r.terms, `K-map of ${fstr}: groups of 0s`) }],
      };
    },
  });

  // ---------- canonical forms ----------
  // a literal set {k: bit} over n variables
  const litStr = (n, lits, form) => {
    const ks = Object.keys(lits).map(Number).sort((a, b) => a - b);
    if (form === 'SOP') return ks.map((k) => V[k] + (lits[k] ? '' : "'")).join('');
    return '(' + ks.map((k) => V[k] + (lits[k] ? "'" : '')).join(' + ') + ')';
  };
  const cover = (n, lits) => range(1 << n).filter((m) => Object.entries(lits).every(([k, b]) => ((m >> (n - 1 - k)) & 1) === b));
  const mintermStr = (n, m) => V.slice(0, n).map((v, k) => v + ((m >> (n - 1 - k)) & 1 ? '' : "'")).join('');
  const maxtermStr = (n, m) => '(' + V.slice(0, n).map((v, k) => v + ((m >> (n - 1 - k)) & 1 ? "'" : '')).join(' + ') + ')';

  K.add('u2-canon', {
    unit: 2, sec: 'SOP / POS forms', title: 'Expression → canonical Σm and ΠM lists',
    gen: () => {
      for (;;) {
        const n = pick([3, 3, 4]);
        const form = pick(['SOP', 'POS']);
        const nt = rnd(2, 3);
        const terms = [];
        for (let t = 0; t < nt; t++) {
          const size = n === 3 ? pick([1, 2, 2]) : pick([2, 2, 3]);
          const lits = {};
          sample(range(n), size).forEach((k) => { lits[k] = rnd(0, 1); });
          terms.push(lits);
        }
        const covers = terms.map((l) => cover(n, l));
        const hit = sorted([...new Set(covers.flat())]);
        const ones = form === 'SOP' ? hit : rest(n, hit);
        const zeros = rest(n, ones);
        if (ones.length < 2 || zeros.length < 2) continue;
        if (new Set(terms.map((l) => litStr(n, l, form))).size < nt) continue;
        if (covers.some((c, i) => covers.some((d, j) => i !== j && c.every((m) => d.includes(m))))) continue; // no redundant term
        const expr = form === 'SOP' ? terms.map((l) => litStr(n, l, 'SOP')).join(' + ') : terms.map((l) => litStr(n, l, 'POS')).join('');
        const rows = terms.map((l, i) => {
          const miss = range(n).filter((k) => !(k in l)).map((k) => V[k]);
          const list = covers[i].map((m) => (form === 'SOP' ? `${mintermStr(n, m)} = m${m}` : `${maxtermStr(n, m)} = M${m}`));
          const how = form === 'SOP' ? miss.map((v) => `(${v} + ${v}')`).join('') : miss.map((v) => ` + ${v}${v}'`).join('');
          return form === 'SOP'
            ? `${litStr(n, l, 'SOP')}${how} → ${list.join(', ')}`
            : `${litStr(n, l, 'POS').slice(0, -1)}${how}) → ${list.join(' · ')}`;
        });
        const sol = (form === 'SOP'
          ? `**SSOP:** multiply each product term by (missing variable + its complement), since X + X' = 1, and expand. Each full product is a minterm (variable 1 → plain, 0 → primed).\n\n`
          : `**SPOS:** add (missing variable · its complement) to each sum term, since X·X' = 0, and split with (P + QR) = (P + Q)(P + R). Each full sum term is a maxterm (variable 0 → plain, 1 → primed).\n\n`) +
          code(rows.join('\n')) + '\n\n' +
          (form === 'SOP'
            ? `Union of the minterms (a repeated minterm is written once): **Σm(${ones.join(', ')})**. The remaining numbers of 0 … ${(1 << n) - 1} are the maxterms: **ΠM(${zeros.join(', ')})**.`
            : `Product of the maxterms (a maxterm produced twice is written once): **ΠM(${zeros.join(', ')})**. The remaining numbers of 0 … ${(1 << n) - 1} are the minterms: **Σm(${ones.join(', ')})**.`);
        return {
          q: `Convert **${fn(n)} = ${expr}** to canonical form. Write its minterm list (Σm) and maxterm list (ΠM).`,
          fields: [setField('Σm( … )  minterm numbers', ones), setField('ΠM( … )  maxterm numbers', zeros)],
          sol,
          dg: [{ type: 'kmap', n, ones, caption: `${fn(n)} = ${expr}: 1s are the minterms, 0s the maxterms` }],
        };
      }
    },
  });

  // ---------- MUX implementation ----------
  const normTok = (s) => String(s).toLowerCase().replace(/[’‘`´′]/g, "'").replace(/\u0305/g, "'").replace(/^[~!¬](\w)$/, "$1'").replace(/^(\w)bar$/, "$1'")
    .replace(/^(vcc|\+5v|5v|high)$/, '1').replace(/^(gnd|low)$/, '0');
  const tokField = (label, items, extra = {}) => ({
    label, ans: items.join(', '), ph: extra.ph || "e.g. D', 1, 0, D",
    check: (i) => { const got = String(i).split(/[\s,;]+/).filter(Boolean).map(normTok); return got.length === items.length && got.every((g, k) => g === normTok(items[k])); },
    ...extra,
  });
  function muxChip(n, inputs) {
    const four = n === 3;
    return four
      ? { type: 'chip', title: 'IC 74153', sub: 'one half (4 : 1)', left: inputs.map((x, i) => ({ pin: `1C${i}`, ext: x, in: true })), right: [{ pin: '1Y', ext: 'f' }], top: [{ pin: "1G'", ext: '0 (GND)' }], bottom: [{ pin: 'B', ext: 'A' }, { pin: 'A', ext: 'B' }], caption: 'A → select B (MSB), B → select A (LSB), C on the data inputs' }
      : { type: 'chip', title: 'IC 74151', sub: '8 : 1 MUX', left: inputs.map((x, i) => ({ pin: `D${i}`, ext: x, in: true })), right: [{ pin: 'Y', ext: 'f' }, { pin: 'W', ext: "f'" }], top: [{ pin: "G'", ext: '0 (GND)' }], bottom: [{ pin: 'C', ext: 'A' }, { pin: 'B', ext: 'B' }, { pin: 'A', ext: 'C' }], caption: 'A, B, C → select C (MSB), B, A (LSB); D on the data inputs' };
  }
  K.add('u2-mux', {
    unit: 2, sec: 'Multiplexer', title: 'Implement f with a 2ⁿ⁻¹ : 1 MUX (implementation table)',
    gen: () => {
      for (;;) {
        const n = pick([3, 4, 4]);
        const N = 1 << n;
        const ones = sorted(sample(range(N), n === 3 ? rnd(3, 5) : rnd(5, 10)));
        const t = L.muxTable(n, ones);
        if (!t.inputs.some((x) => /[A-D]/.test(x)) || !t.inputs.some((x) => /^[01]$/.test(x))) continue;
        const asMax = Math.random() < 0.3;
        const zeros = rest(n, ones);
        const last = t.last, k = 1 << (n - 1);
        const fstr = asMax ? `ΠM(${zeros.join(', ')})` : `Σm(${ones.join(', ')})`;
        const dev = n === 3 ? 'one half of **IC 74153** (4 : 1 MUX)' : 'an **8 : 1 MUX (IC 74151)**';
        const mk = (m) => (ones.includes(m) ? `**${m}**` : String(m));
        const tbl = tableMd(['', ...range(k).map((i) => `I${i}`)], [
          [`${last}'`, ...range(k).map((i) => mk(2 * i))],
          [last, ...range(k).map((i) => mk(2 * i + 1))],
          ['Input', ...t.inputs],
        ]);
        const sel = V.slice(0, n - 1).join(', ');
        const sol = (asMax ? `Maxterms ${zeros.join(', ')} → minterms are the remaining numbers: **Σm(${ones.join(', ')})**.\n\n` : '') +
          `**Method 2 (2ⁿ⁻¹ : 1 MUX):** ${sel} go to the select lines (MSB first), the last variable **${last}** is the data variable. Write the minterm numbers with ${last} = 0 (row ${last}') and ${last} = 1 (row ${last}) under each input and mark the minterms (bold):\n\n${tbl}\n\n` +
          `Rule per column: none marked → 0, both marked → 1, only the ${last}' row → ${last}', only the ${last} row → ${last}.\n\n` +
          `**${t.inputs.map((x, i) => `I${i} = ${x}`).join(', ')}**; strobe/enable G' = 0 (active low, so it is grounded to enable the MUX).`;
        const fields = [tokField(`Data inputs I0 … I${k - 1} (in order)`, t.inputs, { ph: `e.g. ${last}', 1, 0, ${last}` })];
        if (asMax) fields.push(setField('Σm( … ) of f', ones));
        fields.push(selField("Strobe G' is connected to", ['0 (GND)', '1 (+5 V)'], '0 (GND)', { small: true }));
        return {
          q: `Implement **${fn(n)} = ${fstr}** using ${dev}, with ${last} as the data variable. Give the data inputs.`,
          fields, sol, dg: [muxChip(n, t.inputs)],
        };
      }
    },
  });

  // ---------- decoder / DEMUX implementation ----------
  function gateField(label, ones, zeros, lowActive, ans) {
    return {
      label, ans, ph: lowActive ? "e.g. NAND(Y0', Y3', Y4')" : 'e.g. OR(Y0, Y3, Y4)',
      check: (i) => {
        let s = String(i);
        if (s.includes('=')) s = s.slice(s.lastIndexOf('=') + 1);
        const m = s.match(/\b(nand|nor|and|or)\b/i);
        if (!m) return { ok: false, msg: 'Name the gate first: NAND(...), AND(...), OR(...) or NOR(...).' };
        const g = m[1].toLowerCase();
        const got = sorted([...new Set(nums(s.slice(m.index + m[0].length)))]);
        const same = (a) => a.length === got.length && sorted(a).every((x, k) => x === got[k]);
        const ok = lowActive ? (g === 'nand' && same(ones)) || (g === 'and' && same(zeros)) : (g === 'or' && same(ones)) || (g === 'nor' && same(zeros));
        return { ok, msg: ok ? '' : lowActive ? 'With active-low outputs: NAND the minterm outputs, or AND the maxterm outputs.' : 'With active-high outputs: OR the minterm outputs (or NOR the maxterm outputs).' };
      },
    };
  }
  K.add('u2-dec', {
    unit: 2, sec: 'Decoder / DEMUX', title: 'Functions from IC 74138 or a 1 : 8 DEMUX',
    gen: () => {
      const low = Math.random() < 0.6;
      const fs = [0, 1].map(() => {
        const max = Math.random() < (low ? 0.45 : 0.3);
        const list = sorted(sample(range(8), rnd(2, 4)));
        const ones = max ? rest(3, list) : list;
        return { max, list, ones, zeros: rest(3, ones) };
      });
      const Y = (i) => (low ? `Y${i}'` : `Y${i}`);
      const ansOf = (f) => (low ? (f.max ? `AND(${f.zeros.map(Y).join(', ')})` : `NAND(${f.ones.map(Y).join(', ')})`) : `OR(${f.ones.map(Y).join(', ')})`);
      const name = (f) => (f.max ? `ΠM(${f.list.join(', ')})` : `Σm(${f.list.join(', ')})`);
      const dev = low ? '**IC 74138** (3 : 8 decoder, active-low outputs)' : 'a **1 : 8 DEMUX** with data input D = 1 (active-high outputs)';
      const why = low
        ? "With G1 = 1, G2A' = G2B' = 0 and A, B, C on select pins C, B, A, each output is **Yi' = mi' = Mi**. So a Σm function = m_a + m_b + … = (m_a' · m_b' · …)' → **NAND** of those outputs; a ΠM function = M_a · M_b · … → **AND** of those outputs."
        : 'With D = 1 and A, B, C on S2, S1, S0, each output is **Yi = mi**. Any function = OR of its minterm outputs; a ΠM function is first converted to Σm (the remaining numbers).';
      const lines = fs.map((f, i) => `- y${i} = ${name(f)}${f.max && !low ? ` = Σm(${f.ones.join(', ')})` : ''} → **y${i} = ${ansOf(f)}**`).join('\n');
      const circ = { type: 'circuit', gates: fs.map((f, i) => ({ id: 'g' + i, type: low ? (f.max ? 'and' : 'nand') : 'or', in: (low && f.max ? f.zeros : f.ones).map(Y), out: 'y' + i })), caption: 'Output gates' };
      const chip = low
        ? { type: 'chip', title: 'IC 74138', sub: '3 : 8 decoder', left: [{ pin: 'A', ext: 'C' }, { pin: 'B', ext: 'B' }, { pin: 'C', ext: 'A' }, { pin: "G2A'", ext: 'GND' }, { pin: "G2B'", ext: 'GND' }, { pin: 'G1', ext: '+5 V' }], right: range(8).map((i) => ({ pin: `Y${i}'` })), caption: 'IC 74138: A (MSB) → pin C, B → pin B, C (LSB) → pin A' }
        : { type: 'chip', title: '1 : 8 DEMUX', left: [{ pin: 'D', ext: '1' }], right: range(8).map((i) => ({ pin: `Y${i}` })), bottom: [{ pin: 'S2', ext: 'A' }, { pin: 'S1', ext: 'B' }, { pin: 'S0', ext: 'C' }], caption: '1 : 8 DEMUX with D = 1: Yi = mi' };
      return {
        q: `Implement **y0(A, B, C) = ${name(fs[0])}** and **y1(A, B, C) = ${name(fs[1])}** using ${dev} and one gate per function. Write each as GATE(outputs).`,
        fields: fs.map((f, i) => gateField(`y${i} =`, f.ones, f.zeros, low, ansOf(f))),
        sol: `${why}\n\n${lines}${low ? "\n\n(Either form is right: a Σm function can also be written as AND of its maxterm outputs, and a ΠM function as NAND of its minterm outputs; pick the one with fewer gate inputs.)" : ''}`,
        dg: [chip, circ],
      };
    },
  });

  // ---------- BCD adder ----------
  K.add('u2-bcdadd', {
    unit: 2, sec: 'Adders', title: 'BCD addition with 0110 correction (IC 7483 BCD adder)',
    gen: () => {
      if (Math.random() < 0.65) {
        const kase = pick([1, 2, 2, 3, 3]);
        let a, b;
        do { a = rnd(0, 9); b = rnd(0, 9); } while (!(kase === 1 ? a + b <= 9 && a + b >= 2 : kase === 2 ? a + b >= 10 && a + b <= 15 : a + b >= 16));
        const s = a + b, c = s > 15 ? 1 : 0, S = s & 15;
        const Yd = S >= 10 ? 1 : 0, Yp = c || Yd ? 1 : 0;
        const S3 = (S >> 3) & 1, S2 = (S >> 2) & 1, S1 = (S >> 1) & 1;
        const out2 = Yp ? (S + 6) & 15 : S;
        const fin = `000${Yp} ${bin(out2, 4)}`;
        const sol = 'Adder-1 (IC 7483) adds the two BCD digits in binary:\n\n' +
          code(`   ${bin(a, 4)}   (${a})\n + ${bin(b, 4)}   (${b})\n ------\n ${c} ${bin(S, 4)}   Cout = ${c}, S3S2S1S0 = ${bin(S, 4)}`) + '\n\n' +
          `Correction signal **Y' = Cout + S3S2 + S3S1 = ${c} + ${S3}·${S2} + ${S3}·${S1} = ${Yp}** → ` +
          (kase === 1 ? 'sum ≤ 9 and no carry (Case 1): no correction, adder-2 adds 0000.' : kase === 2 ? 'sum is 1010–1111, invalid BCD (Case 2): add 0110.' : 'carry = 1 although S ≤ 9 (Case 3): add 0110.') + '\n\n' +
          (Yp ? code(`   ${bin(S, 4)}\n + 0110\n ------\n ${S + 6 > 15 ? 1 : ' '} ${bin(out2, 4)}   (adder-2 carry is not used; the output carry is Y')`) + '\n\n' : '') +
          `Output carry = Y' = ${Yp}, BCD digit = ${bin(out2, 4)} → **${fin} = (${a + b})BCD**.`;
        return {
          q: `Add the BCD digits **${bin(a, 4)} + ${bin(b, 4)}** (${a} + ${b}) as the two-IC 7483 BCD adder does.`,
          fields: [binField('Adder-1 output Cout S3S2S1S0', `${c}${bin(S, 4)}`, { ph: '5 bits' }), selField("Correction Y'", ['0', '1'], String(Yp), { small: true }), binField('Final BCD result (8 bits)', fin, { ph: 'e.g. 0001 0110' })],
          sol,
        };
      }
      const x = rnd(12, 89), y = rnd(12, 89);
      const r = L.bcdAdd(x, y);
      const corr = r.rows.filter((s) => s.includes('0110')).length;
      return {
        q: `Add **${x} + ${y}** in BCD, showing the correction of each decade.`,
        fields: [binField('Result in BCD', r.out, { ph: 'groups of 4 bits' }), intField('Number of decades corrected with + 0110', corr, { small: true })],
        sol: `${x} = ${L.toBCD(x)}, ${y} = ${L.toBCD(y)}. Add decade by decade from the units; if a 4-bit sum exceeds 9 or produces a carry, add 0110 and pass carry 1 to the next decade.\n\n` +
          code(r.rows.map((s, i) => `${i === 0 ? 'units' : i === 1 ? 'tens ' : 'hund '}: ${s}`).join('\n')) + `\n\n**${x} + ${y} = ${r.dec} = ${r.out} (BCD)**`,
      };
    },
  });

  // ---------- BCD subtraction (9's complement) ----------
  K.add('u2-bcdsub', {
    unit: 2, sec: 'Adders', title: "BCD subtraction B − A using 9's complement",
    gen: () => {
      let A, B;
      do { A = rnd(0, 9); B = rnd(0, 9); } while (A === B);
      const nc = 9 - A, s = B + nc;
      const carry = s > 9 ? 1 : 0;
      const dig = carry ? s - 10 : s;
      const res = B - A;
      const sol = `9's complement of A = 9 − ${A} = **${nc} = ${bin(nc, 4)}**.\n\nBCD adder: B + 9's complement of A:\n\n` +
        code(`   ${bin(B, 4)}   (${B})\n + ${bin(nc, 4)}   (${nc})\n ------\n ${s > 15 ? '1 ' + bin(s & 15, 4) : '  ' + bin(s, 4)}   (${s})${s > 9 ? `  > 9 → + 0110 → carry 1, digit ${bin(dig, 4)}` : '  ≤ 9, carry 0'}`) + '\n\n' +
        (carry
          ? `Carry = 1 → end-around carry: ${bin(dig, 4)} + 0001 = **${bin(dig + 1, 4)}**; result is **positive: B − A = +${res}**.`
          : `Carry = 0 → take the 9's complement of ${bin(s, 4)} (${s}): 9 − ${s} = **${bin(9 - s, 4)}**; result is **negative: B − A = −${9 - s}**.`) +
        `\n\nBorrow = complement of the carry = **${1 - carry}**.`;
      return {
        q: `Using BCD arithmetic with 9's complement, find **B − A for B = ${B} (${bin(B, 4)}), A = ${A} (${bin(A, 4)})**.`,
        fields: [binField("9's complement of A (4 bits)", bin(nc, 4)), selField('Carry out of the BCD adder', ['0', '1'], String(carry), { small: true }), intField('B − A (signed decimal)', res), selField('Borrow output', ['0', '1'], String(1 - carry), { small: true })],
        sol,
      };
    },
  });

  // ---------- code converters ----------
  K.add('u2-code', {
    unit: 2, sec: 'Code converters', title: 'Binary ↔ Gray, BCD ↔ Excess-3 conversion',
    gen: () => {
      const mode = pick(['b2g', 'g2b', 'b2x', 'x2b']);
      if (mode === 'b2g' || mode === 'g2b') {
        const w = pick([4, 4, 5]);
        const v = bin(rnd(1, (1 << w) - 1), w);
        const r = mode === 'b2g' ? L.binToGray(v) : L.grayToBin(v);
        const out = r.out;
        const idx = (i) => w - 1 - i;
        const steps = mode === 'b2g'
          ? [`G${w - 1} = B${w - 1} = ${v[0]}`, ...range(w - 1).map((i) => `G${idx(i + 1)} = B${idx(i)} ⊕ B${idx(i + 1)} = ${v[i]} ⊕ ${v[i + 1]} = ${out[i + 1]}`)]
          : [`B${w - 1} = G${w - 1} = ${v[0]}`, ...range(w - 1).map((i) => `B${idx(i + 1)} = B${idx(i)} ⊕ G${idx(i + 1)} = ${out[i]} ⊕ ${v[i + 1]} = ${out[i + 1]}`)];
        return {
          q: mode === 'b2g' ? `Convert the binary number **${v}** to Gray code.` : `Convert the Gray code **${v}** to binary.`,
          fields: [binField(mode === 'b2g' ? 'Gray code' : 'Binary', out, { ph: `${w} bits` })],
          sol: (mode === 'b2g'
            ? 'MSB of Gray = MSB of binary; each other Gray bit = XOR of the binary bit at that position and the next higher binary bit.'
            : 'MSB of binary = MSB of Gray; each other binary bit = XOR of the previous (higher) binary bit already found and the Gray bit at that position.') +
            '\n\n' + code(steps.join('\n')) + `\n\n**${mode === 'b2g' ? 'Gray' : 'Binary'} = ${out}**`,
        };
      }
      const d = String(pick([rnd(0, 9), rnd(10, 99), rnd(10, 99)]));
      const bcd = L.toBCD(d), xs = L.toXS3(d);
      const per = d.split('').map((c) => `${c}: ${L.pad((+c).toString(2), 4)} + 0011 = ${L.pad((+c + 3).toString(2), 4)}`);
      return mode === 'b2x'
        ? { q: `Convert the BCD number **${bcd}** to Excess-3 code.`, fields: [binField('Excess-3 code', xs, { ph: 'groups of 4 bits' })], sol: `Excess-3 = BCD + 0011, digit by digit (no carry between digits):\n\n${code(per.join('\n'))}\n\n**XS-3 = ${xs}** (decimal ${d})` }
        : { q: `Convert the Excess-3 code **${xs}** to BCD.`, fields: [binField('BCD', bcd, { ph: 'groups of 4 bits' })], sol: `BCD = Excess-3 − 0011, digit by digit:\n\n${code(d.split('').map((c) => `${L.pad((+c + 3).toString(2), 4)} − 0011 = ${L.pad((+c).toString(2), 4)}  (${c})`).join('\n'))}\n\n**BCD = ${bcd}** (decimal ${d})` };
    },
  });

  // ---------- 4-bit parallel adder ----------
  K.add('u2-padd', {
    unit: 2, sec: 'Adders', title: '4-bit parallel adder: carries and sum',
    gen: () => {
      let a, b;
      do { a = rnd(3, 15); b = rnd(3, 15); } while (!(a & b));
      const A = bin(a, 4), B = bin(b, 4);
      let c = 0;
      const rows = [], cs = [];
      for (let i = 0; i < 4; i++) {
        const ai = (a >> i) & 1, bi = (b >> i) & 1, t = ai + bi + c;
        rows.push([`FA${i}`, ai, bi, c, t & 1, t >> 1]);
        c = t >> 1; cs.push(c);
      }
      const sum = a + b;
      return {
        q: `Add **A = ${A}** and **B = ${B}** using a 4-bit parallel adder (C0 = 0). Give the carries and the result.`,
        fields: [binField('Carries C4 C3 C2 C1', cs.slice().reverse().join(''), { exact: true, ph: '4 bits, C4 first' }), binField('Result Cout S3 S2 S1 S0', bin(sum, 5), { ph: '5 bits' }), intField('Result in decimal', sum, { small: true })],
        sol: 'Each full adder adds Ai, Bi and the carry from the stage to its right: Si = Ai ⊕ Bi ⊕ Ci, Ci+1 = AiBi + BiCi + AiCi.\n\n' +
          tableMd(['Stage', 'Ai', 'Bi', 'Ci (in)', 'Si', 'Ci+1 (out)'], rows) + `\n\nCarries C4C3C2C1 = **${cs.slice().reverse().join('')}**; result Cout S3S2S1S0 = **${bin(sum, 5)} = (${sum})₁₀** (${a} + ${b} = ${sum} ✓)`,
      };
    },
  });
})();
