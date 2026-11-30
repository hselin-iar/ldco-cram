/* Unit 1: Introduction to Logic Design and Number Systems. Source: Unit_1_Number_Systems.pdf */
(function () {
  // ---------- small helpers for generated tables / figures ----------
  const b4 = (m) => m.toString(2).padStart(4, '0');
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const grayOf = (m) => b4(m ^ (m >> 1));
  // 4-bit pattern read as unsigned / sign-magnitude / 1's / 2's complement
  const read4 = (m) => {
    const neg = m >= 8;
    return [String(m), neg ? (m === 8 ? '−0' : '−' + (m - 8)) : '+' + m, neg ? (m === 15 ? '−0' : '−' + (15 - m)) : '+' + m, neg ? '−' + (16 - m) : (m ? '+' + m : '0')];
  };
  const DC_BCD = [10, 11, 12, 13, 14, 15];
  const DC_XS3 = [0, 1, 2, 13, 14, 15];
  const BV = ['B3', 'B2', 'B1', 'B0'], EV = ['E3', 'E2', 'E1', 'E0'];

  // ---------- shared figures ----------
  const FIG_NUM_TABLE = {
    type: 'row', arrow: ' ',
    items: [0, 8].map((s) => ({
      type: 'matrix', rows: range(s, s + 7).map(String), cols: ['Binary', 'Octal', 'Hex'],
      cells: range(s, s + 7).map((m) => [b4(m), m.toString(8), m.toString(16).toUpperCase()]),
      caption: s ? 'Decimal 8–15' : 'Decimal 0–7',
    })),
    caption: 'Fig 1.2: Decimal, binary, octal and hexadecimal 0–15',
  };
  const FIG_REP_TREE = {
    type: 'blocks', w: 560, h: 250,
    nodes: [
      { id: 'r', x: 200, y: 8, w: 160, h: 46, text: 'Binary number\nrepresentation' },
      { id: 'u', x: 40, y: 96, w: 140, h: 46, text: 'Unsigned', sub: '(only +ve)' },
      { id: 's', x: 340, y: 96, w: 140, h: 46, text: 'Signed', sub: '(+ve and −ve)' },
      { id: 'sm', x: 190, y: 186, w: 120, h: 46, text: 'Sign-magnitude', sub: '+0 and −0 exist', hl: false },
      { id: 'c1', x: 320, y: 186, w: 112, h: 46, text: "1's complement", sub: '+0 and −0 exist' },
      { id: 'c2', x: 442, y: 186, w: 112, h: 46, text: "2's complement", sub: 'single zero', hl: true },
    ],
    edges: [
      { from: 'r.s', to: 'u.n' }, { from: 'r.s', to: 's.n' },
      { from: 's.s', to: 'sm.n' }, { from: 's.s', to: 'c1.n' }, { from: 's.s', to: 'c2.n' },
    ],
    caption: 'Fig 1: Types of binary number representation',
  };
  const FIG_4BIT = {
    type: 'matrix', rows: range(0, 15).map(b4), cols: ['Unsigned', 'Sign-mag', "1's comp", "2's comp"],
    cells: range(0, 15).map(read4),
    hl: [[8, 1], [15, 2], [8, 3], [7, 3]],
    caption: 'All 4-bit patterns read four ways (highlighted: −0 in SM and 1\'s, the extreme −8 and +7 of 2\'s)',
  };
  const FIG_GRAY_TABLE = {
    type: 'row', arrow: ' ',
    items: [0, 8].map((s) => ({
      type: 'matrix', rows: range(s, s + 7).map(String), cols: ['Binary', 'Gray'],
      cells: range(s, s + 7).map((m) => [b4(m), grayOf(m)]),
      caption: s ? 'Decimal 8–15' : 'Decimal 0–7',
    })),
    caption: '4-bit Gray code: each row differs from the next in exactly one bit (15 → 0 as well)',
  };
  const xorRow = (top, bottom, mode) => {
    // Fig 2 / Fig 3: bit rows with XOR nodes between them
    const n = top.length, X = (i) => 90 + i * 74;
    const nodes = [
      { id: 'lt', x: 0, y: 8, w: 70, h: 24, text: mode === 'b2g' ? 'Binary' : 'Gray', shape: 'text' },
      { id: 'lb', x: 0, y: 128, w: 70, h: 24, text: mode === 'b2g' ? 'Gray' : 'Binary', shape: 'text' },
    ];
    const edges = [];
    for (let i = 0; i < n; i++) {
      nodes.push({ id: 't' + i, x: X(i), y: 6, w: 30, h: 28, text: top[i] });
      nodes.push({ id: 'b' + i, x: X(i), y: 126, w: 30, h: 28, text: bottom[i], hl: true });
      if (i === 0) { edges.push({ from: 't0.s', to: 'b0.n', label: 'copy', lx: X(0) - 6, ly: 80 }); continue; }
      nodes.push({ id: 'x' + i, x: X(i) + 1, y: 64, w: 28, h: 28, text: '⊕', shape: 'circle' });
      edges.push({ from: `t${i}.s`, to: `x${i}.n` }, { from: `x${i}.s`, to: `b${i}.n` });
      if (mode === 'b2g') edges.push({ from: `t${i - 1}.e`, to: `x${i}.w`, via: [[X(i) - 16, 20], [X(i) - 16, 78]] });
      else edges.push({ from: `b${i - 1}.e`, to: `x${i}.w`, via: [[X(i - 1) + 44, 140], [X(i - 1) + 44, 78]] });
    }
    return { type: 'blocks', w: X(n - 1) + 50, h: 162, nodes, edges };
  };
  const FIG_B2G = { ...xorRow('100110', '110101', 'b2g'), caption: 'Fig 2: Binary 100110 → Gray 110101 (Gᵢ = Bᵢ₊₁ ⊕ Bᵢ)' };
  const FIG_G2B = { ...xorRow('110101', '100110', 'g2b'), caption: 'Fig 3: Gray 110101 → Binary 100110 (Bᵢ = Bᵢ₊₁ ⊕ Gᵢ, using the binary bit just found)' };
  const FIG_B2G_CKT = {
    type: 'circuit', gates: [
      { id: 'g2', type: 'xor', in: ['B3', 'B2'], out: 'G2' },
      { id: 'g1', type: 'xor', in: ['B2', 'B1'], out: 'G1' },
      { id: 'g0', type: 'xor', in: ['B1', 'B0'], out: 'G0' },
    ],
    caption: '4-bit binary → Gray converter: three XOR gates (G3 = B3 is a plain wire)',
  };
  const FIG_G2B_CKT = {
    type: 'circuit', gates: [
      { id: 'x2', type: 'xor', in: ['G3 (= B3)', 'G2'], out: 'B2' },
      { id: 'x1', type: 'xor', in: ['x2', 'G1'], out: 'B1' },
      { id: 'x0', type: 'xor', in: ['x1', 'G0'], out: 'B0' },
    ],
    caption: '4-bit Gray → binary converter: each XOR uses the binary bit just produced (B3 = G3 is a wire)',
  };
  const FIG_XS3_TABLE = {
    type: 'matrix', rows: range(0, 9).map(String), cols: ['BCD', 'Excess-3'],
    cells: range(0, 9).map((d) => [b4(d), b4(d + 3)]),
    caption: 'BCD (8421) and Excess-3 codes of the decimal digits',
  };
  const FIG_BX_TT = {
    type: 'matrix', rows: range(0, 15).map(String), cols: ['B3', 'B2', 'B1', 'B0', 'E3', 'E2', 'E1', 'E0'],
    cells: range(0, 15).map((m) => [...b4(m), ...(m < 10 ? b4(m + 3) : 'XXXX')]),
    hl: range(10, 15).flatMap((r) => [4, 5, 6, 7].map((c) => [r, c])),
    caption: 'BCD → Excess-3 truth table (rows 10–15 are don\'t cares)',
  };
  const km = (title, ones, dcs, vars, groups) => ({ type: 'kmap', n: 4, vars, ones, dcs, groups, caption: title });
  const FIG_BX_KM = [
    { type: 'row', arrow: ' ', items: [
      km('E3 = Σm(5,6,7,8,9) + d(10–15)', [5, 6, 7, 8, 9], DC_BCD, BV, [{ cells: range(8, 15), label: 'B3' }, { cells: [5, 7, 13, 15], label: 'B2B0' }, { cells: [6, 7, 14, 15], label: 'B2B1' }]),
      km('E2 = Σm(1,2,3,4,9) + d(10–15)', [1, 2, 3, 4, 9], DC_BCD, BV, [{ cells: [2, 3, 10, 11], label: "B2'B1" }, { cells: [1, 3, 9, 11], label: "B2'B0" }, { cells: [4, 12], label: "B2B1'B0'" }]),
    ], caption: 'Fig 4a: K-maps for E3 and E2' },
    { type: 'row', arrow: ' ', items: [
      km('E1 = Σm(0,3,4,7,8) + d(10–15)', [0, 3, 4, 7, 8], DC_BCD, BV, [{ cells: [0, 4, 8, 12], label: "B1'B0'" }, { cells: [3, 7, 11, 15], label: 'B1B0' }]),
      km('E0 = Σm(0,2,4,6,8) + d(10–15)', [0, 2, 4, 6, 8], DC_BCD, BV, [{ cells: [0, 2, 4, 6, 8, 10, 12, 14], label: "B0'" }]),
    ], caption: 'Fig 4b: K-maps for E1 and E0' },
  ];
  const FIG_BX_CKT = {
    type: 'circuit', gates: [
      { id: 'e3', type: 'or', in: ['B3', 'a1'], out: 'E3', y: 10 },
      { id: 'a1', type: 'and', in: ['B2', 'o1'], y: 60 },
      { id: 'o1', type: 'or', in: ['B1', 'B0'], y: 110 },
      { id: 'e2', type: 'xor', in: ['o1', 'B2'], out: 'E2', y: 160 },
      { id: 'e1', type: 'xnor', in: ['B1', 'B0'], out: 'E1', y: 215 },
      { id: 'e0', type: 'not', in: ['B0'], out: 'E0', y: 272 },
    ],
    caption: 'Fig 4: Logic diagram of the BCD → Excess-3 converter (B1 + B0 is shared by E3 and E2)',
  };
  const FIG_XB_TT = {
    type: 'matrix', rows: range(0, 15).map((m) => (m >= 3 && m <= 12 ? `${m} (${m - 3})` : String(m))), cols: ['E3', 'E2', 'E1', 'E0', 'B3', 'B2', 'B1', 'B0'],
    cells: range(0, 15).map((m) => [...b4(m), ...(m >= 3 && m <= 12 ? b4(m - 3) : 'XXXX')]),
    hl: [0, 1, 2, 13, 14, 15].flatMap((r) => [4, 5, 6, 7].map((c) => [r, c])),
    caption: 'Excess-3 → BCD truth table; row label = input value (decimal digit); 0000–0010 and 1101–1111 are don\'t cares',
  };
  const FIG_XB_KM = [
    { type: 'row', arrow: ' ', items: [
      km('B3 = Σm(11,12) + d(0,1,2,13,14,15)', [11, 12], DC_XS3, EV, [{ cells: [12, 13, 14, 15], label: 'E3E2' }, { cells: [11, 15], label: 'E3E1E0' }]),
      km('B2 = Σm(7,8,9,10) + d(0,1,2,13,14,15)', [7, 8, 9, 10], DC_XS3, EV, [{ cells: [0, 1, 8, 9], label: "E2'E1'" }, { cells: [0, 2, 8, 10], label: "E2'E0'" }, { cells: [7, 15], label: 'E2E1E0' }]),
    ], caption: 'Fig 5a: K-maps for B3 and B2' },
    { type: 'row', arrow: ' ', items: [
      km('B1 = Σm(5,6,9,10) + d(0,1,2,13,14,15)', [5, 6, 9, 10], DC_XS3, EV, [{ cells: [1, 5, 9, 13], label: "E1'E0" }, { cells: [2, 6, 10, 14], label: "E1E0'" }]),
      km('B0 = Σm(4,6,8,10,12) + d(0,1,2,13,14,15)', [4, 6, 8, 10, 12], DC_XS3, EV, [{ cells: [0, 2, 4, 6, 8, 10, 12, 14], label: "E0'" }]),
    ], caption: 'Fig 5b: K-maps for B1 and B0' },
  ];
  const FIG_XB_CKT = {
    type: 'circuit', gates: [
      { id: 'a1', type: 'and', in: ['E3', 'E2'], y: 10 },
      { id: 'a2', type: 'and', in: ['E3', 'E1', 'E0'], y: 62 },
      { id: 'b3', type: 'or', in: ['a1', 'a2'], out: 'B3', y: 40 },
      { id: 'a3', type: 'and', in: ['E1', 'E0'], out: 'E1E0', y: 135 },
      { id: 'b2', type: 'xnor', in: ['a3', 'E2'], out: 'B2', y: 165 },
      { id: 'b1', type: 'xor', in: ['E1', 'E0'], out: 'B1', y: 220 },
      { id: 'b0', type: 'not', in: ['E0'], out: 'B0', y: 276 },
    ],
    caption: 'Fig 5: Logic diagram of the Excess-3 → BCD converter',
  };
  const FIG_IEEE_FMT = [
    { type: 'bits', fields: [{ w: 1, text: 'S', label: 'Sign', note: '1 bit', c: 0 }, { w: 8, text: 'Biased exponent', label: 'bits 30–23', note: '8 bits', c: 1 }, { w: 23, text: 'Mantissa (fraction)', label: 'bits 22–0', note: '23 bits', c: 2 }], caption: 'Fig 6a: Single precision (32 bits), bias = 127' },
    { type: 'bits', fields: [{ w: 1, text: 'S', label: 'Sign', note: '1 bit', c: 0 }, { w: 11, text: 'Biased exponent', label: 'bits 62–52', note: '11 bits', c: 1 }, { w: 52, text: 'Mantissa (fraction)', label: 'bits 51–0', note: '52 bits', c: 2 }], caption: 'Fig 6b: Double precision (64 bits), bias = 1023' },
  ];
  const ieeeBits = (s, e, m, cap) => ({ type: 'bits', fields: [{ bits: s, label: 'S', c: 0 }, { bits: e, label: 'Exponent', c: 1 }, { bits: m, label: 'Mantissa (23 bits)', c: 2 }], caption: cap });
  const group = (groups, cap) => ({ type: 'bits', gap: 10, fields: groups.map(([bits, note], i) => (bits === '.' ? { bits: '.', c: 3 } : { bits, note, c: i % 2 })), caption: cap });
  const ladder = (rows, cols, cap) => ({ type: 'matrix', rows: rows.map((r) => r[0]), cols, cells: rows.map((r) => r.slice(1)), hl: rows.map((_, i) => [i, cols.length - 1]), caption: cap });
  const flow = (kind) => ({
    type: 'blocks', w: 560, h: 380,
    nodes: [
      { id: 's', x: 170, y: 6, w: 220, h: 38, text: 'A − B  (same no. of bits)', shape: 'round' },
      { id: 'c', x: 170, y: 72, w: 220, h: 38, text: `${kind}'s complement of B` },
      { id: 'a', x: 170, y: 138, w: 220, h: 38, text: `Sum = A + ${kind}'s comp(B)` },
      { id: 'd', x: 190, y: 202, w: 180, h: 74, text: 'End carry?', shape: 'diamond' },
      { id: 'y', x: 10, y: 308, w: 240, h: 62, text: kind === 1 ? 'Add carry to LSB\n(end-around carry)' : 'Discard the carry', sub: 'result is POSITIVE', hl: true },
      { id: 'n', x: 310, y: 308, w: 240, h: 62, text: `Answer = −(${kind}'s comp of sum)`, sub: 'result is NEGATIVE' },
    ],
    edges: [
      { from: 's.s', to: 'c.n' }, { from: 'c.s', to: 'a.n' }, { from: 'a.s', to: 'd.n' },
      { from: 'd.w', to: 'y.n', label: 'yes (1)' }, { from: 'd.e', to: 'n.n', label: 'no (0)' },
    ],
    caption: `Subtraction using ${kind}'s complement`,
  });

  window.CRAM = window.CRAM || [];
  window.CRAM.push({
    unit: 1,
    title: 'Introduction to Logic Design and Number Systems',
    cheat: [
      ['Base (radix) r', 'Number of distinct digits (0 … r−1); positional value N = Σ dᵢ·rⁱ (i negative after the point)'],
      ['Weighted code', 'Each position has a fixed weight (power of the base): binary, octal, decimal, hex, BCD 8-4-2-1'],
      ['Non-weighted code', 'No fixed position weights, code assigned by a rule: Gray, Excess-3'],
      ['Decimal → base r', 'Integer: ÷r repeatedly, remainders read bottom → top (last = MSB). Fraction: ×r repeatedly, integer parts read top → bottom'],
      ['Base r → decimal', 'Multiply every digit by its weight rᵏ and add'],
      ['Binary ↔ octal / hex', 'Group 3 bits (octal) or 4 bits (hex) outward from the binary point, pad with 0s; octal ↔ hex goes via binary'],
      ['Unsigned range', 'n bits: 0 to 2ⁿ − 1 (8 bits: 0 to 255)'],
      ['Sign-magnitude', 'MSB = sign (0 +, 1 −), rest = magnitude; −(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1); two zeros 0000, 1000'],
      ["1's complement", 'Invert every bit; range −(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1); two zeros 0000, 1111'],
      ["2's complement", "1's complement + 1 (shortcut: copy up to the first 1 from the LSB, invert the rest); −2ⁿ⁻¹ to +(2ⁿ⁻¹ − 1); one zero"],
      ['8-bit ranges', 'Unsigned 0…255; SM and 1\'s −127…+127; 2\'s −128…+127'],
      ['−17 in 8 bits', 'SM 10010001, 1\'s 11101110, 2\'s 11101111'],
      ['Binary addition', '0+0 = 0, 0+1 = 1, 1+1 = 0 carry 1, 1+1+1 = 1 carry 1'],
      ['Binary subtraction', '0−0 = 0, 1−0 = 1, 1−1 = 0, 0−1 = 1 borrow 1 (10₂ − 1 = 1)'],
      ['Multiply / divide', 'Multiply = shift and add partial products; divide = long division (fits → 1 and subtract, else 0)'],
      ["1's comp subtraction", "A + 1's comp(B): end carry → add it to LSB (end-around), +ve; no carry → −(1's comp of sum)"],
      ["2's comp subtraction", "A + 2's comp(B): end carry → discard, +ve; no carry → −(2's comp of sum)"],
      ['Overflow (signed add)', 'Both operands same sign but result sign different → answer does not fit in n bits'],
      ['BCD (8421)', 'Each decimal digit → 4-bit binary; 1010–1111 invalid; (95)₁₀ = 1001 0101'],
      ['Excess-3', 'BCD + 0011 per digit; non-weighted, self-complementing (invert bits = 9\'s complement)'],
      ['Gray code', 'Unit-distance (one bit changes per step), non-weighted, reflected; shaft encoders, K-map labels'],
      ['Binary → Gray', 'G(MSB) = B(MSB); Gᵢ = Bᵢ₊₁ ⊕ Bᵢ'],
      ['Gray → binary', 'B(MSB) = G(MSB); Bᵢ = Bᵢ₊₁ ⊕ Gᵢ (previous binary bit ⊕ current Gray bit)'],
      ['BCD → XS-3', "E3 = B3 + B2(B1 + B0), E2 = B2 ⊕ (B1 + B0), E1 = (B1 ⊕ B0)' (XNOR), E0 = B0'"],
      ['XS-3 → BCD', "B3 = E3E2 + E3E1E0, B2 = (E2 ⊕ E1E0)' (XNOR), B1 = E1 ⊕ E0, B0 = E0'"],
      ['IEEE 754 single', '1 | 8 | 23 bits, bias 127; value = (−1)ˢ × 1.M × 2^(E − 127)'],
      ['IEEE 754 double', '1 | 11 | 52 bits, bias 1023; value = (−1)ˢ × 1.M × 2^(E − 1023)'],
      ['IEEE examples', '85.125 = 42AA4000H / 4055480000000000H; −6.75 = C0D80000H / C01B000000000000H; 41C80000H = 25'],
      ['ASCII', '7-bit code, 2⁷ = 128 characters; A = 65, a = 97, \'0\' = 48, space = 32'],
    ],
    checklist: [
      'Write the base as a subscript on every number: (25.625)₁₀ = (11001.101)₂',
      'Decimal → base r: show the division table (remainders read bottom → top) and the multiplication table for the fraction (read top → bottom)',
      'Binary ↔ octal/hex: pad with 0s away from the binary point and show the 3- or 4-bit groups',
      'State the word length n before any signed representation, keep every row that wide, and quote the range for n bits',
      'Complement subtraction: show the complement of the subtrahend, the column addition, whether an end carry occurs, what you do with it, and the signed answer',
      'Check every binary arithmetic answer in decimal in brackets, e.g. 1011 (11) + 1100 (12) = 10111 (23)',
      'BCD and Excess-3 are coded digit by digit; Gray is converted from pure binary: show each XOR step',
      'Code converter design: truth table with don\'t cares (X), one K-map per output with the groups marked, simplified expressions, logic diagram',
      'IEEE 754: binary → normalised 1.xxx × 2ᵉ → S, E = e + bias, M (hidden 1 dropped) → bit layout → hex',
    ],
    topics: [
      // ======================================================================= 1
      {
        id: 'u1-ns', title: '1 Number system (1.1 types, 1.2 comparison)',
        cards: [
          {
            id: 'u1-ns-def', kind: 'def',
            q: 'What is a number system? Define base (radix) and write the positional value of a number.',
            a: `A **number system** is a method of representing numbers using a **set of symbols (digits)** and rules. Every number system has a **base (radix) r** = the number of **distinct digits** used (0 … r − 1).

In a **positional** system the value of a digit depends on its **position**; each position has a **weight** that is a power of r:

\`\`\`
N = dₙ₋₁·rⁿ⁻¹ + … + d₁·r¹ + d₀·r⁰ + d₋₁·r⁻¹ + d₋₂·r⁻² + …
\`\`\`

Example: (1101.011)₂ = 1·2³ + 1·2² + 0·2¹ + 1·2⁰ + 0·2⁻¹ + 1·2⁻² + 1·2⁻³ = 8 + 4 + 1 + 0.25 + 0.125 = (13.375)₁₀`,
            keys: ['set of symbols', 'base', 'radix', 'distinct digits', 'positional', 'position', 'weight'],
            tip: 'Radix = how many digits; weight = radix to the power of the position.',
            dg: [{
              type: 'matrix', rows: ['digit', 'weight', 'value'], cols: ['2³', '2²', '2¹', '2⁰', '.', '2⁻¹', '2⁻²', '2⁻³'],
              cells: [['1', '1', '0', '1', '.', '0', '1', '1'], ['8', '4', '2', '1', '', '0.5', '0.25', '0.125'], ['8', '4', '0', '1', '', '0', '0.25', '0.125']],
              hl: [[2, 0], [2, 1], [2, 3], [2, 6], [2, 7]],
              caption: 'Positional weights of (1101.011)₂: 8 + 4 + 1 + 0.25 + 0.125 = 13.375',
            }],
          },
          {
            id: 'u1-ns-types', kind: 'table',
            q: 'List the four common number systems with their base, digits used and an example.',
            a: `| Number system | Base | Digits used | Example |
|---|---|---|---|
| **Decimal** | 10 | 0 – 9 | (259)₁₀ |
| **Binary** | 2 | 0, 1 | (1011)₂ |
| **Octal** | 8 | 0 – 7 | (345)₈ |
| **Hexadecimal** | 16 | 0 – 9, **A(10)**, B(11), C(12), D(13), E(14), **F(15)** | (2AF)₁₆ |

The base is written as a subscript after the number so that (10)₂ = 2, (10)₈ = 8 and (10)₁₆ = 16 are not confused.`,
            keys: ['Decimal', 'Binary', 'Octal', 'Hexadecimal', 'A(10)', 'F(15)', 'subscript'],
          },
          {
            id: 'u1-weighted', kind: 'compare',
            q: 'Explain weighted and non-weighted number systems / codes with examples.',
            a: `| | **Weighted** | **Non-weighted** |
|---|---|---|
| Idea | every digit position has a **fixed weight** (a **power of the base**) | the bit positions have **no fixed weight**; the code is assigned by a **rule** |
| Value | sum of **digit × weight** | cannot be found by adding weights |
| Examples | decimal, binary, octal, hexadecimal, **BCD (8-4-2-1)** | **Gray code**, **Excess-3** code |
| Use | arithmetic, storage | special purposes: error-free transitions (Gray), simpler BCD arithmetic (XS-3) |

Binary weights: …, 8, 4, 2, 1, ½, ¼ …; in BCD each group of 4 bits has weights 8-4-2-1.`,
            keys: ['fixed weight', 'power of the base', 'digit × weight', 'BCD (8-4-2-1)', 'no fixed weight', 'rule', 'Gray code', 'Excess-3'],
            tip: 'Weighted = add the weights. Gray and XS-3 are the two non-weighted codes of this unit.',
          },
          {
            id: 'u1-ns-table', kind: 'table',
            q: 'Write the comparison table of decimal 0–15 in binary, octal and hexadecimal.',
            a: `\`\`\`
Dec  Bin   Oct  Hex   | Dec  Bin   Oct  Hex
 0   0000   0    0    |  8   1000   10   8
 1   0001   1    1    |  9   1001   11   9
 2   0010   2    2    | 10   1010   12   A
 3   0011   3    3    | 11   1011   13   B
 4   0100   4    4    | 12   1100   14   C
 5   0101   5    5    | 13   1101   15   D
 6   0110   6    6    | 14   1110   16   E
 7   0111   7    7    | 15   1111   17   F
\`\`\`
Memory points: **8 = 1000 = (10)₈**, **10 = 1010 = A**, **15 = 1111 = (17)₈ = F**. Octal stops at 7 and hex uses **A–F** for 10–15.`,
            keys: ['8 = 1000', '10 = 1010 = A', '15 = 1111', '(17)₈', 'A–F'],
            dg: [FIG_NUM_TABLE],
          },
        ],
      },
      // ======================================================================= 2
      {
        id: 'u1-conv', title: '2 Conversion of number systems (2.1–2.4)',
        cards: [
          {
            id: 'u1-conv-rules', kind: 'method', viz: 'base', drill: 'u1-conv',
            q: 'State the rules for converting between decimal, binary, octal and hexadecimal (integer and fraction parts).',
            a: `1. **Decimal → any base r**
   - **Integer part:** **divide repeatedly by r**; collect the **remainders from bottom (last) to top**: the last remainder is the **MSB**.
   - **Fraction part:** **multiply repeatedly by r**; collect the **integer parts from top to bottom**. Stop when the fraction becomes 0 (or after the required number of places).
2. **Any base r → decimal:** multiply each digit by its **positional weight rᵏ** and add.
3. **Binary ↔ octal:** **group 3 bits** starting at the binary point (leftwards for the integer, rightwards for the fraction), padding with 0s.
4. **Binary ↔ hex:** **group 4 bits** the same way.
5. **Octal ↔ hex:** go **through binary** (expand each digit, then regroup).`,
            keys: ['divide repeatedly', 'remainders from bottom', 'MSB', 'multiply repeatedly', 'integer parts from top to bottom', 'positional weight', 'group 3 bits', 'group 4 bits', 'through binary'],
            tip: 'Integer: divide, read up. Fraction: multiply, read down.',
            dg: [{
              type: 'blocks', w: 600, h: 250,
              nodes: [
                { id: 'd', x: 10, y: 98, w: 120, h: 46, text: 'Decimal', sub: 'base 10' },
                { id: 'b', x: 290, y: 98, w: 120, h: 46, text: 'Binary', sub: 'base 2', hl: true },
                { id: 'o', x: 470, y: 14, w: 120, h: 46, text: 'Octal', sub: 'base 8' },
                { id: 'h', x: 470, y: 184, w: 120, h: 46, text: 'Hex', sub: 'base 16' },
              ],
              edges: [
                { from: 'd.e-10', to: 'b.w-10', label: '÷2 (int), ×2 (frac)', lx: 210, ly: 76 },
                { from: 'b.w10', to: 'd.e10', label: 'Σ digit × 2ᵏ', lx: 210, ly: 166 },
                { from: 'b.n', to: 'o.w', label: 'group 3 bits', lx: 300, ly: 56 },
                { from: 'b.s', to: 'h.w', label: 'group 4 bits', lx: 300, ly: 188 },
                { from: 'o.s', to: 'h.n', label: 'via binary' },
              ],
              caption: 'Conversion routes: division / multiplication via decimal, grouping via binary',
            }],
          },
          {
            id: 'u1-conv-ex1', kind: 'numerical', viz: 'base', drill: 'u1-conv',
            q: 'Example 1: Convert (25.625)₁₀ to binary, octal and hexadecimal.',
            a: `**Binary** (integer ÷ 2, fraction × 2):
\`\`\`
25 ÷ 2 = 12  R 1  (LSB)      0.625 × 2 = 1.25  → 1
12 ÷ 2 =  6  R 0             0.25  × 2 = 0.5   → 0
 6 ÷ 2 =  3  R 0             0.5   × 2 = 1.0   → 1
 3 ÷ 2 =  1  R 1             → .101 (read top → bottom)
 1 ÷ 2 =  0  R 1  (MSB)
 → 11001 (read bottom → top)
\`\`\`
**Octal:** 25 ÷ 8 = 3 R 1, 3 ÷ 8 = 0 R 3 → 31; 0.625 × 8 = 5.0 → .5
**Hex:** 25 ÷ 16 = 1 R 9, 1 ÷ 16 = 0 R 1 → 19; 0.625 × 16 = 10.0 → .A

**(25.625)₁₀ = (11001.101)₂ = (31.5)₈ = (19.A)₁₆**

Check by grouping: 011 001 . 101 = 31.5 ✓; 0001 1001 . 1010 = 19.A ✓`,
            keys: ['11001', '.101', '(11001.101)₂', '(31.5)₈', '(19.A)₁₆', 'bottom → top', '0.625 × 2'],
            dg: [{ type: 'row', arrow: '+', items: [
              ladder([['25 ÷ 2', '12', '1'], ['12 ÷ 2', '6', '0'], ['6 ÷ 2', '3', '0'], ['3 ÷ 2', '1', '1'], ['1 ÷ 2', '0', '1']], ['Quotient', 'Rem'], 'Integer: read remainders ↑ → 11001'),
              ladder([['0.625 × 2', '1.25', '1'], ['0.25 × 2', '0.5', '0'], ['0.5 × 2', '1.0', '1']], ['Result', 'Bit'], 'Fraction: read bits ↓ → .101'),
            ], caption: '(25.625)₁₀ = (11001.101)₂' }],
          },
          {
            id: 'u1-conv-ex2', kind: 'numerical', drill: 'u1-conv',
            q: 'Example 2: Convert (156)₁₀ to octal and hexadecimal.',
            a: `\`\`\`
Octal:  156 ÷ 8 = 19 R 4      Hex:  156 ÷ 16 = 9 R 12 (C)
         19 ÷ 8 =  2 R 3              9 ÷ 16 = 0 R 9
          2 ÷ 8 =  0 R 2
\`\`\`
Reading the remainders bottom → top: **(156)₁₀ = (234)₈ = (9C)₁₆**

Check: 2×64 + 3×8 + 4 = 156 ✓; 9×16 + 12 = 156 ✓. A remainder of 12 is written as the hex digit **C**.`,
            keys: ['156 ÷ 8', 'R 4', '(234)₈', '156 ÷ 16', '12 (C)', '(9C)₁₆'],
            dg: [{ type: 'row', arrow: ' ', items: [
              ladder([['156 ÷ 8', '19', '4'], ['19 ÷ 8', '2', '3'], ['2 ÷ 8', '0', '2']], ['Quotient', 'Rem'], 'Octal: ↑ 234'),
              ladder([['156 ÷ 16', '9', 'C (12)'], ['9 ÷ 16', '0', '9']], ['Quotient', 'Rem'], 'Hex: ↑ 9C'),
            ], caption: '(156)₁₀ = (234)₈ = (9C)₁₆' }],
          },
          {
            id: 'u1-conv-ex3', kind: 'numerical', drill: 'u1-conv',
            q: 'Example 3: Convert (1101.011)₂ to decimal, octal and hexadecimal.',
            a: `**Decimal:** 1×8 + 1×4 + 0×2 + 1×1 + 0×½ + 1×¼ + 1×⅛ = 8 + 4 + 1 + 0.25 + 0.125 = **(13.375)₁₀**

**Octal:** group 3 bits from the point, padding with 0s: **001 101 . 011** → 1 5 . 3 = **(15.3)₈**

**Hex:** group 4 bits: **1101 . 0110** → D . 6 = **(D.6)₁₆** (the fraction 011 is padded on the right to 0110, not on the left)`,
            keys: ['8 + 4 + 1 + 0.25 + 0.125', '(13.375)₁₀', '001 101 . 011', '(15.3)₈', '1101 . 0110', '(D.6)₁₆'],
            tip: 'Pad integer groups on the left, fraction groups on the right.',
            dg: [{ type: 'row', arrow: ' ', items: [
              group([['001', '1'], ['101', '5'], ['.'], ['011', '3']], 'Octal: (15.3)₈'),
              group([['1101', 'D'], ['.'], ['0110', '6']], 'Hex: (D.6)₁₆'),
            ], caption: 'Grouping (1101.011)₂ outward from the binary point' }],
          },
          {
            id: 'u1-conv-ex4', kind: 'numerical', drill: 'u1-conv',
            q: 'Example 4: Convert (345)₈ to decimal, binary and hexadecimal.',
            a: `**Decimal:** 3×64 + 4×8 + 5×1 = 192 + 32 + 5 = **(229)₁₀**

**Binary:** each octal digit → 3 bits: 3 = 011, 4 = 100, 5 = 101 → **(011100101)₂** = (11100101)₂

**Hex:** regroup the binary in 4s from the right: **0000 1110 0101** → 0 E 5 = **(E5)₁₆**

Check: 14×16 + 5 = 229 ✓`,
            keys: ['3×64 + 4×8 + 5×1', '(229)₁₀', '3 = 011', '(011100101)₂', '0000 1110 0101', '(E5)₁₆'],
            dg: [{ type: 'row', arrow: '→', items: [
              group([['011', '3'], ['100', '4'], ['101', '5']], 'octal digits → 3 bits'),
              group([['0000', '0'], ['1110', 'E'], ['0101', '5']], 'regroup in 4 → (E5)₁₆'),
            ], caption: '(345)₈ → binary → hex' }],
          },
          {
            id: 'u1-conv-ex5', kind: 'numerical', drill: 'u1-conv',
            q: 'Example 5: Convert (2AF)₁₆ to decimal, binary and octal.',
            a: `**Decimal:** 2×256 + 10×16 + 15×1 = 512 + 160 + 15 = **(687)₁₀**

**Binary:** each hex digit → 4 bits: 2 = 0010, A = 1010, F = 1111 → **(001010101111)₂**

**Octal:** regroup in 3s from the right: **001 010 101 111** → **(1257)₈**

Check: 1×512 + 2×64 + 5×8 + 7 = 512 + 128 + 40 + 7 = 687 ✓`,
            keys: ['2×256 + 10×16 + 15×1', '(687)₁₀', 'A = 1010', '001 010 101 111', '(1257)₈'],
            dg: [{ type: 'row', arrow: '→', items: [
              group([['0010', '2'], ['1010', 'A'], ['1111', 'F']], 'hex digits → 4 bits'),
              group([['001', '1'], ['010', '2'], ['101', '5'], ['111', '7']], 'regroup in 3 → (1257)₈'),
            ], caption: '(2AF)₁₆ → binary → octal' }],
          },
          {
            id: 'u1-pyq-q1', kind: 'pyq', drill: 'u1-conv',
            q: 'Explain weighted and non-weighted codes with examples. Convert (735.25)₁₀ to binary, octal and hexadecimal. [5]',
            a: `**Weighted codes:** every position has a **fixed weight** (a power of the base) and the value = Σ digit × weight. Examples: binary (…8 4 2 1 . ½ ¼), octal, decimal, hex, **BCD 8421**.
**Non-weighted codes:** positions have **no fixed weight**; the code follows a rule. Examples: **Gray code** (one bit changes per step) and **Excess-3** (BCD + 3, self-complementing).

**(735.25)₁₀ → hex** (÷16 and ×16):
\`\`\`
735 ÷ 16 = 45 R 15 (F)      0.25 × 16 = 4.0 → 4
 45 ÷ 16 =  2 R 13 (D)
  2 ÷ 16 =  0 R 2           → (2DF.4)₁₆
\`\`\`
**Binary:** expand each hex digit: 2 = 0010, D = 1101, F = 1111, 4 = 0100 → **(1011011111.01)₂**
(check: 0.25 × 2 = 0.5 → 0, 0.5 × 2 = 1.0 → 1 → .01 ✓)

**Octal:** regroup in 3s: 001 011 011 111 . 010 → **(1337.2)₈** (check: 512 + 192 + 24 + 7 = 735 ✓, 2/8 = 0.25 ✓)

**(735.25)₁₀ = (1011011111.01)₂ = (1337.2)₈ = (2DF.4)₁₆**`,
            keys: ['fixed weight', 'no fixed weight', 'Gray code', 'Excess-3', '(2DF.4)₁₆', '(1011011111.01)₂', '(1337.2)₈'],
            dg: [group([['001', '1'], ['011', '3'], ['011', '3'], ['111', '7'], ['.'], ['010', '2']], '(1011011111.01)₂ grouped in 3s = (1337.2)₈')],
          },
          {
            id: 'u1-pyq-q2', kind: 'pyq', drill: 'u1-conv',
            q: 'Convert: (i) (101011.111011)₂ to octal and decimal, (ii) (2AF)₁₆ to octal, (iii) (345)₈ to hexadecimal. [5]',
            a: `**(i)** Octal: group 3 bits from the point: **101 011 . 111 011** → **(53.73)₈**
Decimal: integer 101011 = 32 + 8 + 2 + 1 = 43; fraction .111011 = 0.5 + 0.25 + 0.125 + 0.03125 + 0.015625 = 0.921875 → **(43.921875)₁₀**

**(ii)** Hex → binary (4 bits per digit): 2AF = 0010 1010 1111 → regroup in 3s: 001 010 101 111 → **(1257)₈**

**(iii)** Octal → binary (3 bits per digit): 345 = 011 100 101 → regroup in 4s: 0000 1110 0101 → **(E5)₁₆**

Octal ↔ hex always goes **through binary**; never through decimal unless asked.`,
            keys: ['101 011 . 111 011', '(53.73)₈', '0.921875', '(43.921875)₁₀', '(1257)₈', '(E5)₁₆', 'through binary'],
            dg: [group([['101', '5'], ['011', '3'], ['.'], ['111', '7'], ['011', '3']], '(101011.111011)₂ = (53.73)₈')],
          },
        ],
      },
      // ======================================================================= 3
      {
        id: 'u1-rep', title: '3 Binary number representation (3.1–3.4)',
        cards: [
          {
            id: 'u1-rep-types', kind: 'concept',
            q: 'Classify binary number representations (Fig. 1).',
            a: `Binary numbers are represented either as:
1. **Unsigned**: all bits are magnitude, **only positive** numbers (and zero).
2. **Signed**: positive and negative numbers; the **MSB** indicates the sign. Three methods:
   - **Sign-magnitude**: +0 and −0 both exist.
   - **1's complement**: +0 and −0 both exist.
   - **2's complement**: **single zero**; used by computers.`,
            keys: ['Unsigned', 'only positive', 'Signed', 'MSB', 'Sign-magnitude', "1's complement", "2's complement", 'single zero'],
            dg: [FIG_REP_TREE],
          },
          {
            id: 'u1-unsigned', kind: 'def',
            q: 'What is unsigned binary representation? Give its range for n bits.',
            a: `In **unsigned** representation **all bits represent magnitude**; there is no sign bit, so only **positive numbers and zero** can be represented.

**Range for n bits: 0 to 2ⁿ − 1** (e.g. 4 bits: 0 to 15; 8 bits: 0 to 255).

Example: 1100 = 8 + 4 = **(12)₁₀**.`,
            keys: ['all bits represent magnitude', 'positive numbers and zero', '0 to 2ⁿ − 1', '0 to 255', '(12)₁₀'],
          },
          {
            id: 'u1-sm', kind: 'def', drill: 'u1-readsgn',
            q: 'Explain sign-magnitude representation with an example and its range.',
            a: `The **MSB is the sign bit** (**0 = positive, 1 = negative**) and the **remaining bits give the magnitude** in ordinary binary.

Examples: 01100 = **+12**, 11100 = **−12** (only the sign bit differs).

**Range for n bits: −(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)** (4 bits: −7 to +7).

Drawback: there are **two zeros**, 0000 (+0) and 1000 (−0), and addition needs separate sign handling.`,
            keys: ['MSB is the sign bit', '0 = positive, 1 = negative', 'remaining bits give the magnitude', '−(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)', 'two zeros', '1000 (−0)'],
            dg: [{ type: 'row', arrow: 'vs', items: [
              { type: 'bits', fields: [{ bits: '0', label: 'sign', note: '+', c: 0 }, { bits: '1100', label: 'magnitude', note: '12', c: 2 }], caption: '01100 = +12' },
              { type: 'bits', fields: [{ bits: '1', label: 'sign', note: '−', c: 1 }, { bits: '1100', label: 'magnitude', note: '12', c: 2 }], caption: '11100 = −12' },
            ], caption: 'Sign-magnitude: MSB = sign, the rest = magnitude' }],
          },
          {
            id: 'u1-sm-q', kind: 'numerical', drill: 'u1-readsgn',
            q: 'Notes Q (Slide 7): Find the decimal value of the signed (sign-magnitude) binary numbers 101100, 0111 and 001000.',
            a: `Split each number into the **sign bit** (MSB) and the **magnitude bits**:

| Signed binary | Sign bit | Magnitude bits | Decimal |
|---|---|---|---|
| 101100 | 1 (−) | 01100 = 12 | **−12** |
| 0111 | 0 (+) | 111 = 7 | **+7** |
| 001000 | 0 (+) | 01000 = 8 | **+8** |

Only the MSB carries the sign; the magnitude is read as plain binary.`,
            keys: ['sign bit', 'magnitude bits', '−12', '+7', '+8'],
          },
          {
            id: 'u1-ones', kind: 'def', drill: 'u1-comp',
            q: "What is the 1's complement? Explain 1's complement representation and its range.",
            a: `The **1's complement** of a binary number is obtained by **inverting every bit** (0 → 1, 1 → 0).

In 1's complement representation a **positive number is written normally** (MSB 0) and a **negative number is the 1's complement of its positive form**: +7 = 0111 → −7 = 1000.

**Range: −(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)**; **two zeros** exist: 0000 = +0 and **1111 = −0**.`,
            keys: ['inverting every bit', 'positive number is written normally', "1's complement of its positive form", '−(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)', 'two zeros', '1111 = −0'],
            dg: [{ type: 'row', arrow: 'invert →', items: [
              { type: 'bits', fields: [{ bits: '0111', c: 0 }], caption: '+7' },
              { type: 'bits', fields: [{ bits: '1000', c: 1 }], caption: "−7 (1's complement)" },
            ] }],
          },
          {
            id: 'u1-ones-q', kind: 'numerical', drill: 'u1-comp',
            q: "Notes Q (Slide 8): (a) 1's complement of 0100111001, (b) 1's complement of 11011010, (c) represent ±7, ±8, ±15 in 1's complement form with the minimum number of bits.",
            a: `(a) 0100111001 → invert → **1011000110**
(b) 11011010 → invert → **00100101**

(c) Minimum bits = magnitude bits + 1 sign bit:

| Number | Bits | +ve form | −ve form (1's complement) |
|---|---|---|---|
| ±7 | 4 | +7 = 0111 | **−7 = 1000** |
| ±8 | 5 | +8 = 01000 | **−8 = 10111** |
| ±15 | 5 | +15 = 01111 | **−15 = 10000** |

8 and 15 need **4 magnitude bits**, so **5 bits** are required with the sign bit. In **8-bit** form: −7 = 11111000, −8 = 11110111, −15 = 11110000.`,
            keys: ['1011000110', '00100101', '−7 = 1000', '−8 = 10111', '−15 = 10000', '4 magnitude bits', '5 bits'],
            dg: [{ type: 'matrix', rows: ['±7 (4 bits)', '±8 (5 bits)', '±15 (5 bits)'], cols: ['+ve', "−ve (1's)"], cells: [['0111', '1000'], ['01000', '10111'], ['01111', '10000']], hl: [[0, 1], [1, 1], [2, 1]], caption: "Minimum-bit 1's complement forms" }],
          },
          {
            id: 'u1-twos', kind: 'method', viz: 'arith', drill: 'u1-comp',
            q: "What is the 2's complement? Give the shortcut, the range and why computers use 2's complement.",
            a: `**2's complement = 1's complement + 1.**

**Shortcut:** starting from the LSB, **copy the bits up to and including the first 1**, then **invert all the remaining bits**. Example: 01100100 → copy "100", invert "01100" → 10011100.

Representation: **positive numbers are written normally**; **negative numbers are the 2's complement of the positive form**.

**Range for n bits: −2ⁿ⁻¹ to +(2ⁿ⁻¹ − 1)** (4 bits: −8 to +7; 8 bits: −128 to +127).

There is **only one zero** (no −0), so one extra negative number fits, and addition/subtraction needs no end-around carry: this is **why computers use 2's complement**.`,
            keys: ["1's complement + 1", 'copy the bits up to and including the first 1', 'invert all the remaining bits', '−2ⁿ⁻¹ to +(2ⁿ⁻¹ − 1)', 'only one zero', "why computers use 2's complement"],
            tip: 'Copy up to the first 1 (from the right), flip the rest.',
            dg: [{ type: 'row', arrow: '→', items: [
              { type: 'bits', fields: [{ bits: '01100', label: 'invert these', c: 1 }, { bits: '100', label: 'copy', c: 2 }], caption: '01100100 (+100)' },
              { type: 'bits', fields: [{ bits: '10011', label: 'inverted', c: 1 }, { bits: '100', label: 'copied', c: 2 }], caption: "10011100 (2's complement, −100)" },
            ], caption: "Shortcut for the 2's complement" }],
          },
          {
            id: 'u1-twos-q', kind: 'numerical', drill: 'u1-comp',
            q: "Notes Q (Slide 9): Find the 2's complement of (a) 01100100 and (b) 11011000.",
            a: `\`\`\`
(a) 01100100 → 1's comp = 10011011 → +1 → 10011100
(b) 11011000 → 1's comp = 00100111 → +1 → 00101000
\`\`\`
Shortcut check: (a) copy "100", invert "01100" → 10011 100 ✓; (b) copy "1000", invert "1101" → 0010 1000 ✓.

Answers: **(a) 10011100  (b) 00101000**

(The slide heading reads "1s", but this is the 2's complement slide.)`,
            keys: ['10011011', '+1', '10011100', '00100111', '00101000'],
          },
          {
            id: 'u1-neg17', kind: 'numerical', drill: 'u1-signed',
            q: 'Represent (−17)₁₀ in 8-bit sign-magnitude, 1\'s complement and 2\'s complement form.',
            a: `+17 in 8 bits = **00010001** (16 + 1)

| Form | Working | Result |
|---|---|---|
| Sign magnitude | sign 1 + magnitude 0010001 | **10010001** |
| 1's complement | invert 00010001 | **11101110** |
| 2's complement | 11101110 + 1 | **11101111** |

Check: 11101111 = 239 unsigned, 239 − 256 = −17 ✓`,
            keys: ['00010001', 'sign 1', '10010001', 'invert', '11101110', '11101111'],
            dg: [{ type: 'matrix', rows: ['+17', 'Sign-magnitude', "1's complement", "2's complement"], cols: ['b7', 'b6', 'b5', 'b4', 'b3', 'b2', 'b1', 'b0'],
              cells: ['00010001', '10010001', '11101110', '11101111'].map((s) => [...s]), hl: [[1, 0], [2, 0], [3, 0]], caption: '(−17)₁₀ in 8 bits: the sign bit b7 is 1 in all three negative forms' }],
          },
          {
            id: 'u1-4bit', kind: 'compare', drill: 'u1-readsgn',
            q: 'Compare how the 4-bit patterns 0111, 0000, 1000 and 1111 are read in unsigned, sign-magnitude, 1\'s and 2\'s complement. Give each range.',
            a: `| 4-bit pattern | Unsigned | Sign-magnitude | 1's complement | 2's complement |
|---|---|---|---|---|
| 0111 | 7 | +7 | +7 | +7 |
| 0000 | 0 | +0 | +0 | 0 |
| 1000 | 8 | **−0** | −7 | **−8** |
| 1111 | 15 | −7 | **−0** | **−1** |
| Range | **0 to 15** | **−7 to +7** | **−7 to +7** | **−8 to +7** |

Positive patterns (MSB 0) read the same everywhere; patterns with MSB 1 differ. SM and 1's waste a pattern on −0; 2's uses it for −8.`,
            keys: ['0 to 15', '−7 to +7', '−8 to +7', '−0', '1000', '1111', '−1'],
            dg: [FIG_4BIT],
          },
          {
            id: 'u1-ranges', kind: 'formula', drill: 'u1-signed',
            q: 'Write the range of n-bit numbers in unsigned, sign-magnitude, 1\'s complement and 2\'s complement, and evaluate it for n = 8.',
            a: `| Representation | Range for n bits | n = 8 | Zeros |
|---|---|---|---|
| Unsigned | **0 to 2ⁿ − 1** | 0 to 255 | one |
| Sign-magnitude | **−(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)** | −127 to +127 | two |
| 1's complement | **−(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)** | −127 to +127 | two |
| 2's complement | **−2ⁿ⁻¹ to +(2ⁿ⁻¹ − 1)** | **−128 to +127** | one |

All four use the same 2ⁿ patterns (256 for n = 8): SM and 1's spend one of them on −0.`,
            keys: ['0 to 2ⁿ − 1', '0 to 255', '−127 to +127', '−2ⁿ⁻¹', '−128 to +127', 'two'],
          },
          {
            id: 'u1-pyq-q3', kind: 'pyq', drill: 'u1-signed',
            q: 'Explain sign-magnitude, 1\'s complement and 2\'s complement representations with their ranges for n bits. Represent (−17)₁₀ in all three forms. [5]',
            a: `**Sign-magnitude:** MSB = **sign bit** (0 +, 1 −), remaining n − 1 bits = magnitude. Range **−(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)**; two zeros (00…0 and 10…0).

**1's complement:** positive numbers as usual; a negative number = **invert every bit** of its positive form. Range **−(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)**; two zeros (00…0 and 11…1).

**2's complement:** negative number = **1's complement + 1**. Range **−2ⁿ⁻¹ to +(2ⁿ⁻¹ − 1)**; **only one zero**, so it is used in computers.

**(−17)₁₀ in 8 bits** (+17 = 00010001):

| Form | Working | Result |
|---|---|---|
| Sign-magnitude | 1 + 0010001 | **10010001** |
| 1's complement | invert 00010001 | **11101110** |
| 2's complement | 11101110 + 1 | **11101111** |`,
            keys: ['sign bit', 'invert every bit', "1's complement + 1", '−(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)', '−2ⁿ⁻¹ to +(2ⁿ⁻¹ − 1)', 'only one zero', '10010001', '11101110', '11101111'],
            dg: [FIG_REP_TREE],
          },
        ],
      },
      // ======================================================================= 4
      {
        id: 'u1-arith', title: '4 Arithmetic operations on binary numbers (4.1–4.4)',
        cards: [
          {
            id: 'u1-add', kind: 'table', drill: 'u1-arith',
            q: 'State the rules of binary addition.',
            a: `| Inputs | Sum | Carry |
|---|---|---|
| 0 + 0 | 0 | 0 |
| 0 + 1 | 1 | 0 |
| 1 + 0 | 1 | 0 |
| 1 + 1 | **0** | **1** |
| 1 + 1 + 1 | **1** | **1** |

Add column by column from the LSB; the **carry** is added into the next higher column (**1 + 1 = 0 carry 1**, **1 + 1 + 1 = 1 carry 1**).`,
            keys: ['Sum', 'Carry', '1 + 1 = 0 carry 1', '1 + 1 + 1 = 1 carry 1', 'next higher column'],
            dg: [{ type: 'matrix', rows: ['0 + 0', '0 + 1', '1 + 0', '1 + 1', '1 + 1 + 1'], cols: ['Sum', 'Carry'], cells: [['0', '0'], ['1', '0'], ['1', '0'], ['0', '1'], ['1', '1']], hl: [[3, 1], [4, 1]], caption: 'Binary addition rules' }],
          },
          {
            id: 'u1-add-q', kind: 'numerical', drill: 'u1-arith',
            q: 'Notes Q (Slide 11): Add (a) 1011 + 1100, (b) 01010 + 01001 + 11111, (c) 110.10 + 101.11.',
            a: `\`\`\`
(a) carry 1 0 0 0             (c)      1 1 0 . 1 0    (6.5)
            1 0 1 1   (11)           + 1 0 1 . 1 1    (5.75)
          + 1 1 0 0   (12)           -------------
          ---------                  1 1 0 0 . 0 1    (12.25)
          1 0 1 1 1   (23)

(b) Step 1:  01010 (10)      Step 2:  10011 (19)
           + 01001 ( 9)             + 11111 (31)
           = 10011 (19)             =110010 (50)
\`\`\`
Three numbers are added **two at a time** (or with multi-bit carries).

Answers: **(a) 10111  (b) 110010  (c) 1100.01**`,
            keys: ['10111', '(23)', '10011', '110010', '(50)', '1100.01', '12.25'],
          },
          {
            id: 'u1-sub', kind: 'table', drill: 'u1-arith',
            q: 'State the rules of binary subtraction.',
            a: `| A − B | Difference | Borrow |
|---|---|---|
| 0 − 0 | 0 | 0 |
| 1 − 0 | 1 | 0 |
| 1 − 1 | 0 | 0 |
| 0 − 1 | **1** | **1** |

**0 − 1 = 1 with borrow 1**: borrow from the next higher bit; the borrowed 1 is worth 2 in this column, so **10₂ − 1 = 1**, and the next column is reduced by 1.`,
            keys: ['Difference', 'Borrow', '0 − 1 = 1', 'borrow 1', 'next higher bit', '10₂ − 1 = 1'],
            dg: [{ type: 'matrix', rows: ['0 − 0', '1 − 0', '1 − 1', '0 − 1'], cols: ['Difference', 'Borrow'], cells: [['0', '0'], ['1', '0'], ['0', '0'], ['1', '1']], hl: [[3, 1]], caption: 'Binary subtraction rules' }],
          },
          {
            id: 'u1-sub-q', kind: 'numerical', drill: 'u1-arith',
            q: 'Notes Q (Slide 12): Subtract (a) 1011 − 0110, (b) 1101.0 − 111.1.',
            a: `\`\`\`
(a)   1 0 1 1   (11)          (b)   1 1 0 1 . 0   (13.0)
    − 0 1 1 0   ( 6)              −   1 1 1 . 1   ( 7.5)
    ---------                     -------------
      0 1 0 1   ( 5)                  1 0 1 . 1   ( 5.5)
\`\`\`
Working of (a), from the LSB:
- bit0: 1 − 0 = 1
- bit1: 1 − 1 = 0
- bit2: 0 − 1 → **borrow** from bit3 → 10 − 1 = 1
- bit3: (1 − 1) − 0 = 0 (it lent its 1)

Answers: **(a) 0101  (b) 101.1**`,
            keys: ['0101', 'bit2', 'borrow', '101.1', '5.5'],
          },
          {
            id: 'u1-mul', kind: 'numerical', drill: 'u1-arith',
            q: 'Explain binary multiplication. Examples 6 and 7: multiply 1011 × 101 and 1101 × 110.',
            a: `Rules: 0 × 0 = 0, 0 × 1 = 0, 1 × 0 = 0, **1 × 1 = 1**. Multiplication is done by **shift and add**: for every 1 in the multiplier write the **multiplicand shifted left**, for every 0 write 0s, then **add all partial products**.
\`\`\`
      1 0 1 1   (11)            1 1 0 1   (13)
    ×   1 0 1   ( 5)          ×   1 1 0   ( 6)
    ---------                 ---------
      1 0 1 1                   0 0 0 0
    0 0 0 0 ×                 1 1 0 1 ×
  1 0 1 1 × ×               1 1 0 1 × ×
  -----------               -------------
  1 1 0 1 1 1   (55)        1 0 0 1 1 1 0   (78)
\`\`\`
(× marks a shifted position.) Answers: **110111 (55)** and **1001110 (78)**.`,
            keys: ['1 × 1 = 1', 'shift and add', 'multiplicand shifted left', 'partial products', '110111', '1001110'],
          },
          {
            id: 'u1-div', kind: 'numerical', drill: 'u1-arith',
            q: 'Explain binary division. Examples 8 and 9: divide 110110 ÷ 101 and 100111 ÷ 110.',
            a: `**Long division** as in decimal: if the divisor **fits** into the current partial dividend write **1** in the quotient and **subtract**; otherwise write **0**; then **bring down the next bit**.
\`\`\`
Ex 8: 110110 ÷ 101 (54 ÷ 5)          Ex 9: 100111 ÷ 110 (39 ÷ 6)
      1 0 1 0  ← quotient                  1 1 0  ← quotient
101 ) 1 1 0 1 1 0                    110 ) 1 0 0 1 1 1
      1 0 1        110 ≥ 101 → 1           1 1 0          1001 ≥ 110 → 1
      -----                                -------
        0 1 1      11 < 101 → 0              0 1 1 1      bring 1 → 111 → 1
        1 1 1      bring 1 → 111 → 1           1 1 0
        1 0 1                                  -----
        -----                                    1 1      bring 1 → 11 < 110 → 0
          1 0 0    bring 0 → 100 < 101 → 0
Remainder = 100                      Remainder = 11
\`\`\`
Answers: 54 ÷ 5 → quotient **1010 (10)**, remainder **100 (4)**; 39 ÷ 6 → quotient **110 (6)**, remainder **11 (3)**. Check: 5 × 10 + 4 = 54, 6 × 6 + 3 = 39.`,
            keys: ['long division', 'fits', 'subtract', 'bring down the next bit', '1010', '100', '110', '11'],
          },
          {
            id: 'u1-pyq-q6', kind: 'pyq', drill: 'u1-arith',
            q: 'Perform the unsigned binary operations: (i) 110.10 + 101.11, (ii) 1101.0 − 111.1, (iii) 1011 × 101, (iv) 110110 ÷ 101. [5]',
            a: `\`\`\`
(i)      1 1 0 . 1 0   (6.5)       (ii)   1 1 0 1 . 0   (13.0)
       + 1 0 1 . 1 1   (5.75)           −   1 1 1 . 1   ( 7.5)
       -------------                    -------------
       1 1 0 0 . 0 1   (12.25)              1 0 1 . 1   ( 5.5)

(iii)      1 0 1 1   (11)         (iv)  110110 ÷ 101 (54 ÷ 5)
         ×   1 0 1   ( 5)               110 ≥ 101 → 1, 110 − 101 = 1
         ---------                      bring 1 → 11 < 101 → 0
           1 0 1 1                      bring 1 → 111 ≥ 101 → 1, 111 − 101 = 10
         0 0 0 0 ×                      bring 0 → 100 < 101 → 0
       1 0 1 1 × ×
       -----------
       1 1 0 1 1 1   (55)
\`\`\`
Answers: **(i) 1100.01  (ii) 101.1  (iii) 110111  (iv) quotient 1010, remainder 100**. Rules used: 1 + 1 = 0 carry 1; 0 − 1 = 1 borrow 1; shift and add; long division.`,
            keys: ['1100.01', '101.1', '110111', 'quotient 1010', 'remainder 100', 'carry', 'borrow', 'shift and add'],
          },
        ],
      },
      // ======================================================================= 5
      {
        id: 'u1-sub1', title: "5 Subtraction using 1's complement",
        cards: [
          {
            id: 'u1-sub1-method', kind: 'method', drill: 'u1-sub1',
            q: "Give the steps for A − B using 1's complement. What is the end-around carry?",
            a: `1. Make both numbers the **same number of bits**.
2. Take the **1's complement of the subtrahend B**.
3. **Add** it to the minuend A.
4. If an **end carry** is produced → the result is **positive**; **add the carry to the LSB** (**end-around carry**).
5. If **no carry** → the result is **negative**; answer = **−(1's complement of the sum)**.

The end-around carry is needed because 1's complement represents −B as (2ⁿ − 1) − B: adding it overshoots by 2ⁿ − 1, so the dropped 2ⁿ (the carry) must be replaced by +1.`,
            keys: ['same number of bits', "1's complement of the subtrahend", 'end carry', 'positive', 'add the carry to the LSB', 'end-around carry', 'no carry', 'negative'],
            dg: [flow(1)],
          },
          {
            id: 'u1-sub1-ab', kind: 'numerical', drill: 'u1-sub1',
            q: "Notes Q (Slide 12): Using 1's complement, find (a) 1001 − 100 and (b) (4)₁₀ − (9)₁₀.",
            a: `\`\`\`
(a) 1001 − 100 = 1001 − 0100            (b) (4) − (9): 0100 − 1001
    1's comp of 0100 = 1011                 1's comp of 1001 = 0110
        1001                                    0100
      + 1011                                  + 0110
      ------                                  ------
     1 0100   carry = 1                         1010   no carry → negative
     +    1   end-around carry              Answer = −(1's comp of 1010)
      ------                                       = −0101 = −5
        0101 = +5   (9 − 4 = 5)
\`\`\`
Answers: **(a) 0101 (+5)  (b) −5**`,
            keys: ['1011', 'carry = 1', 'end-around carry', '0101 = +5', '0110', 'no carry', '−5'],
          },
          {
            id: 'u1-sub1-cd', kind: 'numerical', drill: 'u1-sub1',
            q: "Notes Q (Slide 12): Using 1's complement, find (c) (48)₁₀ − (23)₁₀ and (d) (17)₁₀ − (25)₁₀.",
            a: `\`\`\`
(c) 110000 − 010111                     (d) 10001 − 11001
    1's comp of 010111 = 101000             1's comp of 11001 = 00110
        110000                                  10001
      + 101000                                + 00110
      --------                                -------
     1 011000   carry = 1                       10111   no carry → negative
     +      1   end-around                  Answer = −(1's comp of 10111)
      --------                                     = −01000 = −8
        011001 = +25
\`\`\`
Answers: **(c) 011001 (+25)  (d) −8**. Check: 48 − 23 = 25, 17 − 25 = −8 ✓`,
            keys: ['101000', '1 011000', 'end-around', '011001', '+25', '00110', '10111', '−8'],
          },
          {
            id: 'u1-pyq-q4', kind: 'pyq', drill: 'u1-sub1',
            q: "Perform using the 1's complement method: (i) (48)₁₀ − (23)₁₀, (ii) (17)₁₀ − (25)₁₀. Explain the end-around carry. [5]",
            a: `**(i)** 48 = 110000, 23 = 010111 (6 bits each). 1's comp of 010111 = **101000**.
\`\`\`
   110000
 + 101000
 --------
 1 011000   end carry → add it back to the LSB
 +      1
 --------
   011001 = +25
\`\`\`
**(ii)** 17 = 10001, 25 = 11001 (5 bits). 1's comp of 11001 = **00110**.
\`\`\`
   10001
 + 00110
 -------
   10111   no end carry → negative
\`\`\`
Answer = −(1's comp of 10111) = −01000 = **−8**.

**End-around carry:** in 1's complement subtraction, if the addition produces a carry out of the MSB, the result is **positive** and the carry is **added to the LSB** of the sum (it "wraps around"). Without it the answer would be one less than correct. If no carry is produced, the result is **negative** and in 1's complement form.`,
            keys: ['101000', '011001', '+25', '00110', '10111', '−8', 'end-around carry', 'added to the LSB'],
            dg: [flow(1)],
          },
        ],
      },
      // ======================================================================= 6
      {
        id: 'u1-sub2', title: "6 Subtraction using 2's complement",
        cards: [
          {
            id: 'u1-sub2-method', kind: 'method', viz: 'arith', drill: 'u1-sub2',
            q: "Give the steps for A − B using 2's complement (unsigned and signed operands).",
            a: `1. Make both numbers the **same number of bits**.
2. Take the **2's complement of the subtrahend B**.
3. **Add** it to the minuend A.
4. If an **end carry** is produced → **discard it**; the result is **positive**.
5. If **no carry** → the result is **negative**; answer = **−(2's complement of the sum)**.

When both numbers are given as **signed values**, represent each in signed 2's complement form with **enough bits**, add, and **discard the end carry**; the **MSB of the result is the sign**.`,
            keys: ['same number of bits', "2's complement of the subtrahend", 'end carry', 'discard it', 'positive', 'no carry', 'negative', 'enough bits', 'MSB of the result is the sign'],
            dg: [flow(2)],
          },
          {
            id: 'u1-sub2-ab', kind: 'numerical', drill: 'u1-sub2',
            q: "Notes Q (Slide 13): Using 2's complement, find (a) 1101 − 1001 and (b) (4)₁₀ − (9)₁₀.",
            a: `\`\`\`
(a) 1101 − 1001                          (b) (4) − (9): 0100 − 1001
    2's comp of 1001 = 0111                  2's comp of 1001 = 0111
        1101                                     0100
      + 0111                                   + 0111
      ------                                   ------
     1 0100   carry → discard                    1011   no carry → negative
    Answer = 0100 = +4  (13 − 9)             Answer = −(2's comp of 1011)
                                                    = −0101 = −5
\`\`\`
Answers: **(a) +4  (b) −5**`,
            keys: ['0111', 'carry → discard', '0100 = +4', '1011', 'no carry', '−0101 = −5'],
          },
          {
            id: 'u1-sub2-cd', kind: 'numerical', drill: 'u1-sub2',
            q: "Notes Q (Slide 13): Using 2's complement, find (c) (48)₁₀ − (23)₁₀ and (d) (17)₁₀ − (25)₁₀.",
            a: `\`\`\`
(c) 110000 − 010111                      (d) 10001 − 11001
    2's comp of 010111 = 101001              2's comp of 11001 = 00111
        110000                                   10001
      + 101001                                 + 00111
      --------                                 -------
     1 011001   carry → discard                  11000   no carry → negative
    Answer = 011001 = +25                    Answer = −(2's comp of 11000)
                                                    = −01000 = −8
\`\`\`
Answers: **(c) +25  (d) −8**. Compare with 1's complement: same answers, but no end-around step.`,
            keys: ['101001', 'carry → discard', '011001 = +25', '00111', '11000', '−8'],
          },
          {
            id: 'u1-sub2-e', kind: 'numerical', drill: 'u1-sub2',
            q: "Notes Q (Slide 13e): Compute (−13)₁₀ − (17)₁₀ using 8-bit signed 2's complement.",
            a: `(−13) − (17) = (−13) + (−17)
\`\`\`
+13 = 00001101  → −13 = 11110011
+17 = 00010001  → −17 = 11101111

      11110011
    + 11101111
    ----------
    1 11100010   end carry → discard;  MSB = 1 → negative
\`\`\`
Magnitude = 2's comp of 11100010 = 00011110 = 30 → **Answer = 11100010 = −30**

No overflow: both operands are negative and the result is negative too (−30 is inside −128 … +127).`,
            keys: ['(−13) + (−17)', '11110011', '11101111', '11100010', 'discard', 'MSB = 1', '00011110', '−30'],
          },
          {
            id: 'u1-sub2-adv', kind: 'compare',
            q: "Compare subtraction using 1's complement and 2's complement. State the advantages of 2's complement.",
            a: `| | 1's complement method | 2's complement method |
|---|---|---|
| Complement of B | invert bits | invert bits **+ 1** |
| End carry produced | **add it to the LSB (end-around carry)**, result +ve | **discard it**, result +ve |
| No end carry | result −ve = −(1's comp of sum) | result −ve = −(2's comp of sum) |
| Zero | two zeros (+0, −0) | **one zero** |
| Range (n bits) | −(2ⁿ⁻¹ − 1) … +(2ⁿ⁻¹ − 1) | −2ⁿ⁻¹ … +(2ⁿ⁻¹ − 1) |

**Advantages of 2's complement:** **single representation of zero**, **no end-around carry** addition (the carry is simply discarded), so the **adder hardware is simpler**; one extra negative number is available.`,
            keys: ['end-around carry', 'discard', 'single representation of zero', 'no end-around carry', 'adder hardware is simpler', 'one zero'],
          },
          {
            id: 'u1-overflow', kind: 'concept', drill: 'u1-sub2',
            q: "What does \"enough bits\" mean in signed 2's complement arithmetic? How is overflow detected?",
            a: `(Beyond the notes' examples, but needed whenever the word length is fixed.) An n-bit 2's complement result must lie in **−2ⁿ⁻¹ … +(2ⁿ⁻¹ − 1)**; if the true answer is outside, the stored bits are wrong: this is **overflow**.

**Detection:** overflow can only happen when **both operands have the same sign**; it has occurred if the **sign of the result differs** from theirs (equivalently, carry into the MSB ≠ carry out of the MSB). The end carry itself is **not** an overflow indicator in signed arithmetic.

Example (8 bits): 01000110 (+70) + 01010000 (+80) = 10010110: two positives gave a negative → overflow (+150 > +127). Fix: use more bits (9 or 16).`,
            keys: ['overflow', 'both operands have the same sign', 'sign of the result differs', 'carry into the MSB', 'not', 'more bits'],
          },
          {
            id: 'u1-pyq-q5', kind: 'pyq', drill: 'u1-sub2',
            q: "Perform using the 2's complement method: (i) (4)₁₀ − (9)₁₀, (ii) (−13)₁₀ − (17)₁₀. State the advantages of 2's complement. [5]",
            a: `**(i)** 4 = 0100, 9 = 1001; 2's comp of 1001 = **0111**
\`\`\`
   0100
 + 0111
 ------
   1011   no end carry → negative
\`\`\`
Answer = −(2's comp of 1011) = −0101 = **−5**

**(ii)** (−13) − (17) = (−13) + (−17) in 8-bit 2's complement: −13 = **11110011**, −17 = **11101111**
\`\`\`
   11110011
 + 11101111
 ----------
 1 11100010   end carry discarded; MSB 1 → negative
\`\`\`
Magnitude = 2's comp of 11100010 = 00011110 = 30 → **−30**

**Advantages of 2's complement:** single representation of zero (one zero); no end-around carry (carry simply discarded) so the adder is simpler; range −2ⁿ⁻¹ to +(2ⁿ⁻¹ − 1) has one extra value; subtraction is done by the same adder.`,
            keys: ['0111', '1011', '−5', '11110011', '11101111', '11100010', '−30', 'single representation of zero', 'no end-around carry'],
            dg: [flow(2)],
          },
        ],
      },
      // ======================================================================= 7
      {
        id: 'u1-codes', title: '7 Codes (7.1 BCD, 7.2 Gray, 7.3 Excess-3, 7.4 ASCII)',
        cards: [
          {
            id: 'u1-codes-def', kind: 'def',
            q: 'What are digital codes? Name the common codes.',
            a: `**Digital codes** are **sequences of symbols (bits)** used to **represent information in digital form**. They are essential in **computing, telecommunication and digital electronics**.

Common codes: **Binary code**, **BCD** (Binary Coded Decimal), **Gray code**, **Excess-3 code**, **ASCII**.
- Weighted: binary, BCD (8421).
- Non-weighted: Gray, Excess-3.
- Alphanumeric: ASCII.`,
            keys: ['sequences of symbols', 'represent information in digital form', 'BCD', 'Gray code', 'Excess-3', 'ASCII'],
          },
          {
            id: 'u1-bcd', kind: 'def', drill: 'u1-codes',
            q: 'Explain BCD (8421) code with examples. Which combinations are invalid?',
            a: `In **BCD (Binary Coded Decimal)** each decimal digit (0–9) is written **separately as a 4-bit binary** number with **weights 8-4-2-1**; hence it is called the **8421 code**, and it is a **weighted** code.

| Decimal | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| BCD | 0000 | 0001 | 0010 | 0011 | 0100 | 0101 | 0110 | 0111 | 1000 | 1001 |

The six combinations **1010 – 1111 are invalid** in BCD.

Examples: (95)₁₀ = **1001 0101** (BCD); (259)₁₀ = **0010 0101 1001** (BCD).`,
            keys: ['separately as a 4-bit binary', 'weights 8-4-2-1', '8421 code', 'weighted', '1010 – 1111 are invalid', '1001 0101', '0010 0101 1001'],
            dg: [{ type: 'bits', gap: 10, fields: [{ bits: '0010', label: '2', c: 0 }, { bits: '0101', label: '5', c: 1 }, { bits: '1001', label: '9', c: 0 }], caption: '(259)₁₀ in BCD: one 4-bit group per decimal digit' }],
          },
          {
            id: 'u1-bcd-vs-bin', kind: 'compare', drill: 'u1-codes',
            q: 'Compare BCD with pure binary using (95)₁₀.',
            a: `| | Pure binary | BCD |
|---|---|---|
| (95)₁₀ | **1011111** (64 + 16 + 8 + 4 + 2 + 1) | **1001 0101** |
| Bits needed | 7 | 8 |
| How formed | whole number converted (÷2) | **each digit coded separately** |
| Decimal ↔ code | needs division / weights | **very easy** (digit by digit) |
| Unused patterns | none | 1010–1111 in every group |

**BCD needs more bits than pure binary, but conversion to/from decimal is very easy** (used in displays, calculators, meters).`,
            keys: ['1011111', '1001 0101', 'each digit coded separately', 'more bits', 'conversion to/from decimal is very easy'],
          },
          {
            id: 'u1-gray', kind: 'def', drill: 'u1-codes',
            q: 'What is Gray code? Why is it called a cyclic / unit-distance (reflected) code? Where is it used?',
            a: `**Gray code** is a **non-weighted** code in which **successive values differ in only one bit**. Hence it is called a **unit-distance** (cyclic, **reflected**) code: 7 = 0100 → 8 = 1100 changes one bit, whereas binary 0111 → 1000 changes four.

It is **cyclic** because the last code (15 = 1000) also differs from the first (0 = 0000) in one bit; **reflected** because the lower half of the list is the upper half mirrored with the MSB set to 1.

**Uses:** **shaft (position) encoders** and **K-map labelling** (00, 01, 11, 10): since **only one bit changes per step**, there is **less chance of error** during transitions.`,
            keys: ['non-weighted', 'only one bit', 'unit-distance', 'cyclic', 'reflected', 'shaft', 'K-map', 'less chance of error'],
            dg: [FIG_GRAY_TABLE],
          },
          {
            id: 'u1-b2g', kind: 'method', drill: 'u1-codes',
            q: 'How do you convert binary to Gray code? Show binary 100110 → Gray (Fig. 2).',
            a: `1. The **MSB of the Gray code = MSB of the binary** number.
2. Every other Gray bit = **XOR** of the binary bit at that position and the binary bit at the **previous (higher) position**: **Gᵢ = Bᵢ₊₁ ⊕ Bᵢ**.

\`\`\`
Binary : 1   0   0   1   1   0
         ↓  1⊕0 0⊕0 0⊕1 1⊕1 1⊕0
Gray   : 1   1   0   1   0   1
\`\`\`
Binary **100110 → Gray 110101**. Hardware: one XOR gate per bit after the MSB.`,
            keys: ['MSB of the Gray code = MSB of the binary', 'XOR', 'previous (higher) position', 'Gᵢ = Bᵢ₊₁ ⊕ Bᵢ', '110101'],
            dg: [FIG_B2G, FIG_B2G_CKT],
          },
          {
            id: 'u1-g2b', kind: 'method', drill: 'u1-codes',
            q: 'How do you convert Gray code to binary? Show Gray 110101 → binary (Fig. 3).',
            a: `1. The **MSB of the binary = MSB of the Gray** code.
2. Every other binary bit = **XOR of the previously obtained binary bit** and the **Gray bit at the current position**: **Bᵢ = Bᵢ₊₁ ⊕ Gᵢ**.

\`\`\`
Gray   : 1   1   0   1   0   1
         ↓  1⊕1 0⊕0 0⊕1 1⊕0 1⊕1
Binary : 1   0   0   1   1   0
\`\`\`
Gray **110101 → binary 100110**. Common mistake: XOR-ing adjacent **Gray** bits; you must use the **binary bit just found** (the result ripples left → right).`,
            keys: ['MSB of the binary = MSB of the Gray', 'previously obtained binary bit', 'Gray bit at the current position', 'Bᵢ = Bᵢ₊₁ ⊕ Gᵢ', '100110', 'binary bit just found'],
            dg: [FIG_G2B, FIG_G2B_CKT],
          },
          {
            id: 'u1-xs3', kind: 'def', drill: 'u1-codes',
            q: 'What is Excess-3 code? Give its table and its properties.',
            a: `The **Excess-3 (XS-3)** code is obtained by **adding 3 (0011)** to the **BCD code of each decimal digit**.

| Decimal | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| BCD | 0000 | 0001 | 0010 | 0011 | 0100 | 0101 | 0110 | 0111 | 1000 | 1001 |
| XS-3 | 0011 | 0100 | 0101 | 0110 | 0111 | 1000 | 1001 | 1010 | 1011 | 1100 |

Properties:
- **Non-weighted** BCD code.
- **Self-complementing**: the **9's complement** of a digit is obtained by **inverting all bits** of its XS-3 code.
- Important in **arithmetic**: it removes deficiencies of 8421 BCD when two decimal digits whose **sum is greater than 9** are added (a decimal carry shows up as a binary carry).
- Codes 0000, 0001, 0010, 1101, 1110, 1111 are unused.`,
            keys: ['adding 3 (0011)', 'BCD code of each decimal digit', 'Non-weighted', 'Self-complementing', "9's complement", 'inverting all bits', 'sum is greater than 9'],
            dg: [FIG_XS3_TABLE],
          },
          {
            id: 'u1-xs3-31', kind: 'numerical', drill: 'u1-codes',
            q: 'Convert (31)₁₀ to Excess-3 code.',
            a: `1. Write the **BCD of each digit**: 3 → 0011, 1 → 0001.
2. **Add 0011** to each group:
\`\`\`
3: 0011 + 0011 = 0110
1: 0001 + 0011 = 0100
\`\`\`
3. **XS-3 of 31 = 0110 0100**

Note: add 3 to **each digit**, not to the whole number (31 + 3 = 34 would give 0011 0100, which is wrong).`,
            keys: ['BCD of each digit', '0011', 'Add 0011', '0110', '0100', '0110 0100', 'each digit'],
            dg: [{ type: 'row', arrow: '+ 0011 →', items: [
              { type: 'bits', gap: 10, fields: [{ bits: '0011', label: '3', c: 0 }, { bits: '0001', label: '1', c: 1 }], caption: 'BCD' },
              { type: 'bits', gap: 10, fields: [{ bits: '0110', label: '6', c: 0 }, { bits: '0100', label: '4', c: 1 }], caption: 'Excess-3' },
            ], caption: '(31)₁₀ → XS-3 0110 0100' }],
          },
          {
            id: 'u1-selfcomp', kind: 'concept',
            q: 'Why is Excess-3 called a self-complementing code? Explain with an example.',
            a: `A code is **self-complementing** if the code of the **9's complement** of a digit (9 − d) is obtained simply by **inverting all bits** of the code of d.

Example: 2 → XS-3 **0101**; inverting gives **1010** = XS-3 code of **7**, and **7 is the 9's complement of 2**.

This holds for every pair (0, 9), (1, 8), (2, 7), (3, 6), (4, 5) because XS-3(d) + XS-3(9 − d) = (d + 3) + (12 − d) = 15 = 1111. 8421 BCD is **not** self-complementing (2 = 0010, inverted 1101 is not 7). It simplifies 9's-complement subtraction in decimal arithmetic.`,
            keys: ['self-complementing', "9's complement", 'inverting all bits', '0101', '1010', '15 = 1111'],
            dg: [{ type: 'matrix', rows: ['0 ↔ 9', '1 ↔ 8', '2 ↔ 7', '3 ↔ 6', '4 ↔ 5'], cols: ['XS-3 of d', 'inverted', "XS-3 of 9 − d"], cells: [0, 1, 2, 3, 4].map((d) => [b4(d + 3), b4(15 - d - 3), b4(12 - d)]), hl: [[2, 0], [2, 2]], caption: 'Inverting XS-3 of d gives XS-3 of its 9\'s complement' }],
          },
          {
            id: 'u1-ascii', kind: 'def',
            q: 'What is ASCII code? Give examples.',
            a: `**ASCII (American Standard Code for Information Interchange)** is a **7-bit alphanumeric code** representing **2⁷ = 128 characters**: letters, digits, punctuation and **control characters**.

| Character | Decimal | 7-bit ASCII |
|---|---|---|
| 'A' | **65** | 1000001 |
| 'a' | **97** | 1100001 |
| '0' | **48** | 0110000 |
| space | **32** | 0100000 |

Lower-case = upper-case + 32 (bit 5 set); digit character = 48 + digit value.`,
            keys: ['American Standard Code for Information Interchange', '7-bit', '128 characters', 'control characters', '65', '97', '48'],
            dg: [{ type: 'row', arrow: 'vs', items: [
              { type: 'bits', fields: [{ bits: '1000001', c: 0 }], caption: "'A' = 65" },
              { type: 'bits', fields: [{ bits: '1100001', c: 1 }], caption: "'a' = 97" },
            ], caption: 'ASCII: only bit 5 (value 32) differs between upper and lower case' }],
          },
          {
            id: 'u1-pyq-q7', kind: 'pyq', drill: 'u1-codes',
            q: 'What is Gray code? Why is it called a unit-distance code? Convert (i) (23)₁₀ to Gray, (ii) Gray 10110100 to binary. [5]',
            a: `**Gray code** is a non-weighted, cyclic (reflected) code in which **successive numbers differ in only one bit**; that is why it is called a **unit-distance** code. It is used in shaft encoders and K-map labels because only one bit changes per step (fewer transition errors).

**(i)** 23 = (10111)₂. G(MSB) = B(MSB), Gᵢ = Bᵢ₊₁ ⊕ Bᵢ:
\`\`\`
B: 1    0    1    1    1
G: 1  1⊕0  0⊕1  1⊕1  1⊕1  = 1 1 1 0 0
\`\`\`
(23)₁₀ → Gray **11100**

**(ii)** B(MSB) = G(MSB), Bᵢ = Bᵢ₊₁ ⊕ Gᵢ:
\`\`\`
G: 1    0    1    1    0    1    0    0
B: 1  1⊕0  1⊕1  0⊕1  1⊕0  1⊕1  0⊕0  0⊕0  = 1 1 0 1 1 0 0 0
\`\`\`
Gray 10110100 → binary **11011000** (= 216)`,
            keys: ['successive numbers differ in only one bit', 'unit-distance', '10111', 'Gᵢ = Bᵢ₊₁ ⊕ Bᵢ', '11100', 'Bᵢ = Bᵢ₊₁ ⊕ Gᵢ', '11011000'],
            dg: [FIG_B2G],
          },
          {
            id: 'u1-pyq-q8', kind: 'pyq', drill: 'u1-codes',
            q: 'Explain BCD and Excess-3 codes. Why is Excess-3 called a self-complementing code? Encode 95.73 and 159 in Excess-3. [5]',
            a: `**BCD (8421):** each decimal digit is coded separately as 4-bit binary with weights 8-4-2-1; weighted; 1010–1111 invalid. E.g. 95 = 1001 0101.

**Excess-3:** BCD of each digit **+ 0011**; non-weighted. **Self-complementing:** inverting the XS-3 code of a digit gives the XS-3 code of its **9's complement** (2 = 0101 → 1010 = 7, and 9 − 2 = 7).

| Decimal | BCD | + 0011 to each digit | Excess-3 |
|---|---|---|---|
| 95.73 | 1001 0101 . 0111 0011 | 12, 8 . 10, 6 | **1100 1000 . 1010 0110** |
| 159 | 0001 0101 1001 | 4, 8, 12 | **0100 1000 1100** |

The binary point stays in place; digits after it are coded the same way.`,
            keys: ['weights 8-4-2-1', '+ 0011', 'non-weighted', "9's complement", 'inverting', '1100 1000 . 1010 0110', '0100 1000 1100'],
            dg: [FIG_XS3_TABLE],
          },
        ],
      },
      // ======================================================================= 8
      {
        id: 'u1-solved', title: '8 Solved practice questions (Notes slide 22)',
        cards: [
          {
            id: 'u1-q1-xs3', kind: 'numerical', drill: 'u1-codes',
            q: 'Q1) Encode the decimal numbers 26, 95.73 and 159 in Excess-3 code.',
            a: `| Decimal | BCD | + 0011 to each digit | Excess-3 |
|---|---|---|---|
| 26 | 0010 0110 | 2 + 3 = 5, 6 + 3 = 9 | **0101 1001** |
| 95.73 | 1001 0101 . 0111 0011 | 12, 8 . 10, 6 | **1100 1000 . 1010 0110** |
| 159 | 0001 0101 1001 | 4, 8, 12 | **0100 1000 1100** |

Each digit is handled on its own: digit + 3 in 4-bit binary (12 = 1100, 10 = 1010).`,
            keys: ['0101 1001', '1100 1000 . 1010 0110', '0100 1000 1100', '+ 0011', 'each digit'],
          },
          {
            id: 'u1-q2-gray', kind: 'numerical', drill: 'u1-codes',
            q: 'Q2) Encode the decimal numbers 23 and 48 in Gray code.',
            a: `First convert to **pure binary**, then G(MSB) = B(MSB), Gᵢ = Bᵢ₊₁ ⊕ Bᵢ.

(1) 23 = **(10111)₂** → G = 1, 1⊕0 = 1, 0⊕1 = 1, 1⊕1 = 0, 1⊕1 = 0 → **11100**

(2) 48 = **(110000)₂** → G = 1, 1⊕1 = 0, 1⊕0 = 1, 0⊕0 = 0, 0⊕0 = 0, 0⊕0 = 0 → **101000**`,
            keys: ['pure binary', '10111', '11100', '110000', '101000'],
          },
          {
            id: 'u1-q3-g2b', kind: 'numerical', drill: 'u1-codes',
            q: 'Q3) Convert the Gray codes 0101 and 10110100 to binary.',
            a: `B(MSB) = G(MSB), then Bᵢ = **previous binary bit ⊕ current Gray bit**.

(1) 0101 → B = 0, 0⊕1 = 1, 1⊕0 = 1, 1⊕1 = 0 → **0110**

(2) 10110100 → B = 1, 1⊕0 = 1, 1⊕1 = 0, 0⊕1 = 1, 1⊕0 = 1, 1⊕1 = 0, 0⊕0 = 0, 0⊕0 = 0 → **11011000**

Check (2) by converting back: 11011000 → 1, 1⊕1 = 0, 1⊕0 = 1, 0⊕1 = 1, 1⊕1 = 0, 1⊕0 = 1, 0⊕0 = 0, 0⊕0 = 0 → 10110100 ✓`,
            keys: ['previous binary bit', 'current Gray bit', '0110', '11011000', '10110100'],
          },
          {
            id: 'u1-q4i', kind: 'numerical', drill: 'u1-conv',
            q: 'Q4 (i) Convert (735.25)₁₀ to hexadecimal.',
            a: `\`\`\`
735 ÷ 16 = 45 R 15 (F)   (LSD)
 45 ÷ 16 =  2 R 13 (D)
  2 ÷ 16 =  0 R 2        (MSD)   → 2DF
0.25 × 16 = 4.0 → .4
\`\`\`
**(735.25)₁₀ = (2DF.4)₁₆**

Check: 2×256 + 13×16 + 15 + 4/16 = 512 + 208 + 15 + 0.25 = 735.25 ✓`,
            keys: ['735 ÷ 16', 'R 15 (F)', 'R 13 (D)', '2DF', '0.25 × 16', '(2DF.4)₁₆'],
            dg: [ladder([['735 ÷ 16', '45', 'F (15)'], ['45 ÷ 16', '2', 'D (13)'], ['2 ÷ 16', '0', '2']], ['Quotient', 'Rem'], '(735)₁₀ = (2DF)₁₆, read remainders bottom → top')],
          },
          {
            id: 'u1-q4ii', kind: 'numerical', drill: 'u1-conv',
            q: 'Q4 (ii) Convert (101011.111011)₂ to octal and decimal.',
            a: `**Octal:** 101 011 . 111 011 → 5 3 . 7 3 ⇒ **(53.73)₈**

**Decimal:** integer 101011 = 32 + 8 + 2 + 1 = 43
fraction .111011 = 0.5 + 0.25 + 0.125 + 0.03125 + 0.015625 = 0.921875
⇒ **(43.921875)₁₀**

Check via octal: 5×8 + 3 + 7/8 + 3/64 = 43 + 0.875 + 0.046875 = 43.921875 ✓`,
            keys: ['101 011 . 111 011', '(53.73)₈', '43', '0.921875', '(43.921875)₁₀'],
            dg: [group([['101', '5'], ['011', '3'], ['.'], ['111', '7'], ['011', '3']], '(101011.111011)₂ = (53.73)₈')],
          },
          {
            id: 'u1-q4iii', kind: 'numerical', drill: 'u1-codes',
            q: 'Q4 (iii) Convert Gray 1110 to binary, and binary 1011 to Gray.',
            a: `**Gray 1110 → binary:** 1, 1⊕1 = 0, 0⊕1 = 1, 1⊕0 = 1 → **1011**

**Binary 1011 → Gray:** 1, 1⊕0 = 1, 0⊕1 = 1, 1⊕1 = 0 → **1110**

The two conversions are inverses of each other: Gray → binary uses the **binary bit just found**; binary → Gray uses **adjacent binary bits**.`,
            keys: ['1011', '1110', 'binary bit just found', 'adjacent binary bits'],
          },
        ],
      },
      // ======================================================================= 9
      {
        id: 'u1-convckt', title: '9 Code converters (9.1 BCD → XS-3, 9.2 XS-3 → BCD)',
        cards: [
          {
            id: 'u1-bx-tt', kind: 'table',
            q: 'Write the truth table of a BCD to Excess-3 code converter. Why are some outputs don\'t cares?',
            a: `Inputs: BCD **B3B2B1B0**; outputs: Excess-3 **E3E2E1E0 = BCD + 0011**.

\`\`\`
Dec  B3 B2 B1 B0 | E3 E2 E1 E0        Dec  B3 B2 B1 B0 | E3 E2 E1 E0
 0   0  0  0  0  | 0  0  1  1          8   1  0  0  0  | 1  0  1  1
 1   0  0  0  1  | 0  1  0  0          9   1  0  0  1  | 1  1  0  0
 2   0  0  1  0  | 0  1  0  1         10   1  0  1  0  | X  X  X  X
 3   0  0  1  1  | 0  1  1  0         11   1  0  1  1  | X  X  X  X
 4   0  1  0  0  | 0  1  1  1         12   1  1  0  0  | X  X  X  X
 5   0  1  0  1  | 1  0  0  0         13   1  1  0  1  | X  X  X  X
 6   0  1  1  0  | 1  0  0  1         14   1  1  1  0  | X  X  X  X
 7   0  1  1  1  | 1  0  1  0         15   1  1  1  1  | X  X  X  X
\`\`\`
Input combinations **1010–1111 never occur in BCD**, so their outputs are **don't cares (X)**: they may be taken as 1 or 0, whichever gives larger K-map groups.

E3 = Σm(5,6,7,8,9) + d(10–15), E2 = Σm(1,2,3,4,9) + d, E1 = Σm(0,3,4,7,8) + d, E0 = Σm(0,2,4,6,8) + d.`,
            keys: ['B3B2B1B0', 'BCD + 0011', '1010–1111 never occur', "don't cares (X)", 'Σm(5,6,7,8,9)', 'Σm(1,2,3,4,9)', 'Σm(0,3,4,7,8)', 'Σm(0,2,4,6,8)'],
            dg: [FIG_BX_TT],
          },
          {
            id: 'u1-bx-kmap', kind: 'circuit', viz: 'kmap',
            q: 'Simplify the outputs of the BCD to Excess-3 converter using K-maps.',
            a: `Don't cares d(10–15) fill rows B3B2 = 11 and cells 10, 11.

| Output | Minterms | Groups (prime implicants) | Simplified |
|---|---|---|---|
| E3 | Σm(5,6,7,8,9) | **B3** (8 cells: rows 11, 10), **B2B0** (5,7,13,15), **B2B1** (6,7,14,15) | **E3 = B3 + B2B0 + B2B1 = B3 + B2(B1 + B0)** |
| E2 | Σm(1,2,3,4,9) | **B2'B1** (2,3,10,11), **B2'B0** (1,3,9,11), **B2B1'B0'** (4,12) | **E2 = B2'B1 + B2'B0 + B2B1'B0' = B2 ⊕ (B1 + B0)** |
| E1 | Σm(0,3,4,7,8) | **B1'B0'** (column 00), **B1B0** (column 11) | **E1 = B1'B0' + B1B0 = (B1 ⊕ B0)'** (XNOR) |
| E0 | Σm(0,2,4,6,8) | **B0'** (columns 00 and 10) | **E0 = B0'** |

Why E2 is an XOR: B2'(B1 + B0) + B2(B1 + B0)' = B2 ⊕ (B1 + B0).
(Note: the notes print E1 as B̄1 ⊕ B̄0, which equals B1 ⊕ B0, an XOR; the correct form is the **XNOR** (B1 ⊕ B0)', as the logic diagram shows.)`,
            keys: ['B3 + B2B0 + B2B1', 'B3 + B2(B1 + B0)', "B2'B1 + B2'B0 + B2B1'B0'", 'B2 ⊕ (B1 + B0)', "B1'B0' + B1B0", 'XNOR', "E0 = B0'"],
            dg: FIG_BX_KM,
          },
          {
            id: 'u1-bx-circuit', kind: 'circuit',
            q: 'Draw the logic diagram of the BCD to Excess-3 code converter.',
            a: `Using the simplified expressions:
- **E3 = B3 + B2(B1 + B0)**: OR(B1, B0) → AND with B2 → OR with B3.
- **E2 = B2 ⊕ (B1 + B0)**: XOR of B2 with the same OR(B1, B0) output (shared gate).
- **E1 = (B1 ⊕ B0)'**: one **XNOR** gate.
- **E0 = B0'**: one **NOT** gate.

Total: 2 OR, 1 AND, 1 XOR, 1 XNOR, 1 NOT. Inputs B3–B0 are common to all outputs.`,
            keys: ['B3 + B2(B1 + B0)', 'B2 ⊕ (B1 + B0)', 'shared', 'XNOR', 'NOT', "B0'"],
            dg: [FIG_BX_CKT],
          },
          {
            id: 'u1-xb-tt', kind: 'table',
            q: 'Write the truth table of an Excess-3 to BCD code converter and its minterm expressions.',
            a: `Inputs: Excess-3 **E3E2E1E0**; outputs: BCD **B3B2B1B0 = XS-3 − 0011**. Valid XS-3 inputs are **0011–1100**; inputs **0000, 0001, 0010, 1101, 1110, 1111 are don't cares**.

\`\`\`
E3 E2 E1 E0 | B3 B2 B1 B0 | Dec      E3 E2 E1 E0 | B3 B2 B1 B0 | Dec
0  0  0  0  | X  X  X  X  |  –       1  0  0  0  | 0  1  0  1  |  5
0  0  0  1  | X  X  X  X  |  –       1  0  0  1  | 0  1  1  0  |  6
0  0  1  0  | X  X  X  X  |  –       1  0  1  0  | 0  1  1  1  |  7
0  0  1  1  | 0  0  0  0  |  0       1  0  1  1  | 1  0  0  0  |  8
0  1  0  0  | 0  0  0  1  |  1       1  1  0  0  | 1  0  0  1  |  9
0  1  0  1  | 0  0  1  0  |  2       1  1  0  1  | X  X  X  X  |  –
0  1  1  0  | 0  0  1  1  |  3       1  1  1  0  | X  X  X  X  |  –
0  1  1  1  | 0  1  0  0  |  4       1  1  1  1  | X  X  X  X  |  –
\`\`\`
B3 = Σm(11,12) + d(0,1,2,13,14,15)
B2 = Σm(7,8,9,10) + d(0,1,2,13,14,15)
B1 = Σm(5,6,9,10) + d(0,1,2,13,14,15)
B0 = Σm(4,6,8,10,12) + d(0,1,2,13,14,15)`,
            keys: ['XS-3 − 0011', '0011–1100', "don't cares", 'Σm(11,12)', 'Σm(7,8,9,10)', 'Σm(5,6,9,10)', 'Σm(4,6,8,10,12)', 'd(0,1,2,13,14,15)'],
            dg: [FIG_XB_TT],
          },
          {
            id: 'u1-xb-kmap', kind: 'circuit', viz: 'kmap',
            q: 'Simplify the outputs of the Excess-3 to BCD converter using K-maps.',
            a: `Don't cares d(0,1,2,13,14,15).

| Output | Groups | Simplified |
|---|---|---|
| B3 | **E3E2** (12,13,14,15), **E3E1E0** (11,15) | **B3 = E3E2 + E3E1E0** |
| B2 | **E2'E1'** (0,1,8,9), **E2'E0'** (0,2,8,10), **E2E1E0** (7,15) | **B2 = E2'E1' + E2'E0' + E2E1E0 = (E2 ⊕ E1E0)'** |
| B1 | **E1'E0** (1,5,9,13), **E1E0'** (2,6,10,14) | **B1 = E1'E0 + E1E0' = E1 ⊕ E0** |
| B0 | **E0'** (all even cells) | **B0 = E0'** |

Why B2 is an XNOR: E2'E1' + E2'E0' = E2'(E1E0)', so B2 = E2'(E1E0)' + E2(E1E0) = E2 ⊙ E1E0.
(Note: the notes print B2 as Ē2 ⊕ (E1E0)‾, which equals E2 ⊕ E1E0 and is wrong, e.g. at input 0111 it gives 0 instead of 1; the logic diagram correctly uses an **XNOR** of E2 and E1E0.)`,
            keys: ['E3E2 + E3E1E0', "E2'E1' + E2'E0' + E2E1E0", "(E2 ⊕ E1E0)'", 'XNOR', "E1'E0 + E1E0'", 'E1 ⊕ E0', "B0 = E0'"],
            dg: FIG_XB_KM,
          },
          {
            id: 'u1-xb-circuit', kind: 'circuit',
            q: 'Draw the logic diagram of the Excess-3 to BCD code converter.',
            a: `- **B3 = E3E2 + E3E1E0**: two AND gates (2-input and 3-input) into an OR gate.
- **B2 = (E2 ⊕ E1E0)'**: AND(E1, E0) → **XNOR** with E2.
- **B1 = E1 ⊕ E0**: one **XOR** gate.
- **B0 = E0'**: one **NOT** gate.

Total: 3 AND, 1 OR, 1 XNOR, 1 XOR, 1 NOT.`,
            keys: ['E3E2 + E3E1E0', 'AND', 'OR', 'XNOR', 'E1 ⊕ E0', 'XOR', 'NOT'],
            dg: [FIG_XB_CKT],
          },
          {
            id: 'u1-pyq-q9', kind: 'pyq', viz: 'kmap',
            q: 'Design a BCD to Excess-3 code converter: truth table, K-map simplification and logic diagram. [5]',
            a: `**1. Specification:** 4-bit BCD input B3B2B1B0 (0–9); output E3E2E1E0 = input + 0011. Inputs 1010–1111 never occur → **don't cares**.

**2. Truth table (valid rows):**
\`\`\`
Dec B3B2B1B0  E3E2E1E0      Dec B3B2B1B0  E3E2E1E0
 0   0000      0011          5   0101      1000
 1   0001      0100          6   0110      1001
 2   0010      0101          7   0111      1010
 3   0011      0110          8   1000      1011
 4   0100      0111          9   1001      1100
                             10–15         XXXX
\`\`\`
**3. Minterms:** E3 = Σm(5,6,7,8,9), E2 = Σm(1,2,3,4,9), E1 = Σm(0,3,4,7,8), E0 = Σm(0,2,4,6,8), each + d(10,11,12,13,14,15).

**4. K-map results:**
- **E3 = B3 + B2B0 + B2B1 = B3 + B2(B1 + B0)**
- **E2 = B2'B1 + B2'B0 + B2B1'B0' = B2 ⊕ (B1 + B0)**
- **E1 = B1'B0' + B1B0 = (B1 ⊕ B0)'**
- **E0 = B0'**

**5. Logic diagram:** OR(B1,B0) shared; AND with B2 then OR with B3 → E3; XOR with B2 → E2; XNOR(B1,B0) → E1; NOT B0 → E0.`,
            keys: ["don't cares", 'Σm(5,6,7,8,9)', 'B3 + B2(B1 + B0)', 'B2 ⊕ (B1 + B0)', "(B1 ⊕ B0)'", "E0 = B0'", 'logic diagram'],
            dg: [...FIG_BX_KM, FIG_BX_CKT],
          },
        ],
      },
      // ======================================================================= 10
      {
        id: 'u1-ieee', title: '10 IEEE Standard 754 floating point numbers',
        cards: [
          {
            id: 'u1-fp', kind: 'concept',
            q: 'What is floating-point representation? What three pieces of information represent a floating-point number?',
            a: `In **floating-point** representation the **binary point is not fixed**: the number is stored as a significand scaled by a power of 2, so very large and very small numbers fit in the same word. Different representations are possible for the same number (so a **normalised** form 1.xxx × 2ᵉ is used), and with a fixed number of digits **precision may be lost**.

Three pieces of information:
1. the **sign**,
2. the **significand (mantissa)**,
3. the **signed exponent**.

Most binary floating-point formats follow the **IEEE-754 standard**. In C, **float** uses the IEEE 32-bit **single precision** format and **double** uses the 64-bit **double precision** format.`,
            keys: ['binary point is not fixed', 'normalised', 'precision may be lost', 'sign', 'significand (mantissa)', 'signed exponent', 'IEEE-754', 'single precision', 'double precision'],
          },
          {
            id: 'u1-ieee-fmt', kind: 'table', viz: 'ieee',
            q: 'Explain the IEEE 754 single and double precision formats (Fig. 6).',
            a: `| Field | Single precision (32-bit) | Double precision (64-bit) |
|---|---|---|
| Sign (S) | **1 bit** (0 = +, 1 = −) | 1 bit |
| Biased exponent (E) | **8 bits, bias 127** | **11 bits, bias 1023** |
| Mantissa (M) | **23 bits** | **52 bits** |
| Value | **(−1)ˢ × 1.M × 2^(E − 127)** | (−1)ˢ × 1.M × 2^(E − 1023) |

- The exponent is stored **biased** (e + bias) so it is always non-negative and easy to compare.
- The leading 1 of the normalised significand is **hidden** (not stored), giving one extra bit of precision.
- E = all 0s and E = all 1s are reserved (zero/denormals and ∞/NaN).`,
            keys: ['1 bit', '8 bits, bias 127', '23 bits', '11 bits, bias 1023', '52 bits', '(−1)ˢ × 1.M × 2^(E − 127)', 'biased', 'hidden'],
            dg: FIG_IEEE_FMT,
          },
          {
            id: 'u1-ieee-steps', kind: 'method', drill: 'u1-ieee',
            q: 'Write the steps to represent a decimal number in IEEE 754 format.',
            a: `1. **Convert the number to binary** (integer and fraction parts).
2. **Normalise** to the form **1.xxx × 2ᵉ** (move the point to just after the first 1; e = number of places moved, positive if moved left).
3. **Sign bit** from the sign (0 = +, 1 = −).
4. **Biased exponent = e + 127** (single) or **e + 1023** (double), written in 8 / 11 bits.
5. **Mantissa = bits after the binary point** (the **leading 1 is hidden**), **padded with 0s** to 23 / 52 bits.
6. Write S | E | M and group into 4 bits for the **hex** form.`,
            keys: ['Convert the number to binary', 'Normalise', '1.xxx × 2ᵉ', 'Sign bit', 'e + 127', 'e + 1023', 'leading 1 is hidden', 'padded with 0s'],
          },
          {
            id: 'u1-ieee-85', kind: 'numerical', viz: 'ieee', drill: 'u1-ieee',
            q: 'Example 1: Represent 85.125 in IEEE 754 single and double precision.',
            a: `85 = 1010101, 0.125 = .001 ⇒ 85.125 = 1010101.001 = **1.010101001 × 2⁶**, sign = 0

**1. Single precision:** biased exponent = 127 + 6 = 133 = **10000101**; mantissa = 010101001 followed by 0s to 23 bits.
\`\`\`
0 | 10000101 | 01010100100000000000000
= 0100 0010 1010 1010 0100 0000 0000 0000  =  42AA4000 (hex)
\`\`\`
**2. Double precision:** biased exponent = 1023 + 6 = 1029 = **10000000101**; mantissa = 010101001 followed by 0s to 52 bits.
\`\`\`
0 | 10000000101 | 0101010010000000000000000000000000000000000000000000
= 0100 0000 0101 0101 0100 1000 0000 … 0000  =  4055480000000000 (hex)
\`\`\`
**Single: 42AA4000H   Double: 4055480000000000H**`,
            keys: ['1010101.001', '1.010101001 × 2⁶', '133', '10000101', '42AA4000', '1029', '10000000101', '4055480000000000'],
            dg: [ieeeBits('0', '10000101', '01010100100000000000000', '85.125 single precision = 42AA4000H'),
              { type: 'bits', fields: [{ bits: '0', label: 'S', c: 0 }, { bits: '10000000101', label: 'Exponent (11 bits)', c: 1 }, { w: 52, text: '010101001 000…0 (52 bits)', label: 'Mantissa', c: 2 }], caption: '85.125 double precision = 4055480000000000H' }],
          },
          {
            id: 'u1-ieee-675', kind: 'numerical', viz: 'ieee', drill: 'u1-ieee',
            q: 'Example 2: Represent −6.75 in IEEE 754 single and double precision.',
            a: `6 = 110, 0.75 = .11 ⇒ 6.75 = 110.11 = **1.1011 × 2²**; sign = **1** (negative)

**Single:** exponent = 127 + 2 = 129 = **10000001**
\`\`\`
1 | 10000001 | 10110000000000000000000
= 1100 0000 1101 1000 0000 0000 0000 0000  =  C0D80000 (hex)
\`\`\`
**Double:** exponent = 1023 + 2 = 1025 = **10000000001**
\`\`\`
1 | 10000000001 | 1011000…0 (52 bits)
= 1100 0000 0001 1011 0000 … 0000  =  C01B000000000000 (hex)
\`\`\`
**Single: C0D80000H   Double: C01B000000000000H**. Only the sign bit differs from +6.75 (40D80000H).`,
            keys: ['110.11', '1.1011 × 2²', 'sign = 1', '129', '10000001', 'C0D80000', '1025', 'C01B000000000000'],
            dg: [ieeeBits('1', '10000001', '10110000000000000000000', '−6.75 single precision = C0D80000H')],
          },
          {
            id: 'u1-ieee-dec', kind: 'numerical', viz: 'ieee', drill: 'u1-ieee',
            q: 'Example 3 (decoding): Find the decimal value of the single-precision number 41C80000H.',
            a: `\`\`\`
41C80000 = 0100 0001 1100 1000 0000 0000 0000 0000
S = 0 (positive),  E = 10000011 = 131  →  e = 131 − 127 = 4
M = 1001000…0   →  1.1001 × 2⁴ = 11001 (binary) = 25
\`\`\`
**41C80000H = +25.0**

Steps: hex → 32 bits; split 1 | 8 | 23; e = E − 127; put back the hidden 1; shift the point e places.`,
            keys: ['S = 0', '10000011', '131', 'e = 131 − 127 = 4', '1.1001 × 2⁴', '11001', '25'],
            dg: [ieeeBits('0', '10000011', '10010000000000000000000', '41C80000H split into S | E | M')],
          },
          {
            id: 'u1-pyq-q10', kind: 'pyq', viz: 'ieee', drill: 'u1-ieee',
            q: 'Explain the IEEE 754 single and double precision formats. Represent 85.125 in both formats and give the hexadecimal equivalent. [5]',
            a: `**Formats:** value = (−1)ˢ × 1.M × 2^(E − bias)
| | Sign | Biased exponent | Mantissa | Bias |
|---|---|---|---|---|
| Single (32-bit) | 1 bit | 8 bits | 23 bits | 127 |
| Double (64-bit) | 1 bit | 11 bits | 52 bits | 1023 |
The leading 1 of the normalised significand is hidden; the exponent is stored biased.

**85.125:** 85 = 1010101, .125 = .001 → 1010101.001 = **1.010101001 × 2⁶**, S = 0
- Single: E = 6 + 127 = 133 = 10000101, M = 010101001 0…0 (23 bits)
\`\`\`
0 | 10000101 | 01010100100000000000000 = 0100 0010 1010 1010 0100 0000 0000 0000
\`\`\`
→ **42AA4000H**
- Double: E = 6 + 1023 = 1029 = 10000000101, M = 010101001 0…0 (52 bits) → **4055480000000000H**`,
            keys: ['8 bits', '23 bits', '127', '11 bits', '52 bits', '1023', '1.010101001 × 2⁶', '42AA4000', '4055480000000000'],
            dg: FIG_IEEE_FMT,
          },
        ],
      },
    ],
  });
})();
