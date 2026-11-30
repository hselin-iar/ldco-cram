/* Lab drills for Unit 5: Pipelining & parallel architectures */
(function () {
  const K = window.LABKIT;
  const { rnd, pick, sample, nums, near, intField, numField, relField, selField, tableMd, code, fmt, fmtN } = K;

  const P5 = ['IF', 'ID', 'EX', 'MEM', 'WB'];
  const P6 = ['FI', 'DI', 'CO', 'FO', 'EI', 'WO'];
  const stagesFor = (k) => (k === 5 ? P5 : k === 6 ? P6 : Array.from({ length: k }, (_, i) => 'S' + (i + 1)));
  // a percentage typed as 97.09, 97.09 % or 0.9709 (fraction) is accepted
  const pctField = (label, pct, tol = 0.11) => ({
    label, ans: fmt(pct) + ' %', ph: '%',
    check: (i) => { const n = nums(i); if (!n.length) return false; return near(n[0], pct, tol) || (!/%/.test(i) && n[0] <= 1 && near(n[0] * 100, pct, tol)); },
  });
  // a pipeline chart (rows = instructions, columns = cycles)
  function chart(ncyc, rows, caption, hl = []) {
    return {
      type: 'matrix', rows: rows.map((r) => r[0]), cols: Array.from({ length: ncyc }, (_, i) => String(i + 1)),
      cells: rows.map(([, s, st]) => Array.from({ length: ncyc }, (_, c) => { const k = c + 1 - s; return k >= 0 && k < st.length ? st[k] : ''; })),
      hl, caption,
    };
  }
  const ns = (t) => (t >= 1000 ? `${fmt(t)} ns = ${fmtN(t / 1000, 4)} µs` : `${fmt(t)} ns`);

  // ---------------------------------------------------------------- 1. time, speed-up, efficiency, throughput
  K.add('u5-perf', {
    unit: 5, sec: 'Pipeline performance', title: 'Pipeline time, speed-up, efficiency, throughput',
    gen: () => {
      const k = rnd(3, 8);
      const n = pick([rnd(5, 20), rnd(21, 60), pick([50, 100, 200, 250, 500, 1000, 2000])]);
      const T = pick([1, 2, 2.5, 4, 5, 8, 10, 12, 15, 20, 25]);
      const etp = (k + n - 1) * T, etn = n * k * T, S = etn / etp, eff = (S / k) * 100, mips = (n / etp) * 1000;
      return {
        q: `${k === 8 ? 'An' : 'A'} **${k}-stage** pipeline has a clock period of **${T} ns**. For **${n} instructions** find the execution time with and without pipelining, the speed-up, the efficiency and the throughput (in MIPS).`,
        fields: [numField('ET pipelined (ns)', etp), numField('ET non-pipelined (ns)', etn), numField('Speed-up S', S), pctField('Efficiency (%)', eff), relField('Throughput (MIPS)', mips, 0.005)],
        sol: `Given k = ${k}, n = ${n}, Tp = ${T} ns.
${code(`ET_pipeline     = (k + n − 1) Tp = (${k} + ${n} − 1) × ${T} = ${k + n - 1} × ${T} = ${fmt(etp)} ns
ET_non-pipeline = n k Tp = ${n} × ${k} × ${T} = ${fmt(etn)} ns
S               = ${fmt(etn)} / ${fmt(etp)} = ${fmtN(S, 4)}          (Smax = k = ${k})
Efficiency      = S / k = ${fmtN(S, 4)} / ${k} = ${fmtN(S / k, 4)} = ${fmt(eff)} %
Throughput      = n / ET_p = ${n} / ${fmt(etp)} ns = ${fmtN(n / etp, 5)} instr/ns = ${fmt(mips)} MIPS`)}
(1 instruction/ns = 10⁹ instructions/s = 1000 MIPS.) ${n < 4 * k ? 'Efficiency is low because n is small compared with k: the fill time (k − 1 cycles) is a big share.' : 'With n large compared with k the speed-up approaches k.'}`,
      };
    },
  });

  // ---------------------------------------------------------------- 2. unequal stage delays
  K.add('u5-unequal', {
    unit: 5, sec: 'Pipeline performance', title: 'Unequal stage delays with latch delay',
    gen: () => {
      const k = rnd(3, 6);
      let d;
      do d = Array.from({ length: k }, () => 5 * rnd(4, 20)); while (new Set(d).size < 2);
      const latch = pick([2, 5, 5, 10, 10]);
      const n = pick([100, 200, 250, 500, 1000, 2000, rnd(20, 99)]);
      const Tp = Math.max(...d) + latch, sum = d.reduce((a, b) => a + b, 0);
      const etp = (k + n - 1) * Tp, etn = n * sum, S = etn / etp;
      return {
        q: `${k === 8 ? 'An' : 'A'} **${k}-stage** pipeline has stage delays of **${d.join(', ')} ns** and a latch delay of **${latch} ns**. Find the clock period, the time to execute **${n} instructions** with and without pipelining, and the speed-up.`,
        fields: [intField('Clock period Tp (ns)', Tp), numField('ET pipelined (ns)', etp), numField('ET non-pipelined (ns)', etn), numField('Speed-up S', S)],
        sol: `${code(`Tp = max stage delay + latch delay = ${Math.max(...d)} + ${latch} = ${Tp} ns
Pipelined:     ET = (k + n − 1) Tp = (${k} + ${n} − 1) × ${Tp} = ${k + n - 1} × ${Tp} = ${ns(etp)}
Non-pipelined: per instruction = ${d.join(' + ')} = ${sum} ns   (no latches)
               ET = ${n} × ${sum} = ${ns(etn)}
Speed-up:      S = ${fmt(etn)} / ${fmt(etp)} = ${fmtN(S, 4)}`)}
S is less than k = ${k} because the clock is set by the slowest stage (${Math.max(...d)} ns) and every stage pays the ${latch} ns latch delay.`,
      };
    },
  });

  // ---------------------------------------------------------------- 3. instructions needed for a speed-up
  K.add('u5-ninstr', {
    unit: 5, sec: 'Pipeline performance', title: 'Instructions needed for a target speed-up',
    gen: () => {
      let k, S, nx;
      do {
        k = rnd(3, 9);
        S = +(k - pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2, 2.5])).toFixed(2);
        nx = (S * (k - 1)) / (k - S);
      } while (S <= 1.2 || nx > 5000 || nx < 3);
      const exact = Math.abs(nx - Math.round(nx)) < 1e-6;
      const n = exact ? Math.round(nx) : Math.ceil(nx - 1e-9);
      const Sn = (n * k) / (k + n - 1), eff = (n / (k + n - 1)) * 100;
      return {
        q: exact
          ? `How many instructions must be executed on ${k === 8 ? 'an' : 'a'} **${k}-stage** pipeline to obtain a speed-up of **${S}**? Also give the efficiency at that point.`
          : `What is the **minimum** number of instructions that must be executed on ${k === 8 ? 'an' : 'a'} **${k}-stage** pipeline so that the speed-up is **at least ${S}**? Also give the efficiency for that number of instructions.`,
        fields: [intField('Instructions n', n), pctField('Efficiency (%)', eff)],
        sol: `${code(`S = n k / (k + n − 1)
${S} = ${k}n / (n + ${k - 1})
${S}n + ${fmtN(S * (k - 1), 4)} = ${k}n
${fmtN(k - S, 4)}n = ${fmtN(S * (k - 1), 4)}
n = ${fmtN(S * (k - 1), 4)} / ${fmtN(k - S, 4)} = ${fmtN(nx, 4)}${exact ? '' : `  → round up: n = ${n}`}`)}
General form: n = S(k − 1) / (k − S).
Check: S = ${n} × ${k} / (${k} + ${n} − 1) = ${n * k} / ${k + n - 1} = ${fmtN(Sn, 4)}${exact ? ' ✓' : ` ≥ ${S} ✓ (n = ${n - 1} gives ${fmtN(((n - 1) * k) / (k + n - 2), 4)}, too small)`}
Efficiency = S / k = n / (k + n − 1) = ${n} / ${k + n - 1} = ${fmt(eff)} %`,
      };
    },
  });

  // ---------------------------------------------------------------- 4. timing-diagram completion with a stall
  K.add('u5-cycle', {
    unit: 5, sec: 'Pipeline timing diagrams', title: 'Timing diagram: completion cycles with stalls',
    gen: () => {
      const k = pick([4, 5, 5, 6, 6]);
      const n = rnd(4, 8);
      const st = stagesFor(k);
      const stall = Math.random() < 0.8;
      const j = stall ? rnd(2, n) : n + 1, s = stall ? rnd(1, 3) : 0;
      const m = Math.random() < 0.6 && stall ? rnd(j, n) : rnd(2, n);
      const done = (i) => k + i - 1 + (i >= j ? s : 0);
      const total = k + n - 1 + s;
      const rows = [];
      const hl = [];
      for (let i = 1; i <= n; i++) {
        if (i === j) { rows.push(['I' + i, i, [st[0], ...Array(s).fill('–'), ...st.slice(1)]]); for (let b = 0; b < s; b++) hl.push([i - 1, i + b]); }
        else rows.push(['I' + i, i + (i > j ? s : 0), st]);
      }
      const name = k === 5 ? '5-stage (IF, ID, EX, MEM, WB)' : k === 6 ? '6-stage (FI, DI, CO, FO, EI, WO)' : `${k}-stage (S1 ... S${k})`;
      return {
        q: `A **${name}** pipeline, one clock cycle per stage, executes **I1 ... I${n}** in order. ${stall ? `**I${j}** depends on I${j - 1} and is stalled for **${s} cycle${s > 1 ? 's' : ''}** after its first stage (all later instructions are delayed with it).` : 'There are no hazards.'} In which cycle does **I${m}** complete, and how many cycles does the whole sequence take?`,
        fields: [intField(`Cycle in which I${m} completes`, done(m)), intField('Total cycles', total), numField('Speed-up over non-pipelined', (n * k) / total)],
        sol: `Without stalls Ii enters stage 1 in cycle i and leaves the last stage in cycle **k + i − 1**. ${stall ? `The ${s} bubble${s > 1 ? 's' : ''} in I${j} push I${j} and every later instruction ${s} cycle${s > 1 ? 's' : ''} later.` : ''}
${code(`I${m} completes in  ${k} + ${m} − 1${m >= j ? ` + ${s}` : ''} = ${done(m)}
Total cycles      = k + n − 1${s ? ' + stalls' : ''} = ${k} + ${n} − 1${s ? ` + ${s}` : ''} = ${total}
Non-pipelined     = n k = ${n} × ${k} = ${n * k} cycles
Speed-up          = ${n * k} / ${total} = ${fmtN((n * k) / total, 4)}`)}`,
        dg: [chart(total, rows, stall ? `Space–time diagram: bubbles (–) highlighted in I${j}` : 'Space–time diagram', hl)],
      };
    },
  });

  // ---------------------------------------------------------------- 5. branch penalty
  K.add('u5-branch', {
    unit: 5, sec: 'Pipeline hazards', title: 'Speed-up with taken-branch penalty',
    gen: () => {
      const k = pick([4, 5, 6, 6, 7, 8]);
      const st = stagesFor(k);
      const r = rnd(2, k - 1);
      const n = pick([rnd(20, 60), 100, 200, 500, rnd(61, 400)]);
      const b = Math.max(2, Math.round(n * pick([0.05, 0.08, 0.1, 0.15, 0.2])));
      const T = pick([1, 2, 5, 10, 20]);
      const pen = r - 1, ideal = k + n - 1, total = ideal + b * pen, S = (n * k) / total;
      return {
        q: `${k === 8 ? 'An' : 'A'} **${k}-stage** pipeline${k === 5 || k === 6 ? ` (${st.join(', ')})` : ''} with clock period **${T} ns** executes **${n} instructions**, of which **${b} are taken branches**. A branch is resolved at the end of stage **${st[r - 1]}** (stage ${r}); the instructions fetched behind a taken branch are flushed. Find the branch penalty per taken branch, the total execution time and the speed-up over a non-pipelined processor.`,
        fields: [intField('Penalty per taken branch (cycles)', pen), intField('Total cycles', total), numField('Total time (ns)', total * T), numField('Speed-up', S)],
        sol: `A branch resolved in stage ${r} has had ${r - 1} more instruction${r > 2 ? 's' : ''} fetched behind it (one per cycle); these are flushed, so **penalty = r − 1 = ${pen} cycle${pen > 1 ? 's' : ''}**.
${code(`Ideal cycles   = k + n − 1 = ${k} + ${n} − 1 = ${ideal}
Penalty cycles = ${b} × ${pen} = ${b * pen}
Total cycles   = ${ideal} + ${b * pen} = ${total}   → ${total} × ${T} = ${ns(total * T)}
Non-pipelined  = n k Tp = ${n} × ${k} × ${T} = ${ns(n * k * T)}
Speed-up       = n k / total cycles = ${n * k} / ${total} = ${fmtN(S, 4)}   (without branches: ${n * k} / ${ideal} = ${fmtN((n * k) / ideal, 4)})`)}`,
      };
    },
  });

  // ---------------------------------------------------------------- 6. data-hazard classification
  const OPS = [['+', 'ADD'], ['−', 'SUB'], ['×', 'MUL'], ['AND', 'AND'], ['OR', 'OR']];
  function depTypes(I, J) {
    const t = [];
    if (J.src.includes(I.dst)) t.push('RAW');
    if (I.src.includes(J.dst)) t.push('WAR');
    if (I.dst === J.dst) t.push('WAW');
    return t;
  }
  K.add('u5-dep', {
    unit: 5, sec: 'Pipeline hazards', title: 'Classify data hazards (RAW / WAR / WAW)',
    gen: () => {
      let ins, pairs;
      for (;;) {
        ins = Array.from({ length: 3 }, () => { const r = sample([1, 2, 3, 4, 5, 6], 3); return { dst: 'R' + r[0], src: ['R' + r[1], 'R' + r[2]], op: pick(OPS)[0] }; });
        pairs = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => ({ a, b, t: depTypes(ins[a], ins[b]) }));
        if (pairs.some((p) => p.t.length > 1)) continue;
        // (I1, I3) must not be masked by I2 writing the same register in between
        const shared = [ins[0].dst, ...ins[0].src].filter((x) => [ins[2].dst, ...ins[2].src].includes(x));
        if (shared.includes(ins[1].dst)) continue;
        const kinds = new Set(pairs.flatMap((p) => p.t));
        if (pairs.filter((p) => p.t.length).length >= 2 && kinds.size >= 2) break;
      }
      const show = (x, i) => `I${i + 1}: ${x.dst} ← ${x.src[0]} ${x.op} ${x.src[1]}`;
      const ans = (p) => p.t[0] || 'None';
      const why = (p) => {
        const I = ins[p.a], J = ins[p.b];
        if (!p.t.length) return 'no common register in a dangerous order';
        if (p.t[0] === 'RAW') return `I${p.a + 1} writes ${I.dst}, I${p.b + 1} reads it (true dependency)`;
        if (p.t[0] === 'WAR') return `I${p.a + 1} reads ${J.dst}, I${p.b + 1} writes it (anti-dependency)`;
        return `both write ${I.dst} (output dependency)`;
      };
      return {
        q: `Classify the data dependence for each pair of instructions (I before J): ${ins.map((x, i) => '`' + show(x, i) + '`').join(' ; ')}`,
        fields: pairs.map((p) => selField(`(I${p.a + 1}, I${p.b + 1})`, ['RAW', 'WAR', 'WAW', 'None'], ans(p))),
        sol: `For earlier I and later J compare: J’s sources with I’s destination → **RAW**; J’s destination with I’s sources → **WAR**; both destinations → **WAW**.
${tableMd(['Pair', 'Type', 'Reason'], pairs.map((p) => [`(I${p.a + 1}, I${p.b + 1})`, `**${ans(p)}**`, why(p)]))}
${code(ins.map((x, i) => `${show(x, i)}      writes ${x.dst}, reads ${x.src.join(', ')}`).join('\n'))}`,
      };
    },
  });

  // ---------------------------------------------------------------- 7. Flynn classification
  const FLYNN = [
    ['A conventional single-core PC executing one program instruction by instruction (von Neumann machine)', 'SISD', 'one instruction stream, one data stream: a sequential uniprocessor'],
    ['An 8085-microprocessor trainer kit with one CPU and one memory', 'SISD', 'single CPU: one IS operating on one DS'],
    ['An old single-CPU minicomputer with one control unit and one ALU working on one data item at a time', 'SISD', 'one CU, one PU, one data stream'],
    ['A vector processor that adds two 64-element arrays with a single vector-add instruction', 'SIMD', 'one instruction applied to many data elements at once'],
    ['An array processor in which one control unit broadcasts each instruction to 256 processing elements, each with its own local memory', 'SIMD', 'one broadcast instruction stream, many data streams'],
    ['GPU shader units that all execute the same instruction on different pixels in lock-step', 'SIMD', 'same instruction, different data (data-parallel)'],
    ['A CPU’s AVX instruction that multiplies 8 pairs of floating-point numbers at once', 'SIMD', 'one instruction, eight data items'],
    ['Three flight-control computers run different algorithms on the same sensor data stream and vote on the result', 'MISD', 'different instruction streams, one data stream (fault tolerance)'],
    ['Several processors apply different filters simultaneously to the same incoming signal stream', 'MISD', 'many instruction streams on a single data stream'],
    ['Redundant processors each run a different program on the same input data to detect errors', 'MISD', 'different instructions, same data: the rare MISD case'],
    ['A server with 4 identical processors sharing one main memory over a common bus, under one OS', 'MIMD', 'SMP: each processor has its own IS and DS (shared-memory MIMD)'],
    ['A quad-core Intel Core i7 running a browser, a compiler and a music player at the same time', 'MIMD', 'multicore: independent instruction and data streams per core'],
    ['A Beowulf cluster of 64 PCs connected by Ethernet, each running its own OS and exchanging messages', 'MIMD', 'cluster: distributed-memory (loosely coupled) MIMD'],
    ['A NUMA machine whose memory access time depends on which memory region a processor accesses', 'MIMD', 'NUMA is a shared-memory MIMD sub-type'],
    ['An AMD Opteron 4-core chip where each core runs a different thread on different data', 'MIMD', 'multicore: many IS, many DS'],
  ];
  K.add('u5-flynn', {
    unit: 5, sec: 'Parallel architectures', title: 'Flynn classification of machines',
    gen: () => {
      let picks;
      do picks = sample(FLYNN, 3); while (new Set(picks.map((p) => p[1])).size < 2);
      return {
        q: `Classify each machine by **Flynn’s taxonomy**: ${picks.map((p, i) => `**(${i + 1})** ${p[0]}.`).join(' ')}`,
        fields: picks.map((p, i) => selField(`Machine ${i + 1}`, ['SISD', 'SIMD', 'MISD', 'MIMD'], p[1])),
        sol: `Count the **instruction streams** (one / many) and **data streams** (one / many).
${tableMd(['Machine', 'Class', 'Why'], picks.map((p, i) => [String(i + 1), `**${p[1]}**`, p[2]]))}
${code(`            One IS    Many IS
One DS      SISD      MISD
Many DS     SIMD      MIMD`)}`,
      };
    },
  });
})();
