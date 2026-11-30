/* LDCO logic engine: number systems, codes, signed numbers, binary arithmetic, IEEE 754,
   Boolean expressions and K-map minimisation. Every function that a student would "show working" for
   also returns the working, so the Lab can print the same steps the exam expects.
   Works in the browser (window.LDCO) and in Node (module.exports) so it can be tested headlessly. */
(function (root) {
  'use strict';

  // ---------- small helpers ----------
  const DIG = '0123456789ABCDEF';
  const pad = (s, n, ch = '0') => (String(s).length >= n ? String(s) : ch.repeat(n - String(s).length) + s);
  const group = (s, n = 4, fromRight = true) => {
    s = String(s);
    if (!fromRight) return s.match(new RegExp('.{1,' + n + '}', 'g')).join(' ');
    const out = [];
    for (let i = s.length; i > 0; i -= n) out.unshift(s.slice(Math.max(0, i - n), i));
    return out.join(' ');
  };
  const clean = (s) => String(s ?? '').replace(/[\s_]/g, '').replace(/[()]/g, '');
  const xor = (a, b) => (a === b ? '0' : '1');
  const BIG = (n) => BigInt(n);

  // ---------- number systems ----------
  // parse "1101.11" in base b to an exact rational {num, den} (BigInt)
  function parseRational(str, base) {
    let s = clean(str).toUpperCase();
    let neg = false;
    if (s.startsWith('-')) { neg = true; s = s.slice(1); }
    if (!s || !/^[0-9A-F]*\.?[0-9A-F]*$/.test(s) || s === '.') return null;
    const [ip, fp = ''] = s.split('.');
    let num = 0n;
    for (const ch of ip + fp) {
      const d = DIG.indexOf(ch);
      if (d < 0 || d >= base) return null;
      num = num * BIG(base) + BIG(d);
    }
    const den = BIG(base) ** BIG(fp.length);
    return { num: neg ? -num : num, den };
  }
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  function ratToDecimal(r, maxFrac = 12) {
    let { num, den } = r;
    const neg = num < 0n; if (neg) num = -num;
    const ip = num / den;
    let rem = num % den, frac = '';
    while (rem && frac.length < maxFrac) { rem *= 10n; frac += (rem / den).toString(); rem %= den; }
    return (neg ? '-' : '') + ip.toString() + (frac ? '.' + frac + (rem ? '…' : '') : '');
  }

  // decimal integer -> base, with the division table
  function intToBase(n, base) {
    n = BIG(n);
    if (n === 0n) return { digits: '0', rows: [{ div: '0 ÷ ' + base, q: '0', r: '0' }] };
    const rows = [];
    let x = n;
    while (x > 0n) {
      const q = x / BIG(base), r = x % BIG(base);
      rows.push({ div: `${x} ÷ ${base}`, q: q.toString(), r: DIG[Number(r)] + (r >= 10n ? ` (${r})` : '') , d: DIG[Number(r)] });
      x = q;
    }
    const digits = rows.map((r) => r.d).reverse().join('');
    return { digits, rows };
  }
  // fraction {num, den} with 0 <= f < 1 -> base, with the multiplication table
  function fracToBase(f, base, maxDigits = 8) {
    let { num, den } = f;
    const rows = [];
    let digits = '';
    while (num !== 0n && digits.length < maxDigits) {
      const p = num * BIG(base);
      const d = p / den;
      const before = ratToDecimal({ num, den }, 8);
      num = p % den;
      rows.push({ mul: `${before} × ${base}`, res: ratToDecimal({ num: p, den }, 8), d: DIG[Number(d)] });
      digits += DIG[Number(d)];
    }
    return { digits, rows, exact: num === 0n };
  }
  // value string in base `from` -> string in base `to`, plus working (markdown)
  function convert(str, from, to, maxFrac = 8) {
    const r = parseRational(str, from);
    if (!r) return null;
    const neg = r.num < 0n;
    const num = neg ? -r.num : r.num;
    const ip = num / r.den, fr = { num: num % r.den, den: r.den };
    const I = intToBase(ip, to), F = fr.num ? fracToBase(fr, to, maxFrac) : { digits: '', rows: [], exact: true };
    const out = (neg ? '-' : '') + I.digits + (F.digits ? '.' + F.digits : '');
    return { out, exact: F.exact, int: I, frac: F, value: r };
  }
  function weightsWorking(str, base) {
    const s = clean(str).toUpperCase();
    const [ip, fp = ''] = s.split('.');
    const terms = [], vals = [];
    [...ip].forEach((ch, i) => { const p = ip.length - 1 - i; const d = DIG.indexOf(ch); terms.push(`${d}×${base}^${p}`); vals.push(d * base ** p); });
    [...fp].forEach((ch, i) => { const p = -(i + 1); const d = DIG.indexOf(ch); terms.push(`${d}×${base}^${p}`); vals.push(d * base ** p); });
    return { terms, vals };
  }

  // explain any conversion in exam style (markdown)
  function explainConvert(str, from, to) {
    const c = convert(str, from, to);
    if (!c) return null;
    const s = clean(str).toUpperCase();
    const sub = (b) => `(${b})`;
    let md = '';
    const name = { 2: 'binary', 8: 'octal', 10: 'decimal', 16: 'hexadecimal' };
    if (from === to) return { out: s, md: 'Same base: nothing to do.' };
    // grouping routes
    if ((from === 2 && (to === 8 || to === 16)) || ((from === 8 || from === 16) && to === 2) || ((from === 8 && to === 16) || (from === 16 && to === 8))) {
      const k = (b) => (b === 8 ? 3 : 4);
      let bin = s;
      if (from !== 2) {
        const parts = [...s].map((ch) => (ch === '.' ? '.' : pad(DIG.indexOf(ch).toString(2), k(from))));
        md += `**Step 1: each ${name[from]} digit → ${k(from)} bits.** ${[...s].map((ch, i) => (ch === '.' ? '.' : `${ch} = ${parts[i]}`)).filter((x) => x !== '.').join(', ')}\n\n`;
        bin = parts.join('');
        md += `Binary: \`${bin}\`\n\n`;
      }
      if (to === 2) {
        const tidy = stripBin(bin);
        return { out: tidy, md: md + `Drop leading/trailing zeros: **(${tidy})₂**` };
      }
      const n = k(to);
      const [ip, fp = ''] = bin.split('.');
      const ipP = pad(ip, Math.ceil(ip.length / n) * n);
      const fpP = fp ? fp + '0'.repeat((n - (fp.length % n)) % n) : '';
      const gi = ipP.match(new RegExp('.{' + n + '}', 'g')) || [];
      const gf = fpP ? fpP.match(new RegExp('.{' + n + '}', 'g')) : [];
      const di = gi.map((g) => DIG[parseInt(g, 2)]).join('').replace(/^0+(?=.)/, '');
      const df = gf.map((g) => DIG[parseInt(g, 2)]).join('').replace(/0+$/, '');
      md += `**${from !== 2 ? 'Step 2: regroup' : 'Group'} in ${n}s from the binary point** (pad with 0s: integer part on the left, fraction on the right):\n\n`;
      md += `\`${gi.join(' ')}${gf.length ? ' . ' + gf.join(' ') : ''}\` → ${gi.map((g) => `${g}=${DIG[parseInt(g, 2)]}`).join(', ')}${gf.length ? ' . ' + gf.map((g) => `${g}=${DIG[parseInt(g, 2)]}`).join(', ') : ''}\n\n`;
      const out = di + (df ? '.' + df : '');
      md += `Answer: **(${out})${subN(to)}**`;
      return { out, md };
    }
    if (to === 10) {
      const w = weightsWorking(s, from);
      md += `**Sum of weights** (digit × ${from}^position):\n\n${s}${subN(from)} = ${w.terms.join(' + ')}\n\n= ${w.vals.map((v) => +v.toFixed(8)).join(' + ')}\n\n= **(${c.out})₁₀**`;
      return { out: c.out, md };
    }
    // from decimal (or other base via decimal)
    if (from !== 10) {
      const dec = convert(s, from, 10);
      const w = weightsWorking(s, from);
      md += `**Step 1: to decimal** (sum of weights): ${w.terms.join(' + ')} = ${dec.out}\n\n**Step 2: decimal → base ${to}**\n\n`;
    }
    md += `**Integer part: divide by ${to} repeatedly, read remainders bottom → top.**\n\n| Divide | Quotient | Remainder |\n|---|---|---|\n` +
      c.int.rows.map((r, i) => `| ${r.div} | ${r.q} | ${r.r}${i === 0 ? ' (LSD)' : i === c.int.rows.length - 1 ? ' (MSD)' : ''} |`).join('\n') + '\n\n';
    if (c.frac.rows.length) {
      md += `**Fraction part: multiply by ${to} repeatedly, read integer parts top → bottom.**\n\n| Multiply | Result | Digit |\n|---|---|---|\n` +
        c.frac.rows.map((r) => `| ${r.mul} | ${r.res} | ${r.d} |`).join('\n') + '\n\n' + (c.frac.exact ? '' : '_Fraction does not end, so it is cut off (approximate)._\n\n');
    }
    md += `Answer: **(${c.out})${subN(to)}**`;
    return { out: c.out, md };
  }
  const SUBS = { 2: '₂', 8: '₈', 10: '₁₀', 16: '₁₆' };
  const subN = (b) => SUBS[b] || `_${b}`;
  function stripBin(s) {
    let [ip, fp = ''] = s.split('.');
    ip = ip.replace(/^0+(?=.)/, '');
    fp = fp.replace(/0+$/, '');
    return ip + (fp ? '.' + fp : '');
  }
  // are two numeral strings in base b the same value? (ignores leading/trailing zeros, spaces, brackets, base suffix)
  function sameValue(a, b, base) {
    const strip = (x) => clean(String(x).replace(/[₀-₉]+$/, '').replace(/\)\s*\d+$/, '')).toUpperCase();
    const ra = parseRational(strip(a), base), rb = parseRational(strip(b), base);
    if (!ra || !rb) return false;
    return ra.num * rb.den === rb.num * ra.den;
  }

  // ---------- codes ----------
  const toBCD = (dec) => String(dec).split('').map((d) => pad((+d).toString(2), 4)).join(' ');
  const fromBCD = (bits) => {
    const s = clean(bits);
    if (s.length % 4) return null;
    let out = '';
    for (let i = 0; i < s.length; i += 4) { const v = parseInt(s.slice(i, i + 4), 2); if (v > 9) return null; out += v; }
    return out;
  };
  const toXS3 = (dec) => String(dec).split('').map((d) => pad((+d + 3).toString(2), 4)).join(' ');
  const fromXS3 = (bits) => {
    const s = clean(bits);
    if (s.length % 4) return null;
    let out = '';
    for (let i = 0; i < s.length; i += 4) { const v = parseInt(s.slice(i, i + 4), 2) - 3; if (v < 0 || v > 9) return null; out += v; }
    return out;
  };
  function binToGray(b) {
    b = clean(b);
    let g = b[0];
    const steps = [`G${b.length - 1} = B${b.length - 1} = ${b[0]}`];
    for (let i = 1; i < b.length; i++) {
      g += xor(b[i - 1], b[i]);
      steps.push(`G${b.length - 1 - i} = ${b[i - 1]}⊕${b[i]} = ${g[i]}`);
    }
    return { out: g, steps };
  }
  function grayToBin(g) {
    g = clean(g);
    let b = g[0];
    const steps = [`B${g.length - 1} = G${g.length - 1} = ${g[0]}`];
    for (let i = 1; i < g.length; i++) {
      b += xor(b[i - 1], g[i]);
      steps.push(`B${g.length - 1 - i} = ${b[i - 1]}⊕${g[i]} = ${b[i]}`);
    }
    return { out: b, steps };
  }

  // ---------- signed numbers ----------
  const invert = (s) => [...s].map((c) => (c === '0' ? '1' : '0')).join('');
  function addBits(a, b, cin = 0) {
    const n = Math.max(a.length, b.length);
    a = pad(a, n); b = pad(b, n);
    let c = cin, s = '', carries = '';
    for (let i = n - 1; i >= 0; i--) {
      const t = +a[i] + +b[i] + c;
      s = (t & 1) + s;
      c = t >> 1;
      carries = c + carries;
    }
    return { sum: s, carry: c, carries };
  }
  const twos = (s) => addBits(invert(s), pad('1', s.length)).sum;
  function signed(n, bits) {
    const mag = Math.abs(n);
    const pos = pad(mag.toString(2), bits);
    if (n >= 0) return { sm: pos, ones: pos, twos: pos, pos };
    return { sm: '1' + pos.slice(1), ones: invert(pos), twos: twos(pos), pos };
  }
  const ranges = (n) => ({
    unsigned: [0, 2 ** n - 1],
    sm: [-(2 ** (n - 1) - 1), 2 ** (n - 1) - 1],
    ones: [-(2 ** (n - 1) - 1), 2 ** (n - 1) - 1],
    twos: [-(2 ** (n - 1)), 2 ** (n - 1) - 1],
  });
  function readSigned(bits, kind) {
    const s = clean(bits), n = s.length, neg = s[0] === '1';
    const u = parseInt(s, 2);
    if (!neg) return u;
    if (kind === 'sm') return -parseInt(s.slice(1) || '0', 2);
    if (kind === 'ones') return -parseInt(invert(s), 2);
    return u - 2 ** n;
  }

  // ---------- unsigned binary arithmetic with working ----------
  function binAdd(a, b) {
    const n = Math.max(a.length, b.length);
    const r = addBits(pad(a, n), pad(b, n));
    const sum = (r.carry ? '1' : '') + r.sum;
    // carry written above each column = carry INTO that column (carry out of the column to its right)
    const cin = [...pad('', n + 1, ' ')];
    for (let i = 0; i < n; i++) if (r.carries[i] === '1') cin[i] = '1'; // carries[i] goes into column i-1 (one place left)
    const cells = (s) => [...s].join(' ');
    const W = 2 * (n + 1);
    const out = [
      `carry ${cells(cin.join(''))}`.trimEnd(),
      `      ${pad(cells(pad(a, n)), W - 1, ' ')}   (${parseInt(a, 2)})`,
      `    + ${pad(cells(pad(b, n)), W - 1, ' ')}   (${parseInt(b, 2)})`,
      `      ${'-'.repeat(W - 1)}`,
      `      ${pad(cells(sum), W - 1, ' ')}   (${parseInt(sum, 2)})`,
    ];
    return { out: sum, layout: out.join('\n') };
  }
  function binSub(a, b) { // a >= b
    const n = Math.max(a.length, b.length);
    const A = pad(a, n), B = pad(b, n);
    let borrow = 0, d = '';
    const cols = [];
    for (let i = n - 1; i >= 0; i--) {
      let t = +A[i] - +B[i] - borrow;
      const nb = t < 0 ? 1 : 0;
      if (t < 0) t += 2;
      cols.push(`${A[i]}−${B[i]}${borrow ? '−1(borrow)' : ''} = ${t}${nb ? ' (borrow 1 from the next column)' : ''}`);
      d = t + d; borrow = nb;
    }
    return { out: d, cols };
  }
  function binMul(a, b) {
    const rows = [];
    const bl = b.length;
    for (let i = bl - 1; i >= 0; i--) rows.push((b[i] === '1' ? a : '0'.repeat(a.length)) + '·'.repeat(bl - 1 - i));
    const prod = (parseInt(a, 2) * parseInt(b, 2)).toString(2);
    const W = Math.max(prod.length, a.length + bl - 1) + 2;
    const sp = (s) => s.split('').join(' ');
    const lines = [
      pad(sp(a), 2 * W, ' ') + `   multiplicand (${parseInt(a, 2)})`,
      pad('× ' + sp(b), 2 * W, ' ') + `   multiplier (${parseInt(b, 2)})`,
      pad('-'.repeat(2 * Math.max(a.length, bl)), 2 * W, ' '),
      ...rows.map((r, i) => pad(sp(r), 2 * W, ' ') + `   ${b[bl - 1 - i]} × ${a}${i ? ', shifted ' + i : ''}`),
      pad('-'.repeat(2 * prod.length), 2 * W, ' '),
      pad(sp(prod), 2 * W, ' ') + `   (${parseInt(prod, 2)})`,
    ];
    return { out: prod, layout: lines.join('\n') };
  }
  function binDiv(a, b) {
    const A = parseInt(a, 2), B = parseInt(b, 2);
    const steps = [];
    let rem = 0, q = '';
    for (const bit of a) {
      rem = rem * 2 + +bit;
      if (rem >= B) { steps.push(`bring down ${bit}: ${rem.toString(2)} ≥ ${b} → write 1, subtract → ${(rem - B).toString(2)}`); rem -= B; q += '1'; }
      else { steps.push(`bring down ${bit}: ${rem.toString(2)} < ${b} → write 0`); q += '0'; }
    }
    return { q: q.replace(/^0+(?=.)/, ''), r: rem.toString(2), steps, qd: Math.floor(A / B), rd: A % B };
  }

  // A − B with n-bit 2's complement
  function twosSub(A, B, n) {
    const a = pad((A >>> 0).toString(2), n).slice(-n), b = pad(B.toString(2), n);
    const tb = twos(b);
    const r = addBits(a, tb);
    const neg = !r.carry;
    const mag = neg ? twos(r.sum) : r.sum;
    const val = neg ? -parseInt(mag, 2) : parseInt(r.sum, 2);
    const md = `A = ${a} (${A}), B = ${b} (${B}), 2's complement of B = ${tb}\n\n` +
      '```\n' + `   ${a}\n + ${tb}\n ${'-'.repeat(n + 3)}\n ${r.carry ? '1' : ' '} ${r.sum}   ← ${r.carry ? 'carry 1: discard it, answer is positive' : 'no carry: answer is negative'}\n` + '```\n\n' +
      (neg ? `2's complement of ${r.sum} = ${mag} = ${parseInt(mag, 2)} → answer **−${parseInt(mag, 2)}**` : `Answer = ${r.sum} = **+${val}**`);
    return { a, b, tb, sum: r.sum, carry: r.carry, val, md };
  }

  // BCD addition of two decimal numbers (digit by digit with +6 correction)
  function bcdAdd(x, y) {
    const n = Math.max(String(x).length, String(y).length);
    const X = pad(String(x), n), Y = pad(String(y), n);
    let c = 0, digits = [];
    const rows = [];
    for (let i = n - 1; i >= 0; i--) {
      const a = +X[i], b = +Y[i];
      const raw = a + b + c;
      const rawBits = raw.toString(2);
      if (raw > 9) {
        const fixed = raw + 6;
        rows.push(`${pad(a.toString(2), 4)} + ${pad(b.toString(2), 4)}${c ? ' + 1' : ''} = ${raw > 15 ? '1 ' + pad((raw - 16).toString(2), 4) : pad(rawBits, 4)} (${raw} > 9${raw > 15 ? ', carry' : ''}) → + 0110 = 1 ${pad((fixed - 16).toString(2), 4)} → write ${pad((fixed - 16).toString(2), 4)}, carry 1`);
        digits.unshift(fixed - 16); c = 1;
      } else {
        rows.push(`${pad(a.toString(2), 4)} + ${pad(b.toString(2), 4)}${c ? ' + 1' : ''} = ${pad(rawBits, 4)} (${raw} ≤ 9, valid)`);
        digits.unshift(raw); c = 0;
      }
    }
    if (c) digits.unshift(1);
    return { out: digits.map((d) => pad(d.toString(2), 4)).join(' '), dec: digits.join(''), rows };
  }

  // ---------- IEEE 754 single precision ----------
  function f32bits(x) {
    const dv = new DataView(new ArrayBuffer(4));
    dv.setFloat32(0, x);
    return pad(dv.getUint32(0).toString(2), 32);
  }
  function bitsToF32(bits) {
    const dv = new DataView(new ArrayBuffer(4));
    dv.setUint32(0, parseInt(clean(bits), 2) >>> 0);
    return dv.getFloat32(0);
  }
  const bitsToHex = (bits) => pad(parseInt(clean(bits), 2).toString(16).toUpperCase(), clean(bits).length / 4);
  const hexToBits = (hex) => pad(parseInt(clean(hex), 16).toString(2), clean(hex).length * 4);
  function ieeeEncode(str) {
    const x = Number(str);
    if (!isFinite(x)) return null;
    const bits = f32bits(x);
    const S = bits[0], E = bits.slice(1, 9), M = bits.slice(9);
    const e = parseInt(E, 2) - 127;
    const exact = Math.fround(x) === x;
    const mag = Math.abs(x);
    const c = convert(String(mag), 10, 2, 30);
    const steps = [];
    steps.push(`Sign: ${x < 0 ? 'negative → S = 1' : 'positive → S = 0'}`);
    if (x === 0) return { S, E, M, bits, hex: bitsToHex(bits), e: 0, steps: ['Zero: E = 0 and M = 0 (special value).'], exact };
    steps.push(`Magnitude in binary: ${mag} = ${c.out}₂${c.exact ? '' : ' (fraction does not end; IEEE keeps 23 bits after the leading 1)'}`);
    const sig = M.replace(/0+$/, '');
    steps.push(`Normalise: 1.${sig || '0'} × 2^${e} (point moved ${Math.abs(e)} place${Math.abs(e) === 1 ? '' : 's'} ${e >= 0 ? 'left' : 'right'})`);
    steps.push(`Biased exponent: E = ${e} + 127 = ${e + 127} = ${E}`);
    steps.push(`Mantissa: bits after the point, padded to 23 bits: ${M}`);
    return { S, E, M, bits, hex: bitsToHex(bits), e, steps, exact };
  }
  function ieeeDecode(input) {
    let s = clean(input);
    if (/^[0-9a-f]{8}$/i.test(s) && /[2-9a-f]/i.test(s)) s = hexToBits(s);
    if (!/^[01]{32}$/.test(s)) return null;
    const S = s[0], E = s.slice(1, 9), M = s.slice(9);
    const Ev = parseInt(E, 2);
    const val = bitsToF32(s);
    let steps;
    if (Ev === 255) steps = [`E = 255 (all 1s) → ${parseInt(M, 2) ? 'NaN' : (S === '1' ? '−' : '+') + 'Infinity'}`];
    else if (Ev === 0) steps = [`E = 0 (all 0s) → ${parseInt(M, 2) ? 'denormalised number: value = (−1)^S × 0.M × 2^−126' : '±0'}`];
    else {
      const e = Ev - 127;
      const sig = M.replace(/0+$/, '');
      steps = [`S = ${S} → ${S === '1' ? 'negative' : 'positive'}`, `E = ${E} = ${Ev} → e = ${Ev} − 127 = ${e}`, `M = ${sig || '0'}… → significand 1.${sig || '0'}`,
        `Value = ${S === '1' ? '−' : ''}1.${sig || '0'} × 2^${e} = ${S === '1' ? '−' : ''}${shiftPoint('1' + sig, e)}₂ = **${val}**`];
    }
    return { S, E, M, val, hex: bitsToHex(s), bits: s, steps };
  }
  function shiftPoint(digits, e) { // digits = "1xxxx" meaning 1.xxxx, shift by e
    const p = 1 + e;
    if (p <= 0) return '0.' + '0'.repeat(-p) + digits;
    if (p >= digits.length) return digits + '0'.repeat(p - digits.length);
    return digits.slice(0, p) + '.' + digits.slice(p);
  }

  // ---------- Boolean expressions ----------
  // Grammar: OR := XOR ('+' XOR)* ; XOR := AND (('⊕'|'^'|'⊙') AND)* ; AND := NOT (('·'|'.'|'*'|'&')? NOT)* ;
  // NOT := ('~'|'!'|'¬')* ATOM ("'")* ; ATOM := var | 0 | 1 | '(' OR ')'
  function parse(src) {
    const s = String(src).replace(/[’′‘`´]/g, "'").replace(/\s+/g, '');
    let i = 0;
    const peek = () => s[i];
    const err = (m) => { throw new Error(m + (i < s.length ? ` near "${s.slice(i, i + 6)}"` : ' at the end')); };
    function or() {
      let l = xr();
      while (peek() === '+' || peek() === '|') { i++; l = { op: 'or', a: [l, xr()] }; }
      return l;
    }
    function xr() {
      let l = and();
      while (peek() === '⊕' || peek() === '^' || peek() === '⊙') { const o = s[i++]; const r = and(); l = { op: o === '⊙' ? 'xnor' : 'xor', a: [l, r] }; }
      return l;
    }
    function and() {
      let l = not();
      for (;;) {
        const c = peek();
        if (c === '·' || c === '.' || c === '*' || c === '&' || c === '∙') { i++; l = { op: 'and', a: [l, not()] }; continue; }
        if (c && /[A-Za-z01(\[~!¬]/.test(c)) { l = { op: 'and', a: [l, not()] }; continue; }
        return l;
      }
    }
    function not() {
      let neg = 0;
      while (peek() === '~' || peek() === '!' || peek() === '¬') { i++; neg++; }
      let x = atom();
      while (peek() === "'") { i++; x = { op: 'not', a: [x] }; }
      while (neg--) x = { op: 'not', a: [x] };
      return x;
    }
    function atom() {
      const c = peek();
      if (c === '(' || c === '[') {
        i++;
        const x = or();
        if (peek() !== ')' && peek() !== ']') err('missing )');
        i++;
        return x;
      }
      if (c === '0' || c === '1') { i++; return { op: 'const', v: +c }; }
      if (c && /[A-Za-z]/.test(c)) {
        let name = s[i++].toUpperCase();
        while (peek() && /[0-9]/.test(peek())) name += s[i++];
        return { op: 'var', name };
      }
      err(c ? `unexpected "${c}"` : 'expression ended too early');
    }
    if (!s) throw new Error('empty expression');
    const tree = or();
    if (i < s.length) err(`unexpected "${s[i]}"`);
    return tree;
  }
  function varsOf(t, set = new Set()) {
    if (t.op === 'var') set.add(t.name);
    (t.a || []).forEach((x) => varsOf(x, set));
    return set;
  }
  function evalT(t, env) {
    switch (t.op) {
      case 'var': return env[t.name] ? 1 : 0;
      case 'const': return t.v;
      case 'not': return evalT(t.a[0], env) ? 0 : 1;
      case 'and': return evalT(t.a[0], env) & evalT(t.a[1], env);
      case 'or': return evalT(t.a[0], env) | evalT(t.a[1], env);
      case 'xor': return evalT(t.a[0], env) ^ evalT(t.a[1], env);
      case 'xnor': return (evalT(t.a[0], env) ^ evalT(t.a[1], env)) ? 0 : 1;
    }
    return 0;
  }
  // minterm list of an expression over the given variable order (MSB first)
  function mintermsOf(expr, vars) {
    const t = typeof expr === 'string' ? parse(expr) : expr;
    const vs = vars || [...varsOf(t)].sort();
    const out = [];
    for (let m = 0; m < 2 ** vs.length; m++) {
      const env = {};
      vs.forEach((v, k) => { env[v] = (m >> (vs.length - 1 - k)) & 1; });
      if (evalT(t, env)) out.push(m);
    }
    return { vars: vs, minterms: out };
  }
  // count terms/literals of an SOP or POS answer (for "is it minimal?")
  function cost(expr) {
    const s = String(expr).replace(/\s+/g, '');
    if (/[⊕^⊙]/.test(s)) return null; // XOR forms are not compared on cost
    const t = parse(s);
    let lits = 0;
    (function walk(x) { if (x.op === 'var') lits++; (x.a || []).forEach(walk); })(t);
    const top = t.op;
    let terms = 1;
    if (top === 'or') { terms = 0; (function c(x) { if (x.op === 'or') x.a.forEach(c); else terms++; })(t); }
    else if (top === 'and' && /\)/.test(s) && /\+/.test(s)) { terms = 0; (function c(x) { if (x.op === 'and') x.a.forEach(c); else terms++; })(t); }
    return { terms, lits };
  }

  // ---------- Quine-McCluskey minimiser (exact, small n) ----------
  const popcount = (x) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
  function primeImplicants(n, ones, dcs = []) {
    const full = (1 << n) - 1;
    let cur = new Map();
    for (const m of [...new Set([...ones, ...dcs])]) cur.set(`${m}|${full}`, { v: m, mask: full });
    const primes = [];
    while (cur.size) {
      const next = new Map();
      const used = new Set();
      const arr = [...cur.values()];
      for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
        const a = arr[i], b = arr[j];
        if (a.mask !== b.mask) continue;
        const d = (a.v ^ b.v) & a.mask;
        if (popcount(d) !== 1) continue;
        const mask = a.mask & ~d, v = a.v & mask;
        next.set(`${v}|${mask}`, { v, mask });
        used.add(`${a.v}|${a.mask}`); used.add(`${b.v}|${b.mask}`);
      }
      for (const x of arr) if (!used.has(`${x.v}|${x.mask}`)) primes.push(x);
      cur = next;
    }
    return primes.map((p) => ({ ...p, cells: cellsOf(n, p) }));
  }
  function cellsOf(n, p) {
    const out = [];
    for (let m = 0; m < 1 << n; m++) if ((m & p.mask) === p.v) out.push(m);
    return out;
  }
  const litCount = (n, p) => popcount(p.mask & ((1 << n) - 1));
  // minimal cover: fewest terms, then fewest literals (exact search)
  function minimise(n, ones, dcs = []) {
    ones = [...new Set(ones)].sort((a, b) => a - b);
    if (!ones.length) return { terms: [], all: [], primes: [], zero: true };
    if (ones.length + dcs.length === 1 << n && ones.length) {
      const all = { v: 0, mask: 0, cells: cellsOf(n, { v: 0, mask: 0 }) };
      return { terms: [all], primes: [all], one: true };
    }
    const primes = primeImplicants(n, ones, dcs);
    const covers = (p, m) => (m & p.mask) === p.v;
    let best = null;
    const ess = [];
    for (const m of ones) {
      const ps = primes.filter((p) => covers(p, m));
      if (ps.length === 1 && !ess.includes(ps[0])) ess.push(ps[0]);
    }
    const left0 = ones.filter((m) => !ess.some((p) => covers(p, m)));
    const cand = primes.filter((p) => !ess.includes(p));
    const score = (set) => [set.length, set.reduce((s, p) => s + litCount(n, p), 0)];
    const better = (a, b) => !b || a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
    (function dfs(chosen, left) {
      if (!left.length) {
        const sc = score([...ess, ...chosen]);
        if (better(sc, best && best.sc)) best = { set: [...ess, ...chosen], sc };
        return;
      }
      if (best && ess.length + chosen.length + 1 > best.sc[0]) return;
      const m = left[0];
      for (const p of cand.filter((q) => covers(q, m))) dfs([...chosen, p], left.filter((x) => !covers(p, x)));
    })([], left0);
    const order = (p) => p.cells[0];
    return { terms: best.set.sort((a, b) => order(a) - order(b)), primes, essential: ess };
  }
  function termSOP(n, p, vars) {
    let s = '';
    for (let k = 0; k < n; k++) {
      const bit = 1 << (n - 1 - k);
      if (p.mask & bit) s += vars[k] + (p.v & bit ? '' : "'");
    }
    return s || '1';
  }
  function termPOS(n, p, vars) { // p is an implicant of the 0s
    const lits = [];
    for (let k = 0; k < n; k++) {
      const bit = 1 << (n - 1 - k);
      if (p.mask & bit) lits.push(vars[k] + (p.v & bit ? "'" : ''));
    }
    return lits.length > 1 ? '(' + lits.join(' + ') + ')' : lits[0] || '0';
  }
  const VARS = ['A', 'B', 'C', 'D', 'E', 'F'];
  function minSOP(n, ones, dcs = [], vars = VARS) {
    const r = minimise(n, ones, dcs);
    if (r.zero) return { expr: '0', terms: [] };
    if (r.one) return { expr: '1', terms: r.terms };
    return { expr: r.terms.map((p) => termSOP(n, p, vars)).join(' + '), terms: r.terms.map((p) => ({ ...p, text: termSOP(n, p, vars) })) };
  }
  function minPOS(n, ones, dcs = [], vars = VARS) {
    const zeros = [];
    for (let m = 0; m < 1 << n; m++) if (!ones.includes(m) && !dcs.includes(m)) zeros.push(m);
    if (!zeros.length) return { expr: '1', terms: [] };
    const r = minimise(n, zeros, dcs);
    if (r.one) return { expr: '0', terms: r.terms };
    return { expr: r.terms.map((p) => termPOS(n, p, vars)).join(''), terms: r.terms.map((p) => ({ ...p, text: termPOS(n, p, vars) })) };
  }
  // check a student's expression against a function (care set only); returns {ok, equal, minimal, msg, wrongAt}
  function checkExpr(answer, n, ones, dcs = [], form = 'SOP', vars = VARS) {
    let t;
    try { t = parse(answer); } catch (e) { return { ok: false, msg: 'Could not read that expression: ' + e.message }; }
    const vs = vars.slice(0, n);
    const extra = [...varsOf(t)].filter((v) => !vs.includes(v));
    if (extra.length) return { ok: false, msg: `Unknown variable${extra.length > 1 ? 's' : ''} ${extra.join(', ')}: use ${vs.join(', ')}.` };
    const wrong = [];
    for (let m = 0; m < 1 << n; m++) {
      if (dcs.includes(m)) continue;
      const env = {};
      vs.forEach((v, k) => { env[v] = (m >> (n - 1 - k)) & 1; });
      if (evalT(t, env) !== (ones.includes(m) ? 1 : 0)) wrong.push(m);
    }
    if (wrong.length) return { ok: false, equal: false, wrongAt: wrong, msg: `Not the same function: it is wrong for minterm${wrong.length > 1 ? 's' : ''} ${wrong.join(', ')}.` };
    const target = form === 'POS' ? minPOS(n, ones, dcs, vs) : minSOP(n, ones, dcs, vs);
    const c = cost(answer), tc = cost(target.expr);
    if (!c || !tc) return { ok: true, equal: true, minimal: true, msg: 'Correct.' };
    const minimal = c.terms <= tc.terms && c.lits <= tc.lits;
    return { ok: minimal, equal: true, minimal, msg: minimal ? 'Correct and minimal.' : `Right function, but not minimal: yours has ${c.terms} terms / ${c.lits} literals, the minimum is ${tc.terms} / ${tc.lits}.` };
  }
  // parse "Σm(1,3,5) + d(0,2)" / "m(1,3)" / "1,3,5" -> {ones, dcs}; "ΠM(...)·d(...)" -> {zeros, dcs}
  function parseMinterms(src) {
    const s = String(src).replace(/\s+/g, '');
    const nums = (x) => (x.match(/\d+/g) || []).map(Number);
    const dm = s.match(/d\(([^)]*)\)/i);
    const dcs = dm ? nums(dm[1]) : [];
    const rest = dm ? s.replace(dm[0], '') : s;
    const isMax = /Π|∏|PI|M\(/.test(rest) && !/Σ|m\(/.test(rest);
    const main = nums(rest);
    return isMax ? { zeros: main, dcs, max: true } : { ones: main, dcs, max: false };
  }
  // K-map geometry: which (row, col) holds minterm m, in Gray order
  const GRAY2 = [0, 1, 3, 2];
  function kmapLayout(n) {
    if (n === 2) return { rows: [0, 1], cols: [0, 1], rbits: 1, cbits: 1 };
    if (n === 3) return { rows: [0, 1], cols: GRAY2, rbits: 1, cbits: 2 };
    return { rows: GRAY2, cols: GRAY2, rbits: 2, cbits: 2 };
  }
  function kmapCell(n, m) {
    const L = kmapLayout(n);
    const r = m >> L.cbits, c = m & ((1 << L.cbits) - 1);
    return { row: L.rows.indexOf(r), col: L.cols.indexOf(c) };
  }

  // MUX implementation table: n variables on a 2^(n-1):1 MUX, last variable decides each input
  function muxTable(n, ones, vars = VARS) {
    const last = vars[n - 1];
    const ins = [];
    for (let k = 0; k < 1 << (n - 1); k++) {
      const lo = 2 * k, hi = 2 * k + 1;
      const a = ones.includes(lo), b = ones.includes(hi);
      ins.push(a && b ? '1' : a ? last + "'" : b ? last : '0');
    }
    return { inputs: ins, last };
  }

  const api = {
    pad, group, clean, DIG, parseRational, ratToDecimal, intToBase, fracToBase, convert, explainConvert, sameValue, stripBin, subN,
    toBCD, fromBCD, toXS3, fromXS3, binToGray, grayToBin,
    invert, addBits, twos, signed, ranges, readSigned,
    binAdd, binSub, binMul, binDiv, twosSub, bcdAdd,
    f32bits, bitsToF32, bitsToHex, hexToBits, ieeeEncode, ieeeDecode,
    parse, varsOf, evalT, mintermsOf, cost,
    primeImplicants, minimise, minSOP, minPOS, termSOP, termPOS, checkExpr, parseMinterms, kmapLayout, kmapCell, muxTable, VARS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LDCO = api;
})(typeof window !== 'undefined' ? window : globalThis);
