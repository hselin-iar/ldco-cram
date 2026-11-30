/* Unit 2: Combinational Logic Design. Source: Unit_2_Combinational_Logic_Design.pdf */
window.CRAM = window.CRAM || [];
(function () {
  const C3 = '```';
  const range = (n) => [...Array(n).keys()];
  const b = (n, w = 4) => n.toString(2).padStart(w, '0');
  const bits = (n, w = 4) => b(n, w).split('');
  const G = (cells, label) => ({ cells, label });
  const V4 = (p) => [p + '3', p + '2', p + '1', p + '0'];
  // K-map with 1s (SOP) or with 0s listed (POS: cells = '0' for zeros, '1' otherwise, 'X' for don't cares)
  const kS = (n, ones, groups, caption, extra = {}) => ({ type: 'kmap', n, ones, groups, caption, ...extra });
  const kP = (n, zeros, dcs, groups, caption, extra = {}) => ({ type: 'kmap', n, cells: range(1 << n).map((m) => (zeros.includes(m) ? '0' : dcs.includes(m) ? 'X' : '1')), groups, caption, ...extra });
  const ones16 = (f) => range(16).filter(f);

  // ---------- code-converter tables (computed, not typed) ----------
  const gray = (x) => x ^ (x >> 1);
  const ungray = (g) => { let x = 0; for (let s = g; s; s >>= 1) x ^= s; return x; };
  const bitOf = (x, i) => (x >> i) & 1;
  const G2 = ones16((m) => bitOf(gray(m), 2)), G1 = ones16((m) => bitOf(gray(m), 1)), G0 = ones16((m) => bitOf(gray(m), 0));
  const B2 = ones16((m) => bitOf(ungray(m), 2)), B1 = ones16((m) => bitOf(ungray(m), 1)), B0 = ones16((m) => bitOf(ungray(m), 0));
  const BCDX = range(6).map((i) => 10 + i); // inputs 10..15 never occur in BCD
  const E = (i) => range(10).filter((d) => bitOf(d + 3, i));
  const XS3X = [0, 1, 2, 13, 14, 15];
  const XB = (i) => range(16).filter((e) => e >= 3 && e <= 12 && bitOf(e - 3, i));
  const twoCol = (h, f) => [h + ' | ' + h, ...range(8).map((i) => f(i) + ' | ' + f(i + 8))].join('\n');
  const b2gTable = twoCol('Dec  B3B2B1B0  G3G2G1G0', (i) => `${String(i).padStart(3)}  ${b(i)}      ${b(gray(i))}    `);
  const g2bTable = twoCol('G3G2G1G0  B3B2B1B0', (i) => `${b(i)}      ${b(ungray(i))}    `);
  const b2xTable = twoCol('Dec  B3B2B1B0  E3E2E1E0', (i) => `${String(i).padStart(3)}  ${b(i)}      ${i <= 9 ? b(i + 3) : 'X X X X '}`);
  const x2bTable = twoCol('E3E2E1E0  B3B2B1B0', (i) => `${b(i)}      ${i >= 3 && i <= 12 ? b(i - 3) + ` (${i - 3})` : 'X X X X '}`);
  const ttMatrix = (cols, rowFn, n, caption) => ({ type: 'matrix', rows: range(n).map(String), cols, cells: range(n).map(rowFn), caption });

  // ---------- IC / block helpers ----------
  const mux16 = (ins, cap) => ({ type: 'chip', title: '16 : 1 MUX', left: ins.map((x, i) => ({ pin: 'I' + i, ext: x, in: true })), right: [{ pin: 'Y', ext: 'f' }], bottom: [{ pin: 'S3', ext: 'A' }, { pin: 'S2', ext: 'B' }, { pin: 'S1', ext: 'C' }, { pin: 'S0', ext: 'D' }], top: [{ pin: "G'", ext: '0 (GND)' }], caption: cap });
  const c74151 = (ins, cap, sel = ['A', 'B', 'C']) => ({ type: 'chip', title: 'IC 74151', sub: '8 : 1 MUX', left: ins.map((x, i) => ({ pin: 'D' + i, ext: x, in: true })), right: [{ pin: 'Y', ext: 'f' }, { pin: 'W', ext: "f'" }], top: [{ pin: "G'", ext: '0 (GND)' }], bottom: [{ pin: 'C', ext: sel[0] }, { pin: 'B', ext: sel[1] }, { pin: 'A', ext: sel[2] }], caption: cap });
  const c74153 = (half, ins, g, sel, cap) => ({ type: 'chip', title: 'IC 74153', sub: `half ${half} (4 : 1)`, left: ins.map((x, i) => ({ pin: `${half}C${i}`, ext: x, in: true })), right: [{ pin: `${half}Y`, ext: 'f' }], top: [{ pin: `${half}G'`, ext: g }], bottom: [{ pin: 'B', ext: sel[0] }, { pin: 'A', ext: sel[1] }], caption: cap });
  const demux18 = (cap) => ({ type: 'chip', title: '1 : 8 DEMUX', left: [{ pin: 'D', ext: '1', in: true }], right: range(8).map((i) => ({ pin: 'Y' + i })), bottom: [{ pin: 'S2', ext: 'A' }, { pin: 'S1', ext: 'B' }, { pin: 'S0', ext: 'C' }], caption: cap });
  const c74138 = (cap, sel = ['A', 'B', 'C']) => ({ type: 'chip', title: 'IC 74138', sub: '3 : 8 decoder', left: [{ pin: 'G1', ext: '+5 V' }, { pin: "G2A'", ext: 'GND' }, { pin: "G2B'", ext: 'GND' }], right: range(8).map((i) => ({ pin: `Y${i}'` })), bottom: [{ pin: 'C', ext: sel[0] }, { pin: 'B', ext: sel[1] }, { pin: 'A', ext: sel[2] }], caption: cap });
  const orOf = (list, out, type = 'or', p = 'Y') => ({ id: 'g' + out, type, in: list.map((i) => p + i + (p.endsWith("'") ? '' : '')), out });
  const gates = (gs, cap) => ({ type: 'circuit', gates: gs, caption: cap });
  const yl = (list) => list.map((i) => `Y${i}'`);
  // n-to-m flow: a chain of boxes top to bottom
  const flow = (steps, w, cap) => ({
    type: 'blocks', w, h: 12 + steps.length * 46, caption: cap,
    nodes: steps.map((s, i) => ({ id: 's' + i, x: 10, y: 8 + i * 46, w: w - 20, h: 32, text: s, shape: i === 0 || i === steps.length - 1 ? 'round' : 'rect' })),
    edges: steps.slice(1).map((_, i) => ({ from: `s${i}.s`, to: `s${i + 1}.n` })),
  });
  // a 2-level tree of blocks: first stage boxes on the left feeding one box on the right
  const twoStage = (o) => {
    const k = o.first.length, bh = o.bh || 80, gap = o.gap || 22, H = k * bh + (k - 1) * gap + 20;
    const nodes = o.first.map((t, i) => ({ id: 'f' + i, x: 120, y: 10 + i * (bh + gap), w: 120, h: bh, text: t, sub: o.fsub }));
    o.inLabels.forEach((t, i) => nodes.push({ id: 'l' + i, x: 6, y: 10 + i * (bh + gap) + bh / 2 - 10, w: 84, h: 20, text: t, shape: 'text' }));
    nodes.push({ id: 'z', x: 340, y: H / 2 - 50, w: 110, h: 100, text: o.last, sub: o.lsub });
    const offs = o.first.map((_, i) => Math.round((i - (k - 1) / 2) * (k > 2 ? 22 : 30)));
    const edges = [...o.first.map((_, i) => ({ from: 'l' + i + '.e', to: 'f' + i + '.w' })), ...o.first.map((_, i) => ({ from: 'f' + i + '.e', to: `z.w${offs[i]}`, via: [[320 - 20 * Math.min(i, k - 1 - i), 10 + i * (bh + gap) + bh / 2], [320 - 20 * Math.min(i, k - 1 - i), H / 2 - 50 + 50 + offs[i]]] })), { from: 'z.e', to: [560, H / 2], label: 'Y' }];
    if (o.sel) edges.push({ from: [395, H - 4], to: 'z.s', label: o.sel });
    return { type: 'blocks', w: 580, h: H + 10, nodes, edges, caption: o.cap };
  };

  window.CRAM.push({
    unit: 2,
    title: 'Combinational Logic Design',
    cheat: [
      ['Combinational circuit', 'Output depends only on the present inputs (no memory). Examples: adder, subtractor, MUX, DEMUX, encoder, decoder, comparator'],
      ['SOP / POS', 'SOP = OR of AND terms, Σm = rows where f = 1; POS = AND of OR terms, ΠM = rows where f = 0'],
      ['Minterm / maxterm', "mᵢ: AND of all variables, primed where the bit is 0; Mᵢ: OR of all variables, primed where the bit is 1; Mᵢ = mᵢ'"],
      ['Σm ↔ ΠM', 'ΠM list = numbers missing from the Σm list: Σm(1, 3, 7) = ΠM(0, 2, 4, 5, 6)'],
      ['SSOP / SPOS', "SOP term × (X + X') for each missing X; POS term + XX' then (P + QR) = (P + Q)(P + R)"],
      ['K-map', 'Rows/columns in Gray order 00, 01, 11, 10; 2ⁿ cells; neighbours differ in one variable; edges and corners wrap'],
      ['Grouping', 'Groups of 1, 2, 4, 8, 16 adjacent cells; largest first, fewest groups, overlap allowed; pair drops 1 variable, quad 2, octet 3'],
      ['Reading a group', "SOP (1s): constant 1 → A, constant 0 → A'. POS (0s): constant 0 → A, constant 1 → A'"],
      ["Don't care (X, d)", 'Input that never occurs (BCD 1010–1111); treat as 1 only if it enlarges a group, else as 0'],
      ['Binary → Gray', 'G3 = B3, G2 = B3 ⊕ B2, G1 = B2 ⊕ B1, G0 = B1 ⊕ B0'],
      ['Gray → binary', 'B3 = G3, B2 = G3 ⊕ G2, B1 = B2 ⊕ G1, B0 = B1 ⊕ G0'],
      ['BCD → XS-3', "E3 = B3 + B2B1 + B2B0, E2 = B2 ⊕ (B1 + B0), E1 = B1'B0' + B1B0, E0 = B0'"],
      ['XS-3 → BCD', "B3 = E3E2 + E3E1E0, B2 = E2'E1' + E2'E0' + E2E1E0, B1 = E1 ⊕ E0, B0 = E0'"],
      ['Half adder', 'S = A ⊕ B, C = AB (no carry input)'],
      ['Full adder', 'Sum = A ⊕ B ⊕ Cin = Σm(1, 2, 4, 7); Cout = AB + BCin + ACin = Σm(3, 5, 6, 7)'],
      ['Parallel adder', 'n full adders in cascade, carry-out of stage i → carry-in of stage i + 1, C0 = 0; IC 7483 = 4-bit'],
      ['BCD adder (2 × 7483)', "Y' = Cout + S3S2 + S3S1; Y' = 1 → adder-2 adds 0110 (Y' on B2, B1); Y' is the output carry"],
      ['Why add 6', '4 bits count to 15 but BCD stops at 9: adding 6 skips the 6 invalid codes 1010–1111'],
      ["BCD subtraction (9's)", "B + 9's comp(A): carry 1 → add 0001, positive; carry 0 → 9's comp of result, negative; borrow = carry'"],
      ['MUX', 'Data selector: 2ⁿ inputs, n select lines, 1 output; Y = Σ mᵢ(select)·Iᵢ'],
      ['MUX ICs', "74157 quad 2:1, 74153 dual 4:1, 74151 8:1 (Y and W = Y'), 74150 16:1; strobe G' is active low"],
      ['MUX method 2', "n − 1 MSB variables on the selects, last variable X as data: column with none → 0, both → 1, only X' row → X', only X row → X"],
      ['DEMUX', 'Data distributor: 1 input, n select lines, 2ⁿ outputs; Yᵢ = mᵢ(select)·D'],
      ['DEMUX ICs', '74139 dual 1:4, 74138 1:8 (also 3:8 decoder), 74154 1:16'],
      ['Decoder', 'n inputs → 2ⁿ outputs, exactly one active; a decoder with enable = DEMUX (enable acts as data)'],
      ['IC 74138', "Select C B A (C = MSB); enabled when G1 = 1, G2A' = G2B' = 0; outputs active low: Yᵢ' = mᵢ' = Mᵢ"],
      ['f with 74138', 'Σm → NAND of the minterm outputs; ΠM → AND of the maxterm outputs'],
      ['f with 1:2ⁿ DEMUX', 'D = 1 → Yᵢ = mᵢ → OR the minterm outputs; one DEMUX serves several functions'],
    ],
    checklist: [
      'Start from the truth table, write Σm / ΠM, then draw the K-map with Gray-coded row and column labels',
      'Loop every group on the K-map, label it and write its term beside it before the final expression',
      "State the don't cares used as 1; the rest are taken as 0 (SOP) or 1 (POS)",
      'Code converters: truth table → one K-map per output → equations → logic diagram (each part carries marks)',
      'MUX implementation: implementation table (X\' row, X row, input row), which variable goes to which select pin, and the strobe connection',
      "IC questions: pin diagram with pin numbers, function table and enable conditions (active-low strobe; G1, G2A', G2B')",
      "BCD addition: adder-1 output, Y' = Cout + S3S2 + S3S1, the + 0110 step, the output carry",
      '74138 outputs are active low: NAND for Σm, AND for ΠM; a DEMUX with D = 1 uses OR',
      'Check the final answer on one or two truth-table rows',
    ],
    topics: [
      // ================= 1 =================
      {
        id: 'u2-t1', title: '1 Combinational circuits',
        cards: [
          {
            id: 'u2-comb-def', kind: 'def',
            q: 'What is a combinational circuit? Draw its block diagram and give examples.',
            a: `A digital system has two types of circuits: (i) **combinational** and (ii) **sequential**.

A **combinational circuit** consists of **logic gates** whose output at any time is determined **only from the present combination of inputs**: it has **no memory**. The logic gate is its basic building block, and the function it performs is fully defined by a set of **Boolean expressions** (one per output).

Block diagram: n inputs x1 … xn → combinational circuit → m outputs z1 … zm, each output a Boolean function of the inputs.

Examples: binary **adders**, binary subtractors, **multiplexers** (MUX), demultiplexers (DEMUX), encoders, **decoders**, comparators.`,
            keys: ['logic gates', 'present combination of inputs', 'no memory', 'Boolean expressions', 'sequential', 'multiplexers', 'decoders'],
            tip: 'Combinational = "now only"; sequential = "now + past".',
            dg: [{
              type: 'blocks', w: 470, h: 160, caption: 'Fig. 1.1 Block diagram of a combinational circuit (n inputs, m outputs)',
              nodes: [
                { id: 'c', x: 140, y: 15, w: 190, h: 130, text: 'Combinational\ncircuit', sub: 'logic gates, no memory' },
                { id: 'x1', x: 10, y: 25, w: 40, h: 20, text: 'x1', shape: 'text' }, { id: 'x2', x: 10, y: 65, w: 40, h: 20, text: 'x2', shape: 'text' }, { id: 'xd', x: 10, y: 92, w: 40, h: 16, text: '⋮', shape: 'text' }, { id: 'xn', x: 10, y: 115, w: 40, h: 20, text: 'xn', shape: 'text' },
                { id: 'z1', x: 420, y: 25, w: 40, h: 20, text: 'z1', shape: 'text' }, { id: 'z2', x: 420, y: 65, w: 40, h: 20, text: 'z2', shape: 'text' }, { id: 'zd', x: 420, y: 92, w: 40, h: 16, text: '⋮', shape: 'text' }, { id: 'zm', x: 420, y: 115, w: 40, h: 20, text: 'zm', shape: 'text' },
              ],
              edges: [{ from: 'x1.e', to: 'c.w-45' }, { from: 'x2.e', to: 'c.w-5' }, { from: 'xn.e', to: 'c.w45' }, { from: 'c.e-45', to: 'z1.w' }, { from: 'c.e-5', to: 'z2.w' }, { from: 'c.e45', to: 'zm.w' }],
            }],
          },
          {
            id: 'u2-comb-req', kind: 'list',
            q: 'State the requirements for the design of a combinational circuit and the methods of design.',
            a: `**Requirements for design**
1. **Set of statements** (the problem description)
2. **Boolean expression** for each output
3. **Truth table** relating every input combination to the outputs

**Methods of design**
1. **Traditional method**: logic gates, with the expressions simplified by **K-map** (or Boolean algebra / tabulation).
2. Using **MSI chips**: multiplexer, demultiplexer, decoder and adder ICs (74151, 74153, 74138, 7483), which reduce wiring and IC count; MUX/decoder methods need no minimisation.`,
            keys: ['set of statements', 'Boolean expression', 'truth table', 'traditional method', 'K-map', 'MSI chips'],
          },
        ],
      },
      // ================= 2 =================
      {
        id: 'u2-t2', title: '2 Boolean functions: SOP and POS forms',
        cards: [
          {
            id: 'u2-sop-pos', kind: 'compare',
            q: 'How is a Boolean function represented? Explain the SOP and POS forms with examples.',
            a: `A **Boolean function** defines the relation between binary input variables and the output. It is represented in two ways: (1) **mathematical form** (a Boolean expression) and (2) a **truth table**.

| | SOP (Sum of Products) | POS (Product of Sums) |
|---|---|---|
| Structure | **OR of AND terms** | **AND of OR terms** |
| Example | Y1 = AB + BC + AC | Y1 = (A + B)(B + C)(A + C) |
| Standard term | **minterm** | **maxterm** |
| Shorthand | Y2 = **Σm(1, 3, 7)** | Y2 = **ΠM(0, 2, 5)** |
| Taken from truth-table rows where | output = 1 | output = 0 |
| Two-level circuit | AND gates → OR gate | OR gates → AND gate |`,
            keys: ['mathematical form', 'truth table', 'OR of AND terms', 'AND of OR terms', 'minterm', 'maxterm', 'Σm', 'ΠM'],
            dg: [{
              type: 'row', arrow: ' ', items: [
                gates([{ id: 'a1', type: 'and', in: ['A', 'B'] }, { id: 'a2', type: 'and', in: ['B', 'C'] }, { id: 'a3', type: 'and', in: ['A', 'C'] }, { id: 'o', type: 'or', in: ['a1', 'a2', 'a3'], out: 'Y1' }], 'SOP: AND–OR, Y1 = AB + BC + AC'),
                gates([{ id: 'o1', type: 'or', in: ['A', 'B'] }, { id: 'o2', type: 'or', in: ['B', 'C'] }, { id: 'o3', type: 'or', in: ['A', 'C'] }, { id: 'a', type: 'and', in: ['o1', 'o2', 'o3'], out: 'Y1' }], 'POS: OR–AND, Y1 = (A + B)(B + C)(A + C)'),
              ],
            }],
          },
          {
            id: 'u2-minmax', kind: 'table',
            q: 'Write the minterms and maxterms of three variables A, B, C. How are mᵢ and Mᵢ related?',
            a: `A **minterm** is an **AND term containing every variable**, complemented where the variable is **0**. A **maxterm** is an **OR term containing every variable**, complemented where the variable is **1**.

${C3}
Dec  A B C   Minterm      Maxterm
 0   0 0 0   A'B'C' m0    A + B + C    M0
 1   0 0 1   A'B'C  m1    A + B + C'   M1
 2   0 1 0   A'BC'  m2    A + B' + C   M2
 3   0 1 1   A'BC   m3    A + B' + C'  M3
 4   1 0 0   AB'C'  m4    A' + B + C   M4
 5   1 0 1   AB'C   m5    A' + B + C'  M5
 6   1 1 0   ABC'   m6    A' + B' + C  M6
 7   1 1 1   ABC    m7    A' + B' + C' M7
${C3}

Relation: **Mᵢ = mᵢ'** (a maxterm is the **complement** of the minterm with the same number). A minterm is 1 in exactly one row; a maxterm is 0 in exactly one row.`,
            keys: ['AND term containing every variable', 'OR term containing every variable', 'complemented', "Mᵢ = mᵢ'", 'exactly one row'],
            drill: 'u2-canon',
            dg: [ttMatrix(['A', 'B', 'C', 'minterm', 'maxterm'], (i) => [...bits(i, 3), ["A'B'C'", "A'B'C", "A'BC'", "A'BC", "AB'C'", "AB'C", "ABC'", 'ABC'][i] + ` (m${i})`, ['A+B+C', "A+B+C'", "A+B'+C", "A+B'+C'", "A'+B+C", "A'+B+C'", "A'+B'+C", "A'+B'+C'"][i] + ` (M${i})`], 8, 'Minterms and maxterms of 3 variables (row label = decimal number)')],
          },
          {
            id: 'u2-sigma-pi', kind: 'concept',
            q: 'How do you convert a function from Σm to ΠM notation? Show that Σm(1, 3, 7) = ΠM(0, 2, 4, 5, 6).',
            a: `The **Σm list** gives the truth-table rows where **f = 1**; the **ΠM list** gives the rows where **f = 0**. Every row is in exactly one list, so for n variables the two lists are **complementary**: ΠM uses **the remaining numbers** of 0 … 2ⁿ − 1 (and vice versa).

For 3 variables (0 … 7): Σm(1, 3, 7) → remaining numbers 0, 2, 4, 5, 6 → **ΠM(0, 2, 4, 5, 6)**.

Check on row 2 (A = 0, B = 1, C = 0): 2 is not in the Σm list so f = 0; M2 = (A + B' + C) = 0 + 0 + 0 = 0 ✓.`,
            keys: ['f = 1', 'f = 0', 'complementary', 'the remaining numbers', 'ΠM(0, 2, 4, 5, 6)'],
            viz: 'truth', drill: 'u2-canon',
            dg: [kS(3, [1, 3, 7], [], 'Σm(1, 3, 7): the 1 cells are the minterms, the 0 cells 0, 2, 4, 5, 6 are the maxterms')],
          },
          {
            id: 'u2-ssop', kind: 'numerical',
            q: "Convert f(A, B, C) = AB' + BC' into standard (canonical) SOP form and express it in Σm notation.",
            a: `In **SSOP** (canonical SOP) form **each product term contains all the variables**, complemented or uncomplemented: each term is a **minterm**.

Method: multiply each term by **(missing variable + its complement)**, since **X + X' = 1**.

${C3}
f = AB'(C + C') + BC'(A + A')
  = AB'C + AB'C' + ABC' + A'BC'
     101    100     110    010
  = m5  + m4   + m6   + m2
${C3}

**f = Σm(2, 4, 5, 6)**

(The slide writes the last term as A'BC; expanding BC'(A + A') gives **A'BC'** = m2.)`,
            keys: ['all the variables', 'minterm', 'missing variable', "X + X' = 1", 'Σm(2, 4, 5, 6)'],
            drill: 'u2-canon',
            dg: [kS(3, [2, 4, 5, 6], [G([4, 5], "AB' → m4, m5"), G([2, 6], "BC' → m2, m6")], "f = AB' + BC' = Σm(2, 4, 5, 6)")],
          },
          {
            id: 'u2-spos', kind: 'numerical',
            q: "Convert f(A, B, C) = (A' + B)(A + C') into standard (canonical) POS form and express it in ΠM notation.",
            a: `In **SPOS** (canonical POS) form **each sum term contains all the variables**: each term is a **maxterm**.

Method: add **(missing variable · its complement)** to each sum term, since **X·X' = 0**, then split with **(P + QR) = (P + Q)(P + R)**.

${C3}
f = (A' + B + CC')(A + C' + BB')
  = (A' + B + C)(A' + B + C')(A + B + C')(A + B' + C')
      1 0 0        1 0 1        0 0 1       0 1 1     ← ABC that makes each term 0
  = M4 · M5 · M1 · M3
${C3}

**f = ΠM(1, 3, 4, 5)** (equivalently Σm(0, 2, 6, 7)).

(The slide joins the two brackets with "+"; a POS expression is a product of sum terms, so they are multiplied.)`,
            keys: ['all the variables', 'maxterm', "X·X' = 0", '(P + QR) = (P + Q)(P + R)', 'ΠM(1, 3, 4, 5)'],
            drill: 'u2-canon',
            dg: [kP(3, [1, 3, 4, 5], [], [G([4, 5], "(A' + B) → M4, M5"), G([1, 3], "(A + C') → M1, M3")], "f = (A' + B)(A + C') = ΠM(1, 3, 4, 5): 0 cells")],
          },
          {
            id: 'u2-pyq-canon', kind: 'pyq',
            q: "Define SSOP and SPOS forms. Convert f(A, B, C) = AB' + BC' into standard SOP form and f(A, B, C) = (A' + B)(A + C') into standard POS form, and express both in Σm / ΠM notation. [5]",
            a: `**SSOP (standard/canonical SOP):** a sum of products in which **each product term contains all the variables** (complemented or not), i.e. a sum of **minterms**.
**SPOS (standard/canonical POS):** a product of sums in which **each sum term contains all the variables**, i.e. a product of **maxterms**.

**(a) SSOP** (multiply by X + X' = 1):
${C3}
f = AB'(C + C') + BC'(A + A') = AB'C + AB'C' + ABC' + A'BC'
  = m5 + m4 + m6 + m2 = Σm(2, 4, 5, 6)
${C3}
**(b) SPOS** (add XX' = 0, then (P + QR) = (P + Q)(P + R)):
${C3}
f = (A' + B + CC')(A + C' + BB')
  = (A' + B + C)(A' + B + C')(A + B + C')(A + B' + C')
  = M4·M5·M1·M3 = ΠM(1, 3, 4, 5)
${C3}`,
            keys: ['each product term contains all the variables', 'each sum term contains all the variables', 'minterms', 'maxterms', 'Σm(2, 4, 5, 6)', 'ΠM(1, 3, 4, 5)'],
            drill: 'u2-canon',
          },
        ],
      },
      // ================= 3 =================
      {
        id: 'u2-t3', title: '3 Karnaugh map (K-map) minimisation',
        cards: [
          {
            id: 'u2-kmap-def', kind: 'def',
            q: 'What is a Karnaugh map? Show the cell numbering of 2-, 3- and 4-variable K-maps.',
            a: `A **Karnaugh map (K-map)** is a **graphical method** of simplifying Boolean expressions without lengthy Boolean algebra. It arranges the truth-table values in a grid and reduces the number of gates by **grouping adjacent cells**.

- Rows and columns are labelled in **Gray-code order 00, 01, 11, 10**, so **adjacent cells differ in only one variable**.
- An n-variable map has **2ⁿ cells** (2 → 4, 3 → 8, 4 → 16); the cell number is the minterm/maxterm number.
- Used for both forms: **SOP** → fill and group the **1s**; **POS** → fill and group the **0s**.

${C3}
 A\\B  0  1    A\\BC 00 01 11 10    AB\\CD 00 01 11 10
  0   0  1      0   0  1  3  2      00    0  1  3  2
  1   2  3      1   4  5  7  6      01    4  5  7  6
                                    11   12 13 15 14
                                    10    8  9 11 10
${C3}`,
            keys: ['graphical method', 'adjacent cells', 'Gray-code order', 'differ in only one variable', '2ⁿ cells', 'SOP', 'POS'],
            tip: 'Columns 11 before 10: that is why cell 3 sits left of cell 2.',
            dg: [{ type: 'row', arrow: ' ', items: [{ type: 'kmap', n: 2, cells: ['', '', '', ''], caption: '2-variable' }, { type: 'kmap', n: 3, cells: range(8).map(() => ''), caption: '3-variable' }, { type: 'kmap', n: 4, cells: range(16).map(() => ''), caption: '4-variable (cell number in the corner)' }] }],
          },
          {
            id: 'u2-kmap-rules', kind: 'list',
            q: 'State the K-map reduction (grouping) rules.',
            a: `1. Group only **adjacent** cells containing 1s (SOP) or 0s (POS); **diagonal cells are not adjacent**.
2. The number of cells in a group must be a **power of 2**: 1, 2 (pair), 4 (quad), 8 (octet), 16.
3. Make each group **as large as possible** and use the **minimum number of groups**.
4. Groups may **overlap**; every 1 (or 0) must be covered at least once.
5. The map **wraps around**: leftmost and rightmost columns are adjacent, top and bottom rows are adjacent, and the **four corners** are adjacent.
6. A **pair eliminates 1 variable**, a quad 2 variables and an octet 3 variables.
7. **Don't cares (X / d)** may be taken as 1 or 0: include one only if it makes a group larger.
8. Reading: for SOP a variable that is 1 throughout the group is written uncomplemented, 0 → complemented; for POS the rule is reversed and each group gives a sum term.`,
            keys: ['adjacent', 'diagonal cells are not adjacent', 'power of 2', 'as large as possible', 'minimum number of groups', 'overlap', 'wraps around', 'four corners', 'pair eliminates 1 variable'],
            viz: 'kmap', drill: 'u2-ksop',
            dg: [kS(4, [0, 2, 8, 10, 5, 7, 13, 15], [G([0, 2, 8, 10], "four corners (wrap) → B'D'"), G([5, 7, 13, 15], 'centre quad → BD')], "Wrap-around: the four corners form one quad. f = Σm(0, 2, 5, 7, 8, 10, 13, 15) = BD + B'D'")],
          },
          {
            id: 'u2-kmap-sop-method', kind: 'method',
            q: 'Explain the steps to obtain a minimal SOP expression from a K-map. How is a group read?',
            a: `1. Draw the 2ⁿ-cell map with Gray-code labels. Put **1 in every minterm cell** (from Σm or the truth table), X in don't-care cells, 0 elsewhere.
2. Look for the **largest groups first**: octet → quad → pair → single cell, remembering wrap-around.
3. Choose groups until every 1 is covered, using the **fewest groups**. A 1 that fits into only one largest group makes that group **essential**: take those first.
4. Read each group: variables that **change** inside the group drop out; a variable that stays **1** is written **uncomplemented**, one that stays **0** is written **complemented**.
5. **OR the product terms** of all groups.

In a 4-variable map: single cell → 4 literals, pair → 3, quad → 2, octet → 1.`,
            keys: ['1 in every minterm cell', 'largest groups first', 'fewest groups', 'essential', 'change', 'uncomplemented', 'complemented', 'OR the product terms'],
            drill: 'u2-ksop',
          },
          {
            id: 'u2-kmap-pos-method', kind: 'method',
            q: 'How do you obtain a minimal POS expression from a K-map? How are 0s found when the function is given as a product of sum terms?',
            a: `1. Put **0 in the cells of the maxterms** (ΠM list, or the rows where the output is 0); X for don't cares; 1 elsewhere.
2. **Group the 0s** with the same rules (power of 2, largest, fewest, wrap-around).
3. Each group gives a **sum term**: a variable constant at **0 → uncomplemented**, constant at **1 → complemented**; changing variables drop out.
4. **AND the sum terms**.

If the function is given as sum terms: a sum term is 0 only when **every literal in it is 0**. E.g. (A + B' + C) = 0 at A = 0, B = 1, C = 0, so in a 4-variable map it gives 0s at M4 (0100) and M5 (0101).`,
            keys: ['0 in the cells of the maxterms', 'group the 0s', 'sum term', '0 → uncomplemented', '1 → complemented', 'AND the sum terms', 'every literal in it is 0'],
            drill: 'u2-kpos',
          },
          {
            id: 'u2-dontcare', kind: 'concept',
            q: "What are don't-care conditions? How are they used in K-map minimisation?",
            a: `**Don't-care conditions** (written X or d) are input combinations that **never occur** or whose **output does not matter**. Example: a circuit with BCD inputs never receives **1010–1111** (10–15), so those outputs are don't cares.

Notation: f = Σm(…) + **d(…)**, or f = ΠM(…) · d(…).

Use: an X may be treated as **1 or 0**, whichever helps. **Include it in a group only if it makes the group larger** (fewer literals or fewer groups). X cells never have to be covered; those left out are taken as 0 in SOP (1 in POS).

Benefit: larger groups → **simpler expression, fewer gates**.`,
            keys: ['never occur', 'output does not matter', '1010–1111', 'd(', '1 or 0', 'only if it makes the group larger', 'simpler expression'],
            drill: 'u2-ksop',
          },
          {
            id: 'u2-ex1', kind: 'numerical',
            q: 'Obtain the K-map and simplified expression for the 2-variable truth table in which Y = 1 only for (A, B) = (0, 1) and (1, 0).',
            a: `${C3}
Dec  A B  Y
 0   0 0  0
 1   0 1  1
 2   1 0  1
 3   1 1  0
${C3}
Y = Σm(1, 2). The two 1s are **diagonal**, so they are **not adjacent**: each is a **single cell** group.
- (a) m1: A = 0, B = 1 → **A'B**
- (b) m2: A = 1, B = 0 → **AB'**

**Y = A'B + AB' = A ⊕ B** (Ex-OR).`,
            keys: ['Σm(1, 2)', 'not adjacent', 'single cell', "A'B", "AB'", 'A ⊕ B', 'Ex-OR'],
            dg: [kS(2, [1, 2], [G([1], "(a) m1 → A'B"), G([2], "(b) m2 → AB'")], 'Example 1: Y = A\'B + AB\' = A ⊕ B', { vars: ['A', 'B'] })],
          },
          {
            id: 'u2-ex2', kind: 'numerical',
            q: 'A 4-variable truth table has Y = 1 for rows 1, 2, 4, 7, 8, 12, 13, 14 and 0 elsewhere. Simplify Y using a K-map.',
            a: `Y = **Σm(1, 2, 4, 7, 8, 12, 13, 14)**.

- m1, m2 and m7 have **no adjacent 1s** → single cells.
- m4, m8, m13 and m14 are each adjacent **only to m12** → four pairs sharing m12 (no quad exists).

| Group | Cells | Term |
|---|---|---|
| (a) | 1 | A'B'C'D |
| (b) | 2 | A'B'CD' |
| (c) | 7 | A'BCD |
| (d) | 4, 12 | BC'D' |
| (e) | 8, 12 | AC'D' |
| (f) | 12, 13 | ABC' |
| (g) | 12, 14 | ABD' |

**Y = A'B'C'D + A'B'CD' + A'BCD + BC'D' + AC'D' + ABC' + ABD'** (7 terms; checked minimal).`,
            keys: ["A'B'C'D", "A'B'CD'", "A'BCD", "BC'D'", "AC'D'", "ABC'", "ABD'"],
            drill: 'u2-ksop',
            dg: [kS(4, [1, 2, 4, 7, 8, 12, 13, 14], [G([1], "(a) A'B'C'D"), G([2], "(b) A'B'CD'"), G([7], "(c) A'BCD"), G([4, 12], "(d) BC'D'"), G([8, 12], "(e) AC'D'"), G([12, 13], "(f) ABC'"), G([12, 14], "(g) ABD'")], 'Example 2: Σm(1, 2, 4, 7, 8, 12, 13, 14)')],
          },
          {
            id: 'u2-ex3', kind: 'numerical',
            q: 'Minimise Z = Σm(1, 3, 6, 7) using a K-map.',
            a: `3-variable map, 1s in cells 1, 3, 6, 7.
- Quad? No.
- Pair (a): m1, m3 → A = 0, C = 1 (B changes) → **A'C**
- Pair (b): m6, m7 → A = 1, B = 1 (C changes) → **AB**

**Z = A'C + AB**`,
            keys: ['m1, m3', "A'C", 'm6, m7', 'AB', "Z = A'C + AB"],
            drill: 'u2-ksop',
            dg: [kS(3, [1, 3, 6, 7], [G([1, 3], "(a) A'C"), G([6, 7], '(b) AB')], "Example 3: Z = A'C + AB")],
          },
          {
            id: 'u2-ex4', kind: 'numerical',
            q: 'Minimise Y = Σm(0, 1, 3, 7, 8, 9, 11, 15) using a K-map.',
            a: `4-variable map, 1s in cells 0, 1, 3, 7, 8, 9, 11, 15.
- Quad (a): m0, m1, m8, m9 (top and bottom rows **wrap**) → B = 0, C = 0 → **B'C'**
- Quad (b): m3, m7, m11, m15 (column CD = 11) → C = 1, D = 1 → **CD**

**Y = B'C' + CD**`,
            keys: ['m0, m1, m8, m9', 'wrap', "B'C'", 'm3, m7, m11, m15', 'CD', "Y = B'C' + CD"],
            drill: 'u2-ksop',
            dg: [kS(4, [0, 1, 3, 7, 8, 9, 11, 15], [G([0, 1, 8, 9], "(a) B'C' (rows wrap)"), G([3, 7, 11, 15], '(b) CD')], "Example 4: Y = B'C' + CD")],
          },
          {
            id: 'u2-ex5', kind: 'numerical',
            q: 'Minimise Y = ΠM(0, 2, 5) in POS form using a K-map.',
            a: `Fill **0s** in cells 0, 2, 5 (1 elsewhere) and group the 0s.
- Pair (a): M0, M2 (wrap across the row: columns 00 and 10) → A = 0, C = 0 → **(A + C)**
- Single (b): M5 = 101 → A = 1, B = 0, C = 1 → **(A' + B + C')**

**Y = (A + C)(A' + B + C')**`,
            keys: ['0s', 'M0, M2', '(A + C)', 'M5', "(A' + B + C')", "Y = (A + C)(A' + B + C')"],
            drill: 'u2-kpos',
            dg: [kP(3, [0, 2, 5], [], [G([0, 2], '(a) (A + C)'), G([5], "(b) (A' + B + C')")], "Example 5: Y = ΠM(0, 2, 5) = (A + C)(A' + B + C')")],
          },
          {
            id: 'u2-ex6', kind: 'numerical',
            q: 'Simplify Y = ΠM(4, 6, 10, 12, 13, 15) using a K-map in POS form.',
            a: `0s in cells 4, 6, 10, 12, 13, 15.
- (a) M4, M6: A = 0, B = 1, D = 0 → **(A + B' + D)**
- (b) M4, M12: B = 1, C = 0, D = 0 → **(B' + C + D)**
- (c) M13, M15: A = 1, B = 1, D = 1 → **(A' + B' + D')**
- (d) M10 alone (no adjacent 0): 1010 → **(A' + B + C' + D)**

**Y = (A + B' + D)(B' + C + D)(A' + B' + D')(A' + B + C' + D)**

(M12 could equally be paired with M13 as (A' + B' + C); both answers are minimal: 4 terms.)`,
            keys: ['M4, M6', "(A + B' + D)", "(B' + C + D)", "(A' + B' + D')", "(A' + B + C' + D)", 'M10 alone'],
            drill: 'u2-kpos',
            dg: [kP(4, [4, 6, 10, 12, 13, 15], [], [G([4, 6], "(a) A + B' + D"), G([4, 12], "(b) B' + C + D"), G([13, 15], "(c) A' + B' + D'"), G([10], "(d) A' + B + C' + D")], 'Example 6: Y = ΠM(4, 6, 10, 12, 13, 15)')],
          },
          {
            id: 'u2-ex7', kind: 'numerical',
            q: "Minimise Y = A'B'C' + A'BC + ABC + AB'C' using a K-map.",
            a: `Minterms: A'B'C' = m0, A'BC = m3, ABC = m7, AB'C' = m4 ⇒ **Y = Σm(0, 3, 4, 7)**.
- Pair (a): m0, m4 → B = 0, C = 0 → **B'C'**
- Pair (b): m3, m7 → B = 1, C = 1 → **BC**

**Y = B'C' + BC = B ⊙ C** (Ex-NOR).`,
            keys: ['Σm(0, 3, 4, 7)', 'm0, m4', "B'C'", 'm3, m7', 'BC', 'B ⊙ C', 'Ex-NOR'],
            drill: 'u2-ksop',
            dg: [kS(3, [0, 3, 4, 7], [G([0, 4], "(a) B'C'"), G([3, 7], '(b) BC')], "Example 7: Y = B'C' + BC = B ⊙ C")],
          },
          {
            id: 'u2-ex8', kind: 'numerical',
            q: 'Minimise f(A, B, C, D) = Σm(0, 1, 2, 3, 5, 7, 8, 9, 11, 14) using a K-map.',
            a: `- (a) Quad m0, m1, m2, m3 (row AB = 00) → **A'B'**
- (b) Quad m0, m1, m8, m9 (top–bottom wrap) → **B'C'**
- (c) Quad m1, m3, m5, m7 → **A'D**
- (d) Quad m1, m3, m9, m11 → **B'D**
- (e) m14 alone (all its neighbours 6, 10, 12, 15 are 0) → **ABCD'**

Each group is essential (m2, m8, m5/m7, m11 and m14 are covered by only one group).

**f = A'B' + B'C' + A'D + B'D + ABCD'**`,
            keys: ["A'B'", "B'C'", "A'D", "B'D", "ABCD'", 'm14 alone', 'essential'],
            drill: 'u2-ksop',
            dg: [kS(4, [0, 1, 2, 3, 5, 7, 8, 9, 11, 14], [G([0, 1, 2, 3], "(a) A'B'"), G([0, 1, 8, 9], "(b) B'C'"), G([1, 3, 5, 7], "(c) A'D"), G([1, 3, 9, 11], "(d) B'D"), G([14], "(e) ABCD'")], 'Example 8: f = Σm(0, 1, 2, 3, 5, 7, 8, 9, 11, 14)')],
          },
          {
            id: 'u2-ex9', kind: 'numerical',
            q: "Minimise f(A, B, C, D) = Σm(1, 3, 7, 11, 15) + d(0, 2, 5) using a K-map.",
            a: `1s in 1, 3, 7, 11, 15; X in 0, 2, 5.
- (a) Quad m0(X), m1, m2(X), m3 (row AB = 00) → **A'B'**: the X's make a quad instead of a pair.
- (b) Quad m3, m7, m11, m15 (column CD = 11) → **CD**
- Don't care m5 is not needed, so it is taken as 0.

**f = A'B' + CD**

(Equally minimal: f = A'D + CD, using the quad m1, m3, m5(X), m7 instead of (a).)`,
            keys: ['m0(X)', "A'B'", 'm3, m7, m11, m15', 'CD', 'taken as 0', "f = A'B' + CD"],
            drill: 'u2-ksop',
            dg: [{ type: 'kmap', n: 4, ones: [1, 3, 7, 11, 15], dcs: [0, 2, 5], groups: [G([0, 1, 2, 3], "(a) A'B' (uses X0, X2)"), G([3, 7, 11, 15], '(b) CD')], caption: "Example 9: f = Σm(1, 3, 7, 11, 15) + d(0, 2, 5) = A'B' + CD" }],
          },
          {
            id: 'u2-ex10', kind: 'numerical',
            q: "Minimise Y = (A + B' + C)(A' + B' + C')(B' + C' + D) using a K-map (POS).",
            a: `Find the 0 cells of each sum term (a sum term is 0 when every literal is 0):
- (A + B' + C) = 0 at A = 0, B = 1, C = 0 → M4, M5
- (A' + B' + C') = 0 at A = B = C = 1 → M14, M15
- (B' + C' + D) = 0 at B = 1, C = 1, D = 0 → M6, M14

⇒ **Y = ΠM(4, 5, 6, 14, 15)**. Groups of 0s:
- (a) M4, M5 → **(A + B' + C)**
- (b) M14, M15 → **(A' + B' + C')**
- (c) M6, M14 → **(B' + C' + D)**

No quad is possible, so **Y = (A + B' + C)(A' + B' + C')(B' + C' + D)**: the given expression is already minimal POS. In SOP: Y = Σm(0, 1, 2, 3, 7, 8, 9, 10, 11, 12, 13), whose minimal SOP is B' + A'CD + AC'.`,
            keys: ['every literal is 0', 'M4, M5', 'M14, M15', 'M6, M14', 'ΠM(4, 5, 6, 14, 15)', 'no quad', 'already minimal'],
            drill: 'u2-kpos',
            dg: [kP(4, [4, 5, 6, 14, 15], [], [G([4, 5], "(a) A + B' + C"), G([14, 15], "(b) A' + B' + C'"), G([6, 14], "(c) B' + C' + D")], 'Example 10: Y = ΠM(4, 5, 6, 14, 15)')],
          },
          {
            id: 'u2-ex11', kind: 'numerical',
            q: 'Minimise f(A, B, C, D) = ΠM(4, 5, 6, 7, 8, 12) · d(1, 2, 3, 9, 11, 14) in POS form.',
            a: `0s in 4, 5, 6, 7, 8, 12; X in 1, 2, 3, 9, 11, 14.
- (a) Quad M4, M5, M6, M7 (row AB = 01) → A = 0, B = 1 → **(A + B')**
- (b) Pair M8, M12 → A = 1, C = 0, D = 0 → **(A' + C + D)**

No don't care is needed to enlarge these groups (so all X are taken as 1).

**f = (A + B')(A' + C + D)**`,
            keys: ['M4, M5, M6, M7', "(A + B')", 'M8, M12', "(A' + C + D)", "f = (A + B')(A' + C + D)"],
            drill: 'u2-kpos',
            dg: [kP(4, [4, 5, 6, 7, 8, 12], [1, 2, 3, 9, 11, 14], [G([4, 5, 6, 7], "(a) A + B'"), G([8, 12], "(b) A' + C + D")], 'Example 11: ΠM(4, 5, 6, 7, 8, 12) · d(1, 2, 3, 9, 11, 14)')],
          },
          {
            id: 'u2-pyq-dc', kind: 'pyq',
            q: "Minimise f(A, B, C, D) = Σm(1, 3, 7, 11, 15) + d(0, 2, 5) using a K-map and draw the logic diagram of the minimised expression. Explain the role of don't-care conditions. [5]",
            a: `**K-map:** 1s at 1, 3, 7, 11, 15; X at 0, 2, 5.
- Quad m0(X), m1, m2(X), m3 → **A'B'**
- Quad m3, m7, m11, m15 → **CD**
- X5 not used (taken as 0).

**f = A'B' + CD** (equally minimal: A'D + CD).

**Logic diagram:** two 2-input AND gates (A'·B' and C·D) feeding a 2-input OR gate.

**Role of don't cares:** they are input combinations that **never occur** (or whose output does not matter), so the designer may treat each as **1 or 0**. Here X0 and X2 turn the pair m1, m3 into a **quad**, removing one more variable: without them the first term would be A'B'D. Don't cares give **larger groups and a simpler circuit**.`,
            keys: ["A'B'", 'CD', "f = A'B' + CD", 'AND', 'OR', 'never occur', '1 or 0', 'quad', 'simpler circuit'],
            drill: 'u2-ksop',
            dg: [
              { type: 'kmap', n: 4, ones: [1, 3, 7, 11, 15], dcs: [0, 2, 5], groups: [G([0, 1, 2, 3], "A'B'"), G([3, 7, 11, 15], 'CD')], caption: 'K-map with don\'t cares' },
              gates([{ id: 'a', type: 'and', in: ["A'", "B'"] }, { id: 'c', type: 'and', in: ['C', 'D'] }, { id: 'o', type: 'or', in: ['a', 'c'], out: 'f' }], "Logic diagram: f = A'B' + CD"),
            ],
          },
          {
            id: 'u2-pyq-pos', kind: 'pyq',
            q: 'Simplify Y = ΠM(4, 6, 10, 12, 13, 15) using a K-map in POS form and realise it using basic gates. [5]',
            a: `**K-map:** 0s at 4, 6, 10, 12, 13, 15 (1 elsewhere). Groups of 0s:
- M4, M6 → (A + B' + D)
- M4, M12 → (B' + C + D)
- M13, M15 → (A' + B' + D')
- M10 alone → (A' + B + C' + D)

**Y = (A + B' + D)(B' + C + D)(A' + B' + D')(A' + B + C' + D)**

**Realisation (OR–AND):** three 3-input **OR gates** and one 4-input OR gate (one per sum term), their outputs into a **4-input AND gate**. Complemented inputs come from NOT gates (or the complemented input lines).`,
            keys: ["(A + B' + D)", "(B' + C + D)", "(A' + B' + D')", "(A' + B + C' + D)", 'OR gates', '4-input AND gate'],
            drill: 'u2-kpos',
            dg: [gates([{ id: 'o1', type: 'or', in: ['A', "B'", 'D'] }, { id: 'o2', type: 'or', in: ["B'", 'C', 'D'] }, { id: 'o3', type: 'or', in: ["A'", "B'", "D'"] }, { id: 'o4', type: 'or', in: ["A'", 'B', "C'", 'D'] }, { id: 'y', type: 'and', in: ['o1', 'o2', 'o3', 'o4'], out: 'Y' }], 'OR–AND realisation of Y = ΠM(4, 6, 10, 12, 13, 15)')],
          },
        ],
      },
      // ================= 4 =================
      {
        id: 'u2-t4', title: '4 Design procedure and code converters',
        cards: [
          {
            id: 'u2-design-steps', kind: 'method',
            q: 'State the design procedure of a combinational circuit.',
            a: `1. The **problem is stated**.
2. **Identify the input and output** variables.
3. Assign **letter symbols** to the input and output variables.
4. Construct a **truth table** that meets the input–output requirements.
5. Write the **Boolean expressions** for the outputs in terms of the inputs.
6. Obtain the **simplified expressions** by any method of minimisation: algebraic, **Karnaugh map**, or tabulation method.
7. Realise the **logic diagram** from the simplified expressions using logic gates.`,
            keys: ['problem is stated', 'input and output', 'letter symbols', 'truth table', 'Boolean expressions', 'Karnaugh map', 'logic diagram'],
            dg: [flow(['1 State the problem', '2 Identify inputs and outputs', '3 Assign letter symbols', '4 Truth table', '5 Boolean expression per output', '6 Simplify (algebra / K-map / tabulation)', '7 Draw the logic diagram'], 360, 'Design procedure of a combinational circuit')],
          },
          {
            id: 'u2-b2g-table', kind: 'table',
            q: 'Write the truth table of a 4-bit binary to Gray code converter and state the conversion rule.',
            a: `Inputs: binary **B3B2B1B0**; outputs: Gray code **G3G2G1G0**. Successive Gray codes **differ in only one bit**.

Rule: **MSB of Gray = MSB of binary**; every other Gray bit = **XOR of the binary bit at that position and the previous (higher) binary bit**: Gᵢ = Bᵢ₊₁ ⊕ Bᵢ.

${C3}
${b2gTable}
${C3}`,
            keys: ['B3B2B1B0', 'G3G2G1G0', 'differ in only one bit', 'MSB of Gray = MSB of binary', 'XOR', 'previous (higher) binary bit'],
            drill: 'u2-code', viz: 'arith',
            dg: [ttMatrix(['B3', 'B2', 'B1', 'B0', 'G3', 'G2', 'G1', 'G0'], (i) => [...bits(i), ...bits(gray(i))], 16, 'Binary → Gray truth table (row label = decimal)')],
          },
          {
            id: 'u2-pyq-b2g', kind: 'pyq',
            q: 'Design a 4-bit binary to Gray code converter: write the truth table, obtain the expressions using K-maps and draw the logic diagram. [5]',
            a: `**Truth table:** as in the binary → Gray table (G = 0000, 0001, 0011, 0010, 0110, 0111, 0101, 0100, 1100, 1101, 1111, 1110, 1010, 1011, 1001, 1000 for B = 0 … 15).

**K-maps** (variables B3B2 rows, B1B0 columns):
- **G3** = 1 for minterms 8–15 → **G3 = B3**
- **G2** = Σm(4, 5, 6, 7, 8, 9, 10, 11): quad 4–7 → B3'B2, quad 8–11 → B3B2' → **G2 = B3'B2 + B3B2' = B3 ⊕ B2**
- **G1** = Σm(2, 3, 4, 5, 10, 11, 12, 13): quad 2, 3, 10, 11 → B2'B1, quad 4, 5, 12, 13 → B2B1' → **G1 = B2 ⊕ B1**
- **G0** = Σm(1, 2, 5, 6, 9, 10, 13, 14): quad 1, 5, 9, 13 → B1'B0, quad 2, 6, 10, 14 → B1B0' → **G0 = B1 ⊕ B0**

**Logic diagram:** G3 is a direct wire from B3; three 2-input **XOR gates** give G2, G1, G0.`,
            keys: ['G3 = B3', 'G2 = B3 ⊕ B2', 'G1 = B2 ⊕ B1', 'G0 = B1 ⊕ B0', "B3'B2 + B3B2'", 'XOR gates', 'K-maps'],
            drill: 'u2-code',
            dg: [
              { type: 'row', arrow: ' ', items: [kS(4, G2, [G([4, 5, 6, 7], "B3'B2"), G([8, 9, 10, 11], "B3B2'")], 'G2 = B3 ⊕ B2', { vars: V4('B') }), kS(4, G1, [G([2, 3, 10, 11], "B2'B1"), G([4, 5, 12, 13], "B2B1'")], 'G1 = B2 ⊕ B1', { vars: V4('B') }), kS(4, G0, [G([1, 5, 9, 13], "B1'B0"), G([2, 6, 10, 14], "B1B0'")], 'G0 = B1 ⊕ B0', { vars: V4('B') })] },
              gates([{ id: 'x2', type: 'xor', in: ['B3', 'B2'], out: 'G2' }, { id: 'x1', type: 'xor', in: ['B2', 'B1'], out: 'G1' }, { id: 'x0', type: 'xor', in: ['B1', 'B0'], out: 'G0' }], 'Fig. 4.1 4-bit binary to Gray converter (G3 = B3 is a direct wire)'),
            ],
          },
          {
            id: 'u2-g2b-table', kind: 'table',
            q: 'Write the truth table of a 4-bit Gray to binary converter and state the conversion rule.',
            a: `Inputs: Gray code **G3G2G1G0** (listed in counting order); outputs: binary **B3B2B1B0**.

Rule: **MSB of binary = MSB of Gray**; every other binary bit = **XOR of the previous binary bit** (the one just found) **and the Gray bit** at that position: Bᵢ = Bᵢ₊₁ ⊕ Gᵢ.

${C3}
${g2bTable}
${C3}`,
            keys: ['G3G2G1G0', 'B3B2B1B0', 'MSB of binary = MSB of Gray', 'XOR', 'previous binary bit', 'Gray bit'],
            drill: 'u2-code',
            dg: [ttMatrix(['G3', 'G2', 'G1', 'G0', 'B3', 'B2', 'B1', 'B0'], (i) => [...bits(i), ...bits(ungray(i))], 16, 'Gray → binary truth table (row label = Gray code read as a number)')],
          },
          {
            id: 'u2-g2b', kind: 'circuit',
            q: 'Design a 4-bit Gray to binary code converter: obtain the output expressions from K-maps and draw the circuit.',
            a: `K-maps (G3G2 rows, G1G0 columns):
- **B3** = 1 for 8–15 → **B3 = G3**
- **B2** = Σm(4, 5, 6, 7, 8, 9, 10, 11): quads 4–7 (G3'G2) and 8–11 (G3G2') → **B2 = G3'G2 + G3G2' = G3 ⊕ G2**
- **B1** = Σm(2, 3, 4, 5, 8, 9, 14, 15): only pairs (2, 3), (4, 5), (14, 15), (8, 9) → B1 = G3'G2'G1 + G3'G2G1' + G3G2G1 + G3G2'G1' → 1 when an **odd number** of G3, G2, G1 are 1 → **B1 = G3 ⊕ G2 ⊕ G1 = B2 ⊕ G1**
- **B0** = Σm(1, 2, 4, 7, 8, 11, 13, 14): **checkerboard**, no two 1s adjacent (8 single cells) → odd parity of all four bits → **B0 = G3 ⊕ G2 ⊕ G1 ⊕ G0 = B1 ⊕ G0**

**Circuit:** B3 = G3 wire; cascaded 2-input **XOR** gates: B2 = G3 ⊕ G2, B1 = B2 ⊕ G1, B0 = B1 ⊕ G0.

Check: Gray 1101 → B3 = 1, B2 = 1 ⊕ 1 = 0, B1 = 0 ⊕ 0 = 0, B0 = 0 ⊕ 1 = 1 → **1001** ✓`,
            keys: ['B3 = G3', 'B2 = G3 ⊕ G2', 'B1 = B2 ⊕ G1', 'B0 = B1 ⊕ G0', 'checkerboard', 'odd number', 'XOR'],
            drill: 'u2-code',
            dg: [
              { type: 'row', arrow: ' ', items: [kS(4, B2, [G([4, 5, 6, 7], "G3'G2"), G([8, 9, 10, 11], "G3G2'")], 'B2 = G3 ⊕ G2', { vars: V4('G') }), kS(4, B1, [G([2, 3], "G3'G2'G1"), G([4, 5], "G3'G2G1'"), G([14, 15], 'G3G2G1'), G([8, 9], "G3G2'G1'")], 'B1 = G3 ⊕ G2 ⊕ G1', { vars: V4('G') }), kS(4, B0, [], 'B0: checkerboard, 8 single cells', { vars: V4('G') })] },
              gates([{ id: 'x2', type: 'xor', in: ['G3', 'G2'], out: 'B2' }, { id: 'x1', type: 'xor', in: ['G3', 'G2', 'G1'], out: 'B1' }, { id: 'x0', type: 'xor', in: ['G3', 'G2', 'G1', 'G0'], out: 'B0' }], 'Fig. 4.2 Gray to binary converter with multi-input XORs (B3 = G3 is a direct wire; equivalently B1 = B2 ⊕ G1, B0 = B1 ⊕ G0 with cascaded 2-input XORs)'),
            ],
          },
          {
            id: 'u2-gray-check', kind: 'numerical',
            q: 'Convert binary 1001 to Gray code and convert the result back to binary using the converter equations.',
            a: `**Binary → Gray** (G3 = B3, Gᵢ = Bᵢ₊₁ ⊕ Bᵢ), B = 1001:
${C3}
G3 = B3      = 1
G2 = B3 ⊕ B2 = 1 ⊕ 0 = 1
G1 = B2 ⊕ B1 = 0 ⊕ 0 = 0
G0 = B1 ⊕ B0 = 0 ⊕ 1 = 1      → Gray 1101
${C3}
**Gray → binary** (B3 = G3, Bᵢ = Bᵢ₊₁ ⊕ Gᵢ), G = 1101:
${C3}
B3 = G3      = 1
B2 = B3 ⊕ G2 = 1 ⊕ 1 = 0
B1 = B2 ⊕ G1 = 0 ⊕ 0 = 0
B0 = B1 ⊕ G0 = 0 ⊕ 1 = 1      → binary 1001 ✓
${C3}`,
            keys: ['G3 = B3', '1101', 'B3 = G3', 'B2 = B3 ⊕ G2', '1001'],
            drill: 'u2-code',
            dg: [{ type: 'row', items: [{ type: 'bits', fields: [{ bits: '1001', label: 'binary' }], caption: 'B3B2B1B0' }, { type: 'bits', fields: [{ bits: '1101', label: 'Gray', c: 1 }], caption: 'G3G2G1G0' }, { type: 'bits', fields: [{ bits: '1001', label: 'binary' }], caption: 'back again ✓' }], arrow: '→' }],
          },
          {
            id: 'u2-b2x-table', kind: 'table',
            q: 'Write the truth table of a BCD to Excess-3 code converter. Why are some outputs don\'t cares?',
            a: `**Excess-3 = BCD + 0011**. Inputs B3B2B1B0 (BCD digit 0–9), outputs E3E2E1E0. The inputs **1010–1111 never occur in BCD**, so their outputs are **don't cares (X)**: this is what makes the K-maps small.

${C3}
${b2xTable}
${C3}`,
            keys: ['BCD + 0011', 'B3B2B1B0', 'E3E2E1E0', '1010–1111 never occur', "don't cares"],
            drill: 'u2-code',
            dg: [ttMatrix(['B3', 'B2', 'B1', 'B0', 'E3', 'E2', 'E1', 'E0'], (i) => [...bits(i), ...(i <= 9 ? bits(i + 3) : ['X', 'X', 'X', 'X'])], 16, 'BCD → Excess-3 truth table (rows 10–15 are don\'t cares)')],
          },
          {
            id: 'u2-pyq-b2x', kind: 'pyq',
            q: 'Design a BCD to Excess-3 code converter using K-maps and draw its logic diagram. [5]',
            a: `**Truth table:** E = B + 0011 for B = 0–9; rows 10–15 are don't cares (X).

**K-maps** (B3B2 rows, B1B0 columns, X in 10–15):
- **E3** = Σm(5, 6, 7, 8, 9) + d(10–15): octet 8–15 → B3; quad 6, 7, 14, 15 → B2B1; quad 5, 7, 13, 15 → B2B0 → **E3 = B3 + B2B1 + B2B0 = B3 + B2(B1 + B0)**
- **E2** = Σm(1, 2, 3, 4, 9) + d: quad 2, 3, 10, 11 → B2'B1; quad 1, 3, 9, 11 → B2'B0; pair 4, 12 → B2B1'B0' → **E2 = B2'B1 + B2'B0 + B2B1'B0' = B2 ⊕ (B1 + B0)**
- **E1** = Σm(0, 3, 4, 7, 8) + d: quad 0, 4, 8, 12 → B1'B0'; quad 3, 7, 11, 15 → B1B0 → **E1 = B1'B0' + B1B0 = (B1 ⊕ B0)'**
- **E0** = Σm(0, 2, 4, 6, 8) + d: octet of even cells → **E0 = B0'**

**Logic diagram:** NOT gates for B2', B1', B0'; AND–OR for each output (E3: 2 ANDs + 3-input OR; E2: 3 ANDs + OR; E1: 2 ANDs + OR); E0 from a NOT gate. (Using the XOR forms: 7432 + 7408 for E3, 7486 for E2, 7486 + 7404 for E1, 7404 for E0.)`,
            keys: ['E3 = B3 + B2B1 + B2B0', "E2 = B2'B1 + B2'B0 + B2B1'B0'", "E1 = B1'B0' + B1B0", "E0 = B0'", "don't cares", 'octet'],
            drill: 'u2-code',
            dg: [
              { type: 'row', arrow: ' ', items: [kS(4, E(3), [G([8, 9, 10, 11, 12, 13, 14, 15], 'B3'), G([6, 7, 14, 15], 'B2B1'), G([5, 7, 13, 15], 'B2B0')], 'E3', { dcs: BCDX, vars: V4('B') }), kS(4, E(2), [G([2, 3, 10, 11], "B2'B1"), G([1, 3, 9, 11], "B2'B0"), G([4, 12], "B2B1'B0'")], 'E2', { dcs: BCDX, vars: V4('B') })] },
              { type: 'row', arrow: ' ', items: [kS(4, E(1), [G([0, 4, 8, 12], "B1'B0'"), G([3, 7, 11, 15], 'B1B0')], 'E1', { dcs: BCDX, vars: V4('B') }), kS(4, E(0), [G([0, 2, 4, 6, 8, 10, 12, 14], "B0'")], 'E0', { dcs: BCDX, vars: V4('B') })] },
              gates([
                { id: 'a1', type: 'and', in: ['B2', 'B1'] }, { id: 'a2', type: 'and', in: ['B2', 'B0'], y: 72 }, { id: 'e3', type: 'or', in: ['a1', 'B3', 'a2'], out: 'E3', y: 32 },
                { id: 'a3', type: 'and', in: ["B2'", 'B1'] }, { id: 'a4', type: 'and', in: ["B2'", 'B0'] }, { id: 'a5', type: 'and', in: ['B2', "B1'", "B0'"] }, { id: 'e2', type: 'or', in: ['a3', 'a4', 'a5'], out: 'E2' },
                { id: 'a6', type: 'and', in: ["B1'", "B0'"] }, { id: 'a7', type: 'and', in: ['B1', 'B0'] }, { id: 'e1', type: 'or', in: ['a6', 'a7'], out: 'E1' },
                { id: 'e0', type: 'not', in: ['B0'], out: 'E0' },
              ], 'Fig. 4.3 BCD to Excess-3 converter (minimal SOP)'),
            ],
          },
          {
            id: 'u2-x2b-table', kind: 'table',
            q: 'Write the truth table of an Excess-3 to BCD converter. Which inputs are don\'t cares?',
            a: `**BCD = Excess-3 − 0011**. Inputs E3E2E1E0 take only the values **0011–1100** (digits 0–9); the six combinations **0000, 0001, 0010, 1101, 1110, 1111** never occur and are **don't cares**.

${C3}
${x2bTable}
${C3}`,
            keys: ['Excess-3 − 0011', '0011–1100', '0000, 0001, 0010, 1101, 1110, 1111', "don't cares"],
            drill: 'u2-code',
            dg: [ttMatrix(['E3', 'E2', 'E1', 'E0', 'B3', 'B2', 'B1', 'B0'], (i) => [...bits(i), ...(i >= 3 && i <= 12 ? bits(i - 3) : ['X', 'X', 'X', 'X'])], 16, 'Excess-3 → BCD truth table (row label = E as a number)')],
          },
          {
            id: 'u2-pyq-x2b', kind: 'pyq',
            q: 'Design an Excess-3 to BCD code converter: K-maps, expressions and logic diagram. [5]',
            a: `Don't cares: E = 0, 1, 2, 13, 14, 15.
- **B3** = Σm(11, 12) + d: quad 12, 13, 14, 15 → E3E2; pair 11, 15 → E3E1E0 → **B3 = E3E2 + E3E1E0**
- **B2** = Σm(7, 8, 9, 10) + d: quad 0, 1, 8, 9 → E2'E1'; quad 0, 2, 8, 10 → E2'E0'; pair 7, 15 → E2E1E0 → **B2 = E2'E1' + E2'E0' + E2E1E0**
- **B1** = Σm(5, 6, 9, 10) + d: quad 2, 6, 10, 14 → E1E0'; quad 1, 5, 9, 13 → E1'E0 → **B1 = E1E0' + E1'E0 = E1 ⊕ E0**
- **B0** = Σm(4, 6, 8, 10, 12) + d: octet of even cells → **B0 = E0'**

**Logic diagram:** NOT gates for E2', E1', E0'; B3: 2 ANDs + OR; B2: 3 ANDs + OR; B1: one XOR gate; B0: NOT gate.`,
            keys: ['B3 = E3E2 + E3E1E0', "B2 = E2'E1' + E2'E0' + E2E1E0", 'B1 = E1 ⊕ E0', "B0 = E0'", "don't cares"],
            drill: 'u2-code',
            dg: [
              { type: 'row', arrow: ' ', items: [kS(4, XB(3), [G([12, 13, 14, 15], 'E3E2'), G([11, 15], 'E3E1E0')], 'B3', { dcs: XS3X, vars: V4('E') }), kS(4, XB(2), [G([0, 1, 8, 9], "E2'E1'"), G([0, 2, 8, 10], "E2'E0'"), G([7, 15], 'E2E1E0')], 'B2', { dcs: XS3X, vars: V4('E') })] },
              { type: 'row', arrow: ' ', items: [kS(4, XB(1), [G([2, 6, 10, 14], "E1E0'"), G([1, 5, 9, 13], "E1'E0")], 'B1', { dcs: XS3X, vars: V4('E') }), kS(4, XB(0), [G([0, 2, 4, 6, 8, 10, 12, 14], "E0'")], 'B0', { dcs: XS3X, vars: V4('E') })] },
              gates([
                { id: 'a1', type: 'and', in: ['E3', 'E2'] }, { id: 'a2', type: 'and', in: ['E3', 'E1', 'E0'] }, { id: 'b3', type: 'or', in: ['a1', 'a2'], out: 'B3' },
                { id: 'a3', type: 'and', in: ["E2'", "E1'"] }, { id: 'a4', type: 'and', in: ["E2'", "E0'"] }, { id: 'a5', type: 'and', in: ['E2', 'E1', 'E0'] }, { id: 'b2', type: 'or', in: ['a3', 'a4', 'a5'], out: 'B2' },
                { id: 'b1', type: 'xor', in: ['E1', 'E0'], out: 'B1' }, { id: 'b0', type: 'not', in: ['E0'], out: 'B0' },
              ], 'Fig. 4.4 Excess-3 to BCD converter'),
            ],
          },
        ],
      },
      // ================= 5 =================
      {
        id: 'u2-t5', title: '5 Binary adders, BCD adder and BCD subtraction',
        cards: [
          {
            id: 'u2-ha', kind: 'def',
            q: 'What is a half adder? Give its truth table, expressions and circuit. Why is a full adder needed?',
            a: `A **half adder** adds **two single bits** A and B and gives a **Sum** and a **Carry**.
${C3}
A B | S C
0 0 | 0 0
0 1 | 1 0
1 0 | 1 0
1 1 | 0 1
${C3}
**S = A'B + AB' = A ⊕ B**, **C = AB** (one XOR + one AND gate).

It has **no carry input**, so it can add only the least significant bits. Adding multi-bit numbers needs a **full adder**, which also adds the carry from the previous stage. (The half adder is the standard building block; the notes start directly with the full adder.)`,
            keys: ['two single bits', 'S = A ⊕ B', 'C = AB', 'no carry input', 'full adder'],
            dg: [gates([{ id: 's', type: 'xor', in: ['A', 'B'], out: 'S' }, { id: 'c', type: 'and', in: ['A', 'B'], out: 'C' }], 'Half adder')],
          },
          {
            id: 'u2-fa', kind: 'circuit',
            q: 'Design a full adder: truth table, K-map simplification and logic diagram.',
            a: `A **full adder** adds two bits A, B and a **carry Cin** from the previous addition, giving **Sum** and **Cout**.
${C3}
A B Cin | Sum Cout
0 0  0  |  0   0
0 0  1  |  1   0
0 1  0  |  1   0
0 1  1  |  0   1
1 0  0  |  1   0
1 0  1  |  0   1
1 1  0  |  0   1
1 1  1  |  1   1
${C3}
**Sum = Σm(1, 2, 4, 7)**: checkerboard on the K-map, no grouping possible → Sum = A'B'Cin + A'BCin' + AB'Cin' + ABCin = **A ⊕ B ⊕ Cin** (1 when an odd number of inputs are 1).

**Cout = Σm(3, 5, 6, 7)**: pairs (6, 7) → AB, (3, 7) → BCin, (5, 7) → ACin → **Cout = AB + BCin + ACin**.

Circuit: one 3-input XOR for Sum; three 2-input ANDs and a 3-input OR for Cout.`,
            keys: ['carry Cin', 'Σm(1, 2, 4, 7)', 'A ⊕ B ⊕ Cin', 'Σm(3, 5, 6, 7)', 'Cout = AB + BCin + ACin', 'odd number'],
            drill: 'u2-padd',
            dg: [
              kS(3, [3, 5, 6, 7], [G([6, 7], '(a) AB'), G([3, 7], '(b) BCin'), G([5, 7], '(c) ACin')], 'K-map for Cout', { vars: ['A', 'B', 'Cin'] }),
              gates([{ id: 'x', type: 'xor', in: ['A', 'B', 'Cin'], out: 'Sum' }, { id: 'g1', type: 'and', in: ['A', 'B'] }, { id: 'g2', type: 'and', in: ['B', 'Cin'] }, { id: 'g3', type: 'and', in: ['A', 'Cin'] }, { id: 'o', type: 'or', in: ['g1', 'g2', 'g3'], out: 'Cout' }], 'Fig. 5.1 Full adder'),
            ],
          },
          {
            id: 'u2-padd', kind: 'concept',
            q: 'Explain an n-bit parallel binary adder with a diagram of the 4-bit version. Name the IC.',
            a: `A **parallel adder** adds two binary numbers of more than one bit (4-bit, 8-bit …), adding all bit pairs **at the same time** instead of one after another.

For n bits, **n full adders are connected in cascade**: the **carry-out of each stage is the carry-in of the next higher stage**, and **C0 = 0** for the LSB stage. Stage i gets Ai, Bi and Ci and gives Si and Ci+1; the last carry C4 is the output carry.

It adds large numbers **faster than serial** (bit-by-bit) addition, although each stage still waits for the carry rippling in from the right.

**IC 7483** is a 4-bit binary parallel adder: inputs A4–A1, B4–B1, carry-in C0; outputs S4–S1, carry-out C4.`,
            keys: ['at the same time', 'n full adders', 'cascade', 'carry-out of each stage is the carry-in of the next', 'C0 = 0', 'IC 7483'],
            drill: 'u2-padd',
            dg: [{
              type: 'blocks', w: 690, h: 230, caption: 'Fig. 5.2 4-bit parallel adder using full adders',
              nodes: [3, 2, 1, 0].map((k, i) => ({ id: 'f' + k, x: 110 + i * 130, y: 70, w: 90, h: 70, text: 'FA' + k })),
              edges: [
                ...[3, 2, 1, 0].flatMap((k, i) => [{ from: [110 + i * 130 + 25, 22], to: `f${k}.n-20`, label: 'A' + k }, { from: [110 + i * 130 + 65, 22], to: `f${k}.n20`, label: 'B' + k }, { from: `f${k}.s`, to: [110 + i * 130 + 45, 200], label: 'S' + k }]),
                { from: 'f0.w', to: 'f1.e', label: 'C1' }, { from: 'f1.w', to: 'f2.e', label: 'C2' }, { from: 'f2.w', to: 'f3.e', label: 'C3' },
                { from: [680, 105], to: 'f0.e', label: 'C0 = 0' }, { from: 'f3.w', to: [8, 105], label: 'Cout = C4' },
              ],
            }],
          },
          {
            id: 'u2-pyq-padd', kind: 'pyq',
            q: 'Add A = 1011 and B = 0110 using a 4-bit parallel adder, showing the inputs and outputs of every stage. [5]',
            a: `Each stage: **Sᵢ = Aᵢ ⊕ Bᵢ ⊕ Cᵢ**, **Cᵢ₊₁ = AᵢBᵢ + BᵢCᵢ + AᵢCᵢ**, with **C0 = 0**.

| Stage | Aᵢ | Bᵢ | Cᵢ (in) | Sᵢ | Cᵢ₊₁ (out) |
|---|---|---|---|---|---|
| FA0 | 1 | 0 | 0 | 1 | 0 |
| FA1 | 1 | 1 | 0 | 0 | 1 |
| FA2 | 0 | 1 | 1 | 0 | 1 |
| FA3 | 1 | 0 | 1 | 0 | 1 |

**Result: Cout S3S2S1S0 = 1 0001 = (17)₁₀** (11 + 6 = 17 ✓).`,
            keys: ['C0 = 0', 'FA0', 'FA3', '1 0001', '(17)₁₀', '11 + 6 = 17'],
            drill: 'u2-padd',
            dg: [{ type: 'matrix', rows: ['FA0', 'FA1', 'FA2', 'FA3'], cols: ['Ai', 'Bi', 'Ci in', 'Si', 'Ci+1'], cells: [[1, 0, 0, 1, 0], [1, 1, 0, 0, 1], [0, 1, 1, 0, 1], [1, 0, 1, 0, 1]].map((r) => r.map(String)), hl: [[3, 4], [0, 3], [1, 3], [2, 3], [3, 3]], caption: '1011 + 0110: highlighted = result 1 0001' }],
          },
          {
            id: 'u2-7483', kind: 'ic',
            q: 'Draw the pin diagram of IC 7483 and state its function.',
            a: `**IC 7483** is a **4-bit binary parallel adder** (four full adders with internal carry chain) in a 16-pin package.
- Inputs: **A4–A1**, **B4–B1** (two 4-bit numbers), **C0** = carry-in.
- Outputs: **Σ4–Σ1** (sum), **C4** = carry-out.
- Function: C4 Σ4Σ3Σ2Σ1 = A + B + C0.
- Note the unusual supply pins: **VCC = pin 5, GND = pin 12**.

Uses: n-bit binary adder (cascade C4 → C0 of the next IC), 2's-complement adder/subtractor, and the **BCD adder** (two 7483s). Pin numbers from the standard 7483 datasheet (the notes give only the signal names).`,
            keys: ['4-bit binary parallel adder', 'A4–A1', 'B4–B1', 'C0', 'C4', 'VCC = pin 5', 'GND = pin 12', 'BCD adder'],
            dg: [{ type: 'chip', title: 'IC 7483', sub: '4-bit binary adder', w: 250, left: [{ pin: '10  A1' }, { pin: '11  B1' }, { pin: '8  A2' }, { pin: '7  B2' }, { pin: '3  A3' }, { pin: '4  B3' }, { pin: '1  A4' }, { pin: '16  B4' }, { pin: '13  C0' }], right: [{ pin: 'Σ1  9' }, { pin: 'Σ2  6' }, { pin: 'Σ3  2' }, { pin: 'Σ4  15' }, { pin: 'C4  14' }], top: [{ pin: 'VCC', ext: 'pin 5' }], bottom: [{ pin: 'GND', ext: 'pin 12' }], caption: 'IC 7483 pin diagram (pin number beside each signal)' }],
          },
          {
            id: 'u2-bcd-concept', kind: 'concept',
            q: 'What is a BCD adder? Explain the three cases that decide whether correction is needed.',
            a: `A **BCD adder** adds two BCD digits and gives the result as a BCD digit (a BCD digit cannot be greater than **9**). The digits are first added in binary by **adder-1 (IC 7483)**; a second 7483 (**adder-2**) adds the correction.

- **Case 1: sum ≤ 9 and carry = 0** → already valid BCD; Y' = 0, adder-2 adds **0000** (output = adder-1 output).
- **Case 2: sum > 9 and carry = 0** → S3S2S1S0 = 1010–1111 (invalid); Y' = 1, adder-2 adds **0110**.
- **Case 3: sum ≤ 9 but carry = 1** (sums 16–19) → Y' = 1, adder-2 adds **0110**.

Correction signal **Y' = Cout + S3S2 + S3S1**; Y' is also the **output carry** (the next decade's digit).`,
            keys: ['cannot be greater than 9', 'adder-1', 'adder-2', 'sum ≤ 9 and carry = 0', 'sum > 9', 'carry = 1', '0110', "Y' = Cout + S3S2 + S3S1", 'output carry'],
            drill: 'u2-bcdadd', viz: 'arith',
          },
          {
            id: 'u2-bcd-corr', kind: 'circuit',
            q: 'Derive the correction logic of a BCD adder using a K-map.',
            a: `The correction must detect adder-1 sums **10 to 15** (S3S2S1S0 = 1010–1111) and the case **Cout = 1**.

Y (invalid code detector) = Σm(10, 11, 12, 13, 14, 15) of S3S2S1S0:
- Quad 12, 13, 14, 15 → **S3S2**
- Quad 10, 11, 14, 15 → **S3S1**

**Y = S3S2 + S3S1**, and the full correction signal is **Y' = Cout + S3S2 + S3S1**.

Y' drives **B2 and B1 of adder-2** (B3 = B0 = 0), so adder-2 adds **0110** when Y' = 1 and 0000 when Y' = 0. Y' is also the output carry.`,
            keys: ['10 to 15', 'Σm(10, 11, 12, 13, 14, 15)', 'S3S2', 'S3S1', "Y' = Cout + S3S2 + S3S1", 'B2 and B1 of adder-2', '0110'],
            drill: 'u2-bcdadd',
            dg: [
              kS(4, [10, 11, 12, 13, 14, 15], [G([12, 13, 14, 15], '(a) S3S2'), G([10, 11, 14, 15], '(b) S3S1')], 'K-map for Y (invalid BCD 10–15): Y = S3S2 + S3S1', { vars: V4('S') }),
              gates([{ id: 'a', type: 'and', in: ['S3', 'S2'] }, { id: 'c', type: 'and', in: ['S3', 'S1'], y: 72 }, { id: 'o', type: 'or', in: ['a', 'Cout', 'c'], out: "Y'", y: 32 }], "Correction logic: Y' = Cout + S3S2 + S3S1"),
            ],
          },
          {
            id: 'u2-pyq-bcd', kind: 'pyq',
            q: 'Explain a 4-bit BCD adder using IC 7483 with a neat diagram. Why is 0110 added for correction? Show the addition of (0111)BCD + (1001)BCD. [5]',
            a: `**Circuit:** **adder-1 (7483)** adds the BCD digits A3–A0 and B3–B0 with Cin = 0. The correction logic forms **Y' = Cout + S3S2 + S3S1**. **Adder-2 (7483)** adds S3S2S1S0 of adder-1 to **0 Y' Y' 0** (Y' on B2 and B1), Cin = 0; its own carry is not used. Y' is the **output carry**, adder-2 gives the BCD sum digit.

**Why 0110:** 4 bits count up to 15 (1111), but BCD uses only up to 9 (1001); the **six codes 1010–1111 are invalid**. Adding **6** skips those six codes and gives the correct BCD digit plus a carry to the next decade.

**Example 7 + 9:**
${C3}
Adder-1:   0111
         + 1001
         ------
         1 0000    Cout = 1, S = 0000 (Case 3: sum ≤ 9 but carry = 1)
Y' = Cout + S3S2 + S3S1 = 1  → add 0110
Adder-2:   0000
         + 0110
         ------
           0110
${C3}
Result = Y' then adder-2 output = **0001 0110 = (16)BCD** ✓`,
            keys: ['adder-1', 'adder-2', "Y' = Cout + S3S2 + S3S1", 'B2 and B1', 'output carry', 'six codes 1010–1111 are invalid', '0001 0110'],
            drill: 'u2-bcdadd',
            dg: [{
              type: 'blocks', w: 560, h: 410, caption: 'Fig. 5.3 BCD adder using two IC 7483',
              nodes: [
                { id: 'a1', x: 150, y: 40, w: 300, h: 60, text: 'Adder-1 (IC 7483)', sub: 'A + B, Cin = 0' },
                { id: 'cl', x: 15, y: 150, w: 200, h: 66, text: 'Correction logic', sub: "Y' = Cout + S3S2 + S3S1" },
                { id: 'a2', x: 240, y: 270, w: 300, h: 60, text: 'Adder-2 (IC 7483)', sub: "A = S3–S0, B = 0 Y' Y' 0" },
                { id: 'oc', x: 40, y: 375, w: 110, h: 22, text: 'Output carry', shape: 'text' },
                { id: 'os', x: 300, y: 375, w: 180, h: 22, text: 'BCD sum digit', shape: 'text' },
              ],
              edges: [
                { from: [250, 6], to: 'a1.n-50', label: 'B3–B0' }, { from: [380, 6], to: 'a1.n80', label: 'A3–A0' },
                { from: [390, 100], to: [390, 270], label: 'S3 S2 S1 S0' },
                { from: 'a1.w', to: 'cl.n', label: 'Cout' },
                { from: [250, 100], to: 'cl.e', label: 'S3, S2, S1' },
                { from: 'cl.s', to: 'a2.w', label: "Y' → B2, B1", lx: 178, ly: 289 },
                { from: 'cl.s-20', to: 'oc.n', label: "Y'" },
                { from: 'a2.s', to: 'os.n' },
              ],
            }],
          },
          {
            id: 'u2-bcd-ex', kind: 'numerical',
            q: 'Show the BCD adder working for 0011 + 0101 (3 + 5) and 0101 + 0110 (5 + 6).',
            a: `**Case 1: 3 + 5**
${C3}
  0011
+ 0101
------
0 1000    Cout = 0, S = 1000 (8 ≤ 9): Y' = 0 + 1·0 + 1·0 = 0 → no correction
${C3}
Result = **0000 1000 = (8)BCD**.

**Case 2: 5 + 6**
${C3}
  0101
+ 0110
------
0 1011    S = 1011 (11 > 9, invalid): Y = S3S1 = 1 → Y' = 1
  1011
+ 0110    correction
------
1 0001
${C3}
Result = Y' followed by 0001 = **0001 0001 = (11)BCD**.`,
            keys: ['1000', "Y' = 0", '1011', 'S3S1 = 1', '+ 0110', '0001 0001', '(11)BCD'],
            drill: 'u2-bcdadd',
          },
          {
            id: 'u2-why6', kind: 'concept',
            q: 'Why do we add 6 (0110) in BCD addition?',
            a: `Four binary digits can count up to **15 (1111)**, but BCD uses only the codes up to **9 (1001)**. The **six combinations 1010–1111 are invalid** in BCD. The difference between 15 and 9 is **6**, so whenever the 4-bit sum is more than 9 (or a carry is produced), adding **6 (0110)** **skips these six invalid codes**, leaving the correct BCD digit and producing the **carry to the next decade**.

Example: 5 + 6 = 1011 (invalid) → 1011 + 0110 = 1 0001 → carry 1, digit 1 = 11 ✓.`,
            keys: ['15 (1111)', '9 (1001)', 'six combinations 1010–1111 are invalid', '6 (0110)', 'skips these six invalid codes', 'carry to the next decade'],
            drill: 'u2-bcdadd',
          },
          {
            id: 'u2-bcdsub', kind: 'method',
            q: "Explain BCD subtraction using 9's complement.",
            a: `The **9's complement** of a decimal digit is the number that must be added to it to make **9** (complement of 3 is 6, of 7 is 2).

To find **B − A** (as in the notes):
1. Form the 9's complement of A and add it to B with a **conventional BCD adder** (with the + 0110 correction).
2. If the **carry output is 1**: add **0001** to the BCD adder output (**end-around carry**); the result is **positive**.
3. If the **carry output is 0**: take the **9's complement of the BCD adder output**; the result is **negative**.
4. In each case the carry out of the BCD adder is **complemented and taken as the borrow** output.`,
            keys: ["9's complement", 'conventional BCD adder', 'carry output is 1', 'end-around carry', 'positive', 'carry output is 0', 'negative', 'borrow'],
            drill: 'u2-bcdsub',
            dg: [{
              type: 'blocks', w: 560, h: 270, caption: "BCD subtraction B − A with 9's complement",
              nodes: [
                { id: 'n1', x: 140, y: 8, w: 280, h: 46, text: "B + 9's complement of A", sub: 'BCD adder' },
                { id: 'd', x: 205, y: 82, w: 150, h: 72, text: 'Carry = 1?', shape: 'diamond' },
                { id: 'y', x: 10, y: 190, w: 250, h: 62, text: 'Add 0001 (end-around)', sub: 'result positive, borrow 0' },
                { id: 'no', x: 300, y: 190, w: 250, h: 62, text: "9's complement of output", sub: 'result negative, borrow 1' },
              ],
              edges: [{ from: 'n1.s', to: 'd.n' }, { from: 'd.w', to: 'y.n', label: 'yes' }, { from: 'd.e', to: 'no.n', label: 'no' }],
            }],
          },
          {
            id: 'u2-bcdsub-ex', kind: 'numerical',
            q: "Using 9's complement BCD subtraction find B − A for (i) B = 8, A = 3 and (ii) B = 3, A = 8.",
            a: `**(i) B = 8, A = 3.** 9's complement of 3 = **6 = 0110**.
${C3}
  1000   (8)
+ 0110   (6)
------
  1110   (14 > 9) → + 0110 → 1 0100 : carry 1, digit 0100
${C3}
Carry = 1 → 0100 + 0001 = **0101**. **B − A = +5**, borrow = 1' = **0**.

**(ii) B = 3, A = 8.** 9's complement of 8 = **1 = 0001**.
${C3}
  0011   (3)
+ 0001   (1)
------
  0100   (4 ≤ 9), carry 0
${C3}
Carry = 0 → 9's complement of 0100 (4) = **0101** (5). **B − A = −5**, borrow = 0' = **1**.`,
            keys: ['0110', '1 0100', '0100 + 0001 = 0101', '+5', '0001', '0100', '−5', 'borrow'],
            drill: 'u2-bcdsub',
          },
        ],
      },
      // ================= 6 =================
      {
        id: 'u2-t6', title: '6 Multiplexer (MUX)',
        cards: [
          {
            id: 'u2-mux-def', kind: 'def',
            q: 'What is a multiplexer? List its types with the ICs.',
            a: `A **multiplexer** is a **multi-input, single-output** combinational circuit, also called a **data selector**. It has **2ⁿ input lines**, **n selection lines** and **one output**; the binary value on the select lines decides **which input is connected to the output**: Y = Σ mᵢ(select) · Iᵢ.

Types:
1. 2 : 1 MUX (**Quad IC 74157**)
2. 4 : 1 MUX (**Dual IC 74153**)
3. 8 : 1 MUX (**IC 74151**)
4. 16 : 1 MUX (**IC 74150**)`,
            keys: ['multi-input, single-output', 'data selector', '2ⁿ input lines', 'n selection lines', 'which input is connected to the output', '74157', '74153', '74151', '74150'],
            drill: 'u2-mux',
            dg: [{ type: 'chip', title: '2ⁿ : 1 MUX', left: [{ pin: 'I0', in: true }, { pin: 'I1', in: true }, { pin: 'I2', in: true }, { pin: '⋮' }, { pin: 'I(2ⁿ−1)', in: true }], right: [{ pin: 'Y', ext: 'output' }], bottom: [{ pin: 'S(n−1) … S0', ext: 'n select lines' }], caption: 'Multiplexer: one of 2ⁿ inputs is routed to Y' }],
          },
          {
            id: 'u2-mux-apps', kind: 'list',
            q: 'Give the applications, advantages and disadvantages of a multiplexer.',
            a: `**Applications:** **data selection**; **parallel to serial conversion**; **waveform generation**; communication systems and **telephone networks**; transmitting data from the computer system of a **spacecraft/satellite** to the ground system.

**Advantages:**
- The **number of wires** used is decreased.
- Reduces the **cost** and complexity of the circuit.
- Many combinational circuits can be **implemented using a MUX**.
- A MUX does **not require K-maps** and simplification.
- Can be extended to switch audio and video signals.

**Disadvantages:**
- **Additional delays** in switching ports and in I/O signals that propagate through the MUX.
- Limitation on the ports that can be used **at the same time**.`,
            keys: ['data selection', 'parallel to serial conversion', 'waveform generation', 'number of wires', 'cost', 'not require K-maps', 'additional delays', 'at the same time'],
          },
          {
            id: 'u2-mux21', kind: 'circuit',
            q: 'Draw the truth table and gate-level circuit of a 2 : 1 multiplexer.',
            a: `${C3}
S0 | Y
 0 | I0
 1 | I1
${C3}
**Y = S0'I0 + S0I1**

Circuit: a NOT gate makes S0'; AND gate 1 gets I0 and S0', AND gate 2 gets I1 and S0; an OR gate combines them. When S0 = 0 only the I0 gate is open, when S0 = 1 only the I1 gate.`,
            keys: ['S0 = 0', 'I0', "Y = S0'I0 + S0I1", 'NOT gate', 'AND gate', 'OR gate'],
            dg: [gates([{ id: 'a0', type: 'and', in: ['I0', "S0'"] }, { id: 'a1', type: 'and', in: ['I1', 'S0'] }, { id: 'o', type: 'or', in: ['a0', 'a1'], out: 'Y' }], "Fig. 6.1 2 : 1 MUX using gates (S0' from a NOT gate)")],
          },
          {
            id: 'u2-mux41', kind: 'circuit',
            q: 'Draw the truth table, expression and logic diagram of a 4 : 1 multiplexer.',
            a: `${C3}
S1 S0 | Y
 0  0 | I0
 0  1 | I1
 1  0 | I2
 1  1 | I3
${C3}
**Y = S1'S0'I0 + S1'S0I1 + S1S0'I2 + S1S0I3**

Circuit: two NOT gates (S1', S0'), **four 3-input AND gates** (each gets one data input and one combination of the select lines) and a **4-input OR gate**. Only the AND gate whose select combination is present passes its input to Y.`,
            keys: ["Y = S1'S0'I0 + S1'S0I1 + S1S0'I2 + S1S0I3", 'four 3-input AND gates', '4-input OR gate', 'NOT gates'],
            dg: [gates([{ id: 'a0', type: 'and', in: ['I0', "S1'", "S0'"] }, { id: 'a1', type: 'and', in: ['I1', "S1'", 'S0'] }, { id: 'a2', type: 'and', in: ['I2', 'S1', "S0'"] }, { id: 'a3', type: 'and', in: ['I3', 'S1', 'S0'] }, { id: 'o', type: 'or', in: ['a0', 'a1', 'a2', 'a3'], out: 'Y' }], 'Fig. 6.2 4 : 1 MUX using gates')],
          },
          {
            id: 'u2-mux81', kind: 'table',
            q: 'Give the truth table and output expression of an 8 : 1 multiplexer.',
            a: `${C3}
S2 S1 S0 | Y        S2 S1 S0 | Y
 0  0  0 | I0        1  0  0 | I4
 0  0  1 | I1        1  0  1 | I5
 0  1  0 | I2        1  1  0 | I6
 0  1  1 | I3        1  1  1 | I7
${C3}
**Y = Σ mᵢ(S2S1S0) · Iᵢ**, i = 0 … 7:

Y = S2'S1'S0'I0 + S2'S1'S0I1 + S2'S1S0'I2 + S2'S1S0I3 + S2S1'S0'I4 + S2S1'S0I5 + S2S1S0'I6 + S2S1S0I7

8 data inputs, **3 select lines**, 1 output; available as **IC 74151**.`,
            keys: ['Σ mᵢ(S2S1S0) · Iᵢ', "S2'S1'S0'I0", 'S2S1S0I7', '3 select lines', 'IC 74151'],
            dg: [{ type: 'chip', title: '8 : 1 MUX', left: range(8).map((i) => ({ pin: 'I' + i, in: true })), right: [{ pin: 'Y', ext: 'Y' }], bottom: [{ pin: 'S2' }, { pin: 'S1' }, { pin: 'S0' }], caption: '8 : 1 MUX block diagram' }],
          },
          {
            id: 'u2-mux161', kind: 'concept',
            q: 'Describe a 16 : 1 multiplexer.',
            a: `A 16 : 1 MUX has **16 data inputs I0–I15**, **4 select lines S3–S0** and one output:

**Y = Σ mᵢ(S3S2S1S0) · Iᵢ**, i = 0 … 15 (e.g. S3S2S1S0 = 1010 → Y = I10).

It is available as **IC 74150**, and can be built from smaller MUXes (two 8 : 1 + one 2 : 1, or five 4 : 1). With the 4 variables of a function on its select lines it implements **any 4-variable function** directly (Method 1).`,
            keys: ['16 data inputs', '4 select lines', 'Σ mᵢ(S3S2S1S0) · Iᵢ', 'IC 74150', 'any 4-variable function'],
            dg: [{ type: 'chip', title: '16 : 1 MUX', sub: 'IC 74150', left: range(16).map((i) => ({ pin: 'I' + i, in: true })), right: [{ pin: 'Y', ext: 'Y' }], bottom: [{ pin: 'S3' }, { pin: 'S2' }, { pin: 'S1' }, { pin: 'S0' }], caption: '16 : 1 MUX' }],
          },
          {
            id: 'u2-74151', kind: 'ic',
            q: 'Draw the pin diagram of IC 74151 and explain its working.',
            a: `**IC 74151** is an **8 : 1 multiplexer** (16 pins).

| Pin | Name | Function |
|---|---|---|
| 4, 3, 2, 1 | D0, D1, D2, D3 | data inputs 0–3 |
| 15, 14, 13, 12 | D4, D5, D6, D7 | data inputs 4–7 |
| 11, 10, 9 | A, B, C | select lines (**A = LSB, C = MSB**) |
| 7 | G' | **strobe / enable, active low** |
| 5 | Y | output |
| 6 | W | **complemented output Y'** |
| 16, 8 | VCC, GND | +5 V, ground |

Working: when **G' = 1** the IC is **disabled: Y = 0, W = 1**. When **G' = 0**, **Y = Dᵢ with i = (CBA)₂** and W = Y'.`,
            keys: ['8 : 1 multiplexer', 'A = LSB, C = MSB', 'active low', 'complemented output', "G' = 1", 'Y = 0, W = 1', 'Y = Dᵢ', '(CBA)₂'],
            drill: 'u2-mux',
            dg: [{ type: 'chip', title: 'IC 74151', sub: '8 : 1 MUX', w: 250, left: [{ pin: '4  D0' }, { pin: '3  D1' }, { pin: '2  D2' }, { pin: '1  D3' }, { pin: '15  D4' }, { pin: '14  D5' }, { pin: '13  D6' }, { pin: '12  D7' }, { pin: "7  G'" }], right: [{ pin: 'Y  5' }, { pin: 'W  6' }], bottom: [{ pin: 'C 9' }, { pin: 'B 10' }, { pin: 'A 11' }], top: [{ pin: 'VCC 16' }, { pin: 'GND 8' }], caption: 'IC 74151 pin diagram (pin numbers beside the signals)' }],
          },
          {
            id: 'u2-74153', kind: 'ic',
            q: 'Draw the pin diagram of IC 74153 and explain its working.',
            a: `**IC 74153** is a **dual 4 : 1 multiplexer**: two independent 4 : 1 MUXes that **share the select lines B, A**.

| Pin | Name | Function |
|---|---|---|
| 6, 5, 4, 3 | 1C0–1C3 | MUX-1 inputs 0–3 |
| 10, 11, 12, 13 | 2C0–2C3 | MUX-2 inputs 0–3 |
| 14, 2 | A, B | select (**A = LSB, B = MSB**), common |
| 1, 15 | 1G', 2G' | **strobes, active low** |
| 7, 9 | 1Y, 2Y | outputs |
| 16, 8 | VCC, GND | +5 V, ground |

Working: with **G' = 0**, **1Y = 1Cᵢ and 2Y = 2Cᵢ, i = (BA)₂**; with G' = 1 that half's output is **0**.`,
            keys: ['dual 4 : 1 multiplexer', 'share the select lines', 'A = LSB, B = MSB', 'active low', '1Y = 1Cᵢ', '(BA)₂', 'output is 0'],
            drill: 'u2-mux',
            dg: [{ type: 'chip', title: 'IC 74153', sub: 'dual 4 : 1 MUX', w: 270, left: [{ pin: "1  1G'" }, { pin: '6  1C0' }, { pin: '5  1C1' }, { pin: '4  1C2' }, { pin: '3  1C3' }, { pin: "15  2G'" }, { pin: '10  2C0' }, { pin: '11  2C1' }, { pin: '12  2C2' }, { pin: '13  2C3' }], right: [{ pin: '1Y  7' }, { pin: '2Y  9' }], bottom: [{ pin: 'B 2' }, { pin: 'A 14' }], top: [{ pin: 'VCC 16' }, { pin: 'GND 8' }], caption: 'IC 74153 pin diagram' }],
          },
          {
            id: 'u2-mux-method', kind: 'method',
            q: 'Explain the two methods of implementing a Boolean function using a multiplexer.',
            a: `**Method 1: 2ⁿ : 1 MUX for n variables.** Connect the **n variables to the n select lines**; connect **logic 1** to the inputs whose numbers are minterms of the function and **logic 0** to the rest. No K-map is needed.

**Method 2: 2ⁿ⁻¹ : 1 MUX for n variables.** Connect the **n − 1 most significant variables to the select lines** and use the **least significant variable** (say D) as data. Make an **implementation table**: under each input Iᵢ write the minterm numbers with D = 0 (row D') and D = 1 (row D), and mark (circle) the minterms of the function. For each column:
- no minterm marked → Iᵢ = **0**
- both marked → Iᵢ = **1**
- only the D' row marked → Iᵢ = **D'**
- only the D row marked → Iᵢ = **D**

Enable (strobe) G' is grounded.`,
            keys: ['n variables to the n select lines', 'logic 1', 'logic 0', 'n − 1 most significant variables', 'least significant variable', 'implementation table', 'both marked → 1', "only the D' row"],
            drill: 'u2-mux',
            dg: [{ type: 'matrix', rows: ["D'", 'D', 'Input'], cols: range(8).map((i) => 'I' + i), cells: [['0', '2', '4', '6', '8', '10', '12', '14'], ['1', '3', '5', '7', '9', '11', '13', '15'], ["D'", '1', '0', "D'", '1', '0', "D'", "D'"]], hl: [[0, 0], [0, 1], [1, 1], [0, 3], [0, 4], [1, 4], [0, 6], [0, 7]], caption: 'Implementation table for f = Σm(0, 2, 3, 6, 8, 9, 12, 14) (marked = minterm)' }],
          },
          {
            id: 'u2-pyq-mux8', kind: 'pyq',
            q: 'Implement f(A, B, C, D) = Σm(0, 2, 3, 6, 8, 9, 12, 14) using (i) a 16 : 1 MUX and (ii) an 8 : 1 MUX (IC 74151). [5]',
            a: `**(i) 16 : 1 MUX (Method 1):** A, B, C, D → S3, S2, S1, S0. **I0, I2, I3, I6, I8, I9, I12, I14 = 1** (logic 1); all other inputs = 0; enable G' grounded.

**(ii) 8 : 1 MUX (Method 2):** A, B, C → S2, S1, S0 (C, B, A pins of 74151); **D is the data variable**.

| | I0 | I1 | I2 | I3 | I4 | I5 | I6 | I7 |
|---|---|---|---|---|---|---|---|---|
| D' | **0** | **2** | 4 | **6** | **8** | 10 | **12** | **14** |
| D | 1 | **3** | 5 | 7 | **9** | 11 | 13 | 15 |
| Input | D' | 1 | 0 | D' | 1 | 0 | D' | D' |

**I0 = D', I1 = 1, I2 = 0, I3 = D', I4 = 1, I5 = 0, I6 = D', I7 = D'**; G' = 0; f at Y (pin 5).`,
            keys: ['S3, S2, S1, S0', 'I0, I2, I3, I6, I8, I9, I12, I14 = 1', 'D is the data variable', "I0 = D'", 'I1 = 1', 'I2 = 0', "I7 = D'"],
            drill: 'u2-mux',
            dg: [
              mux16(['1', '0', '1', '1', '0', '0', '1', '0', '1', '1', '0', '0', '1', '0', '1', '0'], 'Fig. 6.3 f using a 16 : 1 MUX'),
              c74151(["D'", '1', '0', "D'", '1', '0', "D'", "D'"], 'Fig. 6.4 the same f using an 8 : 1 MUX (IC 74151)'),
            ],
          },
          {
            id: 'u2-mux-ex2', kind: 'numerical',
            q: 'Implement f(A, B, C) = Σm(0, 2, 3) using IC 74153.',
            a: `Use **one half** of IC 74153 (a 4 : 1 MUX). **A → select B** (MSB, pin 2), **B → select A** (LSB, pin 14); **C is the data variable**.

| | I0 | I1 | I2 | I3 |
|---|---|---|---|---|
| C' | **0** | **2** | 4 | 6 |
| C | 1 | **3** | 5 | 7 |
| Input | C' | 1 | 0 | 0 |

**1C0 = C', 1C1 = 1, 1C2 = 0, 1C3 = 0**, strobe **1G' = 0**; f at 1Y.

Check: f = A'B'C' + A'B = m0 + m2 + m3 ✓`,
            keys: ['one half', 'A → select B', 'B → select A', 'C is the data variable', "1C0 = C'", '1C1 = 1', "1G' = 0"],
            drill: 'u2-mux',
            dg: [c74153(1, ["C'", '1', '0', '0'], '0 (GND)', ['A', 'B'], 'Fig. 6.5 f = Σm(0, 2, 3) using IC 74153')],
          },
          {
            id: 'u2-mux-ex3', kind: 'numerical',
            q: 'Implement f(A, B, C) = ΠM(0, 5, 7) using IC 74151.',
            a: `(The notes print "Π m(0, 5, 7)"; Π denotes maxterms.) **f = ΠM(0, 5, 7) = Σm(1, 2, 3, 4, 6)**.

IC 74151 is an 8 : 1 MUX, so the 3 variables go directly to the select lines (Method 1): **A → C** (pin 9, MSB), **B → B** (pin 10), **C → A** (pin 11, LSB).
- Maxterm inputs **D0, D5, D7 = 0**
- Minterm inputs **D1, D2, D3, D4, D6 = 1**
- **G' = 0**; f at **Y** (pin 5); W (pin 6) gives f'.`,
            keys: ['Σm(1, 2, 3, 4, 6)', 'A → C', 'C → A', 'D0, D5, D7 = 0', 'D1, D2, D3, D4, D6 = 1', "G' = 0", "W", "f'"],
            drill: 'u2-mux',
            dg: [c74151(['0', '1', '1', '1', '1', '0', '1', '0'], 'Fig. 6.6 f = ΠM(0, 5, 7) using IC 74151')],
          },
          {
            id: 'u2-mux-cascade', kind: 'circuit',
            q: 'Design an 8 : 1 multiplexer using 4 : 1 multiplexers.',
            a: `Use **two 4 : 1 MUXes and one 2 : 1 MUX**:
- **MUX-1** selects among **I0–I3** and **MUX-2** among **I4–I7**, both with the common select lines **S1S0**.
- A **2 : 1 MUX controlled by S2** selects between their outputs: **S2 = 0 → MUX-1**, **S2 = 1 → MUX-2**.

The overall truth table is the 8 : 1 table (S2S1S0 = 000 → I0 … 111 → I7).

With IC 74153 instead of the 2 : 1 MUX: drive the active-low strobes with **1G' = S2** and **2G' = S2'** (so half 1 works when S2 = 0, half 2 when S2 = 1) and **OR the two outputs** (a disabled half outputs 0).`,
            keys: ['two 4 : 1 MUXes and one 2 : 1 MUX', 'I0–I3', 'I4–I7', 'S1S0', 'S2 = 0 → MUX-1', 'S2 = 1 → MUX-2', "1G' = S2", 'OR the two outputs'],
            dg: [twoStage({ first: ['4 : 1\nMUX-1', '4 : 1\nMUX-2'], fsub: 'select S1 S0', inLabels: ['I0–I3', 'I4–I7'], last: '2 : 1\nMUX', lsub: 'select S2', sel: 'S2', cap: 'Fig. 6.7 8 : 1 MUX using two 4 : 1 MUX and one 2 : 1 MUX' })],
          },
          {
            id: 'u2-mux16-cascade', kind: 'concept',
            q: 'How is a 16 : 1 multiplexer built from smaller multiplexers?',
            a: `**(a) Two 8 : 1 MUXes + one 2 : 1 MUX:** MUX-1 takes I0–I7, MUX-2 takes I8–I15, both with select **S2S1S0**; a 2 : 1 MUX with select **S3** chooses MUX-1 (S3 = 0) or MUX-2 (S3 = 1).

**(b) Five 4 : 1 MUXes:** **four first-level** 4 : 1 MUXes (select **S1S0**) take I0–I3, I4–I7, I8–I11, I12–I15; a **second-level 4 : 1 MUX** with select **S3S2** picks one of their four outputs.

Rule: the **low-order select bits go to the first level**, the high-order bits to the last level.`,
            keys: ['two 8 : 1 MUXes', 'S3', 'five 4 : 1 MUXes', 'four first-level', 'S1S0', 'second-level 4 : 1 MUX', 'S3S2', 'low-order select bits'],
            dg: [
              twoStage({ first: ['8 : 1\nMUX-1', '8 : 1\nMUX-2'], fsub: 'select S2 S1 S0', inLabels: ['I0–I7', 'I8–I15'], last: '2 : 1\nMUX', lsub: 'select S3', sel: 'S3', cap: 'Fig. 6.8 16 : 1 MUX using two 8 : 1 MUX and one 2 : 1 MUX' }),
              twoStage({ first: ['4 : 1 MUX', '4 : 1 MUX', '4 : 1 MUX', '4 : 1 MUX'], fsub: 'select S1 S0', inLabels: ['I0–I3', 'I4–I7', 'I8–I11', 'I12–I15'], last: '4 : 1\nMUX', lsub: 'select S3 S2', bh: 60, gap: 16, sel: 'S3 S2', cap: '16 : 1 MUX using five 4 : 1 MUX' }),
            ],
          },
          {
            id: 'u2-mux-q1', kind: 'numerical',
            q: 'Implement f(A, B, C, D) = Σm(0, 2, 3, 7, 11, 14, 15) using an 8 : 1 multiplexer.',
            a: `A, B, C → S2, S1, S0; **D is data**.

| | I0 | I1 | I2 | I3 | I4 | I5 | I6 | I7 |
|---|---|---|---|---|---|---|---|---|
| D' | **0** | **2** | 4 | 6 | 8 | 10 | 12 | **14** |
| D | 1 | **3** | 5 | **7** | 9 | **11** | 13 | **15** |
| Input | D' | 1 | 0 | D | 0 | D | 0 | 1 |

**I0 = D', I1 = 1, I2 = 0, I3 = D, I4 = 0, I5 = D, I6 = 0, I7 = 1**; enable grounded.`,
            keys: ['D is data', "I0 = D'", 'I1 = 1', 'I3 = D', 'I5 = D', 'I7 = 1'],
            drill: 'u2-mux',
            dg: [c74151(["D'", '1', '0', 'D', '0', 'D', '0', '1'], 'Fig. 6.9 f = Σm(0, 2, 3, 7, 11, 14, 15) with an 8 : 1 MUX')],
          },
          {
            id: 'u2-mux-q2', kind: 'numerical',
            q: 'Implement f(A, B, C, D) = Σm(0, 1, 3, 5, 7) using IC 74153. How would ΠM(0, 1, 3, 5, 7) be implemented?',
            a: `(The notes print "ΣΠ(0, 1, 3, 5, 7)"; read as Σm, with the ΠM reading also solved.)

A 4-variable function needs 8 data positions; IC 74153 has two 4 : 1 halves. Use **B, C as the common select lines** (B → pin B, C → pin A), **D as data** and **A on the strobes**: half 1 is enabled when A = 0 (**1G' = A**, minterms 0–7), half 2 when A = 1 (**2G' = A'**, minterms 8–15); f = 1Y + 2Y.

| | I0 (BC=00) | I1 (01) | I2 (10) | I3 (11) |
|---|---|---|---|---|
| A = 0, D' | **0** | 2 | 4 | 6 |
| A = 0, D | **1** | **3** | **5** | **7** |
| Half 1 | 1 | D | D | D |
| A = 1 | 8, 9 | 10, 11 | 12, 13 | 14, 15 |
| Half 2 | 0 | 0 | 0 | 0 |

All half-2 inputs are 0, so only half 1 is needed: **1C0 = 1, 1C1 = 1C2 = 1C3 = D, 1G' = A, f = 1Y** (when A = 1 the half is disabled and f = 0).

**ΠM(0, 1, 3, 5, 7)** = Σm(2, 4, 6, 8–15): half 1: **1C0 = 0, 1C1 = 1C2 = 1C3 = D'**, 1G' = A; half 2: **2C0–2C3 = 1**, 2G' = A'; **f = 1Y + 2Y** (OR gate).`,
            keys: ['B, C as the common select lines', 'D as data', "1G' = A", "2G' = A'", '1C0 = 1', '1C1 = 1C2 = 1C3 = D', 'f = 1Y + 2Y'],
            drill: 'u2-mux',
            dg: [
              c74153(1, ['1', 'D', 'D', 'D'], 'A', ['B', 'C'], 'Fig. 6.10 f = Σm(0, 1, 3, 5, 7): one half, A on the strobe'),
              { type: 'blocks', w: 600, h: 250, caption: 'Fig. 6.11 f = ΠM(0, 1, 3, 5, 7) using both halves of IC 74153 (selects: B → pin B, C → pin A)',
                nodes: [{ id: 'ta', x: 4, y: 47, w: 30, h: 20, text: 'A', shape: 'text' }, { id: 'tb', x: 4, y: 177, w: 30, h: 20, text: "A'", shape: 'text' }, { id: 'h1', x: 110, y: 10, w: 220, h: 95, text: 'IC 74153 half 1', sub: "1C0 = 0\n1C1 = 1C2 = 1C3 = D'" }, { id: 'h2', x: 110, y: 140, w: 220, h: 95, text: 'IC 74153 half 2', sub: '2C0 = 2C1 = 2C2 = 2C3 = 1' }, { id: 'or', x: 440, y: 95, w: 60, h: 56, shape: 'or' }, { id: 'f', x: 540, y: 113, w: 40, h: 20, text: 'f', shape: 'text' }],
                edges: [{ from: 'ta.e', to: 'h1.w', label: "1G'", lx: 72, ly: 42 }, { from: 'tb.e', to: 'h2.w', label: "2G'", lx: 72, ly: 172 }, { from: 'h1.e', to: 'or.w-12', label: '1Y', lx: 360, ly: 45 }, { from: 'h2.e', to: 'or.w12', label: '2Y', lx: 360, ly: 175 }, { from: 'or.e', to: 'f.w' }] },
            ],
          },
          {
            id: 'u2-pyq-mux4', kind: 'pyq',
            q: 'What is a multiplexer? Draw the truth table and logic diagram of a 4 : 1 MUX and explain IC 74153. Implement f(A, B, C) = Σm(0, 3, 4) using IC 74153. [5]',
            a: `**Multiplexer:** a multi-input, single-output **data selector** with 2ⁿ inputs, n select lines and one output; the select code decides which input reaches the output.

**4 : 1 MUX:** S1S0 = 00, 01, 10, 11 → Y = I0, I1, I2, I3; **Y = S1'S0'I0 + S1'S0I1 + S1S0'I2 + S1S0I3** (4 three-input ANDs + 4-input OR).

**IC 74153:** **dual 4 : 1 MUX**, common selects B (MSB, pin 2) and A (LSB, pin 14), inputs 1C0–1C3 (pins 6–3) and 2C0–2C3 (pins 10–13), **active-low strobes** 1G' (1), 2G' (15), outputs 1Y (7), 2Y (9); VCC 16, GND 8. G' = 0 → Y = Cᵢ, i = (BA)₂; G' = 1 → Y = 0.

**f = Σm(0, 3, 4):** A → select B, B → select A, **C is data**.

| | I0 | I1 | I2 | I3 |
|---|---|---|---|---|
| C' | **0** | 2 | **4** | 6 |
| C | 1 | **3** | 5 | 7 |
| Input | C' | C | C' | 0 |

**1C0 = C', 1C1 = C, 1C2 = C', 1C3 = 0, 1G' = 0**. Check: A'B'C' + A'BC + AB'C' = m0 + m3 + m4 ✓`,
            keys: ['data selector', "Y = S1'S0'I0 + S1'S0I1 + S1S0'I2 + S1S0I3", 'dual 4 : 1 MUX', 'active-low strobes', 'C is data', "1C0 = C'", '1C1 = C', '1C3 = 0'],
            drill: 'u2-mux',
            dg: [
              gates([{ id: 'a0', type: 'and', in: ['I0', "S1'", "S0'"] }, { id: 'a1', type: 'and', in: ['I1', "S1'", 'S0'] }, { id: 'a2', type: 'and', in: ['I2', 'S1', "S0'"] }, { id: 'a3', type: 'and', in: ['I3', 'S1', 'S0'] }, { id: 'o', type: 'or', in: ['a0', 'a1', 'a2', 'a3'], out: 'Y' }], '4 : 1 MUX logic diagram'),
              c74153(1, ["C'", 'C', "C'", '0'], '0 (GND)', ['A', 'B'], 'Fig. 6.12 f = Σm(0, 3, 4) using IC 74153'),
            ],
          },
        ],
      },
      // ================= 7 =================
      {
        id: 'u2-t7', title: '7 Demultiplexer (DEMUX)',
        cards: [
          {
            id: 'u2-demux-def', kind: 'def',
            q: 'What is a demultiplexer? List its types with the ICs.',
            a: `A **demultiplexer** is a combinational circuit with **only 1 input line**, **N select lines** and **2ᴺ output lines**. It is a **single-input, multi-output** circuit: the information on the input is **directed to the output line selected** by the select inputs, so it is a **data distributor**. Yᵢ = mᵢ(select) · D.

Types:
1. 1 : 2 DEMUX
2. 1 : 4 DEMUX (**Dual IC 74139**)
3. 1 : 8 DEMUX (**IC 74138**)
4. 1 : 16 DEMUX (**IC 74154**)`,
            keys: ['only 1 input line', '2ᴺ output lines', 'single-input, multi-output', 'directed to the output line selected', 'data distributor', '74139', '74138', '74154'],
            dg: [{ type: 'chip', title: '1 : 8 DEMUX', left: [{ pin: 'D', ext: 'data in', in: true }], right: range(8).map((i) => ({ pin: 'Y' + i })), bottom: [{ pin: 'S2' }, { pin: 'S1' }, { pin: 'S0' }], caption: '1 : 8 DEMUX: D goes to the output selected by S2S1S0' }],
          },
          {
            id: 'u2-demux-apps', kind: 'list',
            q: 'Give the applications, advantages and disadvantages of a demultiplexer.',
            a: `**Applications:** **data routing** in input/output devices; digital control systems (select one signal from a mutual stream); data transmission in **synchronous systems** and data acquisition; **generating Boolean functions**; **serial to parallel converters**; broadcasting of **ATM packets**.

**Advantages:** increases the **efficiency of communication** systems; can **separate different signals** from a mixed stream; can **decode the signals produced by a multiplexer**.

**Disadvantages:** can cause **wastage of bandwidth**; **synchronisation** of signals can create a **delay**.`,
            keys: ['data routing', 'generating Boolean functions', 'serial to parallel', 'efficiency of communication', 'decode the signals produced by a multiplexer', 'wastage of bandwidth', 'delay'],
          },
          {
            id: 'u2-mux-vs-demux', kind: 'compare',
            q: 'Compare a multiplexer and a demultiplexer.',
            a: `| | Multiplexer | Demultiplexer |
|---|---|---|
| Function | **data selector** | **data distributor** |
| Inputs / outputs | 2ⁿ inputs, **1 output** | **1 input**, 2ⁿ outputs |
| Select lines | n | n |
| Equation | Y = Σ mᵢ(S)·Iᵢ | Yᵢ = mᵢ(S)·D |
| Conversion | **parallel to serial** | **serial to parallel** |
| Function implementation | inputs tied to 0/1/variable, no extra gate | D = 1, **OR gate** on minterm outputs |
| ICs | 74157, 74153, 74151, 74150 | 74139, 74138, 74154 |`,
            keys: ['data selector', 'data distributor', '1 output', '1 input', 'parallel to serial', 'serial to parallel', 'OR gate'],
          },
          {
            id: 'u2-demux12', kind: 'circuit',
            q: 'Draw the truth table and logic diagram of a 1 : 2 demultiplexer.',
            a: `${C3}
S | Y1 Y0
0 |  0  D
1 |  D  0
${C3}
**Y0 = S'·D**, **Y1 = S·D**

Circuit: a NOT gate gives S'; two 2-input AND gates (D·S' → Y0, D·S → Y1).`,
            keys: ["Y0 = S'·D", 'Y1 = S·D', 'NOT gate', 'AND gates'],
            dg: [gates([{ id: 'y0', type: 'and', in: ['D', "S'"], out: 'Y0' }, { id: 'y1', type: 'and', in: ['D', 'S'], out: 'Y1' }], '1 : 2 DEMUX using gates')],
          },
          {
            id: 'u2-demux14', kind: 'circuit',
            q: 'Draw the truth table, equations and logic diagram of a 1 : 4 demultiplexer.',
            a: `${C3}
S1 S0 | Y3 Y2 Y1 Y0
 0  0 |  0  0  0  D
 0  1 |  0  0  D  0
 1  0 |  0  D  0  0
 1  1 |  D  0  0  0
${C3}
**Y0 = S1'S0'D, Y1 = S1'S0D, Y2 = S1S0'D, Y3 = S1S0D**

Circuit: two NOT gates (S1', S0') and **four 3-input AND gates**, each receiving D and one select combination.`,
            keys: ["Y0 = S1'S0'D", "Y1 = S1'S0D", "Y2 = S1S0'D", 'Y3 = S1S0D', 'four 3-input AND gates'],
            dg: [gates([{ id: 'y0', type: 'and', in: ['D', "S1'", "S0'"], out: 'Y0' }, { id: 'y1', type: 'and', in: ['D', "S1'", 'S0'], out: 'Y1' }, { id: 'y2', type: 'and', in: ['D', 'S1', "S0'"], out: 'Y2' }, { id: 'y3', type: 'and', in: ['D', 'S1', 'S0'], out: 'Y3' }], 'Fig. 7.1 1 : 4 DEMUX using gates')],
          },
          {
            id: 'u2-demux18', kind: 'table',
            q: 'Give the truth table and output equations of a 1 : 8 demultiplexer.',
            a: `${C3}
S2 S1 S0 | Y7 Y6 Y5 Y4 Y3 Y2 Y1 Y0
 0  0  0 |  0  0  0  0  0  0  0  D
 0  0  1 |  0  0  0  0  0  0  D  0
 0  1  0 |  0  0  0  0  0  D  0  0
 0  1  1 |  0  0  0  0  D  0  0  0
 1  0  0 |  0  0  0  D  0  0  0  0
 1  0  1 |  0  0  D  0  0  0  0  0
 1  1  0 |  0  D  0  0  0  0  0  0
 1  1  1 |  D  0  0  0  0  0  0  0
${C3}
**Yᵢ = mᵢ(S2S1S0) · D**, e.g. **Y0 = S2'S1'S0'D**, **Y5 = S2S1'S0D**, **Y7 = S2S1S0D**. Eight 4-input AND gates (D + three select literals) realise it; IC 74138 is used as a 1 : 8 DEMUX.`,
            keys: ['Yᵢ = mᵢ(S2S1S0) · D', "Y0 = S2'S1'S0'D", "Y5 = S2S1'S0D", 'Y7 = S2S1S0D', 'IC 74138'],
            drill: 'u2-dec',
            dg: [{ type: 'matrix', rows: range(8).map((i) => b(i, 3)), cols: ['Y7', 'Y6', 'Y5', 'Y4', 'Y3', 'Y2', 'Y1', 'Y0'], cells: range(8).map((i) => range(8).map((j) => (7 - j === i ? 'D' : '0'))), hl: range(8).map((i) => [i, 7 - i]), caption: '1 : 8 DEMUX truth table (row = S2S1S0)' }],
          },
          {
            id: 'u2-demux116', kind: 'concept',
            q: 'Describe a 1 : 16 demultiplexer and how it is built from smaller DEMUXes.',
            a: `A **1 : 16 DEMUX** has **one data input D**, **four select lines S3S2S1S0** and **sixteen outputs Y0–Y15**: **Yᵢ = mᵢ(S3S2S1S0) · D** (e.g. Y0 = S3'S2'S1'S0'D, Y15 = S3S2S1S0D). It is available as **IC 74154**.

It can be built from **two 1 : 8 DEMUXes and one 1 : 2 DEMUX**: the 1 : 2 DEMUX (select **S3**) sends D to DEMUX-1 (Y0–Y7) when S3 = 0 or to DEMUX-2 (Y8–Y15) when S3 = 1; S2S1S0 are common to both 1 : 8 DEMUXes.`,
            keys: ['one data input', 'four select lines', 'sixteen outputs', 'Yᵢ = mᵢ(S3S2S1S0) · D', 'IC 74154', 'two 1 : 8 DEMUXes and one 1 : 2 DEMUX', 'S3'],
            dg: [{
              type: 'blocks', w: 580, h: 290, caption: '1 : 16 DEMUX from one 1 : 2 and two 1 : 8 DEMUX',
              nodes: [{ id: 'd', x: 110, y: 105, w: 110, h: 76, text: '1 : 2\nDEMUX', sub: 'select S3' }, { id: 'm1', x: 330, y: 10, w: 130, h: 100, text: '1 : 8\nDEMUX-1', sub: 'S2 S1 S0' }, { id: 'm2', x: 330, y: 176, w: 130, h: 100, text: '1 : 8\nDEMUX-2', sub: 'S2 S1 S0' }],
              edges: [{ from: [20, 143], to: 'd.w', label: 'D' }, { from: 'd.e-18', to: 'm1.w', label: 'Y0' }, { from: 'd.e18', to: 'm2.w', label: 'Y1' }, { from: 'm1.e', to: [570, 60], label: 'Y0–Y7' }, { from: 'm2.e', to: [570, 226], label: 'Y8–Y15' }],
            }],
          },
          {
            id: 'u2-demux-cascade', kind: 'circuit',
            q: 'Design a 1 : 8 demultiplexer using 1 : 4 and 1 : 2 demultiplexers.',
            a: `Use **one 1 : 2 DEMUX and two 1 : 4 DEMUXes**:
- The **1 : 2 DEMUX (select S2)** routes D to **DEMUX-1 when S2 = 0** (outputs **Y0–Y3**) or to **DEMUX-2 when S2 = 1** (outputs **Y4–Y7**).
- **S1S0 are common** to both 1 : 4 DEMUXes and pick the output inside the selected group.

Check: S2S1S0 = 101 → 1 : 2 sends D to DEMUX-2, S1S0 = 01 → its Y1 = overall **Y5** ✓`,
            keys: ['one 1 : 2 DEMUX and two 1 : 4 DEMUXes', 'select S2', 'DEMUX-1 when S2 = 0', 'Y0–Y3', 'Y4–Y7', 'S1S0 are common'],
            dg: [{
              type: 'blocks', w: 580, h: 290, caption: 'Fig. 7.3 1 : 8 DEMUX using one 1 : 2 and two 1 : 4 DEMUX',
              nodes: [{ id: 'd', x: 110, y: 105, w: 110, h: 76, text: '1 : 2\nDEMUX', sub: 'select S2' }, { id: 'm1', x: 330, y: 10, w: 130, h: 100, text: '1 : 4\nDEMUX-1', sub: 'S1 S0' }, { id: 'm2', x: 330, y: 176, w: 130, h: 100, text: '1 : 4\nDEMUX-2', sub: 'S1 S0' }],
              edges: [{ from: [20, 143], to: 'd.w', label: 'D' }, { from: 'd.e-18', to: 'm1.w', label: 'Y0' }, { from: 'd.e18', to: 'm2.w', label: 'Y1' }, { from: 'm1.e', to: [570, 60], label: 'Y0–Y3' }, { from: 'm2.e', to: [570, 226], label: 'Y4–Y7' }],
            }],
          },
          {
            id: 'u2-demux-impl', kind: 'method',
            q: 'How is a Boolean function implemented using a demultiplexer?',
            a: `1. Use a **1 : 2ⁿ DEMUX** for an n-variable function; connect the variables to the select lines (MSB to the highest select line).
2. Make the **data input D = 1**. Then each output is exactly one minterm of the select variables: **Yᵢ = mᵢ**.
3. Any SOP function is obtained by **ORing the outputs** that correspond to its minterms (a ΠM function is first converted to Σm).
4. **Several functions of the same variables can share one DEMUX**: one OR gate per function.`,
            keys: ['1 : 2ⁿ DEMUX', 'data input D = 1', 'Yᵢ = mᵢ', 'ORing the outputs', 'share one DEMUX'],
            drill: 'u2-dec',
          },
          {
            id: 'u2-demux-ex1', kind: 'numerical',
            q: 'Implement f(A, B, C) = Σm(0, 1, 3, 5) using a demultiplexer.',
            a: `Use a **1 : 8 DEMUX**, **D = 1**, A B C → S2 S1 S0, so Yᵢ = mᵢ.

**f = Y0 + Y1 + Y3 + Y5** (one **4-input OR gate**).`,
            keys: ['1 : 8 DEMUX', 'D = 1', 'S2 S1 S0', 'f = Y0 + Y1 + Y3 + Y5', '4-input OR gate'],
            drill: 'u2-dec',
            dg: [demux18('Fig. 7.4 1 : 8 DEMUX with D = 1'), gates([orOf([0, 1, 3, 5], 'f')], 'f = Y0 + Y1 + Y3 + Y5')],
          },
          {
            id: 'u2-pyq-demux', kind: 'pyq',
            q: 'Explain a 1 : 8 demultiplexer with its truth table. Implement a full adder using a 1 : 8 demultiplexer. Also design a 1 : 8 DEMUX using 1 : 4 and 1 : 2 DEMUXes. [5]',
            a: `**1 : 8 DEMUX:** one data input D, select lines S2S1S0, outputs Y0–Y7; D appears on the output whose number is (S2S1S0)₂, all others 0: **Yᵢ = mᵢ(S2S1S0)·D** (Y0 = S2'S1'S0'D … Y7 = S2S1S0D). Truth table: S2S1S0 = 000 → Y0 = D, 001 → Y1 = D, …, 111 → Y7 = D.

**Full adder:** from the truth table **Sum = Σm(1, 2, 4, 7)**, **Cout = Σm(3, 5, 6, 7)**. A, B, Cin → S2, S1, S0, **D = 1** (so Yᵢ = mᵢ):
- **Sum = Y1 + Y2 + Y4 + Y7**
- **Cout = Y3 + Y5 + Y6 + Y7**
(two 4-input OR gates).

**1 : 8 from 1 : 4 and 1 : 2:** a 1 : 2 DEMUX with select **S2** sends D to DEMUX-1 (S2 = 0 → Y0–Y3) or DEMUX-2 (S2 = 1 → Y4–Y7); S1S0 drive both 1 : 4 DEMUXes.`,
            keys: ['Yᵢ = mᵢ(S2S1S0)·D', 'Sum = Σm(1, 2, 4, 7)', 'Cout = Σm(3, 5, 6, 7)', 'D = 1', 'Sum = Y1 + Y2 + Y4 + Y7', 'Cout = Y3 + Y5 + Y6 + Y7', 'select S2'],
            drill: 'u2-dec',
            dg: [{ ...demux18('Fig. 7.5 Full adder using 1 : 8 DEMUX'), bottom: [{ pin: 'S2', ext: 'A' }, { pin: 'S1', ext: 'B' }, { pin: 'S0', ext: 'Cin' }] }, gates([orOf([1, 2, 4, 7], 'Sum'), orOf([3, 5, 6, 7], 'Cout')], 'Output OR gates')],
          },
          {
            id: 'u2-demux-q1', kind: 'numerical',
            q: "Implement Y = A'B'C' + A'BC + ABC + AB'C' using a demultiplexer.",
            a: `Minterms: A'B'C' = m0, A'BC = m3, ABC = m7, AB'C' = m4 ⇒ **Y = Σm(0, 3, 4, 7)**.

1 : 8 DEMUX, **D = 1**, A B C → S2 S1 S0: **Y = Y0 + Y3 + Y4 + Y7** (4-input OR gate).`,
            keys: ['m0', 'm3', 'm7', 'm4', 'Σm(0, 3, 4, 7)', 'D = 1', 'Y = Y0 + Y3 + Y4 + Y7'],
            drill: 'u2-dec',
            dg: [demux18('Fig. 7.6 1 : 8 DEMUX with D = 1'), gates([orOf([0, 3, 4, 7], 'Y')], 'Y = Y0 + Y3 + Y4 + Y7')],
          },
          {
            id: 'u2-demux-q2', kind: 'numerical',
            q: 'Implement y0(A, B, C) = Σm(0, 3, 4) and y1(A, B, C) = Σm(0, 1, 7) using a demultiplexer.',
            a: `Both functions use the same variables, so **one 1 : 8 DEMUX** (D = 1, A B C → S2 S1 S0) is shared, with **two 3-input OR gates**:
- **y0 = Y0 + Y3 + Y4**
- **y1 = Y0 + Y1 + Y7**

(Output Y0 feeds both OR gates.)`,
            keys: ['one 1 : 8 DEMUX', 'D = 1', 'two 3-input OR gates', 'y0 = Y0 + Y3 + Y4', 'y1 = Y0 + Y1 + Y7'],
            drill: 'u2-dec',
            dg: [demux18('Fig. 7.7 one DEMUX for two functions'), gates([orOf([0, 3, 4], 'y0'), orOf([0, 1, 7], 'y1')], 'Output OR gates')],
          },
        ],
      },
      // ================= 8 =================
      {
        id: 'u2-t8', title: '8 Decoder and IC 74138',
        cards: [
          {
            id: 'u2-dec-def', kind: 'def',
            q: 'What is a binary decoder? How is a decoder related to a demultiplexer?',
            a: `A **binary decoder** converts a binary code into a set of outputs. The information is applied on **N input lines** and the decoder has **2ᴺ output lines**; for each input combination **exactly one output is activated** (an **N-to-2ᴺ decoder**, e.g. 3 : 8). Each output is one minterm of the inputs.

A **decoder with an enable input works as a demultiplexer**: the **enable acts as the data input** and the decoder inputs act as the **select lines**. That is why IC 74138 is called a 3 : 8 decoder / 1 : 8 demultiplexer.`,
            keys: ['N input lines', '2ᴺ output lines', 'exactly one output is activated', 'N-to-2ᴺ decoder', 'enable input works as a demultiplexer', 'enable acts as the data input', 'select lines'],
            drill: 'u2-dec',
          },
          {
            id: 'u2-dec38', kind: 'circuit',
            q: 'Draw the truth table, output equations and logic diagram of a 3 : 8 line decoder.',
            a: `${C3}
E A2 A1 A0 | Y7 Y6 Y5 Y4 Y3 Y2 Y1 Y0
0  x  x  x |  0  0  0  0  0  0  0  0
1  0  0  0 |  0  0  0  0  0  0  0  1
1  0  0  1 |  0  0  0  0  0  0  1  0
1  0  1  0 |  0  0  0  0  0  1  0  0
1  0  1  1 |  0  0  0  0  1  0  0  0
1  1  0  0 |  0  0  0  1  0  0  0  0
1  1  0  1 |  0  0  1  0  0  0  0  0
1  1  1  0 |  0  1  0  0  0  0  0  0
1  1  1  1 |  1  0  0  0  0  0  0  0
${C3}
**Y0 = A2'A1'A0', Y1 = A2'A1'A0, Y2 = A2'A1A0', Y3 = A2'A1A0, Y4 = A2A1'A0', Y5 = A2A1'A0, Y6 = A2A1A0', Y7 = A2A1A0** (each ANDed with E when an enable is present).

Circuit: three NOT gates and **eight 3-input AND gates**, one per minterm (with inputs A2 = A, A1 = B, A0 = C the outputs D0–D7 are the minterms of A, B, C).`,
            keys: ['E = 0', "Y0 = A2'A1'A0'", 'Y7 = A2A1A0', 'ANDed with E', 'eight 3-input AND gates', 'minterm'],
            dg: [gates(range(8).map((i) => ({ id: 'd' + i, type: 'and', in: [['A', 'B', 'C'][0] + (i & 4 ? '' : "'"), 'B' + (i & 2 ? '' : "'"), 'C' + (i & 1 ? '' : "'")], out: 'D' + i })), 'Fig. 8.1 3 : 8 decoder using AND gates (A = A2, B = A1, C = A0)')],
          },
          {
            id: 'u2-74138', kind: 'ic',
            q: 'Explain IC 74138 with its pin diagram and function table.',
            a: `**IC 74138** is a **3 : 8 decoder / 1 : 8 demultiplexer** (16 pins).
- **Select inputs** C (MSB, pin 3), B (pin 2), A (LSB, pin 1).
- **Enables:** G1 (pin 6) **active high**; G2A' (pin 4), G2B' (pin 5) **active low**. The IC works only when **G1 = 1 and G2A' = G2B' = 0**.
- **Outputs Y0'–Y7' are active low** (pins 15–9 and 7): the selected output goes LOW, i.e. **Yᵢ' = mᵢ' = Mᵢ**.
- VCC = pin 16, GND = pin 8.

| G1 | G2A' | G2B' | C B A | Outputs |
|---|---|---|---|---|
| 0 | X | X | XXX | all Y' = 1 |
| X | 1 | X | XXX | all Y' = 1 |
| X | X | 1 | XXX | all Y' = 1 |
| 1 | 0 | 0 | i = (CBA)₂ | Yᵢ' = 0, others 1 |

**As a 1 : 8 DEMUX:** apply the data to **G2A'** (with G1 = 1, G2B' = 0); the selected output follows the data.`,
            keys: ['3 : 8 decoder / 1 : 8 demultiplexer', 'active high', 'active low', "G1 = 1 and G2A' = G2B' = 0", 'outputs Y0\'–Y7\' are active low', "Yᵢ' = mᵢ' = Mᵢ", "G2A'"],
            drill: 'u2-dec',
            dg: [{ type: 'chip', title: 'IC 74138', sub: '3 : 8 decoder', w: 270, left: [{ pin: '1  A' }, { pin: '2  B' }, { pin: '3  C' }, { pin: "4  G2A'" }, { pin: "5  G2B'" }, { pin: '6  G1' }], right: [{ pin: "Y0'  15" }, { pin: "Y1'  14" }, { pin: "Y2'  13" }, { pin: "Y3'  12" }, { pin: "Y4'  11" }, { pin: "Y5'  10" }, { pin: "Y6'  9" }, { pin: "Y7'  7" }], top: [{ pin: 'VCC 16' }, { pin: 'GND 8' }], caption: 'IC 74138 pin diagram (pin number beside each signal)' }],
          },
          {
            id: 'u2-74138-impl', kind: 'method',
            q: 'How are Boolean functions implemented with IC 74138 (active-low outputs)?',
            a: `Connect the variables to the select inputs (MSB → C, LSB → A) and enable the IC (**G1 = +5 V, G2A' = G2B' = GND**). Each output then gives **Yᵢ' = mᵢ'** (= Mᵢ).

- **f = Σm(a, b, …)** = mₐ + m_b + … = (mₐ' · m_b' · …)' → **NAND the corresponding outputs** (De Morgan).
- **f = ΠM(a, b, …)** = Mₐ · M_b · … → **AND the outputs of the maxterm numbers**.

Either form works for any function; choose the one with **fewer gate inputs** (e.g. ΠM(0, 1, 7) = AND of 3 outputs instead of NAND of 5).`,
            keys: ["G1 = +5 V", "Yᵢ' = mᵢ'", 'NAND the corresponding outputs', 'De Morgan', 'AND the outputs of the maxterm numbers', 'fewer gate inputs'],
            drill: 'u2-dec',
          },
          {
            id: 'u2-74138-fa', kind: 'numerical',
            q: 'Implement a full adder using IC 74138.',
            a: `A, B, Cin → **C, B, A** select pins; **G1 = 1, G2A' = G2B' = 0**. The outputs are active low (Yᵢ' = mᵢ').

- **Sum = Σm(1, 2, 4, 7) = NAND(Y1', Y2', Y4', Y7')**
- **Cout = Σm(3, 5, 6, 7) = NAND(Y3', Y5', Y6', Y7')**

Hardware: one 74138 and **two 4-input NAND gates**.`,
            keys: ['C, B, A', "G1 = 1, G2A' = G2B' = 0", 'Sum = Σm(1, 2, 4, 7)', "NAND(Y1', Y2', Y4', Y7')", 'Cout = Σm(3, 5, 6, 7)', "NAND(Y3', Y5', Y6', Y7')", 'two 4-input NAND gates'],
            drill: 'u2-dec',
            dg: [c74138('Fig. 8.2 IC 74138 with A, B, Cin on C, B, A', ['A', 'B', 'Cin']), gates([{ id: 's', type: 'nand', in: yl([1, 2, 4, 7]), out: 'Sum' }, { id: 'c', type: 'nand', in: yl([3, 5, 6, 7]), out: 'Cout' }], 'Two 4-input NAND gates')],
          },
          {
            id: 'u2-74138-q1', kind: 'numerical',
            q: 'Implement y0(A, B, C) = Σm(0, 3, 4) and y1(A, B, C) = ΠM(0, 1, 7) using IC 74138.',
            a: `(The notes print "ΣΠ(0, 1, 7)" for y1; taken as ΠM, i.e. y1 = Σm(2, 3, 4, 5, 6).)

Connections: **A → C (pin 3), B → B (pin 2), C → A (pin 1)**; **G1 = +5 V, G2A' = G2B' = GND**.
- **y0 = NAND(Y0', Y3', Y4')** (Σm → NAND)
- **y1 = AND(Y0', Y1', Y7')** (ΠM → AND), equivalent to NAND of Y2', Y3', Y4', Y5', Y6'; the AND form needs fewer inputs.`,
            keys: ['A → C', 'C → A', "G2A' = G2B' = GND", "y0 = NAND(Y0', Y3', Y4')", "y1 = AND(Y0', Y1', Y7')", 'fewer inputs'],
            drill: 'u2-dec',
            dg: [c74138('Fig. 8.3 IC 74138 connections'), gates([{ id: 'p', type: 'nand', in: yl([0, 3, 4]), out: 'y0' }, { id: 'q', type: 'and', in: yl([0, 1, 7]), out: 'y1' }], "y0 = NAND(Y0', Y3', Y4'), y1 = AND(Y0', Y1', Y7')")],
          },
          {
            id: 'u2-pyq-74138', kind: 'pyq',
            q: 'Explain IC 74138 (pin functions and enable inputs) and implement the multiple-output function y0 = Σm(0, 3, 4), y1 = Σm(0, 1, 7), y2 = Σm(0, 5, 6), y3 = ΠM(1, 4, 7) using it. [5]',
            a: `**IC 74138:** 3 : 8 decoder / 1 : 8 DEMUX. Select inputs **C (MSB, pin 3), B (pin 2), A (LSB, pin 1)**; enables **G1 (pin 6) active high**, **G2A' (4), G2B' (5) active low**: it decodes only when **G1 = 1, G2A' = G2B' = 0**, otherwise all outputs are 1. Outputs **Y0'–Y7' (pins 15–9, 7) are active low**: the selected output goes 0, so **Yᵢ' = mᵢ' = Mᵢ**. VCC 16, GND 8.

**Implementation:** A → C, B → B, C → A; G1 = +5 V, G2A' = G2B' = GND. Σm → NAND, ΠM → AND:
- **y0 = NAND(Y0', Y3', Y4')**
- **y1 = NAND(Y0', Y1', Y7')**
- **y2 = NAND(Y0', Y5', Y6')**
- **y3 = AND(Y1', Y4', Y7')** (y3 = ΠM(1, 4, 7) = Σm(0, 2, 3, 5, 6))

One IC + three 3-input NAND gates + one 3-input AND gate.`,
            keys: ['G1 (pin 6) active high', 'active low', "G1 = 1, G2A' = G2B' = 0", "Yᵢ' = mᵢ' = Mᵢ", "y0 = NAND(Y0', Y3', Y4')", "y1 = NAND(Y0', Y1', Y7')", "y2 = NAND(Y0', Y5', Y6')", "y3 = AND(Y1', Y4', Y7')"],
            drill: 'u2-dec',
            dg: [c74138('Fig. 8.4 IC 74138 shared by four functions'), gates([{ id: 'p', type: 'nand', in: yl([0, 3, 4]), out: 'y0' }, { id: 'q', type: 'nand', in: yl([0, 1, 7]), out: 'y1' }, { id: 'r', type: 'nand', in: yl([0, 5, 6]), out: 'y2' }, { id: 's', type: 'and', in: yl([1, 4, 7]), out: 'y3' }], 'Output gates (Σm → NAND, ΠM → AND)')],
          },
        ],
      },
    ],
  });
})();
