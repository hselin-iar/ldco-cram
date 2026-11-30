/* Unit 5: Multiprocessor (Pipelining & Parallel Processor Architectures). Source: Unit_5_Multiprocessor.pdf */
window.CRAM = window.CRAM || [];
(function () {
  // ---- figure helpers (local to this file) ----
  const P6 = ['FI', 'DI', 'CO', 'FO', 'EI', 'WO'];
  const P5 = ['IF', 'ID', 'EX', 'MEM', 'WB'];
  // Pipeline space-time chart: rows = [label, first cycle (1-based), [stage per cycle]]; hl = [[rowIndex, cycle]]
  function gantt(ncyc, rows, caption, hl = []) {
    return {
      type: 'matrix',
      rows: rows.map((r) => r[0]),
      cols: Array.from({ length: ncyc }, (_, i) => String(i + 1)),
      cells: rows.map(([, s, st]) => Array.from({ length: ncyc }, (_, c) => { const k = c + 1 - s; return k >= 0 && k < st.length ? st[k] : ''; })),
      hl: hl.map(([r, c]) => [r, c - 1]),
      caption,
    };
  }
  const box = (id, x, y, w, h, text, extra = {}) => ({ id, x, y, w, h, text, ...extra });
  const both = (a, b, label) => [{ from: a, to: b, label }, { from: b, to: a }];
  // Fig. 13: one multicore organization alternative ('a' dedicated L1, 'b' dedicated L2, 'c' shared L2, 'd' shared L3)
  function mcAlt(kind, caption) {
    const n = [box('chip', 10, 10, 330, kind === 'a' ? 92 : 132, '', { dim: true })];
    const e = [];
    [['c1', 25, 'CPU Core 1'], ['cn', 215, 'CPU Core n']].forEach(([id, x, t]) => {
      n.push(box(id, x, 20, 110, 28, t));
      n.push(box(id + 'd', x, 56, 52, 24, 'L1-D'), box(id + 'i', x + 58, 56, 52, 24, 'L1-I'));
      if (kind === 'b' || kind === 'd') n.push(box(id + 'l2', x, 88, 110, 24, 'L2 cache'));
    });
    n.push(box('dots', 140, 20, 70, 28, '. . .', { shape: 'text' }));
    if (kind === 'c') n.push(box('sh', 25, 92, 300, 28, 'Shared L2 cache', { hl: true }));
    if (kind === 'd') n.push(box('sh', 25, 118, 300, 20, 'Shared L3 cache', { hl: true }));
    const yb = kind === 'a' ? 116 : 156;
    if (kind === 'a') n.push(box('l2', 25, yb, 100, 26, 'L2 cache', { hl: true }), box('mm', 25, yb + 34, 100, 26, 'Main memory'), box('io', 215, yb + 16, 60, 26, 'I/O'));
    else n.push(box('mm', 25, yb, 100, 26, 'Main memory'), box('io', 215, yb, 60, 26, 'I/O'));
    if (kind === 'd') n[0].h = 140;
    return { type: 'blocks', w: 350, h: yb + (kind === 'a' ? 70 : 36), nodes: n, edges: e, caption };
  }
  // Fig. 14 / 15: four cores with dedicated L1-D/L1-I and L2, a shared bar, two blocks underneath
  function quad(cores, l2, bar, left, right, caption) {
    const n = [], e = [];
    cores.forEach((c, i) => {
      const x = 10 + i * 150;
      n.push(box('c' + i, x, 10, 136, 40, c), box('d' + i, x, 58, 64, 26, 'L1-D'), box('i' + i, x + 72, 58, 64, 26, 'L1-I'), box('l' + i, x, 92, 136, 34, l2));
    });
    n.push(box('bar', 10, 138, 586, 32, bar, { hl: true }), box('L', 60, 204, 200, 40, left), box('R', 350, 204, 200, 40, right));
    e.push(...both('bar.s-143', 'L.n'), ...both('bar.s147', 'R.n'));
    return { type: 'blocks', w: 610, h: 254, nodes: n, edges: e, caption };
  }

  window.CRAM.push({
    unit: 5,
    title: 'Multiprocessor: Pipelining & Parallel Architectures',
    cheat: [
      ['Machine instruction', 'Elements: opcode, source operand reference, result operand reference, next instruction reference; format = Mode | Opcode | Address'],
      ['Pipelining', 'Split instruction execution into k stages separated by latches; stages overlap like an assembly line'],
      ['6-stage pipeline', 'FI → DI → CO → FO → EI → WO (fetch, decode, calculate operand address, fetch operands, execute, write operand)'],
      ['5-stage RISC pipeline', 'IF → ID → EX → MEM → WB'],
      ['ET pipelined', '(k + n − 1) · Tp: k cycles for the first instruction, then one per cycle'],
      ['ET non-pipelined', 'n · k · Tp'],
      ['Speed-up', 'S = nk / (k + n − 1); n >> k ⇒ Smax = k'],
      ['Efficiency', 'η = S / k = n / (k + n − 1)'],
      ['Throughput', 'n / [(k + n − 1) · Tp]; 1 instruction/ns = 1000 MIPS'],
      ['Unequal stages', 'Tp = max stage delay + latch delay; non-pipelined time/instruction = Σ stage delays (no latches)'],
      ['Instructions for speed-up S', 'n = S(k − 1) / (k − S); e.g. k = 5, S = 4.5 ⇒ n = 36'],
      ['Branch penalty', 'Taken branch resolved in EI (stage 5 of 6) ⇒ 4 fetched instructions flushed, 4 cycles lost'],
      ['Hazard', 'Condition that stalls/flushes the pipeline or gives wrong output: structural, data, control'],
      ['Structural hazard', 'Two instructions need the same resource in the same cycle (single memory: IF vs Mem); fix: stall or duplicate (separate I/D caches)'],
      ['RAW', 'Read After Write, true/flow dependency: J reads a register before I writes it'],
      ['WAR', 'Write After Read, anti-dependency: J writes a register before I reads it'],
      ['WAW', 'Write After Write, output dependency: J writes before I; I’s value wrongly left'],
      ['Data hazard fixes', 'Forwarding/bypassing (ALU output → next EX input), code reordering, stalling (bubbles/NOPs)'],
      ['Control hazard', 'BRANCH/JMP/CALL: target known late, wrong instructions fetched; fix: branch prediction, stall, flush'],
      ['Flynn’s taxonomy', 'Instruction streams × data streams: SISD, SIMD, MISD, MIMD'],
      ['SIMD', 'One CU broadcasts the same instruction to many PUs, each on its own data: vector/array processors'],
      ['MISD', 'Different instructions on the same data stream; rare (fault tolerance)'],
      ['MIMD types', 'Shared memory (tightly coupled: SMP, NUMA) vs distributed memory (loosely coupled: clusters)'],
      ['SMP', 'Identical processors, one shared memory and bus (bus arbiter), one OS, uniform access time'],
      ['NUMA', 'Shared memory whose access time depends on which memory region is accessed'],
      ['Cluster', 'Whole computers (nodes) on a fast LAN acting as one resource; each node its own OS'],
      ['Cluster configs', '(a) standby server, no shared disk; (b) shared disk (RAID)'],
      ['Cluster types', 'High performance, load balancing (web hosting), high availability (redundant backup)'],
      ['Multicore', '≥ 2 cores on one chip; variables: no. of cores, cache levels, amount of shared cache'],
      ['Multicore alternatives', '(a) dedicated L1: ARM11 MPCore; (b) dedicated L2: AMD Opteron; (c) shared L2: Intel Core Duo; (d) shared L3: Intel Core i7'],
      ['Intel Core i7', '4 SMT cores (8 threads), 32 KB L1-D + 32 KB L1-I, 256 KB L2 each, 8 MB shared L3, on-chip DDR3 controller (3 ch), QPI'],
      ['AMD Opteron', 'Dedicated L1 + L2 per core, crossbar / system request interface, integrated DDR controller, HyperTransport'],
    ],
    checklist: [
      'Draw the space-time (timing) diagram whenever a pipeline is asked: rows = instructions, columns = clock cycles',
      'Write k, n and Tp first, then the formula, then substitute; give units (ns, µs, MIPS)',
      'For speed-up questions state Smax = k and why (n >> k ⇒ k + n − 1 ≈ n)',
      'Unequal stages: Tp = max stage delay + latch delay; non-pipelined uses the plain sum of stage delays',
      'For every hazard: definition, a small instruction example with a timing chart, then the remedy',
      'Data hazards: name all three (RAW, WAR, WAW) with the alternative names (true/flow, anti, output)',
      'Flynn: draw the 2×2 IS × DS table and a CU/PU/MU block diagram for each class',
      'Multicore / i7 / AMD: draw the cache hierarchy blocks and name the example processor for each alternative',
    ],
    topics: [
      // ------------------------------------------------------------------
      {
        id: 'u5-instr',
        title: '1. Elements of Machine Instructions',
        cards: [
          {
            id: 'u5-instr-elements', kind: 'list',
            q: 'What is a machine instruction? List the elements of a machine instruction and the fields of a basic instruction format.',
            a: `A **machine instruction** is a command written in the machine code of a computer that it can recognize and execute. Each instruction must contain the information the processor needs to execute it.

**Elements of a machine instruction**
1. **Operation code (Opcode)**: the operation to be performed (ADD, SUB, LOAD); a binary code.
2. **Source operand reference**: the input operand(s) of the operation.
3. **Result operand reference**: where the result is to be stored.
4. **Next instruction reference**: where to fetch the next instruction from (normally the next sequential instruction, given by the **PC**).

**Instruction fields** (groups of bits):
- **Mode field**: how the operand or its effective address is located (addressing mode).
- **Opcode field**: the operation, e.g. addition.
- **Address field**: the operand itself or its location (register or memory).`,
            keys: ['Opcode', 'source operand reference', 'result operand reference', 'next instruction reference', 'PC', 'Mode field', 'Address field'],
            tip: 'O-S-R-N: Opcode, Source, Result, Next.',
            dg: [{ type: 'bits', fields: [{ w: 6, text: 'Mode', c: 1 }, { w: 8, text: 'Opcode', c: 2 }, { w: 22, text: 'Operand / Address of operand', c: 3 }], caption: 'Fig 5.1: Basic instruction format' }],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u5-pipe',
        title: '2. Introduction to Pipelining',
        cards: [
          {
            id: 'u5-pipe-def', kind: 'def',
            q: 'Define pipelining. Explain it with the assembly-line analogy and a 3-stage example.',
            a: `**Pipelining** is a technique that improves processor performance by executing **multiple instructions simultaneously**: instruction execution is broken into several **stages**, each completing a part of the instruction, and the stages **overlap** so that different instructions are at different stages in the same clock cycle.

**Assembly-line analogy**: in a car factory, while one car is painted the next gets its engine and a third is welded. No single car is built faster, but a finished car leaves the line at every step. Likewise, while one instruction **executes**, the next is **decoded** and the one after it is **fetched**.

3-stage example (Fetch, Decode, Execute), 3 instructions:
- Without pipelining: 3 × 3 = **9 cycles**.
- With pipelining: **5 cycles** (k + n − 1 = 3 + 3 − 1).

Pipelining raises **throughput** (instructions completed per unit time), not the time of one instruction.`,
            keys: ['multiple instructions simultaneously', 'stages', 'overlap', 'Assembly-line analogy', '9 cycles', '5 cycles', 'throughput'],
            tip: 'One car is not built faster; a car comes out every step.',
            dg: [
              gantt(5, [['I1', 1, ['Fetch', 'Decode', 'Execute']], ['I2', 2, ['Fetch', 'Decode', 'Execute']], ['I3', 3, ['Fetch', 'Decode', 'Execute']]], 'Fig 5.2: 3-stage overlap: 3 instructions in 5 cycles'),
            ],
          },
          {
            id: 'u5-pipe-vs-seq', kind: 'compare',
            q: 'Compare non-pipelined (sequential) and pipelined execution of instructions, with timing charts.',
            a: `| | Non-pipelined | Pipelined |
|---|---|---|
| Execution | one instruction finishes **all k stages** before the next starts | a new instruction **enters every cycle**; stages overlap |
| Time for n instructions | **n · k · Tp** | **(k + n − 1) · Tp** |
| 3 instructions, 3 stages | 9 cycles | 5 cycles |
| Hardware | one unit does all steps | separate stage hardware + **buffer registers (latches)** |
| Latency of one instruction | k · Tp | k · Tp + latch delays (slightly more) |
| Throughput | 1 per k cycles | up to **1 per cycle** |
| Problems | none from overlap | **hazards** (structural, data, control) |`,
            keys: ['all k stages', 'enters every cycle', 'n · k · Tp', '(k + n − 1) · Tp', 'latches', '1 per cycle', 'hazards'],
            dg: [{
              type: 'row', arrow: 'vs', caption: 'Fig 5.3: Same 3 instructions: sequential (9 cycles) vs pipelined (5 cycles)',
              items: [
                gantt(9, [['I1', 1, ['F', 'D', 'E']], ['I2', 4, ['F', 'D', 'E']], ['I3', 7, ['F', 'D', 'E']]], 'Non-pipelined'),
                gantt(5, [['I1', 1, ['F', 'D', 'E']], ['I2', 2, ['F', 'D', 'E']], ['I3', 3, ['F', 'D', 'E']]], 'Pipelined'),
              ],
            }],
          },
          {
            id: 'u5-pipe-6stage', kind: 'table',
            q: 'Explain the pipeline architecture (pipeline strategy): the six stages FI, DI, CO, FO, EI, WO.',
            a: `Each step of instruction processing is made a separate **pipeline stage** with its own hardware; stages are separated by **buffer registers (latches)** so every stage can work on a different instruction in the same clock cycle.

| No. | Stage | Abbr. | Work done |
|---|---|---|---|
| 1 | **Fetch instruction** | FI | Read the next expected instruction from memory into a buffer |
| 2 | **Decode instruction** | DI | Determine the opcode and the operand specifiers |
| 3 | **Calculate operands** | CO | Calculate the effective address of each source operand |
| 4 | **Fetch operands** | FO | Fetch each operand from memory (register operands need not be fetched) |
| 5 | **Execute instruction** | EI | Perform the indicated operation |
| 6 | **Write operand** | WO | Store the result in memory/register |`,
            keys: ['buffer registers (latches)', 'Fetch instruction', 'Decode instruction', 'Calculate operands', 'Fetch operands', 'Execute instruction', 'Write operand'],
            tip: 'FI DI CO FO EI WO: "Fi-Di-Co-Fo-Ei-Wo".',
            dg: [{
              type: 'blocks', w: 730, h: 70, caption: 'Fig 5.4: Six-stage instruction pipeline; latches (shaded) hold each stage’s result for the next',
              nodes: P6.flatMap((s, i) => {
                const x = 6 + i * 124, sub = ['fetch', 'decode', 'calc. EA', 'get opnds', 'execute', 'write'][i];
                const out = [box(s, x, 10, 90, 50, s, { sub })];
                if (i < 5) out.push(box('L' + i, x + 103, 14, 8, 42, '', { dim: true }));
                return out;
              }),
              edges: P6.slice(0, 5).flatMap((s, i) => [{ from: s + '.e', to: 'L' + i + '.w' }, { from: 'L' + i + '.e', to: P6[i + 1] + '.w' }]),
            }],
          },
          {
            id: 'u5-pipe-timing', kind: 'trace',
            q: 'Draw the timing (space–time) diagram of a 6-stage instruction pipeline executing 9 instructions. How many cycles are needed with and without pipelining?',
            a: `Stages FI, DI, CO, FO, EI, WO, one clock cycle each; a new instruction enters every cycle (diagram below).

- I1 completes after **k = 6 cycles**: the **pipeline fill time**.
- After that **one instruction completes every cycle**: I2 in cycle 7, ..., I9 in cycle 14.
- Pipelined: **k + n − 1 = 6 + 9 − 1 = 14 cycles**.
- Non-pipelined: **n × k = 9 × 6 = 54 cycles**.
- Speed-up = 54 / 14 = **3.857**.

Rule for any chart: instruction Ii enters FI in cycle i and leaves WO in cycle **k + i − 1**.`,
            keys: ['k = 6 cycles', 'pipeline fill time', 'one instruction completes every cycle', '14 cycles', '54 cycles', '3.857', 'k + i − 1'],
            viz: 'pipe', drill: 'u5-cycle',
            dg: [gantt(14, Array.from({ length: 9 }, (_, i) => ['I' + (i + 1), i + 1, P6]), 'Fig 5.5: Space–time diagram, 6-stage pipeline, 9 instructions = 14 cycles')],
          },
          {
            id: 'u5-pipe-branch', kind: 'trace',
            q: 'Draw the timing diagram of the 6-stage pipeline when instruction I3 is a conditional branch to I15 that is taken. What is the branch penalty?',
            a: `- I3 is a **conditional branch** to I15; the pipeline only knows the branch is taken when I3 is **executed (EI) in cycle 7**.
- Meanwhile it has fetched **I4, I5, I6 and I7** in sequence. They are useless and are **flushed** (highlighted in the chart).
- **I15 is fetched in cycle 8** and completes in cycle 13; I16 completes in cycle 14.
- I3 completes in cycle 8, the next completion is I15 in cycle 13, so **no instruction completes in cycles 9 to 12**: the **branch penalty = 4 cycles**.
- Only **5 useful instructions** (I1, I2, I3, I15, I16) complete in 14 cycles instead of 9.

General rule: if a taken branch is resolved in stage r, the r − 1 instructions fetched behind it are flushed, so the penalty is **r − 1 cycles** (EI is stage 5 ⇒ 4).`,
            keys: ['conditional branch', 'executed (EI) in cycle 7', 'I4, I5, I6 and I7', 'flushed', 'I15 is fetched in cycle 8', 'branch penalty = 4 cycles', '5 useful instructions'],
            drill: 'u5-branch',
            dg: [gantt(14, [
              ['I1', 1, P6], ['I2', 2, P6], ['I3 (branch)', 3, P6],
              ['I4', 4, ['FI', 'DI', 'CO', 'FO']], ['I5', 5, ['FI', 'DI', 'CO']], ['I6', 6, ['FI', 'DI']], ['I7', 7, ['FI']],
              ['I15', 8, P6], ['I16', 9, P6],
            ], 'Fig 5.6: Taken branch at I3: highlighted work of I4–I7 is flushed; no completion in cycles 9–12',
            [[3, 4], [3, 5], [3, 6], [3, 7], [4, 5], [4, 6], [4, 7], [5, 6], [5, 7], [6, 7]])],
          },
          {
            id: 'u5-pipe-risc', kind: 'concept',
            q: 'Explain the 5-stage CPU (RISC) instruction pipeline with its timing diagram.',
            a: `A typical CPU instruction pipeline has 5 stages:
1. **IF – Instruction Fetch**: fetch the instruction from memory (address in PC); PC is incremented.
2. **ID – Instruction Decode**: decode the instruction and **read the source registers**.
3. **EX – Execute**: ALU operation or **effective-address calculation**.
4. **MEM – Memory access**: load data from / store data to memory.
5. **WB – Write Back**: write the result into the **destination register**.

5 instructions complete in **5 + 5 − 1 = 9 cycles** (instead of 25 without pipelining).

Relation to the 6-stage pipeline: IF ≈ FI, ID ≈ DI, EX does CO + EI, MEM ≈ FO/memory part of WO, WB ≈ WO to a register.`,
            keys: ['Instruction Fetch', 'Instruction Decode', 'read the source registers', 'Execute', 'Memory access', 'Write Back', '5 + 5 − 1 = 9 cycles'],
            drill: 'u5-cycle',
            dg: [gantt(9, Array.from({ length: 5 }, (_, i) => ['I' + (i + 1), i + 1, P5]), 'Fig 5.7: 5-stage CPU pipeline: 5 instructions in 9 cycles')],
          },
          {
            id: 'u5-pipe-pyq1', kind: 'pyq',
            q: 'Define pipelining. Explain the six-stage instruction pipeline with a neat timing (space–time) diagram. [5]',
            a: `**Pipelining**: execution of an instruction is broken into **stages**; each stage has its own hardware and stages are separated by **latches**, so successive instructions **overlap** like an assembly line (one fetched while the previous is decoded and an earlier one executed).

**Six stages**
1. **FI**: fetch the next instruction into a buffer.
2. **DI**: decode opcode and operand specifiers.
3. **CO**: calculate the effective address of source operands.
4. **FO**: fetch operands from memory.
5. **EI**: execute the operation.
6. **WO**: write the result to memory/register.

**Timing diagram** (draw the 9 × 14 chart): instruction Ii occupies FI in cycle i and WO in cycle i + 5.
- First result after k = 6 cycles (**fill time**), then **one result per cycle**.
- 9 instructions: **k + n − 1 = 14 cycles** vs **n·k = 54** without pipelining; speed-up 3.86.

Assumptions: equal stage times, every instruction goes through all six stages, no hazards; branches and data dependences reduce the gain.`,
            keys: ['stages', 'latches', 'overlap', 'FI', 'DI', 'CO', 'FO', 'EI', 'WO', 'fill time', '14 cycles'],
            dg: [gantt(14, Array.from({ length: 9 }, (_, i) => ['I' + (i + 1), i + 1, P6]), 'Fig 5.5: 6-stage pipeline, 9 instructions in 14 cycles')],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u5-perf',
        title: '3. Pipeline Performance Analysis',
        cards: [
          {
            id: 'u5-perf-et', kind: 'formula',
            q: 'Derive the execution time of a k-stage pipelined processor and of a non-pipelined processor for n instructions.',
            a: `Let **k** = number of stages, **n** = number of instructions, **Tp** = clock period (time of one stage).

**(a) Pipelined**: the first instruction needs **k cycles** to come out of the pipeline; each of the remaining **(n − 1)** instructions completes one cycle later:
\`\`\`
ET_pipeline = k + (n − 1) = (k + n − 1) cycles = (k + n − 1) · Tp
\`\`\`
**(b) Non-pipelined**: every instruction needs all k stages one after another (k · Tp) and instructions do not overlap:
\`\`\`
ET_non-pipeline = n · k · Tp
\`\`\``,
            keys: ['k cycles', '(n − 1)', '(k + n − 1) · Tp', 'n · k · Tp', 'clock period'],
            drill: 'u5-perf',
            dg: [gantt(8, Array.from({ length: 5 }, (_, i) => ['I' + (i + 1), i + 1, ['S1', 'S2', 'S3', 'S4']]),
              'Fig 5.26: k = 4, n = 5: I1 needs k = 4 cycles, each of the other n − 1 = 4 finishes one cycle later ⇒ 8 cycles', [[0, 4], [1, 5], [2, 6], [3, 7], [4, 8]])],
          },
          {
            id: 'u5-perf-speedup', kind: 'formula',
            q: 'Derive the speed-up ratio of a k-stage pipeline and show that the maximum speed-up is k.',
            a: `**Speed-up S** = performance of pipelined / performance of non-pipelined = ET_non-pipeline / ET_pipeline:
\`\`\`
S = (n · k · Tp) / ((k + n − 1) · Tp) = n · k / (k + n − 1)
\`\`\`
When **n >> k**, k + n − 1 ≈ n, so S ≈ n·k / n = **k**. Hence **Smax = k** (number of stages).

How S approaches k (k = 4):
| n | 1 | 4 | 10 | 100 | 1000 | ∞ |
|---|---|---|---|---|---|---|
| S | 1 | 2.29 | 3.08 | 3.88 | 3.99 | 4 |

S never actually reaches k because of the **fill time** (k − 1 extra cycles) and, in practice, hazards and latch delays.`,
            keys: ['n · k / (k + n − 1)', 'n >> k', 'k + n − 1 ≈ n', 'Smax = k', 'fill time'],
            viz: 'pipe', drill: 'u5-perf',
          },
          {
            id: 'u5-perf-eff', kind: 'formula',
            q: 'Define efficiency and throughput of a pipeline and give their formulas.',
            a: `**Efficiency (η)** = given speed-up / maximum speed-up:
\`\`\`
η = S / Smax = S / k = n / (k + n − 1)
\`\`\`
It is the fraction of stage-slots doing useful work; it tends to 1 (100 %) as n grows.

**Throughput** = number of instructions / total time to complete them:
\`\`\`
Throughput = n / [(k + n − 1) · Tp]
\`\`\`
Units: instructions per ns; × 1000 gives **MIPS** (1 instruction/ns = 10⁹ per s = 1000 MIPS). For large n throughput → **1 / Tp**.`,
            keys: ['S / k', 'n / (k + n − 1)', 'n / [(k + n − 1) · Tp]', 'MIPS', '1 / Tp'],
            drill: 'u5-perf',
            dg: [{
              type: 'matrix', rows: ['S1', 'S2', 'S3', 'S4'], cols: ['1', '2', '3', '4', '5', '6', '7', '8'],
              cells: [0, 1, 2, 3].map((s) => Array.from({ length: 8 }, (_, c) => (c - s >= 0 && c - s < 5 ? 'I' + (c - s + 1) : ''))),
              hl: [0, 1, 2, 3].flatMap((s) => Array.from({ length: 8 }, (_, c) => c).filter((c) => c - s >= 0 && c - s < 5).map((c) => [s, c])),
              caption: 'Fig 5.27: Stage-occupancy view (k = 4, n = 5): busy slots = n·k = 20 of k(k + n − 1) = 32 ⇒ η = 20/32 = 5/8 = 62.5 %',
            }],
          },
          {
            id: 'u5-perf-unequal', kind: 'concept',
            q: 'How is the clock period of a pipeline chosen when the stage delays are unequal? How does this affect non-pipelined time and speed-up?',
            a: `- The clock must accommodate the **slowest stage**, and each stage adds the delay of its **latch / buffer register**:
\`\`\`
Tp = (maximum stage delay) + (latch delay)
\`\`\`
- A **non-pipelined** processor does **not need the latches**; its time per instruction is the **sum of all stage delays**.
- So with unequal stages the speed-up is **less than k**: faster stages idle while waiting for the slowest one, and every stage pays the latch delay.
- Design hint: balance the stages (split the slowest stage) to bring Tp down.`,
            keys: ['slowest stage', 'latch delay', 'maximum stage delay', 'not need the latches', 'sum of all stage delays', 'less than k'],
            drill: 'u5-unequal',
          },
          {
            id: 'u5-perf-pyq2', kind: 'pyq',
            q: 'Derive the expressions for speed-up, efficiency and throughput of a k-stage pipeline. Show that the maximum speed-up is k. [5]',
            a: `Let k = stages, n = instructions, Tp = clock period.

1. **Pipelined time**: first instruction needs k cycles; each of the other (n − 1) finishes one cycle later ⇒ **ET_p = (k + n − 1) Tp**.
2. **Non-pipelined time**: each instruction takes k·Tp, no overlap ⇒ **ET_np = n k Tp**.
3. **Speed-up**:
\`\`\`
S = ET_np / ET_p = n k Tp / ((k + n − 1) Tp) = n k / (k + n − 1)
\`\`\`
4. **Maximum**: for n >> k, k + n − 1 ≈ n ⇒ S → n k / n = **k**. So **Smax = k**.
5. **Efficiency**: η = S / Smax = **S / k = n / (k + n − 1)**.
6. **Throughput**: **n / [(k + n − 1) Tp]** instructions per unit time (→ 1/Tp for large n).

Example: k = 4, n = 100, Tp = 10 ns ⇒ S = 3.88, η = 97.1 %, throughput = 97.09 MIPS.`,
            keys: ['(k + n − 1) Tp', 'n k Tp', 'n k / (k + n − 1)', 'n >> k', 'Smax = k', 'S / k', 'n / [(k + n − 1) Tp]'],
            drill: 'u5-perf',
          },
          {
            id: 'u5-ex1', kind: 'numerical',
            q: 'Example 1: A 4-stage pipeline has a clock period of 10 ns. Find the time to execute 100 instructions with and without pipelining, the speed-up, efficiency and throughput.',
            a: `Given: **k = 4, n = 100, Tp = 10 ns**.
\`\`\`
ET_pipeline     = (k + n − 1) Tp = (4 + 100 − 1) × 10 = 103 × 10 = 1030 ns
ET_non-pipeline = n k Tp        = 100 × 4 × 10            = 4000 ns
Speed-up S      = 4000 / 1030                             = 3.88   (Smax = k = 4)
Efficiency      = S / k = 3.883 / 4                       = 0.971 = 97.1 %
Throughput      = n / ET_p = 100 / 1030 ns = 0.0971 instr/ns = 97.09 MIPS
\`\`\`
Answers: **1030 ns**, **4000 ns**, **S = 3.88**, **η = 97.1 %**, **97.09 MIPS**.`,
            keys: ['1030 ns', '4000 ns', '3.88', '97.1 %', '97.09 MIPS'],
            drill: 'u5-perf',
          },
          {
            id: 'u5-ex2', kind: 'numerical',
            q: 'Example 2: A 6-stage instruction pipeline (FI, DI, CO, FO, EI, WO) executes 9 instructions; each stage takes one clock cycle. Find the number of cycles with and without pipelining, the speed-up and efficiency.',
            a: `Given: **k = 6, n = 9** (refer to the 14-cycle timing diagram).
\`\`\`
Pipelined     = k + n − 1 = 6 + 9 − 1 = 14 cycles
Non-pipelined = n × k     = 9 × 6     = 54 cycles
S             = 54 / 14               = 3.857
Efficiency    = 3.857 / 6             = 0.643 = 64.3 %
\`\`\`
Efficiency is **low because n is small compared with k**: the fill time (5 extra cycles) is a large part of 14.
For n = 10000 and k = 5: S = 50000 / 10004 = **4.998 ≈ k**.`,
            keys: ['14 cycles', '54 cycles', '3.857', '64.3 %', 'n is small compared with k', '4.998'],
            drill: 'u5-perf',
            dg: [gantt(14, Array.from({ length: 9 }, (_, i) => ['I' + (i + 1), i + 1, P6]), 'Fig 5.5: 6-stage pipeline, 9 instructions: 14 cycles')],
          },
          {
            id: 'u5-ex3', kind: 'numerical',
            q: 'Example 3: A 4-stage pipeline has stage delays of 60, 50, 90 and 80 ns; the latch delay is 10 ns. Find (i) the pipeline clock period, (ii) the time to execute 1000 instructions pipelined and non-pipelined, (iii) the speed-up.',
            a: `**(i)** Tp = max stage delay + latch delay = 90 + 10 = **100 ns**

**(ii)**
\`\`\`
Pipelined:     ET = (k + n − 1) Tp = (4 + 1000 − 1) × 100 = 1003 × 100 = 100 300 ns = 100.3 µs
Non-pipelined: per instruction = 60 + 50 + 90 + 80 = 280 ns (no latches)
               ET = 1000 × 280 = 280 000 ns = 280 µs
\`\`\`
**(iii)** S = 280 000 / 100 300 = **2.79**

S is **less than k = 4** because the stages are unequal (the clock is set by the 90 ns stage) and every stage pays the 10 ns latch delay.`,
            keys: ['100 ns', '100.3 µs', '280 ns', '280 µs', '2.79', 'less than k = 4'],
            drill: 'u5-unequal',
            dg: [{
              type: 'blocks', w: 590, h: 74, caption: 'Fig 5.8: Unequal stages: the clock is set by the slowest stage (90 ns) + latch (10 ns)',
              nodes: [['S1', '60 ns'], ['S2', '50 ns'], ['S3', '90 ns'], ['S4', '80 ns']].flatMap(([s, d], i) => {
                const x = 10 + i * 156, out = [box(s, x, 14, 96, 46, s, { sub: d, hl: s === 'S3' })];
                if (i < 3) out.push(box('L' + i, x + 121, 18, 10, 38, '', { dim: true }));
                return out;
              }),
              edges: [0, 1, 2].flatMap((i) => [{ from: 'S' + (i + 1) + '.e', to: 'L' + i + '.w' }, { from: 'L' + i + '.e', to: 'S' + (i + 2) + '.w' }]),
            }],
          },
          {
            id: 'u5-ex4', kind: 'numerical',
            q: 'Example 4: A 5-stage pipelined processor has a clock period of 2 ns. Compare the time to execute 10 instructions in pipelined and non-pipelined processors; also find speed-up, efficiency and throughput.',
            a: `Given: **k = 5, n = 10, Tp = 2 ns**.
\`\`\`
ET_pipeline     = (5 + 10 − 1) × 2 = 14 × 2 = 28 ns
ET_non-pipeline = 10 × 5 × 2               = 100 ns
S               = 100 / 28                 = 3.57
Efficiency      = 3.571 / 5                = 0.714 = 71.4 %
Throughput      = 10 / 28 ns = 0.357 instr/ns = 357.14 MIPS
\`\`\``,
            keys: ['28 ns', '100 ns', '3.57', '71.4 %', '357.14 MIPS'],
            drill: 'u5-perf',
            dg: [gantt(14, Array.from({ length: 10 }, (_, i) => ['I' + (i + 1), i + 1, P5]), 'Fig 5.28: 5-stage pipeline, 10 instructions: 14 cycles × 2 ns = 28 ns')],
          },
          {
            id: 'u5-ex5', kind: 'numerical',
            q: 'Example 5: How many instructions must be executed on a 5-stage pipeline to obtain a speed-up of 4.5?',
            a: `Use S = n k / (k + n − 1) with **k = 5, S = 4.5**:
\`\`\`
4.5 = 5n / (n + 4)
4.5n + 18 = 5n
0.5n = 18
n = 36 instructions
\`\`\`
Check: S = (36 × 5) / (5 + 36 − 1) = 180 / 40 = **4.5** ✓

General form: **n = S (k − 1) / (k − S)**. If this is not a whole number, **round up** (the minimum n giving at least that speed-up). Since S < k always, a speed-up of exactly k is never reached.`,
            keys: ['4.5 = 5n / (n + 4)', '0.5n = 18', 'n = 36 instructions', 'n = S (k − 1) / (k − S)', 'round up'],
            drill: 'u5-ninstr',
          },
          {
            id: 'u5-qb3', kind: 'pyq',
            q: 'A 4-stage pipeline has stage delays of 40 ns, 60 ns, 50 ns and 70 ns with a latch delay of 10 ns. Find the clock period, the time to execute 500 instructions with and without pipelining, and the speed-up. [5]',
            a: `Given: k = 4, n = 500, delays 40, 60, 50, 70 ns, latch = 10 ns.

**Clock period**: Tp = max delay + latch = 70 + 10 = **80 ns**.
\`\`\`
Pipelined:     ET = (k + n − 1) Tp = (4 + 500 − 1) × 80 = 503 × 80 = 40 240 ns = 40.24 µs
Non-pipelined: per instruction = 40 + 60 + 50 + 70 = 220 ns
               ET = 500 × 220 = 110 000 ns = 110 µs
Speed-up:      S = 110 000 / 40 240 = 2.73
\`\`\`
(Extra: efficiency = 2.73 / 4 = 68.3 %; throughput = 500 / 40 240 ns = 12.43 MIPS.)
S < 4 because the clock is set by the slowest stage (70 ns) and each stage adds the 10 ns latch delay.`,
            keys: ['80 ns', '503 × 80', '40.24 µs', '220 ns', '110 µs', '2.73'],
            drill: 'u5-unequal',
          },
          {
            id: 'u5-ex-branch', kind: 'numerical',
            q: 'Extra practice: A 6-stage pipeline (Tp = 10 ns) executes 100 instructions, of which 10 are taken branches. Each branch is resolved in the EI stage. Find the total time and the speed-up over a non-pipelined processor.',
            a: `A taken branch resolved in EI (stage 5) flushes the 4 instructions behind it ⇒ **branch penalty = 4 cycles** per taken branch (as in the I3 → I15 chart).
\`\`\`
Ideal pipelined cycles = k + n − 1 = 6 + 100 − 1  = 105
Penalty cycles         = 10 × 4                   =  40
Total cycles           = 105 + 40                 = 145   → 145 × 10 = 1450 ns
Non-pipelined          = n k Tp = 100 × 6 × 10    = 6000 ns
Speed-up               = 6000 / 1450              = 4.14  (instead of 600/105 = 5.71)
\`\`\`
Branches are the main reason real speed-up stays well below k. (Not a PDF example: built from §2.3 for practice.)`,
            keys: ['branch penalty = 4 cycles', '105', '145', '1450 ns', '6000 ns', '4.14'],
            drill: 'u5-branch',
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u5-haz',
        title: '4. Pipeline Hazards',
        cards: [
          {
            id: 'u5-haz-def', kind: 'def',
            q: 'What is a pipeline hazard? Name its types.',
            a: `Pipelining is not suitable for all kinds of instructions: some instructions **stall** the pipeline or **flush** it totally. Such problems are **pipeline hazards**.

A **hazard** is a condition that **causes a delay in the pipeline**, disrupting the smooth execution of instructions, or gives **undesired output**.

Types:
1. **Structural hazard**: resource conflict.
2. **Data hazard**: an instruction depends on the data of an earlier one still in the pipe.
3. **Control hazard**: branch / jump changes the flow after wrong instructions were fetched.`,
            keys: ['stall', 'flush', 'causes a delay in the pipeline', 'undesired output', 'Structural hazard', 'Data hazard', 'Control hazard'],
            tip: 'S-D-C: Structural, Data, Control.',
            dg: [{
              type: 'blocks', w: 600, h: 200, caption: 'Fig 5.29: Types of pipeline hazards',
              nodes: [box('h', 220, 10, 160, 36, 'Pipeline hazards', { hl: true }),
                box('s', 10, 90, 170, 44, 'Structural', { sub: 'resource conflict' }), box('d', 215, 90, 170, 44, 'Data', { sub: 'RAW · WAR · WAW' }), box('c', 420, 90, 170, 44, 'Control', { sub: 'branch / jump / call' }),
                box('s2', 10, 154, 170, 34, 'stall · duplicate', { shape: 'text' }), box('d2', 215, 154, 170, 34, 'forward · reorder · stall', { shape: 'text' }), box('c2', 420, 154, 170, 34, 'predict · stall · flush', { shape: 'text' })],
              edges: ['s', 'd', 'c'].map((x) => ({ from: 'h.s', to: x + '.n', arrow: false })),
            }],
          },
          {
            id: 'u5-haz-struct', kind: 'concept',
            q: 'Explain the structural hazard (resource conflict) with the single-memory example.',
            a: `A **structural hazard (resource conflict)** occurs when **more than one instruction needs the very same resource in the same clock cycle**.

Example: a processor with a **single memory for instructions and data** (stages IF, ID, EX, Mem, WB). IF uses memory to fetch an instruction; Mem uses it for data.
- In **cycle 4**, I1 is in **Mem** (data access) while I4 is in **IF** (instruction fetch) ⇒ both want the memory ⇒ **conflict**.
- Similarly the Mem stages of I2 (cycle 5) and I3 (cycle 6) also occupy the memory.

Remedies: **stall** the later instruction until the resource is free, or **duplicate the resource** (separate instruction and data memories/caches).`,
            keys: ['resource conflict', 'same resource in the same clock cycle', 'single memory for instructions and data', 'cycle 4', 'conflict', 'stall', 'duplicate the resource'],
            dg: [gantt(5, [['I1', 1, ['IF(Mem)', 'ID', 'EX', 'Mem']], ['I2', 2, ['IF(Mem)', 'ID', 'EX']], ['I3', 3, ['IF(Mem)', 'ID', 'EX']], ['I4', 4, ['IF(Mem)', 'ID']]],
              'Fig 5.9: Cycle 4: I1 (Mem) and I4 (IF) both need the single memory', [[0, 4], [3, 4]])],
          },
          {
            id: 'u5-haz-struct-stall', kind: 'trace',
            q: 'Show how stalling removes the structural hazard of the single-memory pipeline. How many bubbles are needed and when is I4 fetched?',
            a: `Memory is busy with data accesses: I1 Mem in cycle 4, I2 Mem in cycle 5, I3 Mem in cycle 6. I4 must wait until the memory is free:
- I4 is **stalled for 3 cycles** (cycles 4, 5, 6), shown "–": these idle slots are called **bubbles**.
- I4 is **fetched in cycle 7**.

**Solutions**
1. **Stall the pipeline** (insert bubbles): simple but loses cycles.
2. **Duplicate the resource**: **separate instruction and data memories/caches** (**Harvard style**), so IF and Mem never conflict and no stall is needed.`,
            keys: ['stalled for 3 cycles', 'bubbles', 'fetched in cycle 7', 'Stall the pipeline', 'separate instruction and data memories/caches', 'Harvard style'],
            drill: 'u5-cycle',
            dg: [gantt(8, [['I1', 1, ['IF(Mem)', 'ID', 'EX', 'Mem', 'WB']], ['I2', 2, ['IF(Mem)', 'ID', 'EX', 'Mem', 'WB']], ['I3', 3, ['IF(Mem)', 'ID', 'EX', 'Mem', 'WB']], ['I4', 4, ['–', '–', '–', 'IF(Mem)', 'ID']]],
              'Fig 5.10: I4 stalled 3 cycles (bubbles), fetched in cycle 7', [[3, 4], [3, 5], [3, 6]])],
          },
          {
            id: 'u5-haz-pyq4', kind: 'pyq',
            q: 'What is a pipeline hazard? Explain structural hazard with an example and state how it is removed. [5]',
            a: `**Pipeline hazard**: a condition that **delays the pipeline** (stall/flush) or gives undesired output. Types: **structural, data, control**.

**Structural hazard**: two instructions need the **same hardware resource in the same cycle**.

Example: single memory for instructions and data; stages IF, ID, EX, Mem, WB.
| Cycle | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| I1 | IF | ID | EX | **Mem** | WB |
| I2 | | IF | ID | EX | Mem |
| I3 | | | IF | ID | EX |
| I4 | | | | **IF** | ID |

In cycle 4 I1 reads data and I4 fetches its instruction from the same memory ⇒ conflict.

**Removal**
1. **Stall**: hold I4 (bubbles in cycles 4–6) and fetch it in cycle 7, when I1–I3 have finished their memory accesses.
2. **Duplicate the resource**: separate **instruction and data caches** (Harvard), or more ports / more functional units, so the conflict never occurs.`,
            keys: ['delays the pipeline', 'structural, data, control', 'same hardware resource in the same cycle', 'single memory', 'cycle 4', 'Stall', 'instruction and data caches'],
            dg: [gantt(8, [['I1', 1, ['IF', 'ID', 'EX', 'Mem', 'WB']], ['I2', 2, ['IF', 'ID', 'EX', 'Mem', 'WB']], ['I3', 3, ['IF', 'ID', 'EX', 'Mem', 'WB']], ['I4', 4, ['–', '–', '–', 'IF', 'ID']]],
              'Fig 5.10: Stall solution: I4 fetched in cycle 7', [[3, 4], [3, 5], [3, 6]])],
          },
          {
            id: 'u5-haz-data', kind: 'compare',
            q: 'Explain the three types of data hazards RAW, WAR and WAW with instruction examples.',
            a: `**Data hazards** occur when instructions with **data dependence** use or modify data in different pipeline stages, so an instruction may use data **before it is ready** (or overwrite it too early). Let instruction **I occur before J**.

| Type | Meaning | Example |
|---|---|---|
| **RAW – Read After Write** (flow / **true data dependency**) | J tries to read a register before I writes it, so J reads the **old value** | I: R2 ← R1 + R3; J: R4 ← R2 + R3 (J needs R2 produced by I) |
| **WAR – Write After Read** (**anti-data dependency**) | J writes a register before I has read it, so I reads the **new (wrong) value** | I: R2 ← R1 − R3; J: R1 ← R2 + R3 (I reads R1, J writes R1) |
| **WAW – Write After Write** (**output dependency**) | J writes a register before I writes it; the final value left is **I’s (wrong)** | I: R1 ← R4 − R5; J: R1 ← R2 + R3; K: R6 ← R1 + R7 (K must get R1 from J) |

RAW is the common one in a simple in-order pipeline; WAR and WAW appear when instructions can complete out of order.`,
            keys: ['data dependence', 'RAW', 'true data dependency', 'WAR', 'anti-data dependency', 'WAW', 'output dependency', 'old value'],
            tip: 'Name = what J does AFTER what I does: Read-After-Write means J reads after I writes.',
            drill: 'u5-dep',
          },
          {
            id: 'u5-haz-classify', kind: 'trace',
            q: 'Identify all data dependences (RAW / WAR / WAW) in:  I1: R1 ← R2 + R3;  I2: R4 ← R1 − R5;  I3: R2 ← R6 + R7;  I4: R4 ← R2 × R1.',
            a: `Method: for each later instruction J and earlier I, compare
- J’s **sources** with I’s **destination** → **RAW**
- J’s **destination** with I’s **sources** → **WAR**
- J’s **destination** with I’s **destination** → **WAW**

| Pair | Register | Type |
|---|---|---|
| I1 → I2 | R1 (I1 writes, I2 reads) | **RAW** |
| I1 → I3 | R2 (I1 reads, I3 writes) | **WAR** |
| I1 → I4 | R1 (I1 writes, I4 reads) | **RAW** |
| I2 → I4 | R4 (both write) | **WAW** |
| I3 → I4 | R2 (I3 writes, I4 reads) | **RAW** |
| I2 → I3 | none | – |

So: RAW on R1 (I1→I2, I1→I4) and R2 (I3→I4); WAR on R2 (I1→I3); WAW on R4 (I2→I4).`,
            keys: ['sources', 'destination', 'RAW', 'WAR', 'WAW', 'R1', 'R2', 'R4'],
            drill: 'u5-dep',
            dg: [{
              type: 'graph', directed: true, caption: 'Fig 5.30: Dependence graph of the four instructions',
              nodes: [{ id: 'I1', x: 0, y: 1 }, { id: 'I2', x: 2, y: 0 }, { id: 'I3', x: 2, y: 2 }, { id: 'I4', x: 4, y: 1 }],
              edges: [['I1', 'I2', 'RAW R1'], ['I1', 'I3', 'WAR R2'], ['I1', 'I4', 'RAW R1'], ['I2', 'I4', 'WAW R4'], ['I3', 'I4', 'RAW R2']],
            }],
          },
          {
            id: 'u5-haz-data-sol', kind: 'list',
            q: 'How are data hazards resolved? Explain forwarding, code reordering and stalling.',
            a: `1. **Data forwarding (bypassing)**: the result at the **ALU output (EX stage)** is fed **directly to the input of the next instruction’s EX stage**, without waiting for it to be **written back to the register file**.
2. **Code reordering**: the **compiler** rearranges **independent instructions** between the dependent ones so the result is ready when needed.
3. **Stalling (inserting bubbles / NOPs)**: the dependent instruction is **held** until the data is available.

Forwarding removes most ALU-to-ALU stalls; reordering is free at run time; stalling always works but wastes cycles.`,
            keys: ['Data forwarding (bypassing)', 'ALU output', 'next instruction’s EX stage', 'written back to the register file', 'Code reordering', 'compiler', 'Stalling', 'NOPs'],
            dg: [{
              type: 'row', arrow: 'vs', caption: 'Fig 5.11: RAW on R2 (I1: R2 ← R1 + R3, I2: R4 ← R2 + R3). Left: no forwarding, I2 waits for WB (2 bubbles, assuming the register file is written in the first half and read in the second half of a cycle). Right: forwarding EX → EX, no stall',
              items: [
                gantt(8, [['I1', 1, P5], ['I2', 2, ['IF', '–', '–', 'ID', 'EX', 'MEM', 'WB']]], 'Stalling', [[1, 3], [1, 4]]),
                gantt(6, [['I1', 1, P5], ['I2', 2, P5]], 'Forwarding', [[0, 3], [1, 4]]),
              ],
            }],
          },
          {
            id: 'u5-haz-pyq5', kind: 'pyq',
            q: 'Explain data hazards RAW, WAR and WAW with suitable instruction examples. How are they resolved? [5]',
            a: `A **data hazard** arises when an instruction depends on data that an earlier instruction (still in the pipeline) has not yet produced or is about to change. Let I come before J.

1. **RAW (Read After Write), true/flow dependency**: J reads a register before I writes it ⇒ J gets the old value.
   I: R2 ← R1 + R3;  J: R4 ← R2 + R3
2. **WAR (Write After Read), anti-dependency**: J writes a register before I reads it ⇒ I gets the new, wrong value.
   I: R2 ← R1 − R3;  J: R1 ← R2 + R3
3. **WAW (Write After Write), output dependency**: J writes before I ⇒ I’s stale value is left.
   I: R1 ← R4 − R5;  J: R1 ← R2 + R3;  K: R6 ← R1 + R7 (K must see J’s R1)

**Resolution**
- **Forwarding / bypassing**: ALU output fed straight to the next instruction’s EX input.
- **Code reordering** by the compiler: put independent instructions between dependent ones.
- **Stalling**: insert **bubbles / NOPs** until the value is written.
(WAR/WAW are also removed by **register renaming** in out-of-order processors; beyond the notes.)`,
            keys: ['RAW', 'WAR', 'WAW', 'true', 'anti-dependency', 'output dependency', 'Forwarding', 'Code reordering', 'Stalling'],
            drill: 'u5-dep',
          },
          {
            id: 'u5-haz-ctrl', kind: 'trace',
            q: 'Explain the control (branch) hazard with the example 100: I1, 101: I2 (JMP 250), 102: I3, 250: BI1.',
            a: `**Control hazards** occur with transfer-of-control instructions such as **BRANCH, CALL, JMP**. The processor does **not know the target address** when it must insert the next instruction into the pipeline, so **unwanted instructions are fed to the pipeline**.

Program: 100: I1, 101: I2 (JMP 250), 102: I3, ..., 250: BI1. Expected order: **I1 → I2 → BI1**.
- The jump target (**PC = 250**) is known only when I2 is **decoded in cycle 3**.
- By then **I3 (address 102)** has already been **fetched in cycle 3**: an **unwanted instruction**. It must be **discarded (flushed)**, otherwise the output is wrong.
- **BI1 is fetched from 250 in cycle 4**. The wasted slot is the **branch penalty** (1 cycle here).

The notes’ chart strikes out I3’s ID/EX/Mem too; only its IF (cycle 3) was actually performed before the flush.`,
            keys: ['BRANCH, CALL, JMP', 'not know the target address', 'unwanted instructions', 'decoded in cycle 3', 'flushed', 'cycle 4', 'branch penalty'],
            drill: 'u5-branch',
            dg: [gantt(6, [['I1', 1, P5], ['I2 (JMP)', 2, ['IF', 'ID→250', 'EX', 'MEM', 'WB']], ['I3', 3, ['IF']], ['BI1', 4, ['IF', 'ID', 'EX']]],
              'Fig 5.12: JMP decoded in cycle 3; I3 fetched in cycle 3 is flushed (highlighted); BI1 fetched in cycle 4', [[2, 3]])],
          },
          {
            id: 'u5-haz-ctrl-sol', kind: 'list',
            q: 'How are control hazards handled? What is branch prediction?',
            a: `**From the notes**
1. **Branch prediction at early stages**: predict the **outcome/target** of the branch as early as possible (in **IF/ID**) and **fetch from the predicted path**; if the prediction is wrong, flush and refetch.
2. **Stalling**: stop fetching until the target is known.
3. **Flushing**: discard the wrongly fetched instructions.

**Standard extras (textbook, useful in answers)**
- **Static prediction**: always predict not-taken / taken, or by opcode.
- **Dynamic prediction**: a history bit / **branch history table** records what each branch did last time.
- **Delayed branch**: the compiler fills the slot(s) after the branch with useful instructions that execute anyway.
- Compute the target **early (in ID)** to shrink the penalty.`,
            keys: ['Branch prediction', 'outcome/target', 'IF/ID', 'fetch from the predicted path', 'Stalling', 'Flushing', 'Delayed branch'],
          },
          {
            id: 'u5-haz-pyq6', kind: 'pyq',
            q: 'Explain control hazard with a timing diagram of a branch instruction. What is branch prediction? [5]',
            a: `**Control hazard**: with BRANCH/JMP/CALL the next-instruction address is known only after the branch is decoded/executed, but the pipeline keeps fetching sequential instructions; those **wrongly fetched** instructions must be **flushed**, costing the **branch penalty**.

**Timing diagram** (6-stage, I3 = taken branch to I15): I3 is resolved in **EI, cycle 7**; I4–I7 (already fetched) are flushed; **I15 is fetched in cycle 8**; nothing completes in cycles **9–12** ⇒ penalty **4 cycles**; only 5 useful instructions in 14 cycles.
(Simple 5-stage example: JMP decoded in cycle 3 ⇒ I3 flushed, target fetched in cycle 4, 1-cycle penalty.)

**Branch prediction**: guess the branch outcome and target **early (IF/ID)** and keep fetching from the **predicted path**; if correct there is no penalty, if wrong the pipeline is flushed. Static (fixed guess) or dynamic (history of each branch). Other remedies: stall until the target is known, flush, delayed branch.`,
            keys: ['flushed', 'branch penalty', 'cycle 7', 'cycle 8', '4 cycles', 'Branch prediction', 'predicted path'],
            dg: [gantt(14, [
              ['I1', 1, P6], ['I2', 2, P6], ['I3 (branch)', 3, P6],
              ['I4', 4, ['FI', 'DI', 'CO', 'FO']], ['I5', 5, ['FI', 'DI', 'CO']], ['I6', 6, ['FI', 'DI']], ['I7', 7, ['FI']],
              ['I15', 8, P6], ['I16', 9, P6],
            ], 'Fig 5.6: Taken conditional branch: I4–I7 flushed, penalty 4 cycles',
            [[3, 4], [3, 5], [3, 6], [3, 7], [4, 5], [4, 6], [4, 7], [5, 6], [5, 7], [6, 7]])],
          },
          {
            id: 'u5-haz-summary', kind: 'compare',
            q: 'Compare structural, data and control hazards: cause, example and remedy.',
            a: `| | Structural | Data | Control |
|---|---|---|---|
| Cause | **resource conflict**: same resource, same cycle | **data dependence** between instructions in the pipe | **branch/jump/call** changes the PC late |
| Example | single memory: IF of I4 vs Mem of I1 | I: R2 ← R1 + R3; J: R4 ← R2 + R3 (RAW) | I2 = JMP 250 while I3 already fetched |
| Effect | stall | wrong/old value or stall | wrong instructions fetched, flush |
| Remedy | stall, **duplicate resource** (separate I/D cache) | **forwarding**, code reordering, stall | **branch prediction**, stall, flush, delayed branch |`,
            keys: ['resource conflict', 'data dependence', 'branch/jump/call', 'duplicate resource', 'forwarding', 'branch prediction'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u5-adv',
        title: '5. Advantages and Limitations of Pipelining',
        cards: [
          {
            id: 'u5-adv-list', kind: 'compare',
            q: 'State the advantages and limitations (disadvantages) of pipelining.',
            a: `| Advantages | Disadvantages / Limitations |
|---|---|
| **Instruction throughput increases** | **Design** of a pipelined processor is **complex** |
| More stages ⇒ **more instructions executed simultaneously** | **Instruction latency increases** (latch delays added) |
| A **faster ALU** can be designed | Throughput is **difficult to predict** |
| Pipelined CPUs work at **higher clock frequencies** than the RAM | The **longer the pipeline**, the worse the **branch hazard** problem |
| Increases the **overall performance** of the CPU | Hazards cause stalls; **speed-up never exceeds k** |`,
            keys: ['throughput increases', 'more instructions executed simultaneously', 'higher clock frequencies', 'complex', 'latency increases', 'difficult to predict', 'longer the pipeline', 'never exceeds k'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u5-par',
        title: '6. Parallel Processor Architecture',
        cards: [
          {
            id: 'u5-par-def', kind: 'def',
            q: 'What is parallel computing? Name the forms of parallel systems.',
            a: `**Parallel computing**: jobs are **broken into discrete parts that are executed concurrently**. Parallel systems use **multiple computer resources simultaneously**: a single computer with several processors, several computers connected by a network (a cluster), or both.

Forms:
- **Multiprocessor**: two or more processors in **one computer sharing memory and I/O**.
- **Multicore processor**: two or more processor **cores on a single chip**.
- **Cluster**: a group of **interconnected whole computers** working as **one unified resource**.`,
            keys: ['broken into discrete parts', 'concurrently', 'Multiprocessor', 'sharing memory and I/O', 'cores on a single chip', 'Cluster', 'one unified resource'],
            dg: [{
              type: 'row', arrow: ' ', caption: 'Fig 5.31: Three forms of parallel systems',
              items: [
                { type: 'blocks', w: 200, h: 130, caption: 'Multiprocessor', nodes: [box('b', 5, 5, 190, 120, '', { dim: true }), box('p1', 20, 18, 70, 30, 'CPU 1'), box('p2', 110, 18, 70, 30, 'CPU 2'), box('m', 20, 82, 160, 30, 'Shared memory + I/O', { hl: true })],
                  edges: [...both('p1.s', 'm.n-45'), ...both('p2.s', 'm.n45')] },
                { type: 'blocks', w: 200, h: 130, caption: 'Multicore', nodes: [box('b', 5, 5, 190, 120, '', { dim: true }), box('chip', 15, 14, 170, 98, '', { hl: true }), box('c1', 25, 24, 70, 30, 'Core 1'), box('c2', 105, 24, 70, 30, 'Core 2'), box('t', 25, 72, 150, 30, 'one chip', { shape: 'text' })], edges: [] },
                { type: 'blocks', w: 220, h: 130, caption: 'Cluster', nodes: [box('n1', 10, 10, 60, 40, 'PC'), box('n2', 80, 10, 60, 40, 'PC'), box('n3', 150, 10, 60, 40, 'PC'), box('lan', 10, 88, 200, 30, 'LAN', { hl: true })],
                  edges: [...both('n1.s', 'lan.n-70'), ...both('n2.s', 'lan.n'), ...both('n3.s', 'lan.n70')] },
              ],
            }],
          },
          {
            id: 'u5-par-forms', kind: 'compare',
            q: 'Differentiate multiprocessor, multicore processor and cluster.',
            a: `| | Multiprocessor (SMP) | Multicore | Cluster |
|---|---|---|---|
| What is replicated | **processor chips** in one computer | **cores on one chip** | **whole computers (nodes)** |
| Memory | one **shared main memory** | shared memory + on-chip shared cache | **private memory per node** |
| Communication | shared memory over the **system bus** | shared cache / on-chip interconnect (fastest) | **message passing over a LAN** |
| OS | **one OS** | one OS | **one OS per node** |
| Flynn class | MIMD (tightly coupled) | MIMD (tightly coupled) | MIMD (loosely coupled) |
| Scalability | limited (bus contention) | limited by chip area/power | high (add nodes) |`,
            keys: ['processor chips', 'cores on one chip', 'whole computers (nodes)', 'shared main memory', 'message passing over a LAN', 'one OS per node', 'MIMD'],
          },
          {
            id: 'u5-par-taxonomy', kind: 'concept',
            q: 'Draw and explain the taxonomy of parallel processor architectures (processor organizations).',
            a: `Processor organizations are classified by Flynn into four classes and then sub-divided:
- **SISD** → **uniprocessor**.
- **SIMD** → **vector processor**, **array processor**.
- **MISD** → (no commercial sub-type).
- **MIMD** → **shared memory (tightly coupled)** and **distributed memory (loosely coupled)**.
  - Shared memory → **SMP** (symmetric multiprocessor) and **NUMA** (non-uniform memory access).
  - Distributed memory → **clusters**.`,
            keys: ['SISD', 'uniprocessor', 'vector processor', 'array processor', 'shared memory (tightly coupled)', 'distributed memory (loosely coupled)', 'SMP', 'NUMA', 'clusters'],
            dg: [{
              type: 'blocks', w: 770, h: 310, caption: 'Fig 5.13: A taxonomy of parallel processor architectures',
              nodes: [
                box('root', 285, 10, 190, 36, 'Processor organizations', { hl: true }),
                box('sisd', 20, 90, 90, 36, 'SISD'), box('simd', 205, 90, 90, 36, 'SIMD'), box('misd', 345, 90, 90, 36, 'MISD'), box('mimd', 557, 90, 90, 36, 'MIMD'),
                box('uni', 10, 170, 110, 44, 'Uniprocessor'), box('vec', 135, 170, 110, 44, 'Vector\nprocessor'), box('arr', 255, 170, 110, 44, 'Array\nprocessor'),
                box('shm', 450, 170, 150, 44, 'Shared memory\n(tightly coupled)'), box('dsm', 612, 170, 150, 44, 'Distributed memory\n(loosely coupled)'),
                box('smp', 440, 260, 76, 36, 'SMP'), box('numa', 534, 260, 76, 36, 'NUMA'), box('clu', 647, 260, 80, 36, 'Clusters'),
              ],
              edges: [['root', 'sisd'], ['root', 'simd'], ['root', 'misd'], ['root', 'mimd'], ['sisd', 'uni'], ['simd', 'vec'], ['simd', 'arr'], ['mimd', 'shm'], ['mimd', 'dsm'], ['shm', 'smp'], ['shm', 'numa'], ['dsm', 'clu']]
                .map(([a, b]) => ({ from: a + '.s', to: b + '.n', arrow: false })),
            }],
          },
          {
            id: 'u5-flynn', kind: 'compare',
            q: 'What is Flynn’s taxonomy? Give the four classes with examples.',
            a: `**Flynn’s taxonomy** classifies computers by the number of **instruction streams (IS)** and **data streams (DS)** processed simultaneously.

| | One instruction stream | Many instruction streams |
|---|---|---|
| **One data stream** | **SISD**: traditional **von Neumann** single-CPU computer | **MISD**: may be pipelined computers; fault-tolerant systems (rare) |
| **Many data streams** | **SIMD**: **vector processors**, fine-grained data-parallel computers | **MIMD**: **multi-computers, multiprocessors** (SMP, multicore, clusters) |

Notation in the block diagrams: CU = Control Unit, PU = Processing Unit, MU = Memory Unit, IS = Instruction Stream, DS = Data Stream.`,
            keys: ['instruction streams', 'data streams', 'SISD', 'von Neumann', 'SIMD', 'vector processors', 'MISD', 'MIMD', 'multiprocessors'],
            tip: 'Read the letters: Single/Multiple Instruction, Single/Multiple Data.',
            drill: 'u5-flynn',
            dg: [{ type: 'matrix', rows: ['One DS', 'Many DS'], cols: ['One IS', 'Many IS'], cells: [['SISD', 'MISD'], ['SIMD', 'MIMD']], hl: [[1, 1]], caption: 'Fig 5.14: Flynn’s 2 × 2 classification (instruction streams × data streams)' }],
          },
          {
            id: 'u5-flynn-sisd', kind: 'concept',
            q: 'Explain SISD (Single Instruction, Single Data) with its organization diagram.',
            a: `An **SISD** system is a **uniprocessor** machine executing a **single instruction on a single data stream**.
- Machine instructions are processed **sequentially**, so such computers are called **sequential computers**.
- All instructions and data to be processed are stored in **primary memory**.
- Organization: the **CU** fetches instructions (IS) from memory and sends them to one **PU**, which exchanges one **data stream (DS)** with the **MU**.
- Example: conventional single-core PC (**von Neumann machine**).`,
            keys: ['uniprocessor', 'single instruction on a single data stream', 'sequentially', 'sequential computers', 'primary memory', 'von Neumann machine'],
            drill: 'u5-flynn',
            dg: [{
              type: 'blocks', w: 540, h: 120, caption: 'Fig 5.15: SISD organization',
              nodes: [box('cu', 20, 56, 110, 44, 'Control\nUnit (CU)'), box('pu', 215, 56, 110, 44, 'Processing\nUnit (PU)'), box('mu', 410, 56, 110, 44, 'Memory\nUnit (MU)')],
              edges: [{ from: 'cu.e', to: 'pu.w', label: 'IS' }, ...both('pu.e', 'mu.w', 'DS'), { from: 'mu.n', to: 'cu.n', via: [[465, 22], [75, 22]], label: 'IS (instructions fetched from memory)', lx: 270, ly: 12 }],
            }],
          },
          {
            id: 'u5-flynn-simd', kind: 'concept',
            q: 'Explain SIMD (Single Instruction, Multiple Data) with its organization diagram.',
            a: `An **SIMD** system is a multiprocessor machine that executes the **same instruction on all the CPUs** but on **different data streams**.
- A **single control unit broadcasts one instruction** to all processing elements (PU1 ... PUn); each works on **its own data** from its own memory module (DS1 ... DSn).
- Well suited to scientific computing with lots of **vector and matrix operations**.
- Examples: **vector processors**, **array processors**, GPU-style data-parallel units.`,
            keys: ['same instruction on all the CPUs', 'different data streams', 'single control unit broadcasts one instruction', 'its own data', 'vector and matrix operations', 'array processors'],
            drill: 'u5-flynn',
            dg: [{
              type: 'blocks', w: 480, h: 250, caption: 'Fig 5.16: SIMD organization: same IS to all PUs, different data streams',
              nodes: [box('cu', 20, 98, 80, 44, 'CU'), box('p1', 200, 20, 90, 40, 'PU1'), box('p2', 200, 100, 90, 40, 'PU2'), box('dots', 200, 150, 90, 30, '...', { shape: 'text' }), box('pn', 200, 190, 90, 40, 'PUn'),
                box('m1', 370, 20, 90, 40, 'MU1'), box('m2', 370, 100, 90, 40, 'MU2'), box('mn', 370, 190, 90, 40, 'MUn')],
              edges: [{ from: 'cu.e', to: 'p2.w', label: 'IS', lx: 125, ly: 110 }, { from: 'cu.e', to: 'p1.w', via: [[150, 120], [150, 40]] }, { from: 'cu.e', to: 'pn.w', via: [[150, 120], [150, 210]] },
                ...both('p1.e', 'm1.w', 'DS1'), ...both('p2.e', 'm2.w', 'DS2'), ...both('pn.e', 'mn.w', 'DSn')],
            }],
          },
          {
            id: 'u5-flynn-misd', kind: 'concept',
            q: 'Explain MISD (Multiple Instruction, Single Data) with its organization diagram.',
            a: `An **MISD** system is a multiprocessor machine executing **different instructions on different PEs**, but all of them operating on the **same data set**.
- A **sequence of data is transmitted to a set of processors**, each executing a **different instruction sequence** (own CU → own IS).
- **Rarely implemented commercially**; used e.g. for **fault-tolerant redundant computation** (several processors check the same data).`,
            keys: ['different instructions on different PEs', 'same data set', 'sequence of data is transmitted to a set of processors', 'different instruction sequence', 'Rarely implemented commercially', 'fault-tolerant'],
            drill: 'u5-flynn',
            dg: [{
              type: 'blocks', w: 520, h: 250, caption: 'Fig 5.17: MISD organization: different instruction streams, one data stream',
              nodes: [box('c1', 20, 20, 80, 40, 'CU1'), box('c2', 20, 100, 80, 40, 'CU2'), box('cn', 20, 190, 80, 40, 'CUn'), box('dots', 160, 150, 90, 30, '...', { shape: 'text' }),
                box('p1', 160, 20, 90, 40, 'PU1'), box('p2', 160, 100, 90, 40, 'PU2'), box('pn', 160, 190, 90, 40, 'PUn'), box('mem', 400, 95, 100, 50, 'Memory')],
              edges: [{ from: 'c1.e', to: 'p1.w', label: 'IS1' }, { from: 'c2.e', to: 'p2.w', label: 'IS2' }, { from: 'cn.e', to: 'pn.w', label: 'ISn' },
                { from: 'p1.e', to: [320, 40], arrow: false }, { from: 'p2.e', to: [320, 120], arrow: false }, { from: 'pn.e', to: [320, 210], arrow: false },
                { from: [320, 40], to: [320, 210], arrow: false }, ...both([320, 120], 'mem.w', 'DS')],
            }],
          },
          {
            id: 'u5-flynn-mimd', kind: 'concept',
            q: 'Explain MIMD (Multiple Instruction, Multiple Data) with its organization diagram.',
            a: `An **MIMD** system is a multiprocessor machine executing **multiple instructions on multiple data sets**.
- Each PE has **its own control unit and instruction stream** and works on **its own data stream**.
- So the processors can **run different programs/tasks simultaneously** (asynchronously).
- Examples: **SMPs**, **multicore processors**, **clusters**.
- Two types by how PEs are coupled to memory: **shared-memory** (tightly coupled) and **distributed-memory** (loosely coupled).`,
            keys: ['multiple instructions on multiple data sets', 'its own control unit and instruction stream', 'its own data stream', 'run different programs/tasks simultaneously', 'multicore processors', 'clusters', 'shared-memory'],
            drill: 'u5-flynn',
            dg: [{
              type: 'blocks', w: 470, h: 240, caption: 'Fig 5.18: MIMD organization: each processor has its own IS and DS',
              nodes: [box('c1', 20, 20, 80, 40, 'CU1'), box('c2', 20, 100, 80, 40, 'CU2'), box('cn', 20, 180, 80, 40, 'CUn'), box('dots', 180, 145, 90, 30, '...', { shape: 'text' }),
                box('p1', 180, 20, 90, 40, 'PU1'), box('p2', 180, 100, 90, 40, 'PU2'), box('pn', 180, 180, 90, 40, 'PUn'),
                box('m1', 360, 20, 90, 40, 'MU1'), box('m2', 360, 100, 90, 40, 'MU2'), box('mn', 360, 180, 90, 40, 'MUn')],
              edges: [{ from: 'c1.e', to: 'p1.w', label: 'IS1' }, { from: 'c2.e', to: 'p2.w', label: 'IS2' }, { from: 'cn.e', to: 'pn.w', label: 'ISn' },
                ...both('p1.e', 'm1.w', 'DS1'), ...both('p2.e', 'm2.w', 'DS2'), ...both('pn.e', 'mn.w', 'DSn')],
            }],
          },
          {
            id: 'u5-flynn-classify', kind: 'case',
            q: 'Classify by Flynn’s taxonomy: (a) an 8085-based single-CPU trainer, (b) a GPU adding two 1024-element arrays with one instruction, (c) three flight computers running different algorithms on the same sensor data, (d) a quad-core Intel Core i7 running four programs, (e) a Beowulf cluster of PCs.',
            a: `Ask two questions: **how many instruction streams?** **how many data streams?**

| Machine | IS | DS | Class |
|---|---|---|---|
| (a) 8085 single-CPU trainer | one | one | **SISD** |
| (b) GPU / vector add of two arrays | one (broadcast) | many | **SIMD** |
| (c) redundant flight computers, same data | many | one | **MISD** |
| (d) quad-core i7, four programs | many | many | **MIMD** (shared memory) |
| (e) cluster of PCs | many | many | **MIMD** (distributed memory) |`,
            keys: ['how many instruction streams', 'how many data streams', 'SISD', 'SIMD', 'MISD', 'MIMD', 'distributed memory'],
            drill: 'u5-flynn',
          },
          {
            id: 'u5-flynn-pyq7', kind: 'pyq',
            q: 'Explain Flynn’s classification of parallel processor architectures with block diagrams. [5]',
            a: `Flynn classifies computers by the number of simultaneous **instruction streams (IS)** and **data streams (DS)** (draw the 2 × 2 table).

1. **SISD**: one CU → one PU ↔ one MU. Uniprocessor; instructions executed **sequentially**. Example: von Neumann single-core PC.
2. **SIMD**: one CU **broadcasts the same instruction** to PU1...PUn; each PU has its own data stream DS1...DSn from MU1...MUn. For **vector/matrix** work. Examples: vector and array processors, GPUs.
3. **MISD**: CU1...CUn send **different instruction streams** to PU1...PUn which all work on **one data stream** from a common memory. Rare; fault-tolerant systems.
4. **MIMD**: each CUi → PUi ↔ MUi with **its own IS and DS**; processors run different programs at the same time. Examples: SMP, multicore, clusters. Sub-types: **shared memory** (SMP, NUMA) and **distributed memory** (clusters).

(Draw the four CU–PU–MU block diagrams, labelling IS and DS on the arrows.)`,
            keys: ['instruction streams (IS)', 'data streams (DS)', 'SISD', 'sequentially', 'SIMD', 'broadcasts the same instruction', 'MISD', 'MIMD', 'shared memory'],
            drill: 'u5-flynn',
            dg: [{ type: 'matrix', rows: ['One DS', 'Many DS'], cols: ['One IS', 'Many IS'], cells: [['SISD', 'MISD'], ['SIMD', 'MIMD']], caption: 'Fig 5.14: Flynn’s classification' }],
          },
          {
            id: 'u5-mimd-types', kind: 'compare',
            q: 'Differentiate shared-memory (tightly coupled) and distributed-memory (loosely coupled) MIMD systems.',
            a: `MIMD machines are categorized by **how the PEs are coupled to the main memory**.

| Shared-memory MIMD (**tightly coupled**) | Distributed-memory MIMD (**loosely coupled**) |
|---|---|
| All processors share a **common main memory** and communicate through it | Each processor (node) has its **own private memory**; nodes communicate by **passing messages** over an interconnection network |
| A **single operating system** controls all processors | Each node runs **its own instance of an OS** |
| Sub-types: **SMP** (uniform memory access time) and **NUMA** (access time depends on the memory region) | Example: **clusters** (collections of independent computers) |
| **Fast communication**, but **limited scalability** (bus contention) | **Highly scalable**, but communication is **slower** |`,
            keys: ['tightly coupled', 'loosely coupled', 'common main memory', 'own private memory', 'passing messages', 'single operating system', 'NUMA', 'limited scalability', 'Highly scalable'],
            dg: [{
              type: 'row', arrow: 'vs', caption: 'Fig 5.19: Shared memory (one memory, one bus) vs distributed memory (private memories, message network)',
              items: [
                { type: 'blocks', w: 250, h: 170, caption: 'Shared memory', nodes: [box('m', 65, 10, 120, 36, 'Shared memory', { hl: true }), box('p1', 10, 116, 60, 36, 'P1'), box('p2', 95, 116, 60, 36, 'P2'), box('pn', 180, 116, 60, 36, 'Pn')],
                  edges: [{ from: [20, 82], to: [235, 82], arrow: false, label: 'bus', lx: 84, ly: 72 }, ...both('m.s', [125, 82]), ...both('p1.n', [40, 82]), ...both('p2.n', [125, 82]), ...both('pn.n', [210, 82])] },
                { type: 'blocks', w: 250, h: 170, caption: 'Distributed memory', nodes: [box('n', 30, 10, 190, 36, 'Interconnection network', { hl: true }),
                  box('p1', 10, 80, 60, 30, 'P1'), box('p2', 95, 80, 60, 30, 'P2'), box('pn', 180, 80, 60, 30, 'Pn'), box('m1', 10, 128, 60, 30, 'M1'), box('m2', 95, 128, 60, 30, 'M2'), box('mn', 180, 128, 60, 30, 'Mn')],
                  edges: [...both('p1.n', 'n.s-85'), ...both('p2.n', 'n.s'), ...both('pn.n', 'n.s85'), { from: 'p1.s', to: 'm1.n', arrow: false }, { from: 'p2.s', to: 'm2.n', arrow: false }, { from: 'pn.s', to: 'mn.n', arrow: false }] },
              ],
            }],
          },
          {
            id: 'u5-mimd-numa', kind: 'def',
            q: 'What are SMP (UMA) and NUMA shared-memory systems?',
            a: `Both are **shared-memory (tightly coupled) MIMD** systems with one address space and one OS.
- **SMP (Symmetric Multiprocessor)**: identical processors on a shared bus to one memory; **uniform memory access time** for every processor and every location (hence also called UMA).
- **NUMA (Non-Uniform Memory Access)**: memory is physically split among processor groups but still shared; **memory access time depends on which region of memory is accessed** (local region fast, remote region slower). Scales further than a single-bus SMP.`,
            keys: ['shared-memory', 'Symmetric Multiprocessor', 'uniform memory access time', 'Non-Uniform Memory Access', 'depends on which region of memory is accessed'],
            dg: [{
              type: 'blocks', w: 520, h: 176, caption: 'Fig 5.32: NUMA: each processor group has a local memory region; a remote region is reached through the interconnect (slower)',
              nodes: [box('a', 10, 10, 200, 100, '', { dim: true }), box('pa', 25, 22, 80, 32, 'P1  P2'), box('ma', 25, 66, 170, 32, 'Local memory A'),
                box('b', 310, 10, 200, 100, '', { dim: true }), box('pb', 325, 22, 80, 32, 'P3  P4'), box('mb', 325, 66, 170, 32, 'Local memory B'),
                box('net', 60, 136, 400, 30, 'Interconnect (one shared address space)', { hl: true })],
              edges: [...both('a.s', 'net.n-150'), ...both('b.s', 'net.n150')],
            }],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u5-smp',
        title: '7. Symmetric Multi-Processing (SMP)',
        cards: [
          {
            id: 'u5-smp-def', kind: 'concept',
            q: 'What is multiprocessing? Explain SMP (symmetric multiprocessing) with a neat diagram.',
            a: `**Multiprocessing (MP)**: hardware and software architecture with **two or more processing units** executing programs for a **single operating system**.

**SMP**: **multiple identical processors** interconnected to a **single shared main memory**, with **full access to all the I/O devices**.
- The processors (each with its own **cache**) share the **system bus** to memory and I/O.
- A **bus arbiter** decides which processor uses the bus at a time.
- Any processor can run any task (including the OS): hence "symmetric".`,
            keys: ['two or more processing units', 'single operating system', 'multiple identical processors', 'single shared main memory', 'I/O devices', 'system bus', 'bus arbiter'],
            dg: [{
              type: 'blocks', w: 660, h: 250, caption: 'Fig 5.20: SMP: main memory and system bus / I/O shared by all processors',
              nodes: [box('mm', 300, 10, 120, 40, 'Main Memory', { hl: true }), box('arb', 20, 66, 100, 44, 'Bus\nArbiter'),
                box('c1', 160, 130, 100, 34, 'Cache'), box('c2', 290, 130, 100, 34, 'Cache'), box('c3', 420, 130, 100, 34, 'Cache'),
                box('p1', 160, 192, 100, 34, 'Processor 1'), box('p2', 290, 192, 100, 34, 'Processor 2'), box('p3', 420, 192, 100, 34, 'Processor n'),
                box('io', 550, 124, 70, 34, 'I/O')],
              edges: [{ from: 'arb.e', to: [640, 88], arrow: false, label: 'Shared system bus', lx: 590, ly: 76 }, ...both('mm.s', [360, 88]),
                ...both('c1.n', [210, 88]), ...both('c2.n', [340, 88]), ...both('c3.n', [470, 88]), ...both('io.n', [585, 88]),
                { from: 'p1.n', to: 'c1.s', arrow: false }, { from: 'p2.n', to: 'c2.s', arrow: false }, { from: 'p3.n', to: 'c3.s', arrow: false }],
            }],
          },
          {
            id: 'u5-smp-char', kind: 'list',
            q: 'State the characteristics and applications of SMP.',
            a: `**Characteristics**
1. **Identical**: all processors are treated equally; all are identical and can perform the same functions.
2. **Availability**: since every processor can do the same task, **failure of one processor does not stop the system**.
3. **Communication**: **shared memory** is the mode of communication among processors.
4. **Complexity**: **complex in design**, as all units share the same memory and data bus.
5. **Expensive**: costlier in nature.

**Applications**: **parallel processing**, where **time-sharing systems (TSS)** assign tasks to different processors running in parallel; also TSS that use **multithreading** (multiple threads running simultaneously).`,
            keys: ['Identical', 'Availability', 'failure of one processor does not stop the system', 'shared memory', 'complex in design', 'Expensive', 'time-sharing systems', 'multithreading'],
            tip: 'I-A-C-C-E: Identical, Availability, Communication, Complexity, Expensive.',
          },
          {
            id: 'u5-smp-pyq8', kind: 'pyq',
            q: 'Differentiate between shared-memory (tightly coupled) and distributed-memory (loosely coupled) MIMD systems. Explain SMP with a neat diagram and its characteristics. [5]',
            a: `**Difference**
| Shared memory (tightly coupled) | Distributed memory (loosely coupled) |
|---|---|
| common main memory, communicate through it | private memory per node, **message passing** |
| one OS | one OS per node |
| SMP, NUMA | clusters |
| fast communication, limited scalability | highly scalable, slower communication |

**SMP**: multiple **identical processors**, each with a cache, connected by a **shared system bus** to a **single main memory** and all I/O; a **bus arbiter** grants the bus; one OS. (Draw: main memory on top, bus, arbiter, caches + processors 1..n, I/O.)

**Characteristics**: identical processors; **availability** (one failure does not stop the system); communication through **shared memory**; complex design (shared memory and bus); expensive.`,
            keys: ['message passing', 'one OS', 'identical processors', 'shared system bus', 'single main memory', 'bus arbiter', 'availability'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u5-clu',
        title: '8. Clusters',
        cards: [
          {
            id: 'u5-clu-def', kind: 'def',
            q: 'What is a cluster? What is a node?',
            a: `A **cluster** is a set of loosely or tightly connected computers working together as a **unified computing resource** that creates the **illusion of being one machine**.
- Each computer in a cluster is a **node**.
- Nodes perform the same task, **controlled and scheduled by software**.
- They are independent computers with **common storage**, connected by **fast local area networks**, each node running **its own instance of an operating system**.
- Clustered OSs work like parallel OSs because they have many CPUs.`,
            keys: ['unified computing resource', 'illusion of being one machine', 'node', 'controlled and scheduled by software', 'fast local area networks', 'its own instance of an operating system'],
            dg: [{
              type: 'blocks', w: 560, h: 170, caption: 'Fig 5.33: Cluster: whole computers (nodes), each with its own OS, joined by a fast LAN and cluster software',
              nodes: [0, 1, 2, 3].map((i) => box('n' + i, 10 + i * 140, 10, 120, 56, 'Node ' + (i + 1), { sub: 'CPU · mem · OS' }))
                .concat([box('lan', 10, 100, 540, 28, 'Fast LAN / switch (node interconnect)', { hl: true }), box('sw', 10, 136, 540, 26, 'Cluster middleware: one unified resource', { shape: 'text' })]),
              edges: [0, 1, 2, 3].flatMap((i) => both('n' + i + '.s', [70 + i * 140, 100])),
            }],
          },
          {
            id: 'u5-clu-config', kind: 'concept',
            q: 'Explain the two cluster configurations with diagrams.',
            a: `(P = processor, M = memory; each node is a full computer.)

**(a) Standby server with no shared disk**: two (or more) nodes, **each with its own disks**, connected **only by a high-speed link** used for **message exchange** to coordinate cluster activity. If the **primary fails, the standby server takes over**.

**(b) Shared disk**: in addition to the message link, the nodes are connected to a **common disk subsystem (usually RAID)**, so **any node can access the shared data**.`,
            keys: ['Standby server with no shared disk', 'own disks', 'high-speed link', 'message exchange', 'standby server takes over', 'Shared disk', 'RAID'],
            dg: [{
              type: 'row', arrow: ' ', caption: 'Fig 5.21: Cluster configurations (P = processor, M = memory)',
              items: [
                { type: 'blocks', w: 360, h: 180, caption: '(a) Standby server, no shared disk',
                  nodes: [box('a', 10, 20, 100, 64, 'P   P\nM   I/O'), box('b', 250, 20, 100, 64, 'P   P\nM   I/O'), box('da', 25, 130, 70, 32, 'Disk'), box('db', 265, 130, 70, 32, 'Disk')],
                  edges: [...both('a.e', 'b.w', 'high-speed link'), ...both('a.s', 'da.n'), ...both('b.s', 'db.n')] },
                { type: 'blocks', w: 360, h: 180, caption: '(b) Shared disk',
                  nodes: [box('a', 10, 20, 100, 64, 'P   P\nM   I/O'), box('b', 250, 20, 100, 64, 'P   P\nM   I/O'), box('sd', 120, 126, 120, 44, 'Shared disk\n(RAID)', { hl: true })],
                  edges: [...both('a.e', 'b.w', 'high-speed link'), ...both('a.s', 'sd.w'), ...both('b.s', 'sd.e')] },
              ],
            }],
          },
          {
            id: 'u5-clu-comp', kind: 'list',
            q: 'List the components of a cluster computer and the advantages and disadvantages of cluster computing.',
            a: `**Components**
1. **Cluster nodes**
2. **Cluster operating system**
3. The **switch or node interconnect**
4. **Network switching hardware**

| Advantages | Disadvantages |
|---|---|
| **High performance** | **High cost** |
| **Easy to manage** | **Problem in finding faults** |
| **Scalable** (nodes can be added) | **More space** is needed |
| **Availability** (if one node fails, others continue) | |
| **Flexibility** | |`,
            keys: ['Cluster nodes', 'Cluster operating system', 'switch or node interconnect', 'Network switching hardware', 'Scalable', 'Availability', 'High cost', 'finding faults'],
          },
          {
            id: 'u5-clu-types', kind: 'list',
            q: 'Explain the types of cluster computing and list its applications.',
            a: `1. **High Performance (HP) clusters**: use computer clusters and supercomputers to solve **advanced computational problems**; nodes must **communicate as they perform their jobs**.
2. **Load-balancing clusters**: incoming requests are **distributed among several nodes** running similar programs or content, so no node gets a disproportionate amount of work. Generally used in **web hosting**.
3. **High Availability (HA) clusters**: maintain **redundant nodes** that act as **backup** systems in case of failure, giving uninterrupted data availability.

**Applications**: complex computational problems; aerodynamics, astrophysics and **data mining**; **weather forecasting**; image rendering; **e-commerce**; earthquake simulation; petroleum reservoir simulation.`,
            keys: ['High Performance (HP) clusters', 'advanced computational problems', 'Load-balancing clusters', 'web hosting', 'High Availability (HA) clusters', 'redundant nodes', 'weather forecasting'],
            dg: [{
              type: 'blocks', w: 520, h: 150, caption: 'Fig 5.34: Load-balancing cluster: a balancer spreads incoming requests over similar nodes',
              nodes: [box('rq', 10, 55, 90, 36, 'Requests', { shape: 'text' }), box('lb', 120, 52, 120, 42, 'Load balancer', { hl: true }),
                box('w1', 360, 10, 140, 32, 'Node 1 (web server)'), box('w2', 360, 57, 140, 32, 'Node 2 (web server)'), box('w3', 360, 104, 140, 32, 'Node 3 (web server)')],
              edges: [{ from: 'rq.e', to: 'lb.w' }, { from: 'lb.e', to: 'w1.w' }, { from: 'lb.e', to: 'w2.w' }, { from: 'lb.e', to: 'w3.w' }],
            }],
            tip: 'HP – LB – HA.',
          },
          {
            id: 'u5-clu-vs-smp', kind: 'compare',
            q: 'Compare clusters with SMP.',
            a: `| | SMP | Cluster |
|---|---|---|
| Unit | processors inside **one computer** | **whole computers (nodes)** |
| Memory | **one shared memory** | each node has **its own memory** |
| OS | **single OS** | **one OS per node** + cluster software |
| Communication | shared memory over the bus (fast) | **messages over a LAN / high-speed link** (slower) |
| Scalability | limited (bus contention) | **high**: add nodes |
| Availability | one processor failure tolerated | node failure tolerated (**HA**, standby server) |
| Management | easier: looks like a single machine | needs cluster management software |
| Flynn | MIMD, tightly coupled | MIMD, loosely coupled |`,
            keys: ['one computer', 'whole computers (nodes)', 'one shared memory', 'its own memory', 'single OS', 'one OS per node', 'high'],
          },
          {
            id: 'u5-clu-pyq9', kind: 'pyq',
            q: 'What is a cluster? Explain cluster configurations, types of clusters and their advantages and disadvantages. [5]',
            a: `**Cluster**: interconnected whole computers (**nodes**) working as **one unified computing resource**, each node with its own OS, linked by a fast LAN and managed by cluster software.

**Configurations** (draw both):
- (a) **Standby server, no shared disk**: nodes with their own disks joined only by a **high-speed message link**; the standby takes over if the primary fails.
- (b) **Shared disk**: message link + a **common RAID disk** that all nodes access.

**Types**: **High Performance** (advanced computation, nodes communicate while working); **Load balancing** (requests spread over nodes, web hosting); **High Availability** (redundant backup nodes).

**Advantages**: high performance, easy to manage, scalable, availability, flexibility.
**Disadvantages**: high cost, problem in finding faults, more space needed.`,
            keys: ['nodes', 'one unified computing resource', 'Standby server', 'high-speed message link', 'Shared disk', 'RAID', 'Load balancing', 'High Availability', 'high cost'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u5-mc',
        title: '9. Multicore Processor',
        cards: [
          {
            id: 'u5-mc-def', kind: 'def',
            q: 'What is a multicore processor (chip multiprocessor)? Explain with a diagram.',
            a: `A processor that has **more than one core on a single chip** is a **multicore processor** (chip multiprocessor).
- It comprises multiple processing units, **cores**, each of which can **independently execute distinct tasks**; each core has **its own ALU, control unit and registers**.
- Each core has a **private cache** (individual memory); the cores share a **shared cache**.
- The design allows **communication between all cores**, which divide and assign the processing duties.
- Processed data goes back to main memory through a **single common gateway (bus interface)** to the off-chip components.`,
            keys: ['more than one core on a single chip', 'cores', 'independently execute distinct tasks', 'its own ALU, control unit and registers', 'private cache', 'shared cache', 'bus interface'],
            dg: [{
              type: 'blocks', w: 520, h: 270, caption: 'Fig 5.22: Multicore processor',
              nodes: [box('chip', 10, 10, 500, 180, '', { dim: true }), box('lbl', 400, 12, 100, 16, 'Chip boundary', { shape: 'text' }),
                ...[0, 1, 2, 3].flatMap((i) => [box('k' + i, 24 + i * 122, 32, 108, 36, 'Core ' + (i + 1)), box('pc' + i, 24 + i * 122, 74, 108, 34, 'Private cache')]),
                box('sc', 24, 116, 474, 30, 'Shared memory (shared cache)', { hl: true }), box('bi', 24, 152, 474, 26, 'Bus interface'),
                box('off', 175, 226, 170, 34, 'Off-chip components')],
              edges: [...both('bi.s', 'off.n')],
            }],
          },
          {
            id: 'u5-mc-vars', kind: 'list',
            q: 'What are the variables in a multicore organization?',
            a: `The main **variables in multicore organization** are:
1. **Number of core processors** on the chip.
2. **Number of levels of cache memory** on the chip.
3. **Amount of cache memory that is shared** (among the cores).

The four organization alternatives (dedicated L1, dedicated L2, shared L2, shared L3) are combinations of these choices.`,
            keys: ['variables in multicore organization', 'Number of core processors', 'Number of levels of cache memory', 'Amount of cache memory that is shared'],
            tip: 'Cores, Levels, Sharing.',
          },
          {
            id: 'u5-mc-alt', kind: 'compare',
            q: 'Explain the multicore organization alternatives with diagrams and examples.',
            a: `| Alternative | Description | Example |
|---|---|---|
| **(a) Dedicated L1 cache** | each core has its own L1, split into **L1-D (data)** and **L1-I (instruction)**; L2 is **off-chip / outside the cores** | **ARM11 MPCore** |
| **(b) Dedicated L2 cache** | each core has its own L1 **and its own on-chip L2** | **AMD Opteron** |
| **(c) Shared L2 cache** | dedicated L1 per core; **one L2 shared by all cores** | **Intel Core Duo** |
| **(d) Shared L3 cache** | dedicated L1 and L2 per core; **an L3 shared by all cores** | **Intel Core i7** |

Trend: as chips get more transistors, more cache levels go on chip and the last level becomes shared.`,
            keys: ['Dedicated L1 cache', 'L1-D', 'L1-I', 'ARM11 MPCore', 'Dedicated L2 cache', 'AMD Opteron', 'Shared L2 cache', 'Intel Core Duo', 'Shared L3 cache', 'Intel Core i7'],
            tip: 'a-b-c-d = ARM, AMD, Core Duo, Core i7.',
            dg: [
              { type: 'row', arrow: ' ', items: [mcAlt('a', '(a) Dedicated L1 cache (ARM11 MPCore)'), mcAlt('b', '(b) Dedicated L2 cache (AMD Opteron)')], caption: 'Fig 5.23 (a, b): Multicore organization alternatives' },
              { type: 'row', arrow: ' ', items: [mcAlt('c', '(c) Shared L2 cache (Intel Core Duo)'), mcAlt('d', '(d) Shared L3 cache (Intel Core i7)')], caption: 'Fig 5.23 (c, d): Multicore organization alternatives' },
            ],
          },
          {
            id: 'u5-mc-shared', kind: 'list',
            q: 'What are the advantages of a shared (L2/L3) cache over dedicated caches in a multicore chip?',
            a: `1. **Constructive interference**: a block fetched by one core may be used by another core, **reducing the overall miss rate**.
2. Data shared by several cores is **not replicated** at the shared cache level.
3. The **amount of cache given to each core can vary dynamically** with its needs.
4. **Inter-core communication** is easy to implement via **shared memory locations**.`,
            keys: ['Constructive interference', 'reducing the overall miss rate', 'not replicated', 'vary dynamically', 'Inter-core communication', 'shared memory locations'],
          },
          {
            id: 'u5-mc-adv', kind: 'list',
            q: 'State the advantages of multicore processors.',
            a: `1. **Higher performance through thread-level parallelism**: several programs/threads run **truly in parallel** on different cores.
2. **Better performance per watt**: several slower cores consume **less power** than one very fast core at a high clock frequency.
3. Cores on the same chip **communicate much faster** (shared cache) than separate processor chips.
4. **Less board space and lower cost** than an equivalent multi-chip multiprocessor.
5. **Better multitasking and responsiveness**; one core can handle background tasks.`,
            keys: ['thread-level parallelism', 'truly in parallel', 'performance per watt', 'less power', 'communicate much faster', 'Less board space and lower cost', 'multitasking'],
          },
          {
            id: 'u5-mc-pyq10', kind: 'pyq',
            q: 'Explain the multicore organization alternatives with diagrams. List the typical features of the Intel Core i7 processor. [5]',
            a: `**Variables**: number of cores, number of cache levels on chip, amount of shared cache.

**Alternatives** (draw the four boxes):
- (a) **Dedicated L1** (L1-D + L1-I per core, L2 off-chip): ARM11 MPCore.
- (b) **Dedicated L2** (L1 + L2 per core on chip): AMD Opteron.
- (c) **Shared L2** (L1 per core, one L2 for all): Intel Core Duo.
- (d) **Shared L3** (L1 + L2 per core, one L3 for all): Intel Core i7.
Shared caches give constructive interference, no replication of shared data, dynamic allocation and easy inter-core communication.

**Intel Core i7 features**
1. **Four SMT cores** (CPU-0 to CPU-3), each running **two threads (Hyper-Threading)** ⇒ 8 logical processors.
2. Dedicated **L1-D 32 KB + L1-I 32 KB** per core.
3. Dedicated **L2 256 KB** per core.
4. **Shared L3 8 MB**.
5. On-chip **DDR3 memory controller** (3 channels): lower memory latency.
6. **QuickPath Interconnect (QPI)**: point-to-point, cache-coherent link replacing the front-side bus.`,
            keys: ['Dedicated L1', 'Dedicated L2', 'Shared L2', 'Shared L3', 'Hyper-Threading', '256 KB', '8 MB', 'DDR3 memory controller', 'QuickPath Interconnect'],
            dg: [mcAlt('d', 'Fig 5.23 (d): Shared L3 cache organization used by the Core i7')],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u5-i7',
        title: '10. Intel Core i7 and AMD Opteron',
        cards: [
          {
            id: 'u5-i7-features', kind: 'list',
            q: 'Explain the typical features of the multicore Intel Core i7 processor with its block diagram.',
            a: `1. **Multiple cores**: four **SMT (simultaneous multithreading)** cores, CPU-0 to CPU-3; each runs **two threads (Hyper-Threading)**, so 4 cores appear as **8 logical processors**.
2. **Dedicated L1 cache**: per core, **L1-D 32 KB** (data) and **L1-I 32 KB** (instruction).
3. **Dedicated L2 cache**: **256 KB** per core.
4. **Shared L3 cache**: one **8 MB** L3 shared by all cores.
5. **DDR3 memory controller** integrated on the chip (brought from the external chipset onto the die), **3 channels**: reduces memory latency.
6. **QuickPath Interconnect (QPI)**: high-speed, **point-to-point, cache-coherent** link to other processors and the I/O hub, **replacing the front-side bus**.`,
            keys: ['SMT', 'Hyper-Threading', '8 logical processors', '32 KB', '256 KB', '8 MB', 'DDR3 memory controller', 'QuickPath Interconnect', 'front-side bus'],
            dg: [quad(['CPU-0\nSMT core', 'CPU-1\nSMT core', 'CPU-2\nSMT core', 'CPU-3\nSMT core'], 'L2 cache (256 KB)', 'Shared L3 cache (8 MB)', 'QuickPath\nInterconnect (QPI)', 'DDR3 Memory\nController (3 channels)', 'Fig 5.24: Intel Core i7 block diagram (4-core version)')],
          },
          {
            id: 'u5-amd-features', kind: 'list',
            q: 'Explain the features of the AMD Opteron multicore processor with its block diagram.',
            a: `1. **Multiple cores on one die**, each with **dedicated L1-D and L1-I** caches.
2. **Dedicated L2 cache per core**: organization (b), dedicated L2.
3. **Integrated memory controller** on the processor chip for direct, **low-latency access to DDR memory**.
4. **HyperTransport links**: high-speed **point-to-point interconnect** between processors and to I/O (AMD’s counterpart of Intel QPI).
5. A **system request interface / crossbar switch** connects the cores, memory controller and HyperTransport links.`,
            keys: ['dedicated L1-D and L1-I', 'Dedicated L2 cache per core', 'Integrated memory controller', 'low-latency access to DDR memory', 'HyperTransport', 'point-to-point interconnect', 'crossbar switch'],
            dg: [quad(['Core 0', 'Core 1', 'Core 2', 'Core 3'], 'L2 cache\n(dedicated)', 'System request interface / crossbar switch', 'HyperTransport links', 'Integrated DDR\nmemory controller', 'Fig 5.25: AMD Opteron multicore organization')],
          },
          {
            id: 'u5-i7-vs-amd', kind: 'compare',
            q: 'Compare the Intel Core i7 and AMD Opteron multicore organizations.',
            a: `| Feature | Intel Core i7 | AMD Opteron |
|---|---|---|
| Organization | **(d) shared L3** | **(b) dedicated L2** |
| L1 | dedicated L1-D + L1-I (32 KB each) | dedicated L1-D + L1-I |
| L2 | dedicated 256 KB per core | dedicated per core |
| Last-level shared structure | **8 MB shared L3** | **system request interface / crossbar** |
| Threads | **SMT / Hyper-Threading**, 2 per core | (one per core in the notes) |
| Memory controller | **on-chip DDR3, 3 channels** | **integrated DDR** controller |
| Interconnect | **QuickPath Interconnect (QPI)** | **HyperTransport** |

Common: several cores per die, integrated memory controller, point-to-point links instead of a shared front-side bus.`,
            keys: ['shared L3', 'dedicated L2', 'crossbar', 'Hyper-Threading', 'QuickPath Interconnect (QPI)', 'HyperTransport', 'integrated'],
          },
        ],
      },
    ],
  });
})();
