/* Lab drills for Unit 1: Number Systems, signed numbers, binary arithmetic, codes, IEEE 754.
   Every answer is computed in code and cross-checked against an independent computation (a mismatch throws,
   so scripts/check-drills.js catches it). */
(function () {
  const K = window.LABKIT, L = window.LDCO;
  const { rnd, pick, intField, binField, baseField, selField, tableMd, code, bin, nums } = K;

  const SUB = { 2: '₂', 8: '₈', 10: '₁₀', 16: '₁₆' };
  const NAME = { 2: 'binary', 8: 'octal', 10: 'decimal', 16: 'hexadecimal' };
  const DIG = '0123456789ABCDEF';
  const inv = (s) => [...s].map((c) => (c === '0' ? '1' : '0')).join('');
  const twosC = (s) => bin((2 ** s.length - parseInt(s, 2)) % 2 ** s.length, s.length);
  const neg = (v) => (v < 0 ? '−' + Math.abs(v) : String(v));
  const sgn = (v) => (v < 0 ? '−' + Math.abs(v) : '+' + v);
  const assert = (ok, msg) => { if (!ok) throw new Error('self-check failed: ' + msg); };
  const oddUpTo = (max) => 2 * rnd(0, Math.floor((max - 1) / 2)) + 1; // odd number in [1, max]
  const spaced = (s) => [...s].join(' ');
  const nib = (s) => s.replace(/(.{4})(?=.)/g, '$1 ');
  const cleanIn = (i) => String(i).replace(/[\s_()]/g, '').replace(/[₀-₉]+$/, '');

  // value of a numeral string in base b, computed independently of logic.js (for self-checks)
  function valueOf(str, b) {
    const [ip, fp = ''] = String(str).toUpperCase().split('.');
    let v = 0;
    for (const ch of ip) v = v * b + DIG.indexOf(ch);
    let w = 1 / b;
    for (const ch of fp) { v += DIG.indexOf(ch) * w; w /= b; }
    return v;
  }
  // a signed decimal answer; −0 is accepted as 0 / −0 / +0
  const valField = (label, v, negZero = false) => ({
    label, ans: negZero ? '−0' : neg(v), ph: 'signed decimal',
    check: (i) => { const n = nums(i); return n.length === 1 && n[0] === v; },
  });
  const hexField = (label, ans) => ({
    label, ans, ph: 'hex digits',
    check: (i) => String(i).replace(/[\s_()]/g, '').replace(/^0x/i, '').replace(/(h|₁₆|16)$/i, '').toUpperCase() === ans,
  });
  const yesNo = (label, yes) => selField(label, ['Yes', 'No'], yes ? 'Yes' : 'No');

  // ---------------------------------------------------------------- 1. base conversion
  K.add('u1-conv', {
    unit: 1, sec: 'Number systems', title: 'Base conversion (2 / 8 / 10 / 16, with fractions)',
    gen: () => {
      const from = pick([10, 10, 10, 2, 2, 8, 16]);
      const I = rnd(20, 999);
      const f = pick([0, 1, 2, 2, 3, 3, 4]);
      const k = f ? oddUpTo(2 ** f - 1) : 0;
      const value = I + k / 2 ** f;
      const src = from === 10 ? String(value) : L.convert(String(value), 10, from).out;
      assert(Math.abs(valueOf(src, from) - value) < 1e-12, 'source ' + src);
      const targets = [2, 8, 10, 16].filter((b) => b !== from);
      const outs = targets.map((to) => {
        const e = L.explainConvert(src, from, to);
        assert(Math.abs(valueOf(e.out, to) - value) < 1e-12, `${src} base ${from} -> ${e.out} base ${to}`);
        return { to, out: e.out, md: e.md };
      });
      const sol = outs.map((o, i) => `**(${'abc'[i]}) (${src})${SUB[from]} → ${NAME[o.to]}**\n\n${o.md}`).join('\n\n---\n\n') +
        `\n\n**Result:** (${src})${SUB[from]} = ${outs.map((o) => `(${o.out})${SUB[o.to]}`).join(' = ')}` +
        `\n\nCheck: every answer has the same value, ${value}.` +
        (from === 10 ? '' : ' Binary ↔ octal/hex is pure regrouping (3 or 4 bits from the binary point); octal ↔ hex always goes through binary.');
      return {
        q: `Convert **(${src})${SUB[from]}** to ${targets.map((t) => NAME[t]).join(', ')}.`,
        fields: outs.map((o) => baseField(`(…)${SUB[o.to]}`, o.out, o.to)),
        sol,
      };
    },
  });

  // ---------------------------------------------------------------- 2. represent −N (SM, 1's, 2's) + range
  K.add('u1-signed', {
    unit: 1, sec: 'Signed numbers', title: 'Represent −N in sign-magnitude, 1\'s and 2\'s complement',
    gen: () => {
      const n = pick([5, 6, 8, 8, 8, 8, 10]);
      const N = rnd(2, 2 ** (n - 1) - 1);
      const pos = bin(N, n);
      const sm = '1' + pos.slice(1), ones = inv(pos), twos = twosC(pos);
      const chk = L.signed(-N, n);
      assert(chk.sm === sm && chk.ones === ones && chk.twos === twos, 'signed ' + N);
      assert(parseInt(twos, 2) - 2 ** n === -N, 'twos value');
      const lo = -(2 ** (n - 1)), hi = 2 ** (n - 1) - 1;
      const last1 = pos.lastIndexOf('1');
      const sol = `**+${N} in ${n} bits:** \`${pos}\` (MSB 0 = positive; magnitude needs ${N.toString(2).length} bits, so ${n} bits are enough)\n\n` +
        tableMd(['Form', 'Working', `−${N}`], [
          ['Sign-magnitude', `sign bit 1 + magnitude ${pos.slice(1)}`, `**${sm}**`],
          ["1's complement", `invert every bit of ${pos}`, `**${ones}**`],
          ["2's complement", `${ones} + 1 (or: copy up to the first 1 from the right, invert the rest)`, `**${twos}**`],
        ]) +
        `\n\nShortcut check for 2's complement: copy \`${pos.slice(last1)}\` from the right, invert \`${pos.slice(0, last1)}\` → \`${inv(pos.slice(0, last1))}${pos.slice(last1)}\`.\n\n` +
        `**Ranges for n = ${n} bits**\n\n` +
        tableMd(['Representation', 'Formula', `n = ${n}`], [
          ['Unsigned', '0 to 2ⁿ − 1', `0 to ${2 ** n - 1}`],
          ['Sign-magnitude', '−(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)', `−${hi} to +${hi}`],
          ["1's complement", '−(2ⁿ⁻¹ − 1) to +(2ⁿ⁻¹ − 1)', `−${hi} to +${hi}`],
          ["2's complement", '−2ⁿ⁻¹ to +(2ⁿ⁻¹ − 1)', `**−${-lo} to +${hi}**`],
        ]) + `\n\n2's complement has one extra negative value (${neg(lo)} = 1${'0'.repeat(n - 1)}) because it has only one zero.`;
      return {
        q: `Represent **(−${N})₁₀** in **${n}-bit** (i) sign-magnitude, (ii) 1's complement and (iii) 2's complement form. Also give the range of ${n}-bit 2's complement numbers.`,
        fields: [
          binField('Sign-magnitude', sm, { exact: true, ph: `${n} bits` }),
          binField("1's complement", ones, { exact: true, ph: `${n} bits` }),
          binField("2's complement", twos, { exact: true, ph: `${n} bits` }),
          { label: "2's complement range", ans: `−${-lo} to +${hi}`, ph: 'e.g. −8 to +7', check: (i) => { const v = nums(i); return v.length === 2 && v[0] === lo && v[1] === hi; } },
        ],
        sol,
      };
    },
  });

  // ---------------------------------------------------------------- 3. read a pattern 4 ways
  K.add('u1-readsgn', {
    unit: 1, sec: 'Signed numbers', title: 'Decimal value of a bit pattern (unsigned / SM / 1\'s / 2\'s)',
    gen: () => {
      const n = pick([4, 5, 6, 6, 8, 8]);
      const msb = Math.random() < 0.85 ? '1' : '0';
      let rest = '';
      for (let i = 1; i < n; i++) rest += pick('01');
      if (Math.random() < 0.08) rest = pick(['0'.repeat(n - 1), '1'.repeat(n - 1)]); // the −0 cases
      const p = msb + rest;
      const u = parseInt(p, 2);
      const isNeg = msb === '1';
      const smMag = parseInt(rest, 2), onesMag = parseInt(inv(p), 2);
      const sm = isNeg ? -smMag : u, ones = isNeg ? -onesMag : u, twos = isNeg ? u - 2 ** n : u;
      assert(sm === L.readSigned(p, 'sm') && ones === L.readSigned(p, 'ones') && twos === L.readSigned(p, 'twos'), 'readSigned ' + p);
      assert(!isNeg || -parseInt(twosC(p), 2) === twos, 'twos read');
      const smZ = isNeg && smMag === 0, onesZ = isNeg && onesMag === 0;
      const sol = isNeg
        ? `MSB = 1, so in every **signed** form the number is **negative**; unsigned just adds the weights.\n\n` +
          tableMd(['Form', 'Working', 'Value'], [
            ['Unsigned', `all ${n} bits are magnitude: ${p}₂`, `**${u}**`],
            ['Sign-magnitude', `sign 1 (−), magnitude ${rest} = ${smMag}`, `**${smZ ? '−0' : neg(sm)}**`],
            ["1's complement", `invert to get the magnitude: ${inv(p)} = ${onesMag}`, `**${onesZ ? '−0' : neg(ones)}**`],
            ["2's complement", `take 2's complement for the magnitude: ${twosC(p)} = ${-twos}  (or ${u} − 2^${n} = ${neg(twos)})`, `**${neg(twos)}**`],
          ]) + (smZ || onesZ ? `\n\nNote the **negative zero**: ${smZ ? 'sign-magnitude' : "1's complement"} has two zeros; 2's complement has only one.` : '')
        : `MSB = 0, so the number is **positive** and every representation gives the same value: ${p}₂ = **${u}**.\n\n` +
          tableMd(['Unsigned', 'Sign-magnitude', "1's complement", "2's complement"], [[u, '+' + u, '+' + u, '+' + u]]);
      return {
        q: `Find the decimal value of the ${n}-bit pattern **${p}** read as (i) unsigned, (ii) sign-magnitude, (iii) 1's complement, (iv) 2's complement.`,
        fields: [intField('Unsigned', u), valField('Sign-magnitude', sm, smZ), valField("1's complement", ones, onesZ), valField("2's complement", twos)],
        sol,
      };
    },
  });

  // ---------------------------------------------------------------- 4. 1's and 2's complement of a bit string
  K.add('u1-comp', {
    unit: 1, sec: 'Signed numbers', title: '1\'s and 2\'s complement of a binary number',
    gen: () => {
      const n = rnd(6, 12);
      let s = '';
      while (!/1/.test(s)) { s = ''; for (let i = 0; i < n; i++) s += pick('01'); }
      if (Math.random() < 0.4) s = s.slice(0, -2) + pick(['00', '10']); // trailing zeros make the shortcut interesting
      if (!/1/.test(s)) s = '1' + s.slice(1);
      const ones = inv(s), twos = twosC(s);
      assert(twos === L.twos(s) && (parseInt(s, 2) + parseInt(twos, 2)) % 2 ** n === 0, 'twos ' + s);
      const last1 = s.lastIndexOf('1');
      const sol = `**1's complement:** invert every bit.\n\n` + code(`  ${s}\n→ ${ones}`) +
        `\n\n**2's complement = 1's complement + 1:**\n\n` + code(`  ${ones}\n+ ${'1'.padStart(n)}\n  ${'-'.repeat(n)}\n  ${twos}`) +
        `\n\n**Shortcut:** from the LSB copy bits up to and including the first 1 (\`${s.slice(last1)}\`), invert the rest (\`${s.slice(0, last1) || '(none)'}\` → \`${inv(s.slice(0, last1)) || '(none)'}\`) → **${twos}**.\n\n` +
        `Check: ${s} + ${twos} = 1${'0'.repeat(n)} (the carry out of ${n} bits is discarded, leaving 0).`;
      return {
        q: `Find the 1's complement and the 2's complement of **${s}**.`,
        fields: [binField("1's complement", ones, { exact: true, ph: `${n} bits` }), binField("2's complement", twos, { exact: true, ph: `${n} bits` })],
        sol,
      };
    },
  });

  // ---------------------------------------------------------------- 5. unsigned binary arithmetic
  // place a binary point f digits from the right of an integer bit string
  const withPt = (s, f) => (f ? s.slice(0, s.length - f) + '.' + s.slice(s.length - f) : s);
  const show = (v, f) => (v / 2 ** f).toString();
  // rows of bit strings (all width W, spaces allowed) laid out in columns, a ' ' column at the binary point
  const colRow = (s, f, ptCh) => { const c = [...s]; if (f) c.splice(c.length - f, 0, ptCh); return c.join(' '); };

  function genAdd() {
    const f = Math.random() < 0.4 ? 2 : 0;
    const wa = rnd(3, 6) + f, wb = rnd(3, 6) + f;
    const a = rnd(2 ** (wa - 1), 2 ** wa - 1), b = rnd(2 ** (wb - 1), 2 ** wb - 1);
    const s = a + b;
    const W = bin(s).length;
    const A = bin(a, W), B = bin(b, W), S = bin(s, W);
    const carry = Array(W).fill(' ');
    let c = 0;
    for (let i = W - 1; i >= 0; i--) { const t = +A[i] + +B[i] + c; c = t >> 1; if (c) { assert(i > 0, 'carry out'); carry[i - 1] = '1'; } }
    const sp = (x, w) => ' '.repeat(W - w) + x.slice(W - w);
    const lay = [
      'carry ' + colRow(carry.join(''), f, ' '),
      '      ' + colRow(sp(A, wa), f, '.') + `    (${show(a, f)})`,
      '    + ' + colRow(sp(B, wb), f, '.') + `    (${show(b, f)})`,
      '      ' + '-'.repeat(2 * W + (f ? 1 : -1)),
      '      ' + colRow(S, f, '.') + `    (${show(s, f)})`,
    ].join('\n');
    const x = withPt(bin(a), f), y = withPt(bin(b), f), r = withPt(S, f);
    return {
      q: `Add the unsigned binary numbers **${x} + ${y}**.`,
      fields: [binField('Sum (binary)', L.stripBin(r))],
      sol: `Rules: 0+0 = 0, 0+1 = 1, 1+1 = 0 carry 1, 1+1+1 = 1 carry 1. Align the binary points${f ? '' : ' (right-align)'} and add column by column from the right, writing each carry above the next column.\n\n` +
        code(lay) + `\n\nAnswer: **${L.stripBin(r)}** (${show(a, f)} + ${show(b, f)} = ${show(s, f)} ✓)`,
    };
  }
  function genSub() {
    const f = Math.random() < 0.4 ? 1 : 0;
    const wa = rnd(4, 6) + f;
    const a = rnd(2 ** (wa - 1), 2 ** wa - 1);
    const b = rnd(Math.max(1, a >> 2), a - 1);
    const d = a - b;
    const W = wa, wb = bin(b).length;
    const A = bin(a, W), B = bin(b, W), D = bin(d, W);
    const lines = [];
    let br = 0;
    for (let i = W - 1; i >= 0; i--) {
      let t = +A[i] - +B[i] - br;
      const nb = t < 0 ? 1 : 0;
      if (t < 0) t += 2;
      assert(String(t) === D[i], 'borrow chain');
      const wpos = W - 1 - i - f;
      lines.push(`2^${wpos} column: ${A[i]} − ${B[i]}${br ? ' − 1 (borrow)' : ''}${nb ? ` is negative → borrow 1 from the next column (worth 2 here): ${2 + +A[i]} − ${+B[i] + br} = ${t}` : ` = ${t}`}`);
      br = nb;
    }
    assert(br === 0, 'final borrow');
    const sp = (x, w) => ' '.repeat(W - w) + x.slice(W - w);
    const lay = ['    ' + colRow(A, f, '.') + `    (${show(a, f)})`, '  − ' + colRow(sp(B, Math.max(wb, f + 1)), f, '.') + `    (${show(b, f)})`, '    ' + '-'.repeat(2 * W + (f ? 1 : -1)), '    ' + colRow(D, f, '.') + `    (${show(d, f)})`].join('\n');
    const x = withPt(A, f), y = withPt(bin(b, Math.max(wb, f + 1)), f), r = withPt(D, f);
    return {
      q: `Subtract the unsigned binary numbers **${x} − ${y}**.`,
      fields: [binField('Difference (binary)', L.stripBin(r))],
      sol: `Rules: 0−0 = 0, 1−0 = 1, 1−1 = 0, 0−1 = 1 with a borrow (10₂ − 1 = 1).\n\n` + code(lay) + `\n\nColumn by column from the right:\n\n` + lines.map((l) => '- ' + l).join('\n') +
        `\n\nAnswer: **${L.stripBin(r)}** (${show(a, f)} − ${show(b, f)} = ${show(d, f)} ✓)`,
    };
  }
  function genMul() {
    const a = rnd(5, 31), b = rnd(5, 15);
    const A = bin(a), B = bin(b);
    const m = L.binMul(A, B);
    assert(parseInt(m.out, 2) === a * b, 'mul');
    return {
      q: `Multiply the unsigned binary numbers **${A} × ${B}**.`,
      fields: [binField('Product (binary)', m.out), intField('Product (decimal)', a * b)],
      sol: `**Shift and add:** for every bit of the multiplier (from the right) write the multiplicand if the bit is 1 (all 0s if it is 0), each row shifted one place left (· = shifted position), then add the partial products.\n\n` +
        code(m.layout) + `\n\nAnswer: **${m.out}** = ${a * b} (${a} × ${b} ✓)`,
    };
  }
  function genDiv() {
    let a, b;
    do { b = pick([3, 5, 6, 7, 9, 10, 11, 13]); a = rnd(4 * b, 63 + (b > 7 ? 64 : 0)); } while (a % b === 0 && Math.random() < 0.7);
    const A = bin(a), B = bin(b);
    let k = 1;
    while (parseInt(A.slice(0, k), 2) < b) k++;
    let rem = parseInt(A.slice(0, k), 2), q = '1';
    const steps = [`${A.slice(0, k)} ≥ ${B} → quotient bit 1, subtract: ${A.slice(0, k)} − ${B} = ${bin(rem - b)}`];
    rem -= b;
    for (let i = k; i < A.length; i++) {
      const cur = rem * 2 + +A[i];
      if (cur >= b) { steps.push(`bring down ${A[i]} → ${bin(cur)} ≥ ${B} → 1, subtract: ${bin(cur)} − ${B} = ${bin(cur - b)}`); rem = cur - b; q += '1'; }
      else { steps.push(`bring down ${A[i]} → ${bin(cur)} < ${B} → 0`); rem = cur; q += '0'; }
    }
    assert(parseInt(q, 2) === Math.floor(a / b) && rem === a % b, 'div');
    const L2 = L.binDiv(A, B);
    assert(L2.q === q && parseInt(L2.r, 2) === rem, 'engine div');
    return {
      q: `Divide the unsigned binary numbers **${A} ÷ ${B}**. Give the quotient and the remainder.`,
      fields: [binField('Quotient', q), binField('Remainder', bin(rem))],
      sol: `**Long division** (${a} ÷ ${b}): take the smallest leading part of the dividend that is ≥ the divisor, write 1 and subtract; then bring down one bit at a time, writing 1 if the divisor fits (and subtracting) or 0 if it does not.\n\n` +
        steps.map((s, i) => `${i + 1}. ${s}`).join('\n') +
        `\n\nQuotient = **${q}** (${parseInt(q, 2)}), remainder = **${bin(rem)}** (${rem}). Check: ${b} × ${parseInt(q, 2)} + ${rem} = ${a} ✓`,
    };
  }
  K.add('u1-arith', {
    unit: 1, sec: 'Binary arithmetic', title: 'Unsigned binary add / subtract / multiply / divide',
    gen: () => pick([genAdd, genAdd, genSub, genSub, genMul, genDiv, genDiv])(),
  });

  // ---------------------------------------------------------------- 6. subtraction using 1's complement
  K.add('u1-sub1', {
    unit: 1, sec: 'Complement subtraction', title: 'Subtraction using 1\'s complement (end-around carry)',
    gen: () => {
      const n = rnd(4, 7);
      let A, B;
      do { A = rnd(3, 2 ** n - 1); B = rnd(3, 2 ** n - 1); } while (Math.abs(A - B) < 2 || Math.max(A, B) < 2 ** (n - 1));
      const a = bin(A, n), b = bin(B, n), b1 = inv(b);
      const S = A + parseInt(b1, 2);
      const carry = S >= 2 ** n;
      const sum = bin(S % 2 ** n, n);
      let ans, work;
      if (carry) {
        const r = bin((S % 2 ** n) + 1, n);
        ans = parseInt(r, 2);
        work = code(`    ${a}     (${A})\n  + ${b1}     (1's complement of ${b})\n  ${'-'.repeat(n + 2)}\n  1 ${sum}     end carry = 1\n  + ${'1'.padStart(n)}     end-around carry: add it to the LSB\n  ${'-'.repeat(n + 2)}\n    ${r}`) +
          `\n\nEnd carry → result is **positive**: ${r} = **+${ans}**`;
      } else {
        const m = inv(sum);
        ans = -parseInt(m, 2);
        work = code(`    ${a}     (${A})\n  + ${b1}     (1's complement of ${b})\n  ${'-'.repeat(n + 2)}\n    ${sum}     no end carry`) +
          `\n\nNo end carry → result is **negative**; magnitude = 1's complement of ${sum} = ${m} = ${-ans} → answer **${neg(ans)}**`;
      }
      assert(ans === A - B, `1s sub ${A}-${B}`);
      return {
        q: `Using **1's complement**, compute **(${A})₁₀ − (${B})₁₀** with ${n}-bit numbers (A = ${a}, B = ${b}).`,
        fields: [binField(`Sum A + 1's comp(B), ${n} bits (before end-around)`, sum, { exact: true, ph: `${n} bits` }), yesNo('End carry produced?', carry), valField('Answer (decimal)', ans)],
        sol: `Steps: (1) same number of bits, (2) take the 1's complement of the subtrahend B, (3) add it to A, (4) end carry → positive, add the carry to the LSB; no carry → negative, answer = −(1's complement of the sum).\n\n1's complement of B = ${b} → **${b1}**\n\n` + work + `\n\nCheck: ${A} − ${B} = ${neg(A - B)} ✓`,
      };
    },
  });

  // ---------------------------------------------------------------- 7. subtraction using 2's complement (unsigned + signed 8-bit with overflow)
  function sub2Unsigned() {
    const n = rnd(4, 7);
    let A, B;
    do { A = rnd(3, 2 ** n - 1); B = rnd(3, 2 ** n - 1); } while (Math.abs(A - B) < 2 || Math.max(A, B) < 2 ** (n - 1));
    const a = bin(A, n), b = bin(B, n), b2 = twosC(b);
    const S = A + parseInt(b2, 2);
    const carry = S >= 2 ** n;
    const sum = bin(S % 2 ** n, n);
    const ans = carry ? parseInt(sum, 2) : -parseInt(twosC(sum), 2);
    assert(ans === A - B, `2s sub ${A}-${B}`);
    const t = L.twosSub(A, B, n);
    assert(t.sum === sum && t.val === ans, 'engine twosSub');
    const lay = code(`    ${a}     (${A})\n  + ${b2}     (2's complement of ${b})\n  ${'-'.repeat(n + 2)}\n  ${carry ? '1' : ' '} ${sum}     ${carry ? 'end carry → discard it' : 'no end carry'}`);
    return {
      q: `Using **2's complement**, compute **(${A})₁₀ − (${B})₁₀** with ${n}-bit numbers (A = ${a}, B = ${b}).`,
      fields: [binField("2's complement of B", b2, { exact: true, ph: `${n} bits` }), binField(`Sum (${n} bits, carry dropped)`, sum, { exact: true, ph: `${n} bits` }), valField('Answer (decimal)', ans)],
      sol: `Steps: (1) same number of bits, (2) 2's complement of the subtrahend B, (3) add to A, (4) end carry → discard it, result positive; no carry → result negative, answer = −(2's complement of the sum).\n\n2's complement of B: ${b} → invert ${inv(b)} → +1 → **${b2}**\n\n` + lay +
        (carry ? `\n\nEnd carry → **positive**: ${sum} = **+${ans}**` : `\n\nNo carry → **negative**; magnitude = 2's complement of ${sum} = ${twosC(sum)} = ${-ans} → **${neg(ans)}**`) + `\n\nCheck: ${A} − ${B} = ${neg(A - B)} ✓`,
    };
  }
  function sub2Signed() {
    const n = 8, M = 2 ** n;
    const over = Math.random() < 0.3;
    let X, Y;
    if (over) {
      if (Math.random() < 0.5) { X = rnd(40, 127); Y = -rnd(Math.max(1, 128 - X), 127); }   // X − Y > 127
      else { X = -rnd(40, 127); Y = rnd(Math.max(1, 129 + X), 127); }                    // X − Y < −128
      if (X - Y >= -128 && X - Y <= 127) return sub2Signed();
    } else {
      do { X = rnd(-99, 99); Y = rnd(-99, 99); } while (!X || !Y || X - Y < -128 || X - Y > 127 || Math.abs(X - Y) < 3);
    }
    const enc = (v) => bin(((v % M) + M) % M, n);
    const x = enc(X), my = enc(-Y);
    const S = parseInt(x, 2) + parseInt(my, 2);
    const carry = S >= M;
    const r = bin(S % M, n);
    const rv = parseInt(r, 2) - (r[0] === '1' ? M : 0);
    const ovf = x[0] === my[0] && r[0] !== x[0];
    assert(ovf === (X - Y > 127 || X - Y < -128), 'overflow rule');
    if (!ovf) assert(rv === X - Y, 'signed result');
    const encW = (v) => (v >= 0 ? `+${v} = ${enc(v)}` : `+${-v} = ${enc(-v)} → 2's complement → ${enc(v)}`);
    const lay = code(`    ${x}     (${sgn(X)})\n  + ${my}     (${sgn(-Y)})\n  ${'-'.repeat(n + 2)}\n  ${carry ? '1' : ' '} ${r}     ${carry ? 'end carry → discard' : 'no end carry'}`);
    const fields = [
      binField(`${neg(X)} in 8-bit 2's complement`, x, { exact: true, ph: '8 bits' }),
      binField(`${neg(-Y)} (= −(${neg(Y)})) in 8-bit 2's complement`, my, { exact: true, ph: '8 bits' }),
      binField('8-bit result', r, { exact: true, ph: '8 bits' }),
      yesNo('Overflow?', ovf),
    ];
    if (!ovf) fields.push(valField('Result (decimal)', X - Y));
    const tail = ovf
      ? `**Overflow:** both numbers added have sign bit ${x[0]} but the result has sign bit ${r[0]}. The true answer ${neg(X - Y)} is outside the 8-bit range −128 to +127, so ${r} (which reads as ${neg(rv)}) is wrong; more bits are needed (e.g. 9 bits).`
      : `No overflow (${x[0] === my[0] ? `operands both have sign ${x[0]} and so does the result` : 'the operands have opposite signs, so overflow is impossible'}). MSB = ${r[0]} → ${r[0] === '1' ? `negative; magnitude = 2's complement of ${r} = ${enc(-rv)} = ${-rv} → **${neg(rv)}**` : `positive → **+${rv}**`}.`;
    return {
      q: `Using **8-bit signed 2's complement**, compute **(${neg(X)}) − (${neg(Y)})** and state whether overflow occurs.`,
      fields,
      sol: `Rewrite the subtraction as an addition: (${neg(X)}) − (${neg(Y)}) = (${neg(X)}) + (${neg(-Y)}).\n\n- ${neg(X)}: ${encW(X)}\n- ${neg(-Y)}: ${encW(-Y)}\n\n` + lay +
        `\n\nThe end carry (if any) is always discarded in 2's complement. **Overflow rule:** adding two numbers of the same sign must give that sign; if the result's sign differs, the answer does not fit in 8 bits.\n\n` + tail,
    };
  }
  K.add('u1-sub2', {
    unit: 1, sec: 'Complement subtraction', title: 'Subtraction using 2\'s complement (incl. signed 8-bit and overflow)',
    gen: () => (Math.random() < 0.55 ? sub2Unsigned() : sub2Signed()),
  });

  // ---------------------------------------------------------------- 8. BCD / Excess-3 / Gray
  const gray = (b) => bin(parseInt(b, 2) ^ (parseInt(b, 2) >> 1), b.length);
  function digitsTable(d) {
    const rows = [...d].filter((c) => c !== '.').map((c) => [c, bin(+c, 4), `${c} + 3 = ${+c + 3}`, bin(+c + 3, 4)]);
    return tableMd(['Digit', 'BCD (8421)', '+ 0011', 'Excess-3'], rows);
  }
  const codeOf = (d, off) => d.split('.').map((part) => [...part].map((c) => bin(+c + off, 4)).join(' ')).join(' . ');
  function codesEncode() {
    const frac = Math.random() < 0.3;
    const D = frac ? `${rnd(10, 99)}.${rnd(1, 9)}${rnd(1, 9)}` : String(rnd(10, 999));
    const bcd = codeOf(D, 0), xs3 = codeOf(D, 3);
    if (!frac) assert(bcd === L.toBCD(D) && xs3 === L.toXS3(D) && L.fromXS3(xs3) === D, 'codes ' + D);
    const fields = [binField('BCD', bcd, { exact: true, ph: '4 bits per digit' }), binField('Excess-3', xs3, { exact: true, ph: '4 bits per digit' })];
    let sol = `Each **decimal digit** is coded separately in 4 bits: BCD = the digit in 8-4-2-1; Excess-3 = BCD + 0011 (digit + 3).${frac ? ' The point stays where it is.' : ''}\n\n` + digitsTable(D) +
      `\n\nBCD = **${bcd}**, Excess-3 = **${xs3}**`;
    if (!frac) {
      const b = bin(+D), g = gray(b);
      const st = L.binToGray(b);
      assert(st.out === g, 'gray ' + b);
      fields.push(binField('Gray code', g, { exact: true, ph: `${b.length} bits` }));
      sol += `\n\n**Gray code:** first convert to binary, (${D})₁₀ = (${b})₂ (pure binary, not BCD). Then G(MSB) = B(MSB) and every other Gray bit = XOR of the binary bit and the binary bit to its left:\n\n` +
        code(st.steps.join('\n')) + `\n\nGray = **${g}**`;
    }
    return { q: `Encode **(${D})₁₀** in ${frac ? 'BCD and Excess-3' : 'BCD, Excess-3 and Gray code'}.`, fields, sol };
  }
  function codesDecode() {
    const n = rnd(5, 9);
    let b = '1';
    for (let i = 1; i < n; i++) b += pick('01');
    const g = gray(b);
    const st = L.grayToBin(g);
    assert(st.out === b, 'g2b ' + g);
    const D = String(rnd(10, 999)), x = codeOf(D, 3);
    return {
      q: `(i) Convert the Gray code **${g}** to binary and decimal. (ii) Decode the Excess-3 code **${x}** to decimal.`,
      fields: [binField('(i) Binary', b, { exact: true, ph: `${n} bits` }), intField('(i) Decimal', parseInt(b, 2)), intField('(ii) Decimal', +D)],
      sol: `**(i) Gray → binary:** B(MSB) = G(MSB); every other binary bit = XOR of the **binary bit just found** and the Gray bit at the current position.\n\n` + code(st.steps.join('\n')) +
        `\n\nBinary = **${b}** = ${[...b].map((c, i) => (c === '1' ? 2 ** (n - 1 - i) : 0)).filter(Boolean).join(' + ')} = **${parseInt(b, 2)}**\n\n` +
        `**(ii) Excess-3 → decimal:** split into 4-bit groups and subtract 0011 (3) from each.\n\n` +
        tableMd(['XS-3 group', '− 0011', 'Digit'], x.split(' ').map((q) => [q, bin(parseInt(q, 2) - 3, 4), parseInt(q, 2) - 3])) + `\n\nDecimal = **${D}**`,
    };
  }
  K.add('u1-codes', {
    unit: 1, sec: 'Codes', title: 'BCD, Excess-3 and Gray code conversions',
    gen: () => (Math.random() < 0.55 ? codesEncode() : codesDecode()),
  });

  // ---------------------------------------------------------------- 9. IEEE 754
  const toHex = (bits) => bits.match(/.{4}/g).map((q) => DIG[parseInt(q, 2)]).join('');
  function ieeeParts() {
    // value = m / 2^f, exactly representable with a short mantissa
    let m, f;
    if (Math.random() < 0.75) { f = rnd(1, 4); m = rnd(1, 255) * 2 ** f + oddUpTo(2 ** f - 1); }
    else { f = rnd(2, 6); m = oddUpTo(2 ** f - 1); }
    const S = Math.random() < 0.45 ? 1 : 0;
    const x = (S ? -1 : 1) * m / 2 ** f;
    const bstr = bin(m);
    const e = bstr.length - 1 - f;
    const frac = bstr.slice(1);
    const M = frac.padEnd(23, '0'), E = bin(e + 127, 8);
    const bits = S + E + M;
    assert(bits === L.f32bits(x), 'f32 ' + x);
    const E64 = bin(e + 1023, 11), bits64 = S + E64 + frac.padEnd(52, '0');
    const dv = new DataView(new ArrayBuffer(8)); dv.setFloat64(0, x);
    const hex64 = [...Array(8).keys()].map((i) => dv.getUint8(i).toString(16).padStart(2, '0')).join('').toUpperCase();
    assert(toHex(bits64) === hex64, 'f64 ' + x);
    const intPart = Math.floor(m / 2 ** f), fracBits = bin(m % 2 ** f, f);
    return { x, S, m, f, e, frac, M, E, bits, hex: toHex(bits), E64, hex64, binStr: `${bin(intPart)}.${fracBits}` };
  }
  const absStr = (p) => String(Math.abs(p.x));
  function ieeeEncodeQ() {
    const p = ieeeParts();
    const dbl = Math.random() < 0.35;
    const sig = p.frac.replace(/0+$/, '');
    const fields = [
      binField('Sign bit S', String(p.S), { exact: true, ph: '0 or 1' }),
      binField('Biased exponent E (8 bits)', p.E, { exact: true, ph: '8 bits' }),
      { label: 'Mantissa (23 bits; trailing 0s optional)', ans: p.M, ph: 'bits after the leading 1', check: (i) => { const s = cleanIn(i); return /^[01]+$/.test(s) && s.length <= 23 && s.padEnd(23, '0') === p.M; } },
      hexField('Single precision (hex)', p.hex),
    ];
    if (dbl) fields.push(hexField('Double precision (hex)', p.hex64));
    const c = L.convert(absStr(p), 10, 2);
    const sol = `1. **Binary:** ${absStr(p)} = ${c.out}₂\n` +
      `2. **Normalise:** ${c.out} = **1.${sig || '0'} × 2^${p.e}** (point moved ${Math.abs(p.e)} place${Math.abs(p.e) === 1 ? '' : 's'} ${p.e >= 0 ? 'left' : 'right'})\n` +
      `3. **Sign:** ${p.S ? 'negative → S = 1' : 'positive → S = 0'}\n` +
      `4. **Biased exponent:** E = ${neg(p.e)} + 127 = ${p.e + 127} = **${p.E}**\n` +
      `5. **Mantissa:** bits after the point (hidden leading 1 dropped), padded to 23 bits: **${p.M}**\n\n` +
      code(`${p.S} | ${p.E} | ${p.M}\n= ${nib(p.bits)}\n= ${p.hex} (hex)`) + `\n\nSingle precision: **${p.hex}H**` +
      (dbl ? `\n\n**Double precision:** E = ${neg(p.e)} + 1023 = ${p.e + 1023} = ${p.E64} (11 bits); mantissa = ${sig || '0'} padded to 52 bits.\n\n` +
        code(`${p.S} | ${p.E64} | ${(sig || '0')}000…0 (52 bits)\n= ${nib((p.S + p.E64 + p.frac.padEnd(52, '0')).slice(0, 20))} …\n= ${p.hex64} (hex)`) + `\n\nDouble precision: **${p.hex64}H**` : '');
    return {
      q: `Represent **${neg(p.x)}** in IEEE 754 **single precision**${dbl ? ' and **double precision**' : ''}. Give S, the biased exponent, the mantissa and the hexadecimal form.`,
      fields, sol,
      dg: [{ type: 'bits', fields: [{ bits: String(p.S), label: 'S', c: 0 }, { bits: p.E, label: 'Exponent (8)', c: 1 }, { bits: p.M, label: 'Mantissa (23)', c: 2 }], caption: `${neg(p.x)} = ${p.hex}H (single precision)` }],
    };
  }
  function ieeeDecodeQ() {
    const p = ieeeParts();
    const d = L.ieeeDecode(p.hex);
    assert(d.val === p.x, 'decode ' + p.hex);
    const sig = p.frac.replace(/0+$/, '');
    const dgt = '1' + sig, q = 1 + p.e;
    const shifted = q <= 0 ? '0.' + '0'.repeat(-q) + dgt : q >= dgt.length ? dgt + '0'.repeat(q - dgt.length) : dgt.slice(0, q) + '.' + dgt.slice(q);
    assert(Math.abs(valueOf(shifted, 2) - Math.abs(p.x)) < 1e-12, 'shift ' + shifted);
    return {
      q: `Find the decimal value of the IEEE 754 single-precision number **${p.hex}H**.`,
      fields: [
        binField('Sign bit S', String(p.S), { exact: true, ph: '0 or 1' }),
        valField('Actual exponent e (= E − 127)', p.e),
        { label: 'Decimal value', ans: neg(p.x), ph: 'e.g. −6.75', check: (i) => { const v = nums(i); return v.length === 1 && Math.abs(v[0] - p.x) < 1e-9; } },
      ],
      sol: code(`${p.hex} = ${nib(p.bits)}\nS = ${p.S} (${p.S ? 'negative' : 'positive'})\nE = ${p.E} = ${p.e + 127}  →  e = ${p.e + 127} − 127 = ${neg(p.e)}\nM = ${sig || '0'}000…0  →  significand 1.${sig || '0'}`) +
        `\n\nValue = ${p.S ? '−' : '+'}1.${sig || '0'} × 2^${p.e} = ${p.S ? '−' : ''}${shifted}₂ = **${neg(p.x)}**`,
      dg: [{ type: 'bits', fields: [{ bits: String(p.S), label: 'S', c: 0 }, { bits: p.E, label: 'Exponent (8)', c: 1 }, { bits: p.M, label: 'Mantissa (23)', c: 2 }], caption: `${p.hex}H split into fields` }],
    };
  }
  K.add('u1-ieee', {
    unit: 1, sec: 'IEEE 754', title: 'IEEE 754 encode / decode (single, double)',
    gen: () => (Math.random() < 0.65 ? ieeeEncodeQ() : ieeeDecodeQ()),
  });
})();
