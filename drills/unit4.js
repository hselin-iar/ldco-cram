/* Lab drills for Unit 4: Computer Organization & Architecture (cache mapping, replacement, access time, address lines, memory chips). */
(function () {
  const K = window.LABKIT;
  const { rnd, pick, intField, numField, relField, strField, listField, tableMd, code, fmt, fmtN, bin } = K;

  // ---------- local helpers ----------
  const lg = (n) => Math.round(Math.log2(n));
  // 2^k units written the way the notes do: 64 KB, 1 MB, 2K words ...
  const size = (k, unit) => {
    const [d, p] = k >= 30 ? [k - 30, 'G'] : k >= 20 ? [k - 20, 'M'] : k >= 10 ? [k - 10, 'K'] : [k, ''];
    return unit === 'B' ? `${2 ** d} ${p}B` : `${2 ** d}${p} words`;
  };
  const hex = (n, bits) => n.toString(16).toUpperCase().padStart(Math.ceil(bits / 4), '0');
  const groups = (s, widths) => { const out = []; let i = 0; for (const w of widths) { out.push(s.slice(i, i + w)); i += w; } return out; };
  const field = (w, text, label, c) => ({ w, text, label, c });
  // H/M sequence typed in any form: "MMMH", "M, M, M, H", "m m m h"
  const hmField = (label, seq) => ({ label, ans: seq.join(' '), ph: 'e.g. M M H M', check: (i) => String(i).toUpperCase().replace(/[^HM]/g, '') === seq.join('') });

  // a random byte- or word-addressable cache configuration
  function cacheCfg(minLines = 4) {
    for (;;) {
      const unit = Math.random() < 0.7 ? 'B' : 'W';
      const a = rnd(12, 24);            // physical address bits
      const b = rnd(1, 7);              // block size 2^b
      const c = rnd(Math.max(b + lg(minLines), 8), Math.min(a - 2, 18)); // cache size 2^c
      if (c - b < lg(minLines) || a - c < 2) continue;
      return { unit, a, b, c, lines: 2 ** (c - b) };
    }
  }
  const cfgText = (g) => g.unit === 'B'
    ? `A **byte-addressable** main memory of **${size(g.a, 'B')}** has a cache of **${size(g.c, 'B')}** with a block size of **${2 ** g.b} bytes**.`
    : `A **word-addressable** main memory of **${size(g.a, 'W')}** has a cache of **${size(g.c, 'W')}** with a block (line) size of **${2 ** g.b} words**.`;
  const givenLines = (g) => {
    const u = g.unit === 'B' ? ' B' : ' words';
    return [
      `Main memory = ${size(g.a, g.unit)} = 2^${g.a} → physical address = ${g.a} bits`,
      `Block size = ${2 ** g.b}${u} = 2^${g.b} → offset (word) field = ${g.b} bits`,
      `Lines = cache / block = 2^${g.c} / 2^${g.b} = 2^${g.c - g.b} = ${g.lines}`,
    ];
  };

  // ---------- 1. direct mapping ----------
  K.add('u4-direct', {
    unit: 4, sec: 'Cache mapping', title: 'Direct mapping: tag / line / offset and where an address goes',
    gen: () => {
      const g = cacheCfg(4);
      const line = g.c - g.b, tag = g.a - line - g.b;
      const addr = rnd(1, 2 ** g.a - 1);
      const bits = bin(addr, g.a);
      const [tb, lb, ob] = groups(bits, [tag, line, g.b]);
      const block = Math.floor(addr / 2 ** g.b);
      const lineNo = parseInt(lb, 2), tagV = parseInt(tb, 2), off = parseInt(ob, 2);
      return {
        q: `${cfgText(g)} The cache is **direct mapped**. Find the number of bits in the tag, line and offset fields, and the cache line and tag for the address **${hex(addr, g.a)} H** (a ${g.a}-bit address).`,
        fields: [intField('Tag bits', tag, { small: true }), intField('Line bits', line, { small: true }), intField('Offset (word) bits', g.b, { small: true }), intField(`Line no. of ${hex(addr, g.a)} H (decimal)`, lineNo), intField('Tag value (decimal)', tagV)],
        sol: `**Address format**
${code([...givenLines(g), `Line field = log2(${g.lines}) = ${line} bits`, `Tag = ${g.a} − ${line} − ${g.b} = ${tag} bits`, '', `| Tag ${tag} | Line ${line} | Offset ${g.b} |`].join('\n'))}
**Where ${hex(addr, g.a)} H goes:** write it as ${g.a} bits and cut it ${tag} | ${line} | ${g.b}:
${code(`${hex(addr, g.a)} H = ${bits}\n      = ${tb} | ${lb} | ${ob}\ntag = ${tagV}, line = ${lineNo}, offset = ${off}`)}
Check: block number = tag and line together = ⌊address / block size⌋ = ${block}; ${block} mod ${g.lines} = **${lineNo}** ✓ and ⌊${block} / ${g.lines}⌋ = ${tagV} = tag ✓.`,
        dg: [{ type: 'bits', fields: [field(tag, `Tag ${tag}`, tb.length <= 12 ? tb : '', 0), field(line, `Line ${line}`, lb.length <= 12 ? lb : '', 1), field(g.b, `Offset ${g.b}`, ob, 2)], caption: `Direct-mapped split of the ${g.a}-bit address` }],
      };
    },
  });

  // ---------- 2. k-way set associative ----------
  K.add('u4-setassoc', {
    unit: 4, sec: 'Cache mapping', title: 'k-way set associative: sets, tag / set / offset, set of an address',
    gen: () => {
      let g, k;
      do { g = cacheCfg(4); k = pick([2, 4, 8, 16]); } while (g.lines / k < 2);
      const sets = g.lines / k, s = lg(sets), tag = g.a - s - g.b;
      const addr = rnd(1, 2 ** g.a - 1);
      const bits = bin(addr, g.a);
      const [tb, sb, ob] = groups(bits, [tag, s, g.b]);
      const block = Math.floor(addr / 2 ** g.b);
      const setNo = parseInt(sb, 2);
      return {
        q: `${cfgText(g)} The cache is **${k}-way set associative**. Find the number of sets, the tag / set / offset field widths, and the set to which address **${hex(addr, g.a)} H** maps.`,
        fields: [intField('Number of sets', sets), intField('Tag bits', tag, { small: true }), intField('Set bits', s, { small: true }), intField('Offset bits', g.b, { small: true }), intField(`Set no. of ${hex(addr, g.a)} H`, setNo)],
        sol: `**Address format**
${code([...givenLines(g), `Sets = lines / k = ${g.lines} / ${k} = ${sets} → set field = log2(${sets}) = ${s} bits`, `Tag = ${g.a} − ${s} − ${g.b} = ${tag} bits`, '', `| Tag ${tag} | Set ${s} | Offset ${g.b} |`].join('\n'))}
**Where ${hex(addr, g.a)} H goes:**
${code(`${hex(addr, g.a)} H = ${bits}\n      = ${tb} | ${sb} | ${ob}\ntag = ${parseInt(tb, 2)}, set = ${setNo}, offset = ${parseInt(ob, 2)}`)}
Check: block = ⌊address / ${2 ** g.b}⌋ = ${block}; ${block} mod ${sets} = **set ${setNo}** ✓. The block may sit in **any of the ${k} lines** of that set; on a miss with the set full a replacement policy (FIFO / LRU) picks the victim.`,
        dg: [{ type: 'bits', fields: [field(tag, `Tag ${tag}`, '', 0), field(s, `Set ${s}`, '', 1), field(g.b, `Offset ${g.b}`, '', 2)], caption: `${k}-way set-associative split of the ${g.a}-bit address` }],
      };
    },
  });

  // ---------- 3. all three formats (Numerical 1 / Question 9 style) ----------
  K.add('u4-formats', {
    unit: 4, sec: 'Cache mapping', title: 'Address format for direct, fully associative and k-way mapping',
    gen: () => {
      let g, k;
      do { g = cacheCfg(8); k = pick([2, 4, 8]); } while (g.lines / k < 2);
      const line = g.c - g.b, s = lg(g.lines / k);
      const blocks = 2 ** (g.a - g.b);
      const B = rnd(g.lines + 1, Math.min(blocks - 1, 5000));
      const ln = B % g.lines;
      return {
        q: `${cfgText(g)} Show the address format (tag, line/set, offset bits) for **direct**, **fully associative** and **${k}-way set associative** mapping. To which cache line (direct mapping) does main-memory **block ${B}** map?`,
        fields: [listField('Direct: tag, line, offset', [g.a - line - g.b, line, g.b], { ph: 'e.g. 5, 7, 4' }), listField('Fully assoc.: tag, offset', [g.a - g.b, g.b], { ph: 'e.g. 12, 4' }), listField(`${k}-way: tag, set, offset`, [g.a - s - g.b, s, g.b], { ph: 'e.g. 7, 5, 4' }), intField(`Line of block ${B}`, ln)],
        sol: code([...givenLines(g),
          '',
          `(a) Direct:      line = log2(${g.lines}) = ${line};  tag = ${g.a} − ${line} − ${g.b} = ${g.a - line - g.b}   → | ${g.a - line - g.b} | ${line} | ${g.b} |`,
          `(b) Fully assoc: tag = ${g.a} − ${g.b} = ${g.a - g.b}                         → | ${g.a - g.b} | ${g.b} |`,
          `(c) ${k}-way:      sets = ${g.lines}/${k} = ${g.lines / k}, set = ${s}; tag = ${g.a} − ${s} − ${g.b} = ${g.a - s - g.b} → | ${g.a - s - g.b} | ${s} | ${g.b} |`,
          '',
          `Block ${B} (direct): line = ${B} mod ${g.lines} = ${ln}   (tag = ⌊${B}/${g.lines}⌋ = ${Math.floor(B / g.lines)})`].join('\n')) +
          `\nCheck: every format adds up to ${g.a} bits; tag grows as the line/set field shrinks (fully associative has the biggest tag, so the most comparator hardware).`,
      };
    },
  });

  // ---------- 4. block → line / set (Numerical 3) ----------
  K.add('u4-blockmap', {
    unit: 4, sec: 'Cache mapping', title: 'Which line / set does a block (or word) map to?',
    gen: () => {
      const L = pick([4, 6, 8, 12, 16, 32, 64, 128]);
      const k = pick([2, 4].filter((x) => L % x === 0 && L / x >= 2));
      const sets = L / k;
      const byWord = Math.random() < 0.5;
      const bs = pick([4, 8, 16]);
      const blk = rnd(L + 1, 40 * L);
      const word = blk * bs + rnd(0, bs - 1);
      const fields = [];
      if (byWord) fields.push(intField('Block number', blk));
      fields.push(intField('Line (direct)', blk % L), intField(`Set (${k}-way)`, blk % sets));
      return {
        q: `A cache has **${L} lines**${byWord ? ` with a block size of **${bs} words**` : ''}. ${byWord ? `The CPU references **word ${word}**. Find its block number and the` : `Main-memory **block ${blk}** is referenced. Find the`} cache line it maps to under **direct mapping**, and the set it maps to under **${k}-way set associative** mapping.`,
        fields,
        sol: code([
          ...(byWord ? [`Block = ⌊word / block size⌋ = ⌊${word} / ${bs}⌋ = ${blk}   (offset ${word % bs} inside the block)`] : []),
          `Direct: line = block mod lines = ${blk} mod ${L} = ${blk % L}`,
          `${k}-way: sets = lines / k = ${L} / ${k} = ${sets}`,
          `        set = block mod sets = ${blk} mod ${sets} = ${blk % sets}  (any of the ${k} lines in set ${blk % sets})`,
        ].join('\n')) + `\nSpecial cases to remember: k = 1 is direct mapping; k = number of lines (one set) is fully associative, where the block may go in any line.`,
      };
    },
  });

  // ---------- 5. replacement trace: FIFO / LRU / direct ----------
  function simulate(refs, n, policy) {
    const lines = Array(n).fill(null), loaded = Array(n).fill(0), used = Array(n).fill(0);
    const cols = [], hm = [];
    refs.forEach((r, t) => {
      let i = policy === 'direct' ? r % n : lines.indexOf(r);
      let hit = policy === 'direct' ? lines[i] === r : i >= 0;
      if (hit) { used[i] = t; }
      else {
        if (policy !== 'direct') {
          i = lines.indexOf(null);
          if (i < 0) { const key = policy === 'FIFO' ? loaded : used; i = key.indexOf(Math.min(...key)); }
        }
        lines[i] = r; loaded[i] = t; used[i] = t;
      }
      cols.push(lines.slice()); hm.push(hit ? 'H' : 'M');
    });
    return { cols, hm };
  }
  K.add('u4-repl', {
    unit: 4, sec: 'Replacement policies', title: 'Hit / miss trace: FIFO, LRU or direct mapping',
    gen: () => {
      const policy = pick(['FIFO', 'LRU', 'FIFO', 'LRU', 'direct']);
      const n = policy === 'direct' ? pick([4, 4, 8]) : pick([3, 3, 4]);
      const len = rnd(10, 14);
      const pool = policy === 'direct' ? rnd(n + 2, 2 * n + 4) : rnd(n + 1, n + 3);
      let refs, res;
      do {
        refs = [];
        for (let i = 0; i < len; i++) refs.push(i > 1 && Math.random() < 0.35 ? refs[rnd(Math.max(0, i - 4), i - 1)] : rnd(0, pool - 1));
        res = simulate(refs, n, policy);
      } while (res.hm.filter((x) => x === 'H').length < 2 || res.hm.filter((x) => x === 'M').length < Math.min(n + 1, len - 3));
      const hits = res.hm.filter((x) => x === 'H').length;
      const other = policy === 'FIFO' ? simulate(refs, n, 'LRU') : policy === 'LRU' ? simulate(refs, n, 'FIFO') : null;
      const rowsLab = Array.from({ length: n }, (_, i) => `Line ${i}`);
      const cells = [...rowsLab.map((_, i) => res.cols.map((c) => (c[i] == null ? '' : String(c[i])))), res.hm];
      const what = policy === 'direct'
        ? `a **direct-mapped** cache of **${n} lines** (line = block mod ${n})`
        : `a **fully associative** cache of **${n} lines** using **${policy}** replacement (fill free lines from Line 0 first)`;
      return {
        q: `The cache is initially empty. For ${what}, trace the block reference string **${refs.join(', ')}**. Give the hit/miss sequence, the number of hits and the hit ratio.`,
        fields: [hmField('Hit/miss sequence', res.hm), intField('Hits', hits, { small: true }), numField('Hit ratio', hits / refs.length, 0.006, { small: true })],
        sol: `Rule: ${policy === 'direct' ? `each block can live only in line (block mod ${n}); a different block arriving for that line replaces it (no algorithm needed).` : policy === 'FIFO' ? 'on a miss with every line full, evict the block that was **brought in earliest** (a hit does not change its age).' : 'on a miss with every line full, evict the block **referenced longest ago** (every hit refreshes the block).'}

The table shows the cache after each reference:

${tableMd(['Ref', ...refs.map(String)], [...rowsLab.map((r, i) => [r, ...cells[i]]), ['H/M', ...res.hm.map((x) => `**${x}**`)]])}

Hits = **${hits}**, misses = ${refs.length - hits}, hit ratio = ${hits}/${refs.length} = **${fmtN(hits / refs.length, 3)}**.${other ? `\n\n(For comparison, ${policy === 'FIFO' ? 'LRU' : 'FIFO'} on the same string gives ${other.hm.filter((x) => x === 'H').length} hits.)` : ''}`,
        dg: [{ type: 'matrix', rows: [...rowsLab, 'H/M'], cols: refs.map(String), cells, hl: res.hm.map((x, j) => (x === 'H' ? [n, j] : null)).filter(Boolean), caption: `${policy === 'direct' ? 'Direct mapping' : policy} trace (H cells highlighted)` }],
      };
    },
  });

  // ---------- 6. hit ratio and average access time ----------
  K.add('u4-amat', {
    unit: 4, sec: 'Cache memory', title: 'Hit ratio and average memory access time',
    gen: () => {
      const Tc = pick([5, 10, 10, 15, 20, 25]);
      const Tm = pick([60, 80, 100, 120, 150, 200, 250]);
      const mode = pick(['seq', 'seq', 'par', 'need']);
      if (mode === 'need') {
        const h = pick([0.8, 0.85, 0.9, 0.92, 0.95, 0.96, 0.98]);
        const T = Tc + (1 - h) * Tm;
        return {
          q: `A cache has access time **Tc = ${Tc} ns** and main memory **Tm = ${Tm} ns**. On a miss the cache is checked first and then main memory is accessed. What hit ratio is needed so that the average access time is **${fmt(T)} ns**? What speed-up does that give over a system without cache?`,
          fields: [numField('Hit ratio h', h, 0.006), relField('Speed-up', Tm / T, 0.01)],
          sol: code(`Tavg = h·Tc + (1 − h)(Tc + Tm) = Tc + (1 − h)·Tm
${fmt(T)} = ${Tc} + (1 − h) × ${Tm}
1 − h = (${fmt(T)} − ${Tc}) / ${Tm} = ${fmtN((T - Tc) / Tm, 4)}
h = ${fmtN(h, 4)}

Speed-up = Tm / Tavg = ${Tm} / ${fmt(T)} = ${fmtN(Tm / T, 3)}`),
        };
      }
      const N = pick([500, 1000, 2000, 2500, 4000, 5000]);
      const hits = Math.round(N * (rnd(80, 99) / 100 + (Math.random() < 0.5 ? 0.005 : 0)));
      const h = hits / N;
      const T = mode === 'seq' ? h * Tc + (1 - h) * (Tc + Tm) : h * Tc + (1 - h) * Tm;
      return {
        q: `A program makes **${N}** memory references, of which **${hits}** are found in the cache. Cache access time **Tc = ${Tc} ns**, main memory access time **Tm = ${Tm} ns**. ${mode === 'seq' ? 'On a miss the cache is checked **first** and then main memory is accessed.' : 'On a miss the word is taken from main memory, and cache and main memory are accessed **simultaneously** (a miss costs only Tm).'} Find the hit ratio, the average access time and the speed-up over a system with no cache.`,
        fields: [numField('Hit ratio h', h, 0.0006, { ans: fmtN(h, 4) }), relField('Tavg (ns)', T, 0.005), relField('Speed-up', Tm / T, 0.01)],
        sol: code(`h = hits / references = ${hits} / ${N} = ${fmtN(h, 4)},  miss ratio = ${fmtN(1 - h, 4)}
${mode === 'seq'
    ? `Tavg = h·Tc + (1 − h)(Tc + Tm)
     = ${fmtN(h, 4)} × ${Tc} + ${fmtN(1 - h, 4)} × (${Tc} + ${Tm})
     = ${fmtN(h * Tc, 4)} + ${fmtN((1 - h) * (Tc + Tm), 4)} = ${fmtN(T, 4)} ns`
    : `Tavg = h·Tc + (1 − h)·Tm
     = ${fmtN(h, 4)} × ${Tc} + ${fmtN(1 - h, 4)} × ${Tm}
     = ${fmtN(h * Tc, 4)} + ${fmtN((1 - h) * Tm, 4)} = ${fmtN(T, 4)} ns`}
Without cache every access takes Tm = ${Tm} ns
Speed-up = ${Tm} / ${fmtN(T, 4)} = ${fmtN(Tm / T, 3)}`) + `\nState which model you use: the notes' model (cache checked first) adds Tc to every miss; the simultaneous model does not.`,
      };
    },
  });

  // ---------- 7. address lines and memory capacity ----------
  K.add('u4-addr', {
    unit: 4, sec: 'System bus', title: 'Address lines ↔ memory capacity',
    gen: () => {
      const mode = pick(['cap', 'lines', 'words']);
      if (mode === 'cap') {
        const n = rnd(10, 36);
        const unit = n >= 30 ? 'G' : n >= 20 ? 'M' : 'K';
        const v = 2 ** (n - { K: 10, M: 20, G: 30 }[unit]);
        return {
          q: `A processor has a **${n}-bit address bus** and byte-addressable memory. What is the maximum memory it can address? Give the answer in **${unit}B**.`,
          fields: [intField(`Capacity (${unit}B)`, v)],
          sol: code(`Locations = 2^n = 2^${n} = 2^${n - { K: 10, M: 20, G: 30 }[unit]} × 2^${{ K: 10, M: 20, G: 30 }[unit]} = ${v} ${unit}
Byte-addressable → ${v} ${unit}B`) + '\n(1 K = 2^10, 1 M = 2^20, 1 G = 2^30.) e.g. 16 lines → 64 KB (8085), 20 lines → 1 MB (8086), 32 lines → 4 GB.',
        };
      }
      if (mode === 'lines') {
        const n = rnd(11, 34);
        const unit = n >= 30 ? 'G' : n >= 20 ? 'M' : 'K';
        const e = { K: 10, M: 20, G: 30 }[unit];
        return {
          q: `How many address lines are required to address **${2 ** (n - e)} ${unit}B** of byte-addressable memory?`,
          fields: [intField('Address lines', n)],
          sol: code(`2^n = ${2 ** (n - e)} × ${unit === 'K' ? '1024' : unit === 'M' ? '1024 × 1024' : '1024³'} = 2^${n - e} × 2^${e} = 2^${n}
n = ${n} address lines`),
        };
      }
      const m = rnd(8, 24), w = pick([1, 4, 8, 16, 32]);
      return {
        q: `A memory is organised as **${size(m, 'W').replace(' words', '')} × ${w}** (${size(m, 'W')} of ${w} bit${w > 1 ? 's' : ''}). How many address lines and data lines does it need, and what is its capacity in bits?`,
        fields: [intField('Address lines', m), intField('Data lines', w), intField('Total bits (cells)', 2 ** m * w)],
        sol: code(`2^m words × n bits → m address lines, n data lines
${size(m, 'W')} = 2^${m} → ${m} address lines
word width ${w} → ${w} data lines
cells = 2^${m} × ${w} = ${2 ** m * w} bits`),
      };
    },
  });

  // ---------- 8. memory chips: organisation, building a larger memory ----------
  K.add('u4-chip', {
    unit: 4, sec: 'Memory subsystem', title: 'Memory chips: lines, square arrays, chips + decoder for a bigger memory',
    gen: () => {
      const mode = pick(['build', 'build', 'square']);
      if (mode === 'square') {
        const k = rnd(4, 12);
        return {
          q: `A **${size(2 * k, 'W').replace(' words', '')} × 1** memory chip is organised as a **square array** of cells. How many rows and columns does it have, and how many row-address and column-address bits?`,
          fields: [intField('Rows', 2 ** k), intField('Columns', 2 ** k), intField('Row-address bits', k, { small: true }), intField('Column-address bits', k, { small: true })],
          sol: code(`Cells = 2^${2 * k} = 2^${k} × 2^${k}
Rows = ${2 ** k}, columns = ${2 ** k}
Row decoder needs log2(${2 ** k}) = ${k} bits, column decoder ${k} bits (total ${2 * k} = all address bits)`) + '\nA square array keeps both decoders small: a 2^' + 2 * k + '-line single decoder would be huge.',
        };
      }
      const cm = rnd(8, 16), cw = pick([1, 4, 8]);
      const Mm = cm + rnd(1, 4), Mw = cw * pick([1, 2, 4].filter((x) => cw * x <= 32));
      const rows = 2 ** (Mm - cm), per = Mw / cw;
      const chips = rows * per;
      const chipName = `${size(cm, 'W').replace(' words', '')} × ${cw}`, memName = `${size(Mm, 'W').replace(' words', '')} × ${Mw}`;
      return {
        q: `A **${memName}** memory is to be built from **${chipName}** chips. Find the number of chips, the address lines of the whole memory, the address lines going to every chip, and the size of the decoder that drives the chip-select (CS) inputs.`,
        fields: [intField('Number of chips', chips), intField('Address lines (memory)', Mm, { small: true }), intField('Address lines per chip', cm, { small: true }), { label: 'Decoder', ans: `${Mm - cm}-to-${rows}`, ph: 'e.g. 2-to-4', check: (i) => { const n = K.nums(i).map(Math.abs); return n.length === 2 && n[0] === Mm - cm && n[1] === rows; } }],
        sol: code(`Chips = (${size(Mm, 'W').replace(' words', '')} / ${size(cm, 'W').replace(' words', '')}) × (${Mw} / ${cw}) = ${rows} × ${per} = ${chips}
  ${per} chip${per > 1 ? 's' : ''} side by side give the ${Mw}-bit word; ${rows} such rows give the ${size(Mm, 'W')}
Memory address lines = log2(2^${Mm}) = ${Mm}
Each chip: ${cm} lines (A${cm - 1}–A0, common to all chips)
Remaining ${Mm} − ${cm} = ${Mm - cm} high lines (A${Mm - 1}–A${cm}) → ${Mm - cm}-to-${rows} decoder; each output drives CS of one row of ${per} chip${per > 1 ? 's' : ''}`),
        dg: [{ type: 'bits', fields: [field(Mm - cm, `Decoder ${Mm - cm}`, 'row select (CS)', 0), field(cm, `Chip address ${cm}`, 'to every chip', 1)], caption: `Splitting the ${Mm}-bit address` }],
      };
    },
  });
})();
