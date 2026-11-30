/* Unit 3 Lab drills: Sequential Logic Design (flip-flops, counters, FSMs). */
(function () {
  const K = window.LABKIT, L = window.LDCO;
  const { rnd, pick, shuffle, intField, relField, selField, exprField, tableMd, code, fmtN, bin } = K;

  // ---------- flip-flop models ----------
  const FF = {
    SR: { ins: ['S', 'R'], next: ([s, r], q) => (s ? 1 : r ? 0 : q), act: ([s, r]) => (s ? 'set' : r ? 'reset' : 'hold'), eq: "Qₙ₊₁ = S + R'Qₙ (SR = 0)" },
    JK: { ins: ['J', 'K'], next: ([j, k], q) => (j && k ? 1 - q : j ? 1 : k ? 0 : q), act: ([j, k]) => (j && k ? 'toggle' : j ? 'set' : k ? 'reset' : 'hold'), eq: "Qₙ₊₁ = JQₙ' + K'Qₙ" },
    D: { ins: ['D'], next: ([d]) => d, act: ([d]) => (d ? 'set (Q = D = 1)' : 'reset (Q = D = 0)'), eq: 'Qₙ₊₁ = D' },
    T: { ins: ['T'], next: ([t], q) => (t ? 1 - q : q), act: ([t]) => (t ? 'toggle' : 'hold'), eq: 'Qₙ₊₁ = T ⊕ Qₙ' },
  };
  // excitation: key = Qₙ Qₙ₊₁
  const EXC = {
    SR: { '00': '0X', '01': '10', '10': '01', '11': 'X0' },
    JK: { '00': '0X', '01': '1X', '10': 'X1', '11': 'X0' },
    D: { '00': '0', '01': '1', '10': '0', '11': '1' },
    T: { '00': '0', '01': '1', '10': '1', '11': '0' },
  };
  const EXC_MD = tableMd(['Qₙ → Qₙ₊₁', 'S R', 'J K', 'T', 'D'], ['00', '01', '10', '11'].map((t) => [`${t[0]} → ${t[1]}`, EXC.SR[t].split('').join(' '), EXC.JK[t].split('').join(' '), EXC.T[t], EXC.D[t]]));

  // ---------- forgiving fields ----------
  // a bit string typed with or without separators: "1, 0, 1", "101", "1 0 1"
  const bitsField = (label, bits, extra = {}) => ({
    label, ans: bits.join(' '), ph: extra.ph || 'e.g. 1 0 1 1',
    check: (i) => { const t = String(i).replace(/[^01]/g, ''); if (!t) return { ok: false, msg: 'Type 0s and 1s.' }; return t.length === bits.length ? t === bits.join('') : { ok: false, msg: `Expected ${bits.length} bits, got ${t.length}.` }; },
    ...extra,
  });
  // excitation tokens like "1X, X0, 01" or single bits "1 0 1"
  const tokField = (label, toks, extra = {}) => ({
    label, ans: toks.join(', '), ph: extra.ph || (toks[0].length > 1 ? 'e.g. 1X, X0, 01' : 'e.g. 1, 0, 1'),
    check: (i) => {
      const s = String(i).toUpperCase().replace(/D/g, 'X').replace(/[^01X,;\s]/g, '').trim();
      const got = /[,;]/.test(s) ? s.split(/[,;]/).map((x) => x.replace(/\s+/g, '')).filter(Boolean) : toks[0].length > 1 && !/\s/.test(s) ? s.match(new RegExp(`.{1,${toks[0].length}}`, 'g')) || [] : s.split(/\s+/).filter(Boolean);
      if (!got.length) return { ok: false, msg: 'Use 0, 1 and X.' };
      return got.length === toks.length && got.every((g, k) => g === toks[k]);
    },
    ...extra,
  });
  // a set of outputs like "Q3, Q1" or "QB, QC" (any order)
  const outSetField = (label, items, extra = {}) => ({
    label, ans: items.join(', '), ph: extra.ph || 'e.g. Q2, Q1',
    check: (i) => {
      const got = [...String(i).toUpperCase().matchAll(/Q\s*([0-9A-D])/g)].map((m) => 'Q' + m[1]);
      const a = new Set(got);
      return got.length > 0 && got.length === a.size && a.size === items.length && items.every((x) => a.has(x.toUpperCase()));
    },
    ...extra,
  });
  // state names typed with or without separators: "A B C" / "ABC" / "A, B, C"
  const statesField = (label, names, extra = {}) => ({
    label, ans: names.join(' '), ph: 'e.g. A B C A',
    check: (i) => { const t = String(i).toUpperCase().replace(/[^A-D]/g, ''); return t.length > 0 && t === names.join(''); },
    ...extra,
  });

  // ---------- diagram helpers ----------
  const kmapOf = (vars, ones, dcs, terms, caption) => ({ type: 'kmap', n: vars.length, vars, ones, dcs, groups: (terms || []).map((t) => ({ cells: t.cells, label: t.text })), caption });
  const waveOf = (perPulse, first) => [first ?? perPulse[0], ...perPulse.flatMap((v, k) => [v, perPulse[k + 1] ?? v])].join('');

  // ================================================================
  K.add('u3-ffnext', {
    unit: 3, sec: 'Flip-flops', title: 'Next state over several clock pulses (SR / JK / D / T)',
    gen: () => {
      const type = pick(['SR', 'JK', 'JK', 'D', 'T', 'T']);
      const f = FF[type];
      const P = rnd(5, 7);
      let q = rnd(0, 1);
      const q0 = q;
      const ins = [];
      for (let k = 0; k < P; k++) {
        let v;
        do v = f.ins.map(() => rnd(0, 1)); while (type === 'SR' && v[0] && v[1]);
        ins.push(v);
      }
      if (type === 'JK' && !ins.some((v) => v[0] && v[1])) ins[rnd(0, P - 1)] = [1, 1];
      const rows = [], qs = [];
      ins.forEach((v, k) => { const n = f.next(v, q); rows.push([k + 1, ...v, f.act(v), q, `**${n}**`]); qs.push(n); q = n; });
      const insTxt = ins.map((v) => (v.length > 1 ? `(${v.join(',')})` : v[0])).join(', ');
      const sig = [{ name: 'CLK', wave: '10'.repeat(P) + '1' }];
      f.ins.forEach((nm, j) => { const pp = ins.map((v) => v[j]); sig.push({ name: nm, wave: pp.flatMap((x) => [x, x]).join('') + pp[P - 1] }); });
      sig.push({ name: 'Q', wave: waveOf(qs, q0), hl: true });
      return {
        q: `A negative-edge **${type} flip-flop** starts with **Q = ${q0}**. The input${f.ins.length > 1 ? 's (' + f.ins.join(', ') + ')' : ' ' + f.ins[0]} applied during clock pulses 1 to ${P} ${f.ins.length > 1 ? 'are' : 'is'} **${insTxt}**. Write Q after each pulse.`,
        fields: [bitsField(`Q after pulses 1 to ${P}`, qs.map(String))],
        sol: `Characteristic equation **${f.eq}**${type === 'JK' ? ' (00 hold, 01 reset, 10 set, 11 toggle)' : type === 'SR' ? ' (00 hold, 01 reset, 10 set; 11 never applied)' : ''}. Apply it at every falling edge, using the Q left by the previous pulse:\n\n` +
          tableMd(['Pulse', ...f.ins, 'Action', 'Qₙ', 'Qₙ₊₁'], rows) + `\n\nQ after pulses 1-${P}: **${qs.join(', ')}**.`,
        dg: [{ type: 'timing', step: 24, signals: sig, caption: 'Q changes only at the falling clock edges' }],
      };
    },
  });

  // ================================================================
  K.add('u3-excite', {
    unit: 3, sec: 'Flip-flops', title: 'Excitation table lookup (inputs for each transition)',
    gen: () => {
      if (Math.random() < 0.45) {
        const t = pick(['00', '01', '10', '11']);
        const tr = `${t[0]} → ${t[1]}`;
        return {
          q: `A flip-flop must go from **Qₙ = ${t[0]}** to **Qₙ₊₁ = ${t[1]}** at the next clock. What inputs are needed for each type? (Use X for don't care.)`,
          fields: [tokField('S R', [EXC.SR[t]], { ph: 'e.g. 0X' }), tokField('J K', [EXC.JK[t]], { ph: 'e.g. 1X' }), tokField('T', [EXC.T[t]], { ph: '0 or 1' }), tokField('D', [EXC.D[t]], { ph: '0 or 1' })],
          sol: `Transition **${tr}**. Check every input combination that produces it in the truth table; an input that may be either value is X.\n\n` +
            `- **SR = ${EXC.SR[t]}**, **JK = ${EXC.JK[t]}**, **T = ${EXC.T[t]}** (T = Qₙ ⊕ Qₙ₊₁), **D = ${EXC.D[t]}** (D = Qₙ₊₁).\n\n` + EXC_MD,
        };
      }
      const type = pick(['SR', 'JK', 'JK', 'T', 'D']);
      const len = rnd(5, 7);
      const qs = [rnd(0, 1)];
      for (let k = 1; k < len; k++) qs.push(rnd(0, 1));
      if (new Set(qs).size === 1) qs[rnd(1, len - 1)] = 1 - qs[0];
      const toks = [], rows = [];
      for (let k = 0; k + 1 < len; k++) { const t = `${qs[k]}${qs[k + 1]}`; toks.push(EXC[type][t]); rows.push([k + 1, `${qs[k]} → ${qs[k + 1]}`, EXC[type][t].split('').join(' ')]); }
      return {
        q: `The output of a **${type} flip-flop** must follow the sequence **Q = ${qs.join(' → ')}** on successive clock pulses. Give the input${FF[type].ins.length > 1 ? 's ' + FF[type].ins.join('') + ' (as pairs like 1X)' : ' ' + FF[type].ins[0]} for each of the ${len - 1} transitions. (X = don't care)`,
        fields: [tokField(`${FF[type].ins.join('')} for each transition`, toks)],
        sol: `Use the **${type} excitation table** for each Qₙ → Qₙ₊₁:\n\n` + tableMd(['Clock', 'Qₙ → Qₙ₊₁', FF[type].ins.join(' ')], rows) + `\n\nAnswer: **${toks.join(', ')}**\n\nFull excitation table:\n\n` + EXC_MD,
      };
    },
  });

  // ================================================================
  const CONV_PAIRS = [];
  for (const a of ['SR', 'JK', 'D', 'T']) for (const b of ['SR', 'JK', 'D', 'T']) if (a !== b) CONV_PAIRS.push([a, b]);
  K.add('u3-ffconv', {
    unit: 3, sec: 'Flip-flops', title: 'Flip-flop conversion (logic at the given FF\'s inputs)',
    gen: () => {
      const [req, giv] = pick([...CONV_PAIRS, ['JK', 'SR'], ['T', 'JK'], ['D', 'SR'], ['D', 'JK']]);
      const R = FF[req], G = FF[giv];
      const vars = [...R.ins, 'Q'], n = vars.length;
      const ones = G.ins.map(() => []), dcs = G.ins.map(() => []);
      const rows = [];
      for (let m = 0; m < 1 << n; m++) {
        const bits = vars.map((_, k) => (m >> (n - 1 - k)) & 1);
        const inp = bits.slice(0, -1), q = bits[n - 1];
        if (req === 'SR' && inp[0] && inp[1]) { G.ins.forEach((_, j) => dcs[j].push(m)); rows.push([...bits, 'X (invalid)', ...G.ins.map(() => 'X')]); continue; }
        const qn = R.next(inp, q);
        const e = EXC[giv][`${q}${qn}`];
        G.ins.forEach((_, j) => { if (e[j] === '1') ones[j].push(m); else if (e[j] === 'X') dcs[j].push(m); });
        rows.push([...bits, qn, ...e.split('')]);
      }
      const mins = G.ins.map((_, j) => L.minSOP(n, ones[j], dcs[j], vars));
      const xorNote = (j) => (n === 2 && ones[j].join() === '1,2' && !dcs[j].length ? ` = ${vars[0]} ⊕ Q` : n === 2 && ones[j].join() === '0,3' && !dcs[j].length ? ` = (${vars[0]} ⊕ Q)'` : '');
      return {
        q: `Convert a **${giv} flip-flop** into a **${req} flip-flop**: find the minimal SOP expression${G.ins.length > 1 ? 's' : ''} for the input${G.ins.length > 1 ? 's' : ''} **${G.ins.join(', ')}** of the ${giv} flip-flop in terms of **${vars.join(', ')}** (Q = present state, use ' for complement).`,
        fields: G.ins.map((nm, j) => exprField(`${nm} =`, n, ones[j], dcs[j], 'SOP', vars, { ph: `e.g. ${vars[0]}Q' + ${vars[0]}'Q` })),
        sol: `1. Characteristic table of the **required ${req}** flip-flop (${vars.join(', ')} → Qₙ₊₁).\n2. For each row, the **${giv} excitation** for Qₙ → Qₙ₊₁ gives ${G.ins.join(', ')}${req === 'SR' ? ' (S = R = 1 is invalid, so those rows are don\'t-cares)' : ''}.\n\n` +
          tableMd([...R.ins, 'Qₙ', 'Qₙ₊₁', ...G.ins], rows) +
          `\n\n3. K-maps (minterms in the order ${vars.join(' ')}):\n\n` +
          G.ins.map((nm, j) => `- ${nm} = Σm(${ones[j].join(', ') || '–'})${dcs[j].length ? ` + d(${dcs[j].join(', ')})` : ''} ⇒ **${nm} = ${mins[j].expr}${xorNote(j)}**`).join('\n') +
          `\n\n4. Draw the conversion logic for ${G.ins.join(' and ')} in front of the ${giv} flip-flop, feeding Q (and Q') back.\n\nExcitation tables used:\n\n` + EXC_MD,
        dg: [{ type: 'row', items: G.ins.map((nm, j) => kmapOf(vars, ones[j], dcs[j], mins[j].terms, `${nm} = ${mins[j].expr}`)) }],
      };
    },
  });

  // ================================================================
  const qName = (k) => 'Q' + k;
  const QL = ['QA', 'QB', 'QC', 'QD'];
  const bcdOnes = (d) => [3, 2, 1, 0].filter((b) => (d >> b) & 1).map((b) => QL[b]);
  K.add('u3-modn', {
    unit: 3, sec: 'Counters', title: 'MOD-N counter design (flip-flops, reset logic, 7490)',
    gen: () => {
      const mode = pick(['ripple', 'ripple', '7490a', '7490b']);
      if (mode === 'ripple') {
        let N; do N = rnd(3, 31); while ((N & (N - 1)) === 0);
        const n = Math.ceil(Math.log2(N));
        const hi = [];
        for (let b = n - 1; b >= 0; b--) if ((N >> b) & 1) hi.push(qName(b));
        const f = pick([60, 120, 240, 480, 600, 960, 1200, 1440]);
        return {
          q: `Design a **MOD-${N} asynchronous (ripple) up counter** with JK flip-flops (outputs Q${n - 1} … Q0, Q0 = LSB) and a NAND gate driving the active-low CLEAR. The clock is **${f} kHz**.`,
          fields: [intField('Number of flip-flops', n), intField('Number of unused states', 2 ** n - N), outSetField('Inputs of the reset NAND gate', hi), relField('Frequency of the MSB output (kHz)', f / N)],
          sol: `**Flip-flops**: smallest n with N ≤ 2ⁿ: ${N} ≤ 2^${n} = ${2 ** n} (and ${N} > ${2 ** (n - 1)}) ⇒ **n = ${n}**.\n\n**Unused states** = 2ⁿ − N = ${2 ** n} − ${N} = **${2 ** n - N}** (${N} to ${2 ** n - 1}).\n\n` +
            `**Reset logic**: the counter must clear as soon as it reaches **${N} = ${bin(N, n)}**. The outputs that are 1 in ${bin(N, n)} are **${hi.join(', ')}**, so CLR' = NAND(${hi.join(', ')}). No earlier count has all of these bits 1 (any such number is ≥ ${N}), so the reset fires exactly at ${N}, which lasts only momentarily.\n\n` +
            `**Frequency**: the counter completes one cycle every ${N} clock pulses, so the MSB has frequency f/N = ${f}/${N} = **${fmtN(f / N, 3)} kHz** (not a 50 % duty cycle).`,
          dg: [{ type: 'circuit', caption: `Reset logic of the MOD-${N} ripple counter`, gates: [{ id: 'n', type: 'nand', in: hi, out: "CLR' to all flip-flops" }] }],
        };
      }
      if (mode === '7490a') {
        const N = pick([3, 4, 6, 7, 8, 9]);
        const hi = bcdOnes(N);
        const and = hi.length > 2;
        return {
          q: `Design a **MOD-${N} counter using one IC 7490** (connected as a decade counter, QA → CLK B). Which outputs must drive the **R0** reset inputs, and is an extra AND gate needed?`,
          fields: [outSetField('Outputs used for reset', hi, { ph: 'e.g. QB, QC' }), selField('Extra AND gate needed?', ['yes', 'no'], and ? 'yes' : 'no')],
          sol: `Connect the 7490 as MOD-10 (clock at CLK A, **QA → CLK B**), R9(1), R9(2) grounded. The count must reset when it reaches **${N} = ${bin(N, 4)}** (QD QC QB QA).\n\n` +
            `Outputs that are 1: **${hi.join(', ')}**. ` +
            (hi.length === 1 ? `Only one output, so connect **${hi[0]} to both R0(1) and R0(2)**; no gate needed.` : hi.length === 2 ? `Two outputs and two R0 inputs: **${hi[0]} → R0(1), ${hi[1]} → R0(2)**; no gate needed (the R0 inputs are internally ANDed).` : `Three outputs but only two R0 inputs: use an **AND gate**, e.g. AND(${hi[1]}, ${hi[2]}) → R0(1) and ${hi[0]} → R0(2).`) +
            `\n\nAs soon as the count becomes ${N} both R0 inputs are high, the counter resets to 0000, so it counts 0 to ${N - 1}: **MOD-${N}**.`,
        };
      }
      let N; do N = rnd(11, 99); while (N % 10 === 0);
      const t = Math.floor(N / 10), u = N % 10;
      const th = bcdOnes(t), uh = bcdOnes(u);
      return {
        q: `Design a **MOD-${N} counter using IC 7490s**. Give the number of ICs, the output of the units IC that clocks the tens IC, and the outputs of each IC that feed the reset AND gate.`,
        fields: [intField('Number of 7490 ICs', 2), selField('Units output that drives CLK A of the tens IC', ['QA', 'QB', 'QC', 'QD'], 'QD'), outSetField('Tens-IC outputs into the AND gate', th, { ph: 'e.g. QD, QA' }), outSetField('Units-IC outputs into the AND gate', uh, { ph: 'e.g. QC, QB' })],
        sol: `${N} > 10, so **two decade counters** are cascaded, both in MOD-10 mode (QA → CLK B): IC-1 counts units, IC-2 counts tens. **QD of the units IC drives CLK A of the tens IC** (QD falls 1 → 0 when the units go 9 → 0).\n\n` +
          tableMd(['', `Tens = ${t}`, `Units = ${u}`], [['BCD QD QC QB QA', bin(t, 4), bin(u, 4)], ['Outputs that are 1', th.join(', ') + ' (tens)', uh.join(', ') + ' (units)']]) +
          `\n\nAn AND gate of **${[...th.map((x) => x + '(tens)'), ...uh.map((x) => x + '(units)')].join(', ')}** drives R0(1), R0(2) of **both** ICs; R9 pins grounded. It counts 00 to ${N - 1} and resets at ${N}: **MOD-${N}**.`,
        dg: [{ type: 'circuit', caption: `Reset AND gate for MOD-${N} (${N} = ${bin(t, 4)} ${bin(u, 4)})`, gates: [{ id: 'a', type: 'and', in: [...th.map((x) => x + ' (tens)'), ...uh.map((x) => x + ' (units)')], out: 'R0(1), R0(2) of both ICs' }] }],
      };
    },
  });

  // ================================================================
  K.add('u3-ripple', {
    unit: 3, sec: 'Counters', title: 'Ripple counter timing: output frequency, delay, fmax',
    gen: () => {
      const n = rnd(3, 8), tpd = pick([5, 8, 10, 12, 15, 20, 25, 30, 40, 50]), tg = pick([5, 8, 10, 12, 15, 20]);
      const k = rnd(1, n - 1);
      const f = pick([64, 100, 128, 256, 500, 512, 1000, 1024, 2000, 4096]);
      const tot = n * tpd, fr = 1000 / tot, fs = 1000 / (tpd + tg), fo = f / 2 ** (k + 1);
      return {
        q: `A **${n}-bit ripple (asynchronous) up counter** is built from flip-flops with **tpd = ${tpd} ns** and is clocked at **${f} kHz**. Find the frequency at output **Q${k}** (Q0 = LSB), the worst-case total ripple delay, the maximum clock frequency, and the maximum clock frequency of a **synchronous** counter built from the same flip-flops plus AND gates with delay **${tg} ns**.`,
        fields: [relField(`Frequency at Q${k} (kHz)`, fo), intField('Total ripple delay (ns)', tot), relField('fmax of the ripple counter (MHz)', fr), relField('fmax of the synchronous counter (MHz)', fs)],
        sol: code(`Each stage divides by 2:  Q${k} = f / 2^${k + 1} = ${f} / ${2 ** (k + 1)} = ${fmtN(fo, 4)} kHz\n\nRipple delay is cumulative:  n·tpd = ${n} × ${tpd} = ${tot} ns\nfmax (ripple) = 1 / (n·tpd) = 1 / ${tot} ns = ${fmtN(fr, 4)} MHz\n\nSynchronous: all FFs share the clock, delay = tpd + tgate\nfmax (sync)  = 1 / (${tpd} + ${tg}) ns = 1 / ${tpd + tg} ns = ${fmtN(fs, 4)} MHz`) +
          `\n\n(1 / 1 ns = 1000 MHz.) The synchronous counter is faster because its delay does not grow with the number of bits.`,
      };
    },
  });

  // ================================================================
  K.add('u3-count', {
    unit: 3, sec: 'Counters', title: 'Count sequence: state after k clock pulses (up / down / MOD-N)',
    gen: () => {
      const n = pick([3, 4, 4]);
      const mode = pick(['up', 'down', 'mod']);
      let M = 2 ** n;
      if (mode === 'mod') { do M = rnd(5, 2 ** n - 1); while ((M & (M - 1)) === 0); }
      const s0 = rnd(0, M - 1), k = rnd(5, 18);
      const seq = [s0];
      for (let i = 0; i < k; i++) seq.push(mode === 'down' ? (seq[i] + M - 1) % M : (seq[i] + 1) % M);
      const fin = seq[k];
      const desc = mode === 'up' ? `${n}-bit ripple **UP** counter` : mode === 'down' ? `${n}-bit ripple **DOWN** counter (Q' of each stage clocks the next)` : `**MOD-${M}** ripple up counter (${n} flip-flops, reset at ${M} = ${bin(M, n)})`;
      const rows = seq.map((v, i) => [i === 0 ? 'start' : i, bin(v, n), v]);
      return {
        q: `A ${desc} is in state **${bin(s0, n)}** (Q${n - 1}…Q0). What is its state after **${k}** clock pulses?`,
        fields: [K.binField('State after k pulses (binary)', bin(fin, n)), intField('Decimal value', fin)],
        sol: `The counter has **${M} states** and ${mode === 'down' ? 'counts down' : 'counts up'}${mode === 'mod' ? ` from 0 to ${M - 1} (state ${M} clears it to 0 at once)` : ''}, so after k pulses the count is (${s0} ${mode === 'down' ? '−' : '+'} ${k}) mod ${M} = **${fin}** = **${bin(fin, n)}**.\n\n` + tableMd(['Pulse', `Q${n - 1}…Q0`, 'Count'], rows),
      };
    },
  });

  // ================================================================
  const FSM_POS = {
    3: [[80, 90], [270, 90], [175, 220]],
    4: [[80, 80], [290, 80], [290, 240], [80, 240]],
  };
  const LOOP = { 3: ['w', 'e', 's'], 4: ['w', 'e', 'e', 'w'] };
  K.add('u3-fsmout', {
    unit: 3, sec: 'Finite state machines', title: 'Mealy / Moore: state and output sequence from a state table',
    gen: () => {
      const moore = Math.random() < 0.4;
      const m = pick([3, 4]);
      const S = 'ABCD'.slice(0, m).split('');
      let tab, mo, xs, path, outs;
      for (;;) {
        tab = S.map(() => [pick(S), pick(S)]);
        const mealyOut = S.map(() => [rnd(0, 1), rnd(0, 1)]);
        mo = moore ? S.map(() => rnd(0, 1)) : mealyOut;
        const len = rnd(6, 8);
        xs = Array.from({ length: len }, () => rnd(0, 1));
        let st = 0; path = []; outs = [];
        for (const x of xs) {
          const nx = S.indexOf(tab[st][x]);
          outs.push(moore ? mo[nx] : mo[st][x]);
          st = nx; path.push(S[st]);
        }
        const reach = new Set(path);
        if (reach.size >= Math.min(3, m) && new Set(outs).size === 2 && tab.some((r, i) => r[0] !== S[i] || r[1] !== S[i])) break;
      }
      const head = moore ? ['PS', 'NS (X = 0)', 'NS (X = 1)', 'Output Y'] : ['PS', 'X = 0: NS, Y', 'X = 1: NS, Y'];
      const tbl = tableMd(head, S.map((s, i) => (moore ? [s, tab[i][0], tab[i][1], mo[i]] : [s, `${tab[i][0]}, ${mo[i][0]}`, `${tab[i][1]}, ${mo[i][1]}`])));
      let st = 0;
      const rows = xs.map((x, k) => { const ps = S[st], ns = tab[st][x]; st = S.indexOf(ns); return [k + 1, ps, x, ns, `**${outs[k]}**`]; });
      // state diagram
      const pos = FSM_POS[m];
      const edges = [];
      S.forEach((s, i) => {
        const tgt = {};
        [0, 1].forEach((x) => { const t = tab[i][x]; (tgt[t] = tgt[t] || []).push(moore ? `${x}` : `${x}/${mo[i][x]}`); });
        Object.entries(tgt).forEach(([t, labs]) => edges.push(t === s ? { from: s, to: s, label: labs.join(', '), loop: LOOP[m][i] } : { from: s, to: t, label: labs.join(', ') }));
      });
      const dg = { type: 'fsm', w: m === 3 ? 370 : 390, h: m === 3 ? 300 : 330, start: 'A', caption: moore ? 'Moore diagram: output under the state name' : 'Mealy diagram: arcs labelled input/output', states: S.map((s, i) => ({ id: s, x: pos[i][0], y: pos[i][1], sub: moore ? String(mo[i]) : undefined })), edges };
      return {
        q: `A **${moore ? 'Moore' : 'Mealy'} machine** has the state table below and starts in state **A**. For the input sequence **X = ${xs.join(' ')}**, write the state after each clock and the output sequence${moore ? ' (Moore: the output of the state entered after each clock)' : ' (Mealy: the output produced with each input bit)'}.\n\n${tbl}`,
        fields: [statesField('States after each clock', path), bitsField('Output sequence Y', outs.map(String))],
        sol: `For each bit take the row of the present state and the column of the input: it gives the next state${moore ? '; the output is the output written for that next state' : ' and the output for this bit'}.\n\n` + tableMd(['Clock', 'PS', 'X', 'NS', 'Y'], rows) +
          `\n\nStates: **A → ${path.join(' → ')}**; output **Y = ${outs.join(' ')}**.`,
        dg: [dg],
      };
    },
  });

  // ================================================================
  K.add('u3-seqdet', {
    unit: 3, sec: 'Finite state machines', title: 'Sequence detector: states, flip-flops and output string',
    gen: () => {
      const n = pick([3, 3, 4, 4, 5]);
      let pat;
      do pat = Array.from({ length: n }, () => rnd(0, 1)); while (new Set(pat).size === 1);
      const overlap = Math.random() < 0.55, moore = Math.random() < 0.4;
      const len = rnd(12, 15);
      let xs, ys;
      for (;;) {
        xs = Array.from({ length: len }, () => rnd(0, 1));
        const p = rnd(0, len - n);
        pat.forEach((b, i) => { xs[p + i] = b; });
        ys = []; let last = -1;
        for (let i = 0; i < len; i++) {
          const hit = i >= n - 1 && pat.every((b, j) => xs[i - n + 1 + j] === b) && (overlap || i - n + 1 > last);
          ys.push(hit ? 1 : 0); if (hit) last = i;
        }
        const ovl = ys.some((y, i) => y && i >= n && ys.slice(Math.max(0, i - n + 1), i).some(Boolean));
        if (ys.filter(Boolean).length >= 1 && (!overlap || Math.random() < 0.5 || ovl)) break;
      }
      const states = moore ? n + 1 : n, ffs = Math.ceil(Math.log2(states));
      const P = pat.join('');
      const prefixes = Array.from({ length: n }, (_, k) => (k ? P.slice(0, k) : '–'));
      const stList = (moore ? [...prefixes, P] : prefixes).map((p, k) => `S${k} = "${p}"`).join(', ');
      const pos = ys.map((y, i) => (y ? i + 1 : 0)).filter(Boolean);
      return {
        q: `A **${moore ? 'Moore' : 'Mealy'}**, **${overlap ? 'overlapping' : 'non-overlapping'}** sequence detector outputs Y = 1 when it detects **${P}**. Find the minimum number of states, the number of flip-flops, and the output for the input **X = ${xs.join(' ')}** (one output per input bit${moore ? ', i.e. the output of the state entered' : ''}).`,
        fields: [intField('Number of states', states), intField('Number of flip-flops', ffs), bitsField('Output Y', ys.map(String))],
        sol: `**States**: one per prefix of ${P} already received${moore ? ' plus a state for the complete pattern (the Moore output lives in the state)' : ''}: ${stList} ⇒ **${states} states** (${moore ? 'Moore n + 1' : 'Mealy n'} for an n = ${n}-bit pattern).\n\n**Flip-flops**: ${states} ≤ 2^${ffs} ⇒ **${ffs}**.\n\n**Output**: Y = 1 at the bit that completes ${P}${overlap ? '; the matched bits may be reused (overlapping)' : '; after a detection the detector starts afresh, so those bits cannot be reused'}.\n\n` +
          code(`Bit : ${xs.map((_, i) => String(i + 1).padStart(2)).join(' ')}\nX   : ${xs.map((x) => String(x).padStart(2)).join(' ')}\nY   : ${ys.map((y) => String(y).padStart(2)).join(' ')}`) +
          `\n\nDetections at bit${pos.length > 1 ? 's' : ''} **${pos.join(', ')}**.`,
      };
    },
  });

  // ================================================================
  const QV = ['Q2', 'Q1', 'Q0'];
  K.add('u3-syncex', {
    unit: 3, sec: 'Counters', title: 'Synchronous counter design: excitation and minimal FF input equations',
    gen: () => {
      const type = pick(['D', 'T', 'JK', 'JK']);
      let seq;
      for (;;) {
        const len = rnd(4, 7);
        seq = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, len);
        if (Math.random() < 0.3) seq = [0, 1, 2, 3, 4, 5, 6, 7].filter((v) => v < len).reverse();
        if (new Set(seq.map((v) => v >> 2)).size === 2 && new Set(seq.map((v) => v & 1)).size === 2) break;
      }
      const nxt = {};
      seq.forEach((v, i) => { nxt[v] = seq[(i + 1) % seq.length]; });
      const unused = [0, 1, 2, 3, 4, 5, 6, 7].filter((v) => !(v in nxt));
      // excitation per bit (b = 2, 1, 0) and per input
      const insOf = FF[type].ins;
      const fn = {}; // name -> {ones, dcs}
      [2, 1, 0].forEach((b) => insOf.forEach((nm, j) => {
        const key = nm + b, ones = [], dcs = [...unused];
        seq.forEach((v) => { const e = EXC[type][`${(v >> b) & 1}${(nxt[v] >> b) & 1}`][j]; if (e === '1') ones.push(v); else if (e === 'X') dcs.push(v); });
        fn[key] = { ones: ones.sort((a, c) => a - c), dcs: dcs.sort((a, c) => a - c) };
      }));
      const names = Object.keys(fn);
      const nonConst = names.filter((k) => { const t = L.minSOP(3, fn[k].ones, fn[k].dcs, QV).expr; return t !== '0' && t !== '1'; });
      let ask;
      if (type === 'JK') { const bs = [2, 1, 0].filter((x) => nonConst.includes('J' + x) || nonConst.includes('K' + x)); const b = bs.length ? pick(bs) : 0; ask = ['J' + b, 'K' + b]; }
      else ask = shuffle(nonConst.length >= 2 ? nonConst : names).slice(0, 2).sort().reverse();
      const row = pick(seq);
      const rowToks = [2, 1, 0].map((b) => EXC[type][`${(row >> b) & 1}${(nxt[row] >> b) & 1}`]);
      const mins = ask.map((k) => L.minSOP(3, fn[k].ones, fn[k].dcs, QV));
      const head = ['Q2 Q1 Q0', 'Q2⁺ Q1⁺ Q0⁺', ...[2, 1, 0].map((b) => insOf.map((nm) => nm + b).join(' '))];
      const rows = [...seq].sort((a, c) => a - c).map((v) => [bin(v, 3).split('').join(' '), bin(nxt[v], 3).split('').join(' '), ...[2, 1, 0].map((b) => EXC[type][`${(v >> b) & 1}${(nxt[v] >> b) & 1}`].split('').join(' '))]);
      unused.forEach((v) => rows.push([bin(v, 3).split('').join(' '), 'unused', ...[2, 1, 0].map(() => insOf.map(() => 'X').join(' '))]));
      rows.sort((a, c) => parseInt(a[0].replace(/\s/g, ''), 2) - parseInt(c[0].replace(/\s/g, ''), 2));
      return {
        q: `Design a synchronous counter with **${type} flip-flops** (Q2 Q1 Q0) for the sequence **${seq.join(' → ')} → ${seq[0]}**${unused.length ? ` (unused states ${unused.join(', ')} are don't-cares)` : ''}. Give (a) the flip-flop inputs ${[2, 1, 0].map((b) => insOf.map((nm) => nm + b).join('')).join(', ')} for present state **${bin(row, 3)}**, and (b) the minimal SOP for **${ask.join('** and **')}**.`,
        fields: [tokField(`Inputs for PS ${bin(row, 3)} (${[2, 1, 0].map((b) => insOf.map((nm) => nm + b).join('')).join(', ')})`, rowToks), ...ask.map((k) => exprField(`${k} =`, 3, fn[k].ones, fn[k].dcs, 'SOP', QV, { ph: "e.g. Q2'Q0 + Q1" }))],
        sol: `**State table + ${type} excitation** (${type === 'D' ? 'D = next state' : type === 'T' ? 'T = 1 where the bit changes' : 'JK: 0→0 = 0X, 0→1 = 1X, 1→0 = X1, 1→1 = X0'}; unused states are X):\n\n` + tableMd(head, rows) +
          `\n\n(a) PS ${bin(row, 3)} → NS ${bin(nxt[row], 3)}: **${rowToks.join(', ')}**.\n\n(b) K-maps (rows Q2, columns Q1Q0):\n\n` +
          ask.map((k, i) => `- ${k} = Σm(${fn[k].ones.join(', ') || '–'})${fn[k].dcs.length ? ` + d(${fn[k].dcs.join(', ')})` : ''} ⇒ **${k} = ${mins[i].expr}**`).join('\n'),
        dg: [{ type: 'row', items: ask.map((k, i) => kmapOf(QV, fn[k].ones, fn[k].dcs, mins[i].terms, `${k} = ${mins[i].expr}`)) }],
      };
    },
  });
})();
