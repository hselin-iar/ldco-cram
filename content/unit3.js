/* Unit 3: Sequential Logic Design. Source: Unit_3_Sequential_Logic_Design.pdf */
window.CRAM = window.CRAM || [];
(function () {
  const F = '```';

  // ---------- diagram helpers ----------
  // K-map from variable names, 1s, don't-cares and the product terms of the answer (each term becomes a drawn group)
  const lits = (t) => [...String(t).matchAll(/(Q\d|[A-Z])('?)/g)].map((m) => [m[1], m[2] ? 0 : 1]);
  const cellsOf = (vars, t) => {
    const n = vars.length, L = lits(t), out = [];
    for (let m = 0; m < 1 << n; m++) if (L.every(([v, b]) => ((m >> (n - 1 - vars.indexOf(v))) & 1) === b)) out.push(m);
    return out;
  };
  const km = (vars, ones, dcs, terms, caption) => ({ type: 'kmap', n: vars.length, vars, ones, dcs, groups: terms.map((t) => ({ cells: cellsOf(vars, t), label: t })), caption });

  // waveforms of a counter: states[0] = initial, states[k] = after clock pulse k; neg-edge clock '10' per pulse, pos-edge '01'
  function cwaves(states, nb, o = {}) {
    const P = states.length - 1, steps = 2 * P + 1;
    const clock = o.edge === 'pos' ? '01'.repeat(P) + '0' : '10'.repeat(P) + '1';
    const at = (s) => states[Math.floor((s + 1) / 2)];
    const sig = [{ name: o.clk || 'CLK', wave: clock }];
    for (let b = 0; b < nb; b++) sig.push({ name: (o.names || [])[b] || 'Q' + b, wave: Array.from({ length: steps }, (_, s) => (at(s) >> b) & 1).join('') });
    const notes = states.map((v, k) => ({ at: k === 0 ? 0 : 2 * k - 1, text: String(o.label ? o.label(v) : v) }));
    return { type: 'timing', step: o.step || 24, signals: sig, notes, caption: o.caption };
  }

  // block-diagram pieces
  const T = (id, x, y, text, align) => ({ id, x, y: y - 8, w: 0, h: 16, shape: 'text', text, align: align || 'start' });
  const wire = (from, to, via, extra) => ({ from, to, via, arrow: false, ...extra });
  // a flip-flop box with pin labels on the left/right; returns nodes + pin coordinates
  function ffBox(id, x, y, title, left, right, o = {}) {
    const w = o.w || 96, h = o.h || 90;
    const py = (arr, i) => y + Math.round((h * (i + 1)) / (arr.length + 1));
    const nodes = [{ id, x, y, w, h, text: title }];
    left.forEach((l, i) => { if (l) nodes.push(T(`${id}_l${i}`, x + 5, py(left, i), l)); });
    right.forEach((l, i) => { if (l) nodes.push(T(`${id}_r${i}`, x + w - 6 - l.length * 8, py(right, i), l)); });
    if (o.top) nodes.push(T(`${id}_tp`, x + w / 2, y + 11, o.top, 'middle'));
    if (o.bot) nodes.push(T(`${id}_bt`, x + w / 2, y + h - 11, o.bot, 'middle'));
    return { nodes, L: (i) => [x, py(left, i)], R: (i) => [x + w, py(right, i)], top: [x + w / 2, y], bot: [x + w / 2, y + h] };
  }

  // n-stage ripple counter: FF0 gets the clock, Q (up) or Q' (down) of each stage clocks the next
  function rippleFig(n, o = {}) {
    const pitch = 180, x0 = 70, y = 70, nodes = [], edges = [];
    const tff = o.t;
    for (let k = 0; k < n; k++) {
      const x = x0 + k * pitch;
      const f = ffBox('f' + k, x, y, 'FF' + k, tff ? ['T', '○▷'] : ['J', '○▷', 'K'], ['Q', "Q'"], { bot: o.clr ? 'CLR' : undefined });
      nodes.push(...f.nodes);
      const ins = tff ? [0] : [0, 2];
      ins.forEach((i) => { const [px, py] = f.L(i); edges.push(wire([px - 22, py], [px, py])); nodes.push(T(`one${k}${i}`, px - 32, py, '1')); });
      const [cx, cy] = f.L(1);
      if (k === 0) edges.push({ from: [12, cy], to: [cx, cy], label: 'CLK', lx: 30, ly: cy - 11 });
      const [qx, qy] = f.R(0), [qbx, qby] = f.R(1);
      const tapX = qx + 24;
      edges.push(wire([qx, qy], [tapX, qy]));
      edges.push({ from: [tapX, qy], to: [tapX, 22], dot: true });
      nodes.push(T('ql' + k, tapX, 12, 'Q' + k, 'middle'));
      if (k < n - 1) {
        const nx = x0 + (k + 1) * pitch;
        if (o.down) edges.push(wire([qbx, qby], [nx, cy], [[qbx + 44, qby], [qbx + 44, cy]]));
        else edges.push(wire([tapX, qy], [nx, cy], [[tapX, cy]]));
      }
    }
    if (o.clr) {
      const yb = y + 90 + 26;
      for (let k = 0; k < n; k++) edges.push(wire([x0 + k * pitch + 48, yb], [x0 + k * pitch + 48, y + 90], undefined, { dot: k > 0 && k < n - 1 }));
      edges.push(wire([x0 + 48, yb], [x0 + (n - 1) * pitch + 48, yb]));
      if (o.clrLabel) nodes.push(T('clrl', x0 + 60, yb + 13, o.clrLabel));
    }
    return { type: 'blocks', w: x0 + (n - 1) * pitch + 96 + 50, h: o.clr ? 230 : 180, nodes, edges, caption: o.caption };
  }

  // synchronous circuit: FF boxes in a row, each input fed by a labelled signal, common clock underneath
  function syncFig(ffs, o = {}) {
    const pitch = o.pitch || 230, x0 = o.x0 || 120, y = 40, nodes = [], edges = [];
    const yc = y + 90 + 34;
    ffs.forEach((ff, k) => {
      const x = x0 + k * pitch;
      const f = ffBox('s' + k, x, y, ff.title, ff.ins.map((p) => p[0]), ['Q', "Q'"], { bot: o.neg ? '○▷' : '▷' });
      nodes.push(...f.nodes);
      edges.push(wire([f.bot[0], yc], f.bot, undefined, { dot: k < ffs.length - 1 }));
      ff.ins.forEach(([, sig], i) => {
        const [px, py] = f.L(i);
        edges.push(wire([px - 24, py], [px, py]));
        nodes.push(T(`sg${k}${i}`, px - 28 - Math.round(sig.length * 7.6), py, sig));
      });
      const [qx, qy] = f.R(0);
      edges.push({ from: [qx, qy], to: [qx + 30, qy] });
      nodes.push(T('qo' + k, qx + 34, qy, ff.out || 'Q' + k));
      if (ff.outb) { const [bx, by] = f.R(1); edges.push({ from: [bx, by], to: [bx + 30, by] }); nodes.push(T('qb' + k, bx + 34, by, ff.outb)); }
    });
    const xl = x0 + (ffs.length - 1) * pitch + 48;
    edges.push(wire([20, yc], [xl, yc], undefined, { label: 'CLK (common)', lx: 60, ly: yc + 12 }));
    const outW = Math.max(...ffs.map((f) => (f.out || 'Q0').length)) * 8;
    return { type: 'blocks', w: x0 + (ffs.length - 1) * pitch + 96 + 50 + outW, h: yc + 26, nodes, edges, caption: o.caption };
  }

  // cross-coupled NAND flip-flop: inputs of G3 (top) and G4 (bottom), optional Pr into G1 and Cr into G2
  function nandFF(top, bot, o = {}) {
    const nodes = [], edges = [];
    const maxL = Math.max(...[...top, ...bot].filter((s) => s !== 'CLK').map((s) => s.length));
    const X = Math.max(70, Math.round(maxL * 7.8) + 24); // input stubs start here
    const oy = o.pr ? 26 : 0, gx3 = X + 50, gx1 = gx3 + 150, GW = 62;
    const g = (id, x, y, h) => nodes.push({ id, x, y, w: GW, h, shape: 'nand' }, T(id + 't', x + 14, y + h / 2, id));
    const gin = (y, h, k, n) => y + Math.round((h * (k + 1)) / (n + 1));
    const h34 = 54, g3y = 30 + oy, g4y = 170 + oy, h12 = o.pr ? 70 : 54, g1y = (o.pr ? 22 : 30) + oy, g2y = (o.pr ? 162 : 170) + oy;
    g('G3', gx3, g3y, h34); g('G4', gx3, g4y, h34); g('G1', gx1, g1y, h12); g('G2', gx1, g2y, h12);
    const inputs = (arr, gy, tag) => arr.forEach((s, k) => {
      if (s === 'CLK') return;
      const yy = gin(gy, h34, k, arr.length);
      edges.push(wire([X, yy], [gx3, yy]));
      nodes.push(T(tag + k, X - 6 - Math.round(s.length * 7.8), yy, s));
    });
    inputs(top, g3y, 'ti'); inputs(bot, g4y, 'bi');
    const ct = top.indexOf('CLK'), cb = bot.indexOf('CLK');
    if (ct >= 0 && cb >= 0) {
      const y1 = gin(g3y, h34, ct, top.length), y2 = gin(g4y, h34, cb, bot.length), ym = (y1 + y2) / 2, vx = X + 16;
      edges.push(wire([X - 40, ym], [vx, ym], undefined, { label: 'CLK', lx: X - 20, ly: ym - 11 }));
      edges.push(wire([vx, y1], [vx, y2]));
      edges.push(wire([vx, y1], [gx3, y1])); edges.push(wire([vx, y2], [gx3, y2]));
    }
    const n1 = o.pr ? 3 : 2;
    const g1in = (k) => gin(g1y, h12, k, n1), g2in = (k) => gin(g2y, h12, k, n1);
    const mx = (gx3 + GW + gx1) / 2;
    // G3 -> G1 (input after Pr), G4 -> G2 (input before Cr)
    const t1 = o.pr ? 1 : 0, b2 = 1;
    edges.push(wire([gx3 + GW, g3y + h34 / 2], [gx1, g1in(t1)], [[mx, g3y + h34 / 2], [mx, g1in(t1)]]));
    edges.push(wire([gx3 + GW, g4y + h34 / 2], [gx1, g2in(b2)], [[mx, g4y + h34 / 2], [mx, g2in(b2)]]));
    // outputs and cross-coupling
    const qy = g1y + h12 / 2, qby = g2y + h12 / 2, ox = gx1 + GW, W = ox + 110;
    edges.push({ from: [ox, qy], to: [W - 30, qy] }); nodes.push(T('Q', W - 24, qy, 'Q'));
    edges.push({ from: [ox, qby], to: [W - 30, qby] }); nodes.push(T('Qb', W - 24, qby, "Q'"));
    const fbQ = g2in(0), fbQb = g1in(n1 - 1), qx = ox + 26, qbx = ox + 50;
    edges.push(wire([qx, qy], [gx1, fbQ], [[qx, qy + 34], [gx1 - 18, qby - 44], [gx1 - 18, fbQ]], { dot: true }));
    edges.push(wire([qbx, qby], [gx1, fbQb], [[qbx, qby - 34], [gx1 - 10, qy + 44], [gx1 - 10, fbQb]], { dot: true }));
    const H = g2y + h12 + (o.pr ? 34 : 20);
    if (o.pr) {
      edges.push(wire([gx1 - 28, 4], [gx1, g1in(0)], [[gx1 - 28, g1in(0)]])); nodes.push(T('pr', gx1 - 22, 12, 'Pr (active low)'));
      edges.push(wire([gx1 - 28, H - 4], [gx1, g2in(2)], [[gx1 - 28, g2in(2)]])); nodes.push(T('cr', gx1 - 22, H - 12, 'Cr (active low)'));
    }
    return { type: 'blocks', w: W, h: H, nodes, edges, caption: o.caption };
  }

  // ---------- shared figures ----------
  const FIG_SEQ = {
    type: 'blocks', w: 520, h: 210, caption: 'Fig 3.1: Sequential circuit = combinational circuit + memory element with feedback',
    nodes: [
      { id: 'c', x: 170, y: 20, w: 170, h: 64, text: 'Combinational\ncircuit', hl: true },
      { id: 'm', x: 190, y: 130, w: 130, h: 50, text: 'Memory\nelement' },
    ],
    edges: [
      { from: [20, 40], to: 'c.w-12', label: 'External inputs', lx: 80, ly: 28 },
      { from: 'c.e-12', to: [500, 40], label: 'External outputs', lx: 430, ly: 28 },
      { from: 'c.e14', to: 'm.e', via: [[380, 66], [380, 155]], label: 'Next state', lx: 440, ly: 110 },
      { from: 'm.w', to: 'c.w14', via: [[130, 155], [130, 66]], label: 'Present state', lx: 70, ly: 110 },
    ],
  };
  const FIG_TYPES = {
    type: 'row', arrow: 'vs', items: [
      { type: 'blocks', w: 330, h: 120, caption: 'Fig 3.2(a): Asynchronous: no clock, input levels/pulses act at once', nodes: [{ id: 's', x: 100, y: 20, w: 120, h: 60, text: 'Sequential\ncircuit' }], edges: [
        { from: [10, 40], to: 's.w-10', label: 'Input levels', lx: 50, ly: 28 }, { from: [10, 62], to: 's.w12' },
        { from: 's.e-10', to: [320, 40], label: 'Outputs', lx: 275, ly: 28 }, { from: 's.e12', to: [320, 62] }] },
      { type: 'blocks', w: 330, h: 140, caption: 'Fig 3.2(b): Synchronous: state changes only on clock pulses', nodes: [{ id: 's', x: 100, y: 20, w: 120, h: 60, text: 'Sequential\ncircuit', hl: true }], edges: [
        { from: [10, 40], to: 's.w-10', label: 'Input levels', lx: 50, ly: 28 }, { from: [10, 62], to: 's.w12' },
        { from: 's.e-10', to: [320, 40], label: 'Outputs', lx: 275, ly: 28 }, { from: 's.e12', to: [320, 62] },
        { from: [60, 120], to: 's.s', via: [[160, 120]], label: 'Clock pulses', lx: 60, ly: 108 }] },
    ],
  };
  const FIG_XINV = {
    type: 'blocks', w: 330, h: 150, caption: 'Fig 3.3: Two cross-coupled inverters: a 1-bit memory (Q = 1, Q\' = 0 is held for ever, and vice-versa)',
    nodes: [
      { id: 'g1', x: 120, y: 20, w: 56, h: 36, shape: 'not' }, { id: 'g2', x: 120, y: 96, w: 56, h: 36, shape: 'not' },
      T('l1', 128, 38, 'G1'), T('l2', 128, 114, 'G2'), T('q', 290, 38, 'Q'), T('qb', 290, 114, "Q'"),
    ],
    edges: [
      { from: 'g1.e', to: [284, 38] }, { from: 'g2.e', to: [284, 114] },
      wire([230, 38], 'g2.w', [[230, 60], [96, 92], [96, 114]], { dot: true }),
      wire([250, 114], 'g1.w', [[250, 92], [90, 60], [90, 38]], { dot: true }),
    ],
  };
  const FIG_SRLATCH = nandFF(['S'], ['R'], { caption: 'Fig 3.4: S-R latch with NAND gates: G1, G2 = memory cell, G3, G4 (inverters) let data in' });
  const FIG_SRFF = nandFF(['S', 'CLK'], ['CLK', 'R'], { caption: 'Fig 3.5: Clocked S-R flip-flop: CLK = 0 forces G3 = G4 = 1 (hold)' });
  const FIG_SRPC = nandFF(['S', 'CLK'], ['CLK', 'R'], { pr: true, caption: 'Fig 3.6: S-R flip-flop with asynchronous Preset (into G1) and Clear (into G2)' });
  const FIG_JK = nandFF(["Q' (fed back)", 'J', 'CLK'], ['CLK', 'K', 'Q (fed back)'], { pr: true, caption: "Fig 3.7: J-K flip-flop: Q' fed back to G3 and Q to G4, so J = K = 1 toggles" });
  const FIG_D = nandFF(['D', 'CLK'], ['CLK', "D' (via inverter)"], { caption: "Fig 3.10: D flip-flop: S = D, R = D' so S = R = 1 can never occur" });

  const FIG_MS = {
    type: 'blocks', w: 640, h: 230, caption: "Fig 3.9: Master-slave J-K: master enabled while CK = 1, slave (clocked by CK') copies it when CK falls; slave Q, Q' are fed back to the master",
    nodes: [
      { id: 'm', x: 150, y: 50, w: 150, h: 100, text: 'MASTER\n(clocked SR/JK)', hl: true },
      { id: 's', x: 400, y: 50, w: 150, h: 100, text: 'SLAVE\n(clocked SR)' },
      { id: 'inv', x: 330, y: 186, w: 40, h: 28, shape: 'not' },
      T('mj', 156, 64, 'J'), T('mjf', 156, 84, "Q'"), T('mkf', 156, 116, 'Q'), T('mk', 156, 136, 'K'), T('mq', 270, 72, 'Qm'), T('mqb', 266, 128, "Qm'"),
      T('ss', 406, 72, 'S'), T('sr', 406, 128, 'R'), T('sq', 532, 72, 'Q'), T('sqb', 526, 128, "Q'"),
      T('fb1', 8, 84, "Q' (from slave)"), T('fb2', 8, 116, 'Q (from slave)'),
    ],
    edges: [
      { from: [40, 64], to: [150, 64], label: 'J', lx: 30, ly: 64 }, { from: [40, 136], to: [150, 136], label: 'K', lx: 30, ly: 136 },
      wire([124, 84], [150, 84]), wire([124, 116], [150, 116]),
      { from: [300, 72], to: [400, 72] }, { from: [300, 128], to: [400, 128] },
      { from: [550, 72], to: [630, 72] }, { from: [550, 128], to: [630, 128] },
      wire([20, 200], 'm.s', [[225, 200]], { label: 'CK', lx: 34, ly: 188 }), wire([225, 200], 'inv.w', undefined, { dot: true }),
      { from: 'inv.e', to: 's.s', via: [[475, 200]], label: "CK'", lx: 440, ly: 212 },
    ],
  };

  const FIG_CONV = {
    type: 'blocks', w: 520, h: 190, caption: 'Fig 3.12: Conversion model: the conversion logic turns the required FF\'s inputs (and Q) into the given FF\'s inputs',
    nodes: [
      { id: 'cl', x: 130, y: 40, w: 130, h: 80, text: 'Conversion\nlogic', sub: '(combinational)', hl: true },
      { id: 'ff', x: 300, y: 40, w: 110, h: 80, text: 'Given\nflip-flop' },
    ],
    edges: [
      { from: [10, 70], to: 'cl.w-10', label: 'Inputs', lx: 50, ly: 58 },
      { from: 'cl.e', to: 'ff.w' },
      { from: 'ff.e-20', to: [500, 60], label: 'Q', lx: 480, ly: 50 },
      { from: 'ff.e20', to: [500, 100], label: "Q'", lx: 480, ly: 90 },
      { from: [450, 60], to: 'cl.n', via: [[450, 18], [195, 18]], dot: true, label: 'Q, Q\' fed back', lx: 330, ly: 10 },
      { from: [20, 168], to: 'ff.s', via: [[355, 168]], label: 'CLK', lx: 40, ly: 156 },
    ],
  };

  const fsmBlock = (mealy) => ({
    type: 'blocks', w: 760, h: 200,
    caption: mealy ? 'Fig 3.24: Mealy machine: output logic is fed by the present state AND the inputs' : 'Fig 3.25: Moore machine: output logic is fed by the present state only',
    nodes: [
      { id: 'ns', x: 100, y: 50, w: 130, h: 60, text: 'Next-state\nlogic' },
      { id: 'm', x: 320, y: 50, w: 120, h: 60, text: 'Memory\n(flip-flops)' },
      { id: 'o', x: 550, y: 50, w: 120, h: 60, text: 'Output\nlogic', hl: true },
    ],
    edges: [
      { from: [10, 70], to: 'ns.w-10', label: 'Inputs X', lx: 50, ly: 56 },
      { from: 'ns.e', to: 'm.w', label: 'excitation', lx: 275, ly: 68 },
      { from: 'm.e', to: 'o.w', label: 'present state', lx: 495, ly: 68 },
      { from: [480, 80], to: 'ns.w20', via: [[480, 150], [70, 150], [70, 100]], dot: true },
      ...(mealy ? [{ from: [40, 70], to: 'o.w-18', via: [[40, 20], [520, 20], [520, 62]], dot: true, hl: true }] : []),
      { from: 'o.e', to: [750, 80], label: 'Outputs Z', lx: 712, ly: 66 },
      { from: [380, 190], to: 'm.s', label: 'Clock', lx: 410, ly: 178 },
    ],
  });
  const FIG_MEALY = fsmBlock(true);
  const FIG_MOORE = fsmBlock(false);

  const FSM_ABC = {
    type: 'fsm', w: 360, h: 270, start: 'A', caption: 'Fig 3.26(b): Mealy state diagram, arcs labelled input/output',
    states: [{ id: 'A', x: 90, y: 90 }, { id: 'B', x: 280, y: 90 }, { id: 'C', x: 185, y: 185 }],
    edges: [
      { from: 'A', to: 'A', label: '0/0', loop: 'n' }, { from: 'A', to: 'B', label: '1/0' }, { from: 'B', to: 'A', label: '1/0' },
      { from: 'B', to: 'C', label: '0/1' }, { from: 'C', to: 'A', label: '0/0' }, { from: 'C', to: 'C', label: '1/1', loop: 's' },
    ],
  };
  const FSM_1010 = {
    type: 'fsm', w: 560, h: 300, start: 'A', caption: 'Fig 3.34: 1010 overlapping detector (Mealy): A = start, B = "1", C = "10", D = "101"',
    states: [{ id: 'A', x: 80, y: 190 }, { id: 'B', x: 210, y: 190 }, { id: 'C', x: 340, y: 190 }, { id: 'D', x: 470, y: 190 }],
    edges: [
      { from: 'A', to: 'A', label: '0/0', loop: 'n' }, { from: 'A', to: 'B', label: '1/0' }, { from: 'B', to: 'B', label: '1/0', loop: 'n' },
      { from: 'B', to: 'C', label: '0/0' }, { from: 'C', to: 'A', label: '0/0', bend: 110 }, { from: 'C', to: 'D', label: '1/0' },
      { from: 'D', to: 'C', label: '0/1', hl: true }, { from: 'D', to: 'B', label: '1/0', bend: -60 },
    ],
  };

  // excitation helpers used in tables below
  const SEQ_UP3 = [0, 1, 2, 3, 4, 5, 6, 7, 0];
  const SEQ_DN3 = [0, 7, 6, 5, 4, 3, 2, 1, 0];

  window.CRAM.push({
    unit: 3,
    title: 'Sequential Logic Design',
    cheat: [
      ['Notation', "X' = complement of X (the notes draw a bar); Qₙ = present state, Qₙ₊₁ = next state after the clock"],
      ['Sequential circuit', 'Output depends on present inputs AND past state (memory); combinational logic + memory with feedback'],
      ['Async vs sync', 'Asynchronous: no clock, changes as soon as inputs change (fast, hard to design). Synchronous: changes only at clock'],
      ['Latch vs flip-flop', 'Latch: level-sensitive, no clock. Flip-flop: clocked, responds only at clock pulse/edge'],
      ['SR (NAND latch)', 'S R = 00 hold, 01 reset, 10 set, 11 forbidden (Q = Q\' = 1)'],
      ['SR equation', "Qₙ₊₁ = S + R'Q, with SR = 0"],
      ['JK equation', "Qₙ₊₁ = JQ' + K'Q; J = K = 1 toggles"],
      ['D equation', 'Qₙ₊₁ = D (delay / data latch); S = D, R = D\''],
      ['T equation', "Qₙ₊₁ = TQ' + T'Q = T ⊕ Q; T = 1 toggles (÷2); J = K = T"],
      ['Excitation 0→0 / 0→1', 'SR: 0X / 10   JK: 0X / 1X   T: 0 / 1   D: 0 / 1'],
      ['Excitation 1→0 / 1→1', 'SR: 01 / X0   JK: X1 / X0   T: 1 / 0   D: 0 / 1'],
      ['Preset / Clear', 'Asynchronous, active-low, independent of clock: Pr = 0 → Q = 1, Cr = 0 → Q = 0; both 0 not allowed; both 1 = normal'],
      ['Race-around', 'Level-triggered JK with J = K = 1 toggles repeatedly while CLK = 1 when tp > Δt; end state uncertain'],
      ['Avoid race-around', "tp < Δt < T, edge triggering, or master-slave JK (master on CK, slave on CK')"],
      ['Conversions', "SR→D: S = D, R = D'. JK→T: J = K = T. SR→JK: S = JQ', R = KQ. JK→D: J = D, K = D'. D→T: D = T ⊕ Q"],
      ['Timing parameters', 'Setup ts: stable before edge; hold th: stable after edge; tpLH / tpHL: clock-to-output delay; fmax'],
      ['n-bit counter', '2ⁿ states, counts 0 to 2ⁿ − 1; MOD-N needs smallest n with N ≤ 2ⁿ'],
      ['Ripple counter', 'FF0 gets clock, Q (up) or Q\' (down) of each stage clocks the next (−ve edge); delay n·tpd, fmax = 1/(n·tpd)'],
      ['Frequency division', 'Each toggle stage ÷2: Q0 = f/2, Q1 = f/4, Q2 = f/8; MOD-N output = f/N'],
      ['MOD-N ripple reset', 'NAND the Q outputs that are 1 in N (binary) → active-low CLR of all FFs (state N is only momentary)'],
      ['Sync counter (T)', 'Up: T0 = 1, T1 = Q0, T2 = Q1Q0. Down: T0 = 1, T1 = Q0\', T2 = Q1\'Q0\''],
      ['MOD-6 sync (JK)', "J0 = K0 = 1; J1 = Q2'Q0, K1 = Q0; J2 = Q1Q0, K2 = Q0 (self-starting)"],
      ['IC 7490', 'Async decade counter: MOD-2 (CLK A→QA) + MOD-5 (CLK B→QB QC QD); QA→CLK B gives MOD-10; R0 reset 0, R9 set 9 (active high)'],
      ['7490 pins', '14 CLK A, 1 CLK B, 12 QA, 9 QB, 8 QC, 11 QD, 2-3 R0, 6-7 R9, 5 VCC, 10 GND, 4 & 13 NC'],
      ['7490 MOD-N', 'Count as MOD-10, feed the outputs that are 1 in N to R0(1), R0(2); MOD-6: QB, QC; MOD-96: AND(QD,QA tens, QC,QB units)'],
      ['Mealy vs Moore', 'Mealy: Z = f(state, input), label input/output on arcs, fewer states. Moore: Z = f(state), output inside circle, one clock delay'],
      ['State equivalence', 'Same outputs AND same (or equivalent) next states for every input → merge'],
      ['Flip-flops needed', 'm states → n FFs with m ≤ 2ⁿ; sequence generator of length S needs S ≤ 2ᴺ − 1 (more if a state repeats)'],
      ['Sequence detector', 'Pattern of n bits: Mealy n states, Moore n + 1 states; overlapping keeps the matched suffix'],
      ['1010 Mealy (D FFs)', "A=00 B=01 C=10 D=11: D1 = X'Q0 + XQ1Q0', D0 = X, Y = X'Q1Q0"],
    ],
    checklist: [
      'For every flip-flop: logic diagram + function table + characteristic table + characteristic equation (Qₙ₊₁ = …)',
      'Name the forbidden/invalid condition (SR = 11) and say how JK, D and master-slave remove it',
      'Conversions: required FF\'s characteristic table → given FF\'s excitation columns → K-maps → logic diagram',
      'Counter design: n from N ≤ 2ⁿ, state table, excitation table, one K-map per FF input, circuit, then check unused states (self-starting)',
      'Ripple counters: circuit + timing waveform + count table; state which output divides by what and why delay is cumulative',
      'MOD-N with reset: write N in binary, NAND/AND the 1-outputs into CLEAR / R0 inputs, explain the momentary state',
      'FSM answers: block diagram, state diagram with input/output labels, state table, state assignment, K-maps, circuit',
      'Sequence detector: show a test input string and the output string; say overlapping or non-overlapping, Mealy or Moore',
    ],
    topics: [
      // ------------------------------------------------------------------
      {
        id: 'u3-intro',
        title: '3.1 Introduction to sequential circuits',
        cards: [
          {
            id: 'u3-seq-def', kind: 'def',
            q: 'What is a sequential circuit? Draw its general block diagram.',
            a: `A **sequential circuit** is a digital circuit whose output depends on the **present inputs** as well as the **past state (memory)**. It stores the **previous state** information and uses it to decide the next state.

It is a **combinational circuit + memory element** with a **feedback path**: the memory's output (**present state**) goes back into the combinational circuit, which produces the outputs and the **next state** that is stored in the memory.

Used in: state machines, timers, **counters**, **registers** and memory elements.`,
            keys: ['present inputs', 'past state', 'memory element', 'feedback path', 'present state', 'next state', 'combinational circuit'],
            dg: [FIG_SEQ],
          },
          {
            id: 'u3-comb-vs-seq', kind: 'compare',
            q: 'Differentiate between combinational and sequential circuits.',
            a: `| Combinational circuit | Sequential circuit |
|---|---|
| Output depends only on **present inputs** | Output depends on present inputs **and previous state** |
| **No memory** element | **Memory element** (latch / flip-flop) required |
| **No feedback** from output to input | **Feedback path** from output (state) to input |
| **Clock not required** | **Clock required** for synchronous circuits |
| Faster, easier to design | Slower, more complex to design |
| Described by Boolean expressions / **truth table** | Described by **state table / state diagram** / characteristic table |
| Ex: adders, subtractors, MUX, DEMUX, encoders, decoders, comparators | Ex: latches, flip-flops, counters, shift registers, state machines |`,
            keys: ['present inputs', 'previous state', 'no memory', 'memory element', 'feedback', 'clock', 'truth table', 'state table'],
            tip: 'Comb = "now only"; Seq = "now + history".',
          },
          {
            id: 'u3-async-sync', kind: 'compare',
            q: 'Explain asynchronous and synchronous sequential circuits with block diagrams.',
            a: `**(a) Asynchronous sequential circuit**
- Behaviour depends on the **sequence in which the input signals change**; outputs are affected whenever inputs change.
- **No clock signal**: it uses the input pulses/levels directly.
- **Faster** (no waiting for a clock), used when speed matters.
- **More difficult to design**; output can be uncertain (races, glitches).

**(b) Synchronous sequential circuit**
- Behaviour is defined by its signals at **discrete instants of time**.
- Uses a **clock signal** and level inputs; the state changes only at the clock pulses.
- A bit **slower** (waits for the clock), but **easier to design and reliable** (predictable output).

| Asynchronous | Synchronous |
|---|---|
| No clock; state changes as soon as inputs change | State changes only at clock pulses (edges/levels) |
| Faster | Slower (waits for clock) |
| Difficult to design, output may be uncertain | Easy to design, output predictable |`,
            keys: ['sequence in which the input signals change', 'no clock', 'faster', 'difficult to design', 'discrete instants of time', 'clock signal', 'easier to design'],
            dg: [FIG_TYPES],
          },
          {
            id: 'u3-pyq-intro', kind: 'pyq',
            q: 'Differentiate between combinational and sequential circuits. Explain synchronous and asynchronous sequential circuits with block diagrams. [5]',
            a: `**Sequential circuit** = combinational circuit + **memory** with **feedback**; output depends on present inputs **and** past state (draw Fig 3.1: inputs → combinational circuit → outputs; next state → memory → present state back to the combinational circuit).

| Combinational | Sequential |
|---|---|
| Output = f(present inputs) | Output = f(present inputs, previous state) |
| No memory, no feedback | Memory (latch/FF) and feedback |
| No clock | Clock for synchronous type |
| Truth table | State table / state diagram |
| Adder, MUX, decoder | Flip-flop, counter, register |

**Asynchronous**: **no clock**; state changes **as soon as the inputs change**; faster but hard to design, output may be uncertain (races). Block: input levels → sequential circuit → outputs.

**Synchronous**: a **clock** decides **when** the state changes (discrete instants); slower but easy to design and predictable. Block: same, plus clock pulses into the sequential circuit.`,
            keys: ['memory', 'feedback', 'past state', 'no clock', 'as soon as the inputs change', 'clock', 'discrete instants', 'state table'],
            dg: [FIG_TYPES],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-mem',
        title: '3.2 Memory elements: 1-bit cell, S-R latch, flip-flop',
        cards: [
          {
            id: 'u3-onebit', kind: 'concept',
            q: 'What is a one-bit memory cell? What is its drawback?',
            a: `A **one-bit memory cell** (basic **bistable element**) stores a **single bit** and holds it until a new input changes it.

It is built from **two cross-coupled inverters** (NOT gates, or NAND gates with inputs tied): the output of each gate drives the input of the other. If **Q = 1 then Q' = 0**, and this state is **held indefinitely** (and vice-versa).

It is the building block of latches, flip-flops and state machines.

**Drawback:** there is **no provision to enter (write) new data**; this is overcome by the **S-R latch**.`,
            keys: ['single bit', 'bistable', 'cross-coupled inverters', 'held indefinitely', 'no provision to enter', 'S-R latch'],
            dg: [FIG_XINV],
          },
          {
            id: 'u3-srlatch', kind: 'circuit',
            q: 'Draw an S-R latch using NAND gates and explain its working with the truth table.',
            a: `A **latch** is a **level-sensitive** bistable circuit **with provision for entering data**. G1, G2 form the **cross-coupled** memory cell; G3, G4 (NAND used as **inverters**) let data in through **S (Set)** and **R (Reset)**.

| S | R | Qₙ₊₁ | State |
|---|---|---|---|
| 0 | 0 | Qₙ | **No change** (memory) |
| 0 | 1 | 0 | **Reset** |
| 1 | 0 | 1 | **Set** |
| 1 | 1 | ? | **Invalid / forbidden** |

**Working**
- S = 1, R = 0: G3 output = 0 forces G1 output **Q = 1** (set).
- S = 0, R = 1: G4 output = 0 forces Q' = 1, i.e. **Q = 0** (reset).
- S = R = 0: G3 = G4 = 1, the cross-coupled pair **holds** its previous state.
- S = R = 1: G3 = G4 = 0 force **both Q and Q' = 1**, violating Q, Q' being complements, so this input is **forbidden**.`,
            keys: ['level-sensitive', 'cross-coupled', 'no change', 'reset', 'set', 'forbidden', "both Q and Q' = 1"],
            dg: [FIG_SRLATCH],
          },
          {
            id: 'u3-ff-def', kind: 'def',
            q: 'What is a flip-flop? How does it differ from a latch?',
            a: `A **flip-flop** is the basic digital **memory circuit**. It has **two stable states** (logic 1 / logic 0) and two outputs **Q and Q'** that are always complements. It is also called a **bistable multivibrator**.

Unlike a latch, a flip-flop changes state **only in synchronism with a clock**.

Types: **SR, JK, D and T** flip-flops.

| Latch | Flip-flop |
|---|---|
| **Level-sensitive** | **Clocked** (pulse- or edge-triggered) |
| No clock (or responds as long as enable is active) | Responds only during the clock pulse / at the clock edge |
| Output can change any time the input changes | Output changes only at the clock |`,
            keys: ['memory circuit', 'two stable states', "Q and Q'", 'bistable multivibrator', 'clock', 'level-sensitive', 'SR, JK, D and T'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-sr',
        title: '3.2.4 Clocked S-R flip-flop',
        cards: [
          {
            id: 'u3-srff', kind: 'circuit', viz: 'ff',
            q: 'Draw a clocked S-R flip-flop using NAND gates and write its function table.',
            a: `The S-R latch is given a **clock (enable)**: S and R pass through input NAND gates G3, G4 that also receive **CLK**.

| Clk | S | R | Qₙ₊₁ | State |
|---|---|---|---|---|
| 0 | X | X | Qₙ | **No change** |
| 1 | 0 | 0 | Qₙ | No change |
| 1 | 0 | 1 | 0 | **Reset** |
| 1 | 1 | 0 | 1 | **Set** |
| 1 | 1 | 1 | X | **Invalid (forbidden)** |

- **Clk = 0**: the input NAND gates are **disabled** (outputs = 1), so the flip-flop **holds** its state.
- **Clk = 1**: it behaves like an **S-R latch**.`,
            keys: ['clock', 'no change', 'reset', 'set', 'invalid', 'disabled', 'holds', 'S-R latch'],
            dg: [FIG_SRFF],
          },
          {
            id: 'u3-sr-char', kind: 'table',
            q: 'Write the characteristic table and derive the characteristic equation of the S-R flip-flop.',
            a: `| S | R | Qₙ | Qₙ₊₁ |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | X |
| 1 | 1 | 1 | X |

This is the **characteristic table** (X = don't care: the forbidden input). K-map of Qₙ₊₁ (S = 1 cells are 1 or X; R = 0, Qₙ = 1 cells are 1) gives

**Qₙ₊₁ = S + R'Q** with the condition **SR = 0** (S and R must never both be 1).`,
            keys: ['characteristic table', "S + R'Q", 'SR = 0', 'Qₙ₊₁', "don't care"],
            dg: [km(['S', 'R', 'Q'], [1, 4, 5], [6, 7], ['S', "R'Q"], "Fig: K-map of Qₙ₊₁ for SR (Q = Qₙ): Qₙ₊₁ = S + R'Q")],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-prcr',
        title: '3.2.5 Preset and Clear (asynchronous inputs)',
        cards: [
          {
            id: 'u3-preset-clear', kind: 'concept',
            q: 'What are synchronous and asynchronous inputs? Explain Preset and Clear with the function table.',
            a: `**Synchronous inputs** (S, R, J, K, D, T) affect the output **only when the clock** is applied.

**Asynchronous inputs**, **Preset (Pr)** and **Clear (Cr)**, set or reset the flip-flop **directly, independent of the clock** and of the synchronous inputs. They put the flip-flop into a **known initial state** (e.g. clearing a counter at power-on). In the NAND circuit they are **active-low** inputs wired straight into the output gates G1 (Pr) and G2 (Cr).

| CK | Cr | Pr | Output Q | Operation |
|---|---|---|---|---|
| 1 | 1 | 1 | Qₙ₊₁ (as per truth table) | Normal flip-flop |
| 0 | 0 | 1 | 0 | **Clear** |
| 0 | 1 | 0 | 1 | **Preset** |
| 0 | 0 | 0 | – | **Not allowed** |

Pr = 0 forces Q = 1; Cr = 0 forces Q = 0. For normal clocked operation keep **Pr = Cr = 1**.`,
            keys: ['synchronous inputs', 'asynchronous', 'independent of the clock', 'known initial state', 'active-low', 'clear', 'preset', 'not allowed'],
            dg: [FIG_SRPC],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-jk',
        title: '3.2.6 J-K flip-flop',
        cards: [
          {
            id: 'u3-jkff', kind: 'circuit', viz: 'ff',
            q: 'Draw a J-K flip-flop using NAND gates and explain its working with the function table.',
            a: `The J-K flip-flop **removes the invalid state** of the S-R flip-flop. The outputs are **fed back**: **Q' to G3** (with J) and **Q to G4** (with K). J acts like S, K acts like R, and **J = K = 1 toggles** the output.

| CLK | J | K | Qₙ₊₁ | State |
|---|---|---|---|---|
| 0 | X | X | Qₙ | No change |
| 1 | 0 | 0 | Qₙ | **No change** |
| 1 | 0 | 1 | 0 | **Reset** |
| 1 | 1 | 0 | 1 | **Set** |
| 1 | 1 | 1 | Qₙ' | **Toggle** (complement of last state) |

Why J = K = 1 is safe: if Q = 0, only G3 (fed by Q' = 1) is enabled, so it can only **set**; if Q = 1, only G4 is enabled, so it can only **reset**. Either way the state flips.`,
            keys: ['removes the invalid state', 'fed back', 'no change', 'reset', 'set', 'toggle', "Q' to G3"],
            dg: [FIG_JK],
          },
          {
            id: 'u3-jk-char', kind: 'table',
            q: 'Write the characteristic table and characteristic equation of the J-K flip-flop.',
            a: `| J | K | Qₙ | Qₙ₊₁ |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 0 |

(**characteristic table**: next state for every J, K, Qₙ.) From the K-map: **Qₙ₊₁ = JQ' + K'Q**

(Q = Qₙ = present state. Qₙ = 0: next state = J; Qₙ = 1: next state = K'.) This table is also the **state table of the JK flip-flop**.`,
            keys: ['characteristic table', "JQ' + K'Q", 'Qₙ₊₁', 'state table'],
            dg: [km(['J', 'K', 'Q'], [1, 4, 5, 6], [], ["JQ'", "K'Q"], "Fig: K-map of Qₙ₊₁ for JK: Qₙ₊₁ = JQ' + K'Q")],
          },
          {
            id: 'u3-pyq-jk', kind: 'pyq',
            q: 'Draw the circuit of a clocked J-K flip-flop using NAND gates and explain its working with truth table. What is race-around condition and how is it avoided? [5]',
            a: `**Circuit:** four NAND gates: G1, G2 cross-coupled (memory); G3 gets J, CLK and **Q'** (fed back); G4 gets K, CLK and **Q** (fed back); optional Pr into G1 and Cr into G2.

| CLK | J | K | Qₙ₊₁ | |
|---|---|---|---|---|
| 0 | X | X | Qₙ | no change |
| 1 | 0 | 0 | Qₙ | no change |
| 1 | 0 | 1 | 0 | reset |
| 1 | 1 | 0 | 1 | set |
| 1 | 1 | 1 | Qₙ' | toggle |

Characteristic equation **Qₙ₊₁ = JQ' + K'Q**.

**Race-around condition:** with a **level-triggered** JK and **J = K = 1**, the output toggles after one propagation delay **Δt**; since it is fed back, it toggles again after the next Δt, and keeps toggling **as long as CLK = 1**. If the pulse width **tp > Δt**, the output at the end of the pulse is **uncertain**.

**Avoided by:** (i) **tp < Δt < T** (very narrow pulse: hard in practice); (ii) **edge-triggered** flip-flop; (iii) **master-slave JK** flip-flop.`,
            keys: ['fed back', 'toggle', "JQ' + K'Q", 'level-triggered', 'J = K = 1', 'tp > Δt', 'uncertain', 'edge-triggered', 'master-slave'],
            dg: [FIG_JK],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-race',
        title: '3.2.7 Race-around condition',
        cards: [
          {
            id: 'u3-race', kind: 'concept',
            q: 'What is the race-around condition in a J-K flip-flop?',
            a: `Take a **level-triggered** JK flip-flop with **J = K = 1** and Q = 0.

1. After the **propagation delay Δt** the output changes 0 → 1.
2. The output is **fed back** to the inputs, so it acts as a new input: after another Δt it changes 1 → 0.
3. This repeats **till the end of the clock pulse** (as long as CLK = 1).

So the output at the end of the clock pulse is **uncertain**: this is the **race-around condition**. It occurs when the **pulse width tp > Δt**.`,
            keys: ['level-triggered', 'J = K = 1', 'propagation delay', 'fed back', 'end of the clock pulse', 'uncertain', 'tp > Δt'],
            dg: [{
              type: 'timing', step: 30, caption: 'Fig 3.8: J = K = 1, CLK held high for tp: Q toggles every Δt, final value unpredictable',
              ticks: ['', 'Δt', 'Δt', 'Δt', 'Δt', 'Δt', 'Δt', ''],
              signals: [{ name: 'CLK', wave: '011111110' }, { name: 'J = K', wave: '111111111' }, { name: 'Q', wave: '001010101', hl: true }],
              notes: [{ at: 4, text: '← pulse width tp →' }],
            }],
          },
          {
            id: 'u3-race-avoid', kind: 'list',
            q: 'List the ways to avoid the race-around condition.',
            a: `1. Make the **clock pulse width tp smaller than the propagation delay Δt**: **tp < Δt < T** (T = clock period). The output can change only once per pulse, but such narrow pulses are **difficult in practice**.
2. Use an **edge-triggered** flip-flop: the input is looked at only at the clock **edge**, so the fed-back output cannot act again in the same cycle.
3. Use a **master-slave JK flip-flop**: the master and slave are never enabled together, so the output changes **only once per clock pulse**.`,
            keys: ['tp < Δt < T', 'difficult in practice', 'edge-triggered', 'master-slave', 'once per clock pulse'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-ms',
        title: '3.2.8 Master-slave J-K flip-flop',
        cards: [
          {
            id: 'u3-msjk', kind: 'circuit',
            q: 'Explain the master-slave J-K flip-flop with a neat diagram.',
            a: `Two flip-flops in **cascade**: the **master** is driven by the clock **CK**, the **slave** by the **inverted clock CK'**. The **slave's outputs are fed back** to the master's inputs (Q to the K side, Q' to the J side).

**Operation**
- **CK = 1**: master **enabled**, follows J and K; slave **disabled** (holds).
- **CK = 0**: master **disabled**; slave enabled and **copies the master**. So the final output changes **only once per clock pulse**, effectively at the **negative edge**.

| J | K | Action |
|---|---|---|
| 0 | 0 | Both hold: **Q unchanged** (hold) |
| 0 | 1 | Master's Q' goes high to the slave's R input; at the falling edge the slave **resets**: Q = 0 |
| 1 | 0 | Master's Q goes high to the slave's S input; at the falling edge the slave **sets**: Q = 1 |
| 1 | 1 | Master toggles at the positive transition, slave copies it at the negative transition: **toggles once** |`,
            keys: ['cascade', 'master', 'slave', "inverted clock", 'fed back', 'copies the master', 'once per clock pulse', 'negative edge'],
            dg: [FIG_MS],
          },
          {
            id: 'u3-ms-timing', kind: 'trace',
            q: 'With J = K = 1, sketch the master output Qm and the slave output Q of a master-slave JK flip-flop for three clock pulses. Why is there no race-around?',
            a: `- Master toggles on each **rising** edge (it is enabled while CK = 1, but its inputs come from the **slave**, which does not change while CK = 1, so it toggles **once**).
- Slave copies the master on each **falling** edge.

${F}
CK  : 0 0 1 1 0 0 1 1 0 0 1 1 0 0
Qm  : 0 0 1 1 1 1 0 0 0 0 1 1 1 1   (changes at ↑)
Q   : 0 0 0 0 1 1 1 1 0 0 0 0 1 1   (changes at ↓)
${F}

Because the **master is isolated when the slave changes**, the fed-back Q cannot reach an enabled master during the same pulse: the output toggles **only once per clock**, so the **race-around problem is solved**.`,
            keys: ['rising', 'falling', 'copies the master', 'isolated', 'once per clock', 'race-around'],
            dg: [{
              type: 'timing', step: 26, caption: 'Fig: master-slave JK with J = K = 1: Qm changes at ↑, Q (slave) at ↓',
              signals: [{ name: 'CK', wave: '00110011001100' }, { name: 'Qm', wave: '00111100001111' }, { name: 'Q', wave: '00001111000011', hl: true }],
            }],
          },
          {
            id: 'u3-pyq-ms', kind: 'pyq',
            q: 'Explain the Master-Slave J-K flip-flop with a neat diagram. How does it eliminate the race-around condition? [5]',
            a: `**Diagram:** master (clocked JK/SR, gates G1M-G4M) → slave (clocked SR, G1S-G4S); CK to the master, **CK' (through an inverter) to the slave**; slave Q fed back to the master's K gate and Q' to the J gate.

**Working**
- **CK = 1**: master enabled, slave disabled → master responds to J, K.
- **CK = 0**: master disabled, slave enabled → slave copies master (output changes at the **negative edge**).

| J K | Q after the pulse |
|---|---|
| 0 0 | Qₙ (hold) |
| 0 1 | 0 (reset) |
| 1 0 | 1 (set) |
| 1 1 | Qₙ' (toggle once) |

**Race-around eliminated:** the fed-back outputs come from the **slave**, which is **frozen while CK = 1**. So the master sees a constant Q during the whole pulse and can toggle **only once**; when CK falls the master is frozen and the slave changes once. **Master and slave are never enabled together**, so the output changes exactly **once per clock pulse** whatever the pulse width.`,
            keys: ['master', 'slave', "CK'", 'negative edge', 'frozen while CK = 1', 'only once', 'never enabled together', 'once per clock pulse'],
            dg: [FIG_MS],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-dt',
        title: '3.2.9-3.2.10 D and T flip-flops',
        cards: [
          {
            id: 'u3-dff', kind: 'circuit', viz: 'ff',
            q: 'Explain the D flip-flop: construction, truth table and characteristic equation.',
            a: `A **D (Data / Delay) flip-flop** is obtained from an SR (or JK) flip-flop by connecting an **inverter between S and R**: **S = D, R = D'** (J = D, K = D'). So the invalid condition **S = R = 1 never occurs**.

| CLK | D | Qₙ₊₁ | State |
|---|---|---|---|
| 0 | X | Qₙ | No change |
| 1 | 0 | 0 | Reset |
| 1 | 1 | 1 | Set |

| D | Qₙ | Qₙ₊₁ |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 0 |
| 1 | 0 | 1 |
| 1 | 1 | 1 |

Characteristic equation **Qₙ₊₁ = D**: the output **follows D** at the clock (a one-clock **delay** element / **data latch**).`,
            keys: ['inverter between S and R', "R = D'", 'never occurs', 'Qₙ₊₁ = D', 'follows D', 'delay', 'data latch'],
            dg: [FIG_D, {
              type: 'timing', step: 26, caption: 'Fig: positive-edge D flip-flop: Q takes the value of D at each rising edge (one-clock delay)',
              signals: [{ name: 'CLK', wave: '0101010101010' }, { name: 'D', wave: '0011110000110' }, { name: 'Q', wave: '0001111000011', hl: true }],
            }],
          },
          {
            id: 'u3-tff', kind: 'circuit', viz: 'ff',
            q: 'Explain the T flip-flop and show why it divides the clock frequency by 2.',
            a: `A **T (Toggle) flip-flop** is a JK flip-flop with **J and K connected together** (J = K = T).
- **T = 0**: no change. **T = 1**: the output **toggles at every clock pulse**.

| T | Qₙ | Qₙ₊₁ | State |
|---|---|---|---|
| 0 | 0 | 0 | No change |
| 0 | 1 | 1 | No change |
| 1 | 0 | 1 | Toggle |
| 1 | 1 | 0 | Toggle |

Characteristic equation **Qₙ₊₁ = TQ' + T'Q = T ⊕ Q**.

With T = 1, Q changes once per clock edge, so one full Q cycle takes **two clock cycles**: f(Q) = f(CLK)/2. That is why T flip-flops are used in **counters** and **frequency dividers (divide-by-2)**.`,
            keys: ['J and K connected together', 'toggles', 'T ⊕ Q', "TQ' + T'Q", 'two clock cycles', 'divide-by-2', 'counters'],
            dg: [{
              type: 'timing', step: 24, caption: 'Fig: T = 1, negative edge: Q toggles at every falling edge → f/2',
              signals: [{ name: 'CLK', wave: '10101010101010101' }, { name: 'T', wave: '11111111111111111' }, { name: 'Q', wave: '01100110011001100', hl: true }],
            }],
          },
          {
            id: 'u3-char-eqs', kind: 'formula',
            q: 'Write the characteristic equations of the SR, JK, D and T flip-flops.',
            a: `| Flip-flop | Characteristic equation | Note |
|---|---|---|
| SR | **Qₙ₊₁ = S + R'Q** | with **SR = 0** (S = R = 1 forbidden) |
| JK | **Qₙ₊₁ = JQ' + K'Q** | J = K = 1 toggles |
| D | **Qₙ₊₁ = D** | output follows D |
| T | **Qₙ₊₁ = TQ' + T'Q = T ⊕ Q** | T = 1 toggles |`,
            keys: ["S + R'Q", 'SR = 0', "JQ' + K'Q", 'Qₙ₊₁ = D', 'T ⊕ Q'],
            tip: 'SR: "Set, or not-Reset and was 1". JK: "J sets a 0, K\' keeps a 1".',
          },
          {
            id: 'u3-ff-trace', kind: 'numerical', drill: 'u3-ffnext',
            q: 'A negative-edge J-K flip-flop starts with Q = 0. The inputs (J, K) during clock pulses 1 to 6 are (1,0), (0,0), (1,1), (1,1), (0,1), (1,1). Find Q after each pulse.',
            a: `Apply **Qₙ₊₁ = JQ' + K'Q** (00 hold, 01 reset, 10 set, 11 toggle) at each falling edge:

| Pulse | J | K | Action | Qₙ | Qₙ₊₁ |
|---|---|---|---|---|---|
| 1 | 1 | 0 | set | 0 | **1** |
| 2 | 0 | 0 | hold | 1 | **1** |
| 3 | 1 | 1 | toggle | 1 | **0** |
| 4 | 1 | 1 | toggle | 0 | **1** |
| 5 | 0 | 1 | reset | 1 | **0** |
| 6 | 1 | 1 | toggle | 0 | **1** |

Q after pulses 1-6: **1, 1, 0, 1, 0, 1**.`,
            keys: ["JQ' + K'Q", 'hold', 'set', 'reset', 'toggle', '1, 1, 0, 1, 0, 1'],
            dg: [{
              type: 'timing', step: 24, caption: 'Fig: J-K waveform: Q changes only at falling edges',
              signals: [{ name: 'CLK', wave: '1010101010101' }, { name: 'J', wave: '1100111100111' }, { name: 'K', wave: '0000111111111' }, { name: 'Q', wave: '0111100110011', hl: true }],
            }],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-exc',
        title: '3.2.11 Excitation tables',
        cards: [
          {
            id: 'u3-exc-def', kind: 'def',
            q: 'What is an excitation table? How does it differ from a characteristic table?',
            a: `The **characteristic (truth) table** gives the **next state** for given inputs and present state.

The **excitation table** is the **reverse**: for a required **transition Qₙ → Qₙ₊₁** it gives the **inputs that must be applied**. (X = don't care.)

Excitation tables are used in the **design of counters** and sequential circuits and in **flip-flop conversion**: we know the transitions we want and must find the flip-flop inputs.`,
            keys: ['next state', 'reverse', 'transition', 'inputs that must be applied', "don't care", 'design of counters'],
          },
          {
            id: 'u3-exc-derive', kind: 'method',
            q: 'Derive the excitation tables of the S-R and J-K flip-flops from their truth tables.',
            a: `Look up, for each transition, **every** input combination that produces it; an input that may be either 0 or 1 becomes **X**.

**S-R**
- 0 → 0: "no change" (S=0, R=0) or "reset" (S=0, R=1) ⇒ **S = 0, R = X**
- 0 → 1: only "set" ⇒ **S = 1, R = 0**
- 1 → 0: only "reset" ⇒ **S = 0, R = 1**
- 1 → 1: "no change" (0,0) or "set" (1,0) ⇒ **S = X, R = 0**

**J-K**
- 0 → 0: no change (0,0) or reset (0,1) ⇒ **J = 0, K = X**
- 0 → 1: set (1,0) or toggle (1,1) ⇒ **J = 1, K = X**
- 1 → 0: reset (0,1) or toggle (1,1) ⇒ **J = X, K = 1**
- 1 → 1: no change (0,0) or set (1,0) ⇒ **J = X, K = 0**`,
            keys: ['S = 0, R = X', 'S = 1, R = 0', 'S = 0, R = 1', 'S = X, R = 0', 'J = 0, K = X', 'J = 1, K = X', 'J = X, K = 1', 'J = X, K = 0'],
            tip: 'JK = SR with an extra X: whatever SR needs, JK needs the same plus a don\'t-care.',
          },
          {
            id: 'u3-exc-table', kind: 'table', drill: 'u3-excite',
            q: 'Write the combined excitation table of the SR, JK, T and D flip-flops.',
            a: `| Qₙ | Qₙ₊₁ | S | R | J | K | T | D |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | X | 0 | X | 0 | 0 |
| 0 | 1 | 1 | 0 | 1 | X | 1 | 1 |
| 1 | 0 | 0 | 1 | X | 1 | 1 | 0 |
| 1 | 1 | X | 0 | X | 0 | 0 | 1 |

Read row-wise: SR = **0X, 10, 01, X0**; JK = **0X, 1X, X1, X0**.

Shortcuts: **T = Qₙ ⊕ Qₙ₊₁** (1 whenever the bit must change) and **D = Qₙ₊₁** (D is just the next state).`,
            keys: ['T = Qₙ ⊕ Qₙ₊₁', 'D = Qₙ₊₁', '0X', '1X', 'X1', 'X0'],
            dg: [{
              type: 'matrix', caption: 'Combined excitation table (X = don\'t care)', rows: ['0 → 0', '0 → 1', '1 → 0', '1 → 1'], cols: ['S', 'R', 'J', 'K', 'T', 'D'],
              cells: [['0', 'X', '0', 'X', '0', '0'], ['1', '0', '1', 'X', '1', '1'], ['0', '1', 'X', '1', '1', '0'], ['X', '0', 'X', '0', '0', '1']],
            }],
          },
          {
            id: 'u3-pyq-tables', kind: 'pyq', drill: 'u3-excite',
            q: 'Write the characteristic tables and excitation tables of SR, JK, D and T flip-flops. Explain the use of Preset and Clear inputs. [5]',
            a: `**Characteristic tables** (next state Qₙ₊₁):

| Inputs | SR | JK | D | T |
|---|---|---|---|---|
| 00 / D=0 / T=0 | Qₙ | Qₙ | 0 | Qₙ |
| 01 | 0 | 0 | – | – |
| 10 / D=1 / T=1 | 1 | 1 | 1 | Qₙ' |
| 11 | invalid | Qₙ' | – | – |

Equations: **SR: S + R'Q (SR = 0)**, **JK: JQ' + K'Q**, **D: Qₙ₊₁ = D**, **T: T ⊕ Q**.

**Excitation tables:**

| Qₙ → Qₙ₊₁ | S R | J K | T | D |
|---|---|---|---|---|
| 0 → 0 | 0 X | 0 X | 0 | 0 |
| 0 → 1 | 1 0 | 1 X | 1 | 1 |
| 1 → 0 | 0 1 | X 1 | 1 | 0 |
| 1 → 1 | X 0 | X 0 | 0 | 1 |

**Preset and Clear** are **asynchronous, active-low** inputs that act **independent of the clock**: **Pr = 0 → Q = 1**, **Cr = 0 → Q = 0**, Pr = Cr = 0 is not allowed, Pr = Cr = 1 for normal clocked operation. Used to put flip-flops/counters into a **known initial state** (e.g. clear at power-on, or reset a MOD-N counter).`,
            keys: ["S + R'Q", "JQ' + K'Q", 'T ⊕ Q', 'excitation', 'asynchronous', 'active-low', 'independent of the clock', 'known initial state'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-conv',
        title: '3.2.12 Conversion of one flip-flop to another',
        cards: [
          {
            id: 'u3-conv-method', kind: 'method', drill: 'u3-ffconv',
            q: 'Explain the general procedure to convert one type of flip-flop into another.',
            a: `The **given** flip-flop is made to behave like the **required** flip-flop by a **conversion logic** (combinational circuit) that generates the given flip-flop's inputs from the **external inputs of the required flip-flop** and the **present state Q**.

**Procedure**
1. Write the **characteristic table of the required** flip-flop (its inputs, Qₙ, Qₙ₊₁).
2. Using the **excitation table of the given** flip-flop, add a column for each of its inputs for every transition Qₙ → Qₙ₊₁.
3. **Simplify** each input of the given flip-flop with a **K-map** (in terms of the required inputs and Qₙ).
4. Draw the **logic diagram**.`,
            keys: ['conversion logic', 'required', 'given', 'characteristic table of the required', 'excitation table of the given', 'K-map', 'logic diagram'],
            dg: [FIG_CONV],
          },
          {
            id: 'u3-sr2d', kind: 'circuit', drill: 'u3-ffconv',
            q: 'Convert an S-R flip-flop into a D flip-flop.',
            a: `Characteristic table of D + excitation of SR:

| D | Qₙ | Qₙ₊₁ | S | R |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | X |
| 0 | 1 | 0 | 0 | 1 |
| 1 | 0 | 1 | 1 | 0 |
| 1 | 1 | 1 | X | 0 |

K-maps: **S = D**, **R = D'**.

Circuit: connect **D to S** and **D through an inverter to R**.`,
            keys: ['characteristic table of D', 'excitation of SR', 'S = D', "R = D'", 'inverter'],
            dg: [{ type: 'row', items: [km(['D', 'Q'], [2], [3], ['D'], 'S = D'), km(['D', 'Q'], [1], [0], ["D'"], "R = D'")] },
              { type: 'circuit', caption: 'SR flip-flop converted to D', gates: [{ id: 'n', type: 'not', in: ['D'], out: "R = D'" }] }],
          },
          {
            id: 'u3-jk2t', kind: 'circuit', drill: 'u3-ffconv',
            q: 'Convert a J-K flip-flop into a T flip-flop.',
            a: `Characteristic table of T + excitation of JK:

| T | Qₙ | Qₙ₊₁ | J | K |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | X |
| 0 | 1 | 1 | X | 0 |
| 1 | 0 | 1 | 1 | X |
| 1 | 1 | 0 | X | 1 |

K-maps: **J = T**, **K = T**.

Circuit: **connect J and K together** to form the input T.`,
            keys: ['characteristic table of T', 'excitation of JK', 'J = T', 'K = T', 'connect J and K together'],
            dg: [{ type: 'row', items: [km(['T', 'Q'], [2], [1, 3], ['T'], 'J = T'), km(['T', 'Q'], [3], [0, 2], ['T'], 'K = T')] }],
          },
          {
            id: 'u3-sr2jk', kind: 'circuit', drill: 'u3-ffconv',
            q: 'Convert an S-R flip-flop into a J-K flip-flop. Show the conversion table, K-maps and logic diagram.',
            a: `| J | K | Qₙ | Qₙ₊₁ | S | R |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | X |
| 0 | 0 | 1 | 1 | X | 0 |
| 0 | 1 | 0 | 0 | 0 | X |
| 0 | 1 | 1 | 0 | 0 | 1 |
| 1 | 0 | 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 1 | X | 0 |
| 1 | 1 | 0 | 1 | 1 | 0 |
| 1 | 1 | 1 | 0 | 0 | 1 |

K-maps from the SR **excitation** columns (rows Qₙ, columns JK): S = 1 at Q'·JK = 11, 10 → **S = JQ'**; R = 1 at Q·JK = 01, 11 → **R = KQ**.

Logic diagram: **two AND gates**: J AND Q' drives S; K AND Q drives R (Q and Q' fed back from the outputs).`,
            keys: ["S = JQ'", 'R = KQ', 'two AND gates', 'fed back', 'excitation'],
            dg: [{ type: 'row', items: [km(['Q', 'J', 'K'], [2, 3], [4, 6], ["JQ'"], "S = JQ'"), km(['Q', 'J', 'K'], [5, 7], [0, 1], ['KQ'], 'R = KQ')] },
              { type: 'circuit', caption: 'SR flip-flop converted to JK', gates: [{ id: 's', type: 'and', in: ['J', "Q'"], out: 'S' }, { id: 'r', type: 'and', in: ['K', 'Q'], out: 'R' }] }],
          },
          {
            id: 'u3-pyq-sr2jk', kind: 'pyq', drill: 'u3-ffconv',
            q: 'Convert an S-R flip-flop into a J-K flip-flop. Show the conversion table, K-maps and logic diagram. [5]',
            a: `**Step 1/2: conversion table** = JK characteristic table + SR excitation (0→0: 0X, 0→1: 10, 1→0: 01, 1→1: X0):

| J K Qₙ | Qₙ₊₁ | S R |
|---|---|---|
| 0 0 0 | 0 | 0 X |
| 0 0 1 | 1 | X 0 |
| 0 1 0 | 0 | 0 X |
| 0 1 1 | 0 | 0 1 |
| 1 0 0 | 1 | 1 0 |
| 1 0 1 | 1 | X 0 |
| 1 1 0 | 1 | 1 0 |
| 1 1 1 | 0 | 0 1 |

**Step 3: K-maps** → S = Σm(4, 6) + d(1, 5) = **JQ'**; R = Σm(3, 7) + d(0, 2) = **KQ** (minterms in order J K Qₙ).

**Step 4: logic diagram**: AND(J, Q') → S, AND(K, Q) → R of the SR flip-flop; Q and Q' are fed back. Since S = JQ' and R = KQ can never both be 1 (Q and Q' differ), the forbidden SR = 11 never occurs, and J = K = 1 toggles.`,
            keys: ['conversion table', 'excitation', "S = JQ'", 'R = KQ', 'AND', 'fed back', 'never both be 1'],
            dg: [{ type: 'circuit', caption: 'Conversion logic: S = JQ\', R = KQ', gates: [{ id: 's', type: 'and', in: ['J', "Q'"], out: 'S' }, { id: 'r', type: 'and', in: ['K', 'Q'], out: 'R' }] }],
          },
          {
            id: 'u3-jk2d', kind: 'circuit', drill: 'u3-ffconv',
            q: 'Convert a J-K flip-flop into a D flip-flop. (Same method as the notes.)',
            a: `| D | Qₙ | Qₙ₊₁ | J | K |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | X |
| 0 | 1 | 0 | X | 1 |
| 1 | 0 | 1 | 1 | X |
| 1 | 1 | 1 | X | 0 |

Using the **excitation of JK** (0→0: 0X, 0→1: 1X, 1→0: X1, 1→1: X0), the K-maps give **J = D**, **K = D'**: connect D to J and **D through an inverter to K**.`,
            keys: ['J = D', "K = D'", 'inverter', 'excitation of JK'],
            dg: [{ type: 'row', items: [km(['D', 'Q'], [2], [1, 3], ['D'], 'J = D'), km(['D', 'Q'], [1], [0, 2], ["D'"], "K = D'")] }],
          },
          {
            id: 'u3-d2t', kind: 'circuit', drill: 'u3-ffconv',
            q: 'Convert a D flip-flop into a T flip-flop. (Same method as the notes.)',
            a: `For a D flip-flop **D = Qₙ₊₁**, so the D column is just the next state of T:

| T | Qₙ | Qₙ₊₁ | D |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 0 |

K-map: D = T'Q + TQ' = **T ⊕ Q**: one **XOR gate** with inputs T and Q drives D.`,
            keys: ['D = Qₙ₊₁', "T'Q + TQ'", 'T ⊕ Q', 'XOR gate'],
            dg: [km(['T', 'Q'], [1, 2], [], ["T'Q", "TQ'"], 'D = T\'Q + TQ\' = T ⊕ Q'),
              { type: 'circuit', caption: 'D flip-flop converted to T', gates: [{ id: 'x', type: 'xor', in: ['T', 'Q'], out: 'D' }] }],
          },
          {
            id: 'u3-d2jk', kind: 'circuit', drill: 'u3-ffconv',
            q: 'Convert a D flip-flop into a J-K flip-flop. (Same method as the notes.)',
            a: `D = Qₙ₊₁, so D is simply the JK characteristic function:

| J K Qₙ | Qₙ₊₁ = D |
|---|---|
| 0 0 0 / 0 0 1 | 0 / 1 |
| 0 1 0 / 0 1 1 | 0 / 0 |
| 1 0 0 / 1 0 1 | 1 / 1 |
| 1 1 0 / 1 1 1 | 1 / 0 |

K-map → **D = JQ' + K'Q**: two AND gates (J·Q', K'·Q) into an OR gate driving D.`,
            keys: ['D = Qₙ₊₁', "JQ' + K'Q", 'two AND gates', 'OR gate'],
            dg: [km(['Q', 'J', 'K'], [2, 3, 4, 6], [], ["Q'J", "QK'"], "D = JQ' + K'Q (rows Q, columns JK)"),
              { type: 'circuit', caption: 'D flip-flop converted to JK', gates: [{ id: 'a', type: 'and', in: ['J', "Q'"] }, { id: 'b', type: 'and', in: ["K'", 'Q'] }, { id: 'o', type: 'or', in: ['a', 'b'], out: 'D' }] }],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-edge',
        title: '3.2.13 Edge-triggered flip-flops and timing parameters',
        cards: [
          {
            id: 'u3-edge', kind: 'concept',
            q: 'What is an edge-triggered flip-flop? How are positive- and negative-edge triggering shown?',
            a: `In an **edge-triggered** flip-flop information is transferred from input to output **only at the positive (0 → 1) or negative (1 → 0) edge** of the clock. The output can change state **only during the clock transition**, never while the clock is steady.

**Symbol**: a **triangle ">" at the clock input**; a **bubble** before the triangle indicates **negative-edge** triggering.

| Level-triggered | Edge-triggered |
|---|---|
| Responds during the whole clock level (CLK = 1) | Responds only at the clock edge |
| Race-around possible (JK) | No race-around |`,
            keys: ['edge-triggered', 'positive (0 → 1)', 'negative (1 → 0)', 'clock transition', 'triangle', 'bubble'],
            dg: [{
              type: 'timing', step: 26, caption: 'Fig: same D input, positive-edge (Q+) vs negative-edge (Q−) flip-flop',
              signals: [{ name: 'CLK', wave: '0011001100110' }, { name: 'D', wave: '0111111000000' }, { name: 'Q (↑ edge)', wave: '0011111111000', hl: true }, { name: 'Q (↓ edge)', wave: '0000111100000' }],
            }],
          },
          {
            id: 'u3-timing-params', kind: 'def',
            q: 'Define set-up time, hold time, propagation delay and maximum clock frequency of a flip-flop.',
            a: `1. **Set-up time (ts)**: minimum time for which the input must be **stable before** the active clock edge.
2. **Hold time (th)**: minimum time for which the input must remain **stable after** the active clock edge.
3. **Propagation delay (tpLH / tpHL)**: time taken by the output to change from **low to high (tpLH)** or **high to low (tpHL)** after the clock edge.
4. **Maximum clock frequency (fmax)**: the **highest rate** at which the flip-flop can be **reliably triggered**.

Violating ts or th can leave the flip-flop in an unpredictable (metastable) state.`,
            keys: ['set-up time', 'stable before', 'hold time', 'stable after', 'propagation delay', 'tpLH', 'tpHL', 'maximum clock frequency'],
            dg: [{
              type: 'timing', step: 30, caption: 'Fig: D must be stable ts before and th after the rising edge; Q changes tpLH after it',
              ticks: ['', '', '', 'ts', 'th', '', '', ''],
              signals: [{ name: 'CLK', wave: '00001111' }, { name: 'D', wave: 'xxx11xxx' }, { name: 'Q', wave: '00000111', hl: true }],
              notes: [{ at: 4.5, text: '←tpLH→' }],
            }],
          },
          {
            id: 'u3-pyq-edge', kind: 'pyq',
            q: 'What is an edge-triggered flip-flop? Explain set-up time, hold time and propagation delay with a timing diagram. [5]',
            a: `**Edge-triggered FF**: transfers input to output **only at the clock edge** (positive 0→1 or negative 1→0); symbol has a **triangle** at CLK (bubble = negative edge). Because it samples the inputs only at the edge, it has **no race-around** problem.

**Timing diagram** (positive edge): CLK rises at t₀; D must be steady from t₀ − ts to t₀ + th; Q changes at t₀ + tpLH (or tpHL).

- **Set-up time ts**: input stable **before** the edge.
- **Hold time th**: input stable **after** the edge.
- **Propagation delay tpLH / tpHL**: clock edge to output change (L→H / H→L).
- **fmax**: highest clock rate for reliable triggering; the clock period must exceed tpd + ts (+ gate delays) of the path.`,
            keys: ['only at the clock edge', 'triangle', 'bubble', 'no race-around', 'set-up time', 'hold time', 'propagation delay', 'fmax'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-app',
        title: '3.2.14 Applications of flip-flops; shift registers',
        cards: [
          {
            id: 'u3-ff-apps', kind: 'list',
            q: 'List the applications of flip-flops.',
            a: `1. **Counters**: counting pulses or events.
2. **Frequency dividers**: divide the frequency of a signal by a factor (a T flip-flop divides by 2).
3. **Shift registers**: interconnected flip-flops that shift data serially.
4. **Storage registers / memory**: storing binary information.
5. **Bounce-elimination switch**: removing contact bounce of mechanical switches.
6. **Data storage / latch**: storing binary data temporarily or permanently.`,
            keys: ['counters', 'frequency dividers', 'shift registers', 'storage registers', 'bounce-elimination', 'latch'],
          },
          {
            id: 'u3-shiftreg', kind: 'concept',
            q: 'What is a shift register? Show how a 4-bit serial-in shift register built from D flip-flops shifts the data 1011.',
            a: `A **shift register** is a group of **flip-flops connected in a chain** (Q of one → D of the next) with a **common clock**, so on every clock pulse the stored bits **shift one position**. An n-bit register uses **n flip-flops**.

Types by how data enters/leaves: **SISO** (serial in, serial out), **SIPO** (serial in, parallel out), **PISO**, **PIPO**. Uses: serial ↔ parallel conversion, delay lines, and (with feedback) **sequence generators**, ring/Johnson counters.

Serial input 1, 0, 1, 1 (one bit per clock, register cleared first), shifting Q3 → Q2 → Q1 → Q0:

| Clock | Serial in | Q3 | Q2 | Q1 | Q0 |
|---|---|---|---|---|---|
| 0 | – | 0 | 0 | 0 | 0 |
| 1 | 1 | 1 | 0 | 0 | 0 |
| 2 | 0 | 0 | 1 | 0 | 0 |
| 3 | 1 | 1 | 0 | 1 | 0 |
| 4 | 1 | 1 | 1 | 0 | 1 |

After 4 clocks the word is available in parallel (SIPO); 4 more clocks shift it out at Q0 (SISO).`,
            keys: ['chain', 'common clock', 'shift one position', 'n flip-flops', 'SISO', 'SIPO', 'PISO', 'PIPO', 'sequence generators'],
            dg: [syncFig([{ title: 'FF3', ins: [['D', 'Serial in']], out: 'Q3' }, { title: 'FF2', ins: [['D', 'Q3']], out: 'Q2' }, { title: 'FF1', ins: [['D', 'Q2']], out: 'Q1' }, { title: 'FF0', ins: [['D', 'Q1']], out: 'Q0 = serial out' }], { pitch: 200, x0: 100, caption: 'Fig: 4-bit shift register (each D is fed by the previous Q)' })],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-counters',
        title: '3.3 Counters',
        cards: [
          {
            id: 'u3-counter-def', kind: 'def',
            q: 'What is a counter? Classify counters. How many states does an n-bit counter have?',
            a: `A **counter** is a sequential circuit that **counts clock pulses** (events).

Classification:
1. By clocking: **asynchronous (ripple)** counters and **synchronous** counters.
2. By direction: **UP**, **DOWN** and **UP-DOWN** counters.
3. By modulus: MOD-N counters (N states).

For an **n-bit** counter (n flip-flops): **number of states = 2ⁿ**, **maximum count = 2ⁿ − 1**. Ex: 3-bit counter → 2³ = 8 states, counts 0 to 7.`,
            keys: ['counts clock pulses', 'asynchronous', 'ripple', 'synchronous', 'UP', 'DOWN', '2ⁿ', '2ⁿ − 1'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-ripple',
        title: '3.3.1 Asynchronous (ripple) counters',
        cards: [
          {
            id: 'u3-ripple-up', kind: 'circuit', viz: 'ff', drill: 'u3-count',
            q: 'Explain the 3-bit asynchronous (ripple) UP counter with circuit, count table and waveforms.',
            a: `**No universal clock**: only **FF0** gets the external clock; the **Q output of each flip-flop drives the clock of the next**. The clock effect "ripples" through, hence **ripple counter**. All flip-flops are in **toggle mode** (J = K = 1 or T = 1), **negative-edge triggered**.

- FF0 toggles at every falling clock edge.
- FF1 toggles whenever **Q0 goes 1 → 0**; FF2 whenever **Q1 goes 1 → 0**.
- So **Q0 = f/2, Q1 = f/4, Q2 = f/8**, and the count is 000 → 001 → … → 111 → 000.

| Clock pulse | Q2 | Q1 | Q0 | Count |
|---|---|---|---|---|
| Initially | 0 | 0 | 0 | 0 |
| 1 | 0 | 0 | 1 | 1 |
| 2 | 0 | 1 | 0 | 2 |
| 3 | 0 | 1 | 1 | 3 |
| 4 | 1 | 0 | 0 | 4 |
| 5 | 1 | 0 | 1 | 5 |
| 6 | 1 | 1 | 0 | 6 |
| 7 | 1 | 1 | 1 | 7 |
| 8 | 0 | 0 | 0 | 0 (recycles) |`,
            keys: ['no universal clock', 'Q output of each flip-flop drives the clock of the next', 'ripple', 'toggle mode', 'negative-edge', '1 → 0', 'f/2', 'f/8'],
            dg: [rippleFig(3, { caption: 'Fig 3.13: 3-bit ripple UP counter (J = K = 1, Q of each stage clocks the next)' }),
              cwaves(SEQ_UP3, 3, { caption: 'Fig 3.14: ripple UP counter waveforms (count shown below)' })],
          },
          {
            id: 'u3-ripple-down', kind: 'circuit', drill: 'u3-count',
            q: 'Explain the 3-bit asynchronous DOWN counter. How is an UP-DOWN ripple counter made?',
            a: `For a **DOWN counter** the clock of each following flip-flop is driven by the **Q' output** of the previous one (negative-edge FFs). A stage then toggles when the previous **Q goes 0 → 1** (Q' falls), and the count goes **000 → 111 → 110 → … → 001 → 000**.

| Pulse | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| Q2Q1Q0 | 000 | 111 | 110 | 101 | 100 | 011 | 010 | 001 | 000 |

**UP-DOWN ripple counter**: a **control input M** selects, through **AND-OR (or MUX) logic** between stages, whether **Q (UP)** or **Q' (DOWN)** of each stage drives the clock of the next:

CLK(next) = **M·Q + M'·Q'** (M = 1 up, M = 0 down).`,
            keys: ["Q' output", '0 → 1', '111', 'control input M', 'AND-OR', 'M·Q + M\'·Q\''],
            dg: [rippleFig(3, { down: true, caption: "Fig 3.15: 3-bit ripple DOWN counter (Q' of each stage clocks the next)" }),
              cwaves(SEQ_DN3, 3, { caption: 'Fig 3.16: ripple DOWN counter waveforms' }),
              { type: 'circuit', caption: 'Up/down select logic between two stages', gates: [{ id: 'u', type: 'and', in: ['M', 'Qk'] }, { id: 'd', type: 'and', in: ["M'", "Qk'"] }, { id: 'o', type: 'or', in: ['u', 'd'], out: 'CLK of FF(k+1)' }] }],
          },
          {
            id: 'u3-ripple-drawback', kind: 'concept', drill: 'u3-ripple',
            q: 'What is the main drawback of a ripple counter? How does it limit the clock frequency?',
            a: `Each flip-flop is clocked by the previous one, so **each adds its propagation delay**: the delay is **cumulative**, **n·tpd** for n flip-flops (the worst case is 0111 → 1000 style transitions where every stage toggles one after the other).

Consequences:
1. **Maximum operating frequency is limited**: all stages must settle within a clock period, so **T ≥ n·tpd**, i.e. **fmax = 1 / (n·tpd)** (ignoring any decoding gate).
2. **Momentary false states (glitches)** appear during transitions (e.g. 011 → 010 → 000 → 100 for 3 → 4), which cause **decoding errors**.

Synchronous counters remove this: all flip-flops share one clock, delay = one tpd + gate delay.`,
            keys: ['propagation delay', 'cumulative', 'n·tpd', 'fmax = 1 / (n·tpd)', 'glitches', 'decoding errors'],
            dg: [{
              type: 'timing', step: 30, caption: 'Fig: 3 → 4 in a ripple counter: Q0, Q1, Q2 change one tpd after another, giving false states 2 and 0',
              ticks: ['', '', 'tpd', 'tpd', 'tpd', ''],
              signals: [{ name: 'CLK', wave: '100000' }, { name: 'Q0', wave: '110000' }, { name: 'Q1', wave: '111000' }, { name: 'Q2', wave: '000011' }],
              notes: [{ at: 0, text: '3' }, { at: 2, text: '2' }, { at: 3, text: '0' }, { at: 4, text: '4' }],
            }],
          },
          {
            id: 'u3-ripple-num', kind: 'numerical', drill: 'u3-ripple',
            q: 'A 4-bit ripple counter uses flip-flops with tpd = 25 ns and is clocked at 2 MHz. Find (a) the frequency at each output, (b) the worst-case settling delay, (c) the maximum clock frequency.',
            a: `(a) Each stage divides by 2:

${F}
Q0 = 2 MHz / 2  = 1 MHz
Q1 = 2 MHz / 4  = 500 kHz
Q2 = 2 MHz / 8  = 250 kHz
Q3 = 2 MHz / 16 = 125 kHz   (MSB = f / 2ⁿ)
${F}

(b) Delay is cumulative: **4 × 25 ns = 100 ns**.

(c) **fmax = 1 / (n·tpd) = 1 / 100 ns = 10 MHz**. (2 MHz is well within it.)`,
            keys: ['1 MHz', '125 kHz', 'cumulative', '100 ns', 'fmax', '10 MHz'],
          },
          {
            id: 'u3-pyq-ripple', kind: 'pyq', drill: 'u3-count',
            q: 'Design a 3-bit asynchronous (ripple) up counter using J-K flip-flops. Draw the circuit and timing diagram. State its drawbacks compared with a synchronous counter. [5]',
            a: `**Design**: 3 bits → 3 negative-edge JK flip-flops, **J = K = 1** (toggle). External clock to FF0; **Q0 → CLK of FF1, Q1 → CLK of FF2**; common Clear to all Cr inputs.

**Working / timing**: Q0 toggles at each falling clock edge, Q1 at each falling edge of Q0, Q2 at each falling edge of Q1 → **Q0 = f/2, Q1 = f/4, Q2 = f/8**; count 000 → 001 → … → 111 → 000 (8 states, MOD-8).

| CLK | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| Q2Q1Q0 | 000 | 001 | 010 | 011 | 100 | 101 | 110 | 111 | 000 |

**Drawbacks vs synchronous counter**
1. **Cumulative propagation delay** n·tpd → **low maximum frequency** (fmax = 1/(n·tpd)).
2. **Glitches / false intermediate states** during ripple → **decoding errors**.
3. Outputs do not change **simultaneously**, so it is not suited to high-speed synchronous systems.`,
            keys: ['J = K = 1', 'negative-edge', 'Q0 → CLK of FF1', 'f/2', 'f/8', 'cumulative propagation delay', 'glitches', 'decoding errors'],
            dg: [rippleFig(3, { clr: true, clrLabel: 'Clear (to all Cr)', caption: 'Fig: 3-bit ripple up counter with common clear' }), cwaves(SEQ_UP3, 3, { caption: 'Timing diagram (count below)' })],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-sync',
        title: '3.3.2 Synchronous counters',
        cards: [
          {
            id: 'u3-sync-def', kind: 'def',
            q: 'What is a synchronous counter? Why is it faster than a ripple counter?',
            a: `A **synchronous counter** has **one global clock** driving **every flip-flop**, so all outputs change **simultaneously** (in parallel); it is also called a **parallel counter**.

The toggling needed for the count is produced by **combinational logic at the flip-flop inputs** (T or J, K or D).

It can operate at a **higher frequency** because there is **no cumulative delay**: total delay = one flip-flop tpd + the gate delay, whatever the number of bits.`,
            keys: ['one global clock', 'every flip-flop', 'simultaneously', 'parallel counter', 'combinational logic', 'higher frequency', 'no cumulative delay'],
          },
          {
            id: 'u3-sync-up', kind: 'design', drill: 'u3-syncex',
            q: 'Design a 3-bit synchronous UP counter using T flip-flops.',
            a: `**Step 1: state table + excitation** (T = 1 wherever the bit must change, T = Qₙ ⊕ Qₙ₊₁):

| Q2 Q1 Q0 | Q2⁺ Q1⁺ Q0⁺ | T2 | T1 | T0 |
|---|---|---|---|---|
| 0 0 0 | 0 0 1 | 0 | 0 | 1 |
| 0 0 1 | 0 1 0 | 0 | 1 | 1 |
| 0 1 0 | 0 1 1 | 0 | 0 | 1 |
| 0 1 1 | 1 0 0 | 1 | 1 | 1 |
| 1 0 0 | 1 0 1 | 0 | 0 | 1 |
| 1 0 1 | 1 1 0 | 0 | 1 | 1 |
| 1 1 0 | 1 1 1 | 0 | 0 | 1 |
| 1 1 1 | 0 0 0 | 1 | 1 | 1 |

**Step 2: K-maps**: T0 = 1 in every row ⇒ **T0 = 1**; **T1 = Q0**; **T2 = Q1Q0**.

**Step 3: circuit**: T0 = 1, T1 = Q0, T2 = Q1·Q0 (one AND gate); **all flip-flops get the same clock**. With JK flip-flops use J = K = T.

Rule: a bit toggles when **all lower bits are 1**.`,
            keys: ['state table', 'excitation', 'T0 = 1', 'T1 = Q0', 'T2 = Q1Q0', 'same clock', 'all lower bits are 1'],
            dg: [{ type: 'row', items: [km(['Q2', 'Q1', 'Q0'], [1, 3, 5, 7], [], ['Q0'], 'T1 = Q0'), km(['Q2', 'Q1', 'Q0'], [3, 7], [], ['Q1Q0'], 'T2 = Q1Q0')] },
              syncFig([{ title: 'T-FF0', ins: [['T', '1']], out: 'Q0' }, { title: 'T-FF1', ins: [['T', 'Q0']], out: 'Q1' }, { title: 'T-FF2', ins: [['T', 'Q1·Q0']], out: 'Q2' }], { caption: 'Fig 3.17: 3-bit synchronous up counter (common clock, T2 from an AND gate)' }),
              cwaves(SEQ_UP3, 3, { edge: 'pos', caption: 'Fig: synchronous up counter: all outputs change together at the rising edge' })],
          },
          {
            id: 'u3-sync-down', kind: 'design', drill: 'u3-syncex',
            q: 'Design a 3-bit synchronous DOWN counter using T flip-flops.',
            a: `Sequence 7 → 6 → … → 0 → 7. A bit must change (T = 1) when **all lower bits are 0**:

| Q2 Q1 Q0 | Next | T2 | T1 | T0 |
|---|---|---|---|---|
| 1 1 1 | 1 1 0 | 0 | 0 | 1 |
| 1 1 0 | 1 0 1 | 0 | 1 | 1 |
| 1 0 1 | 1 0 0 | 0 | 0 | 1 |
| 1 0 0 | 0 1 1 | 1 | 1 | 1 |
| 0 1 1 | 0 1 0 | 0 | 0 | 1 |
| 0 1 0 | 0 0 1 | 0 | 1 | 1 |
| 0 0 1 | 0 0 0 | 0 | 0 | 1 |
| 0 0 0 | 1 1 1 | 1 | 1 | 1 |

K-maps: **T0 = 1**, **T1 = Q0'**, **T2 = Q1'Q0'**.

Count sequence in both modes:

| UP | 0 1 2 3 4 5 6 7 |
|---|---|
| DOWN | 7 6 5 4 3 2 1 0 |`,
            keys: ['all lower bits are 0', 'T0 = 1', "T1 = Q0'", "T2 = Q1'Q0'", 'K-maps'],
            dg: [{ type: 'row', items: [km(['Q2', 'Q1', 'Q0'], [0, 2, 4, 6], [], ["Q0'"], "T1 = Q0'"), km(['Q2', 'Q1', 'Q0'], [0, 4], [], ["Q1'Q0'"], "T2 = Q1'Q0'")] }],
          },
          {
            id: 'u3-sync-adv', kind: 'list',
            q: 'List the advantages and disadvantages of synchronous counters.',
            a: `**Advantages**
1. **High speed**: all flip-flops clocked together.
2. **Less settling time**.
3. **No cumulative propagation delay**.
4. Errors easily detected: **no false intermediate states** (no ripple glitches).

**Disadvantages**
1. **Requires more hardware** (extra gates for the input logic).
2. **Not as easy to build / design** (needs a design procedure: excitation tables and K-maps).`,
            keys: ['high speed', 'less settling time', 'no cumulative propagation delay', 'no false intermediate states', 'more hardware', 'design'],
          },
          {
            id: 'u3-async-vs-sync', kind: 'compare',
            q: 'Compare asynchronous (ripple) and synchronous counters.',
            a: `| Asynchronous (ripple) counter | Synchronous counter |
|---|---|
| Only the **first FF gets the external clock**; others are clocked by previous FF outputs | **All FFs receive the same clock** simultaneously |
| Delay is **cumulative** (n·tpd) ⇒ slow | Delay = **one FF + gates** ⇒ fast |
| **Simple**, no extra logic gates | Needs **extra combinational logic** |
| **Decoding errors (glitches)** possible | **No decoding glitches** due to ripple |
| Any sequence needs reset tricks | Any sequence can be designed directly with excitation tables |`,
            keys: ['first FF gets the external clock', 'same clock', 'cumulative', 'one FF + gates', 'extra combinational logic', 'glitches'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-modn',
        title: '3.3.3 Modulus (MOD-N) counters',
        cards: [
          {
            id: 'u3-modulus', kind: 'formula', drill: 'u3-modn',
            q: 'What is the modulus of a counter? How many flip-flops does a MOD-N counter need?',
            a: `The **modulus** of a counter is the **total number of distinct states** it passes through before **recycling**. A **MOD-N** counter counts N states (0 to N − 1).

The number of flip-flops n is the **smallest n with N ≤ 2ⁿ**.

${F}
MOD-6 :  6 ≤ 2³ = 8   → 3 flip-flops (2 unused states)
MOD-10: 10 ≤ 2⁴ = 16  → 4 flip-flops (6 unused states)
MOD-96: 96 ≤ 2⁷ = 128 → 7 flip-flops
${F}

The **2ⁿ − N unused states** are skipped (and become **don't-cares** in a synchronous design). A MOD-N counter's last output has frequency **f/N**.`,
            keys: ['total number of distinct states', 'recycling', 'N ≤ 2ⁿ', 'smallest n', '2ⁿ − N', "don't-cares", 'f/N'],
          },
          {
            id: 'u3-mod6-ripple', kind: 'circuit', drill: 'u3-modn',
            q: 'Design a MOD-6 asynchronous (ripple) counter.',
            a: `Count 0 → 5 (000 to 101): 6 ≤ 2³ ⇒ **3 flip-flops**. Use a 3-bit ripple up counter and **reset it to 000 as soon as count 6 (110) is reached**.

State 110 is the **first state with Q2 = Q1 = 1**, so a **2-input NAND of Q2 and Q1** drives the **active-low CLEAR** of all flip-flops.

| Q2 | Q1 | Q0 | CLR' = (Q2·Q1)' |
|---|---|---|---|
| 0 | 0 | 0 | 1 |
| 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 1 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | **0** → clear |
| 1 | 1 | 1 | 0 (never reached) |

State 110 appears only **momentarily** (a short glitch) and immediately clears the counter, so the stable states are 0-5: **MOD-6**; Q2 output frequency = f/6.`,
            keys: ['3 flip-flops', 'reset', '110', 'NAND of Q2 and Q1', 'active-low CLEAR', 'momentarily', 'f/6'],
            dg: [rippleFig(3, { clr: true, clrLabel: "CLR' = NAND(Q2, Q1)", caption: 'Fig 3.19: MOD-6 ripple counter: NAND(Q2, Q1) drives the common active-low clear' }),
              { type: 'circuit', caption: 'Reset logic', gates: [{ id: 'n', type: 'nand', in: ['Q2', 'Q1'], out: "CLR' (to all FFs)" }] },
              cwaves([0, 1, 2, 3, 4, 5, 0, 1], 3, { caption: 'Fig: MOD-6 waveforms (110 lasts only a few ns, not shown)' })],
          },
          {
            id: 'u3-mod10-ripple', kind: 'pyq', drill: 'u3-modn',
            q: 'Design a MOD-10 (decade) asynchronous counter using J-K flip-flops. Draw the circuit and count table. [5]',
            a: `10 ≤ 2⁴ ⇒ **4 flip-flops** (Q3 Q2 Q1 Q0), J = K = 1, negative edge, Q of each stage clocks the next.

Count 0000 → 1001 and reset at **10 = 1010**. The 1s of 1010 are **Q3 and Q1** (the first state in the count where both are 1), so **CLR' = NAND(Q3, Q1)** to all active-low clears.

| CLK | Q3 Q2 Q1 Q0 | CLR' |
|---|---|---|
| 0-7 | 0000 … 0111 | 1 |
| 8 | 1000 | 1 |
| 9 | 1001 | 1 |
| 10 | 1010 → momentary → 0000 | 0 |

Unused states 1010-1111 (6 states) are never stable. Q3 output = f/10. This is exactly what IC 7490 does internally in MOD-10 mode (without the glitch).`,
            keys: ['4 flip-flops', '1010', 'Q3 and Q1', 'NAND(Q3, Q1)', 'active-low', 'f/10'],
            dg: [rippleFig(4, { clr: true, clrLabel: "CLR' = NAND(Q3, Q1)", caption: 'Fig: MOD-10 ripple counter' }), cwaves([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0], 4, { step: 18, caption: 'Fig: decade counter waveforms' })],
          },
          {
            id: 'u3-mod6-sync', kind: 'design', drill: 'u3-syncex',
            q: 'Design a MOD-6 synchronous counter using J-K flip-flops.',
            a: `Sequence 0 → 1 → 2 → 3 → 4 → 5 → 0; 6 ≤ 2³ ⇒ **3 flip-flops**; **unused 110, 111 are don't-cares**. JK excitation: 0→0: 0X, 0→1: 1X, 1→0: X1, 1→1: X0.

| Q2 Q1 Q0 | Q2⁺ Q1⁺ Q0⁺ | J2 K2 | J1 K1 | J0 K0 |
|---|---|---|---|---|
| 0 0 0 | 0 0 1 | 0 X | 0 X | 1 X |
| 0 0 1 | 0 1 0 | 0 X | 1 X | X 1 |
| 0 1 0 | 0 1 1 | 0 X | X 0 | 1 X |
| 0 1 1 | 1 0 0 | 1 X | X 1 | X 1 |
| 1 0 0 | 1 0 1 | X 0 | 0 X | 1 X |
| 1 0 1 | 0 0 0 | X 1 | 0 X | X 1 |
| 1 1 0 | unused | X X | X X | X X |
| 1 1 1 | unused | X X | X X | X X |

K-maps (rows Q2, columns Q1Q0):
- J0, K0 are 1 or X everywhere ⇒ **J0 = K0 = 1**
- **J1 = Q2'Q0**, **K1 = Q0**
- **J2 = Q1Q0**, **K2 = Q0**

**Check / self-starting**: 000→001→010→011→100→101→000 ✓. If it enters 110 it goes to 111 and then to 000, so the counter is **self-starting**.`,
            keys: ['3 flip-flops', "don't-cares", 'J0 = K0 = 1', "J1 = Q2'Q0", 'K1 = Q0', 'J2 = Q1Q0', 'K2 = Q0', 'self-starting'],
            dg: [{ type: 'row', items: [km(['Q2', 'Q1', 'Q0'], [3], [4, 5, 6, 7], ['Q1Q0'], 'J2 = Q1Q0'), km(['Q2', 'Q1', 'Q0'], [5], [0, 1, 2, 3, 6, 7], ['Q0'], 'K2 = Q0')] },
              { type: 'row', items: [km(['Q2', 'Q1', 'Q0'], [1], [2, 3, 6, 7], ["Q2'Q0"], "J1 = Q2'Q0"), km(['Q2', 'Q1', 'Q0'], [3], [0, 1, 4, 5, 6, 7], ['Q0'], 'K1 = Q0')] },
              syncFig([{ title: 'JK-FF0', ins: [['J', '1'], ['K', '1']], out: 'Q0' }, { title: 'JK-FF1', ins: [['J', "Q2'Q0"], ['K', 'Q0']], out: 'Q1' }, { title: 'JK-FF2', ins: [['J', 'Q1Q0'], ['K', 'Q0']], out: 'Q2' }], { caption: 'Fig 3.20: MOD-6 synchronous counter using JK flip-flops' })],
          },
          {
            id: 'u3-pyq-mod6', kind: 'pyq', drill: 'u3-syncex',
            q: 'Design a MOD-6 synchronous counter using J-K flip-flops. Show state table, excitation table, K-maps and circuit. [5]',
            a: `1. **Flip-flops**: N = 6 ≤ 2³ ⇒ 3 JK flip-flops; states 6 (110) and 7 (111) unused → don't-cares.
2. **State + excitation table** (JK: 0→0 = 0X, 0→1 = 1X, 1→0 = X1, 1→1 = X0):

| PS Q2Q1Q0 | NS | J2K2 | J1K1 | J0K0 |
|---|---|---|---|---|
| 000 | 001 | 0X | 0X | 1X |
| 001 | 010 | 0X | 1X | X1 |
| 010 | 011 | 0X | X0 | 1X |
| 011 | 100 | 1X | X1 | X1 |
| 100 | 101 | X0 | 0X | 1X |
| 101 | 000 | X1 | 0X | X1 |
| 110, 111 | – | XX | XX | XX |

3. **K-maps** → **J0 = K0 = 1; J1 = Q2'Q0, K1 = Q0; J2 = Q1Q0, K2 = Q0**.
4. **Circuit**: common clock to all three JK FFs; FF0 J = K = 1; AND(Q2', Q0) → J1, Q0 → K1; AND(Q1, Q0) → J2, Q0 → K2.
5. **Self-starting check**: 110 → 111 → 000 ✓ (no lock-out).`,
            keys: ['6 ≤ 2³', "don't-cares", 'excitation', 'J0 = K0 = 1', "J1 = Q2'Q0", 'J2 = Q1Q0', 'K2 = Q0', 'common clock', 'self-starting'],
            dg: [syncFig([{ title: 'JK-FF0', ins: [['J', '1'], ['K', '1']], out: 'Q0' }, { title: 'JK-FF1', ins: [['J', "Q2'Q0"], ['K', 'Q0']], out: 'Q1' }, { title: 'JK-FF2', ins: [['J', 'Q1Q0'], ['K', 'Q0']], out: 'Q2' }], { caption: 'MOD-6 synchronous counter' }),
              { type: 'fsm', w: 460, h: 340, caption: 'State diagram incl. unused states 6, 7 (self-starting)', states: [
                { id: '0', x: 60, y: 70 }, { id: '1', x: 170, y: 70 }, { id: '2', x: 280, y: 70 }, { id: '3', x: 390, y: 70 }, { id: '4', x: 280, y: 180 }, { id: '5', x: 170, y: 180 },
                { id: '6', x: 60, y: 300, hl: true }, { id: '7', x: 60, y: 190, hl: true }],
              edges: [{ from: '0', to: '1' }, { from: '1', to: '2' }, { from: '2', to: '3' }, { from: '3', to: '4' }, { from: '4', to: '5' }, { from: '5', to: '0' }, { from: '6', to: '7', hl: true }, { from: '7', to: '0', hl: true }] }],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-7490',
        title: '3.3.4 IC 7490 decade counter',
        cards: [
          {
            id: 'u3-7490', kind: 'ic',
            q: 'Draw the pin diagram of IC 7490 and explain its internal structure and reset/set inputs.',
            a: `**IC 7490** is a 4-bit **asynchronous decade (BCD) counter**, **negative-edge triggered**. Inside: a **MOD-2 counter** (flip-flop A: clock **CLK A**, output **QA**) and a **MOD-5 counter** (flip-flops B, C, D: clock **CLK B**, outputs **QB, QC, QD**). They are used separately (MOD-2, MOD-5) or **cascaded for MOD-10**.

| Pin | Function |
|---|---|
| 14 | CLK A (input A): clock of MOD-2 |
| 1 | CLK B (input B): clock of MOD-5 |
| 12, 9, 8, 11 | QA, QB, QC, QD |
| 2, 3 | **R0(1), R0(2)**: reset to 0 (**active high**) |
| 6, 7 | **R9(1), R9(2)**: set to 9 (active high) |
| 5 / 10 | VCC (+5 V) / GND |
| 4, 13 | No connection |

| R0(1) | R0(2) | R9(1) | R9(2) | QD QC QB QA |
|---|---|---|---|---|
| 1 | 1 | 0 | X | 0000 (reset) |
| 1 | 1 | X | 0 | 0000 (reset) |
| X | X | 1 | 1 | **1001 (set to 9)** |
| at least one R0 and one R9 low | | | | **COUNT** |`,
            keys: ['asynchronous decade', 'negative-edge', 'MOD-2', 'MOD-5', 'CLK A', 'CLK B', 'R0', 'R9', '1001'],
            dg: [{
              type: 'chip', title: 'IC 7490', caption: 'Fig: IC 7490 pin diagram (DIP-14, top view)',
              left: [{ pin: '1', ext: 'CLK B' }, { pin: '2', ext: 'R0(1)' }, { pin: '3', ext: 'R0(2)' }, { pin: '4', ext: 'NC' }, { pin: '5', ext: 'VCC' }, { pin: '6', ext: 'R9(1)' }, { pin: '7', ext: 'R9(2)' }],
              right: [{ pin: '14', ext: 'CLK A', out: false }, { pin: '13', ext: 'NC', out: false }, { pin: '12', ext: 'QA' }, { pin: '11', ext: 'QD' }, { pin: '10', ext: 'GND', out: false }, { pin: '9', ext: 'QB' }, { pin: '8', ext: 'QC' }],
            }, {
              type: 'blocks', w: 520, h: 190, caption: 'Fig 3.21: internal blocks of 7490: MOD-2 (A) and MOD-5 (B, C, D) counters',
              nodes: [{ id: 'm2', x: 60, y: 60, w: 130, h: 50, text: 'MOD-2', sub: 'FF A' }, { id: 'm5', x: 260, y: 60, w: 180, h: 50, text: 'MOD-5', sub: 'FF B, C, D' },
                T('a', 125, 14, 'QA', 'middle'), T('b', 300, 14, 'QB', 'middle'), T('c', 350, 14, 'QC', 'middle'), T('d', 400, 14, 'QD', 'middle'),
                T('rl', 20, 168, 'R0(1), R0(2): reset to 0'), T('rl2', 260, 168, 'R9(1), R9(2): set to 9')],
              edges: [{ from: 'm2.n', to: [125, 24] }, { from: [300, 60], to: [300, 24] }, { from: [350, 60], to: [350, 24] }, { from: [400, 60], to: [400, 24] },
                { from: [20, 140], to: 'm2.s', via: [[125, 140]], label: 'CLK A ↓', lx: 40, ly: 128 }, { from: [220, 140], to: 'm5.s', via: [[350, 140]], label: 'CLK B ↓', lx: 245, ly: 128 }],
            }],
          },
          {
            id: 'u3-7490-modes', kind: 'ic',
            q: 'How is IC 7490 connected as a MOD-2, MOD-5 and MOD-10 counter?',
            a: `In all three modes the **R0 and R9 pins (2, 3, 6, 7) are grounded** so the IC counts.

| Mode | Clock in | Connection | Output |
|---|---|---|---|
| **MOD-2** | CLK A (14) | – | QA (12) = **fin/2** |
| **MOD-5** | CLK B (1) | – | QD QC QB counts 000 → 100; QD (11) = **fin/5** |
| **MOD-10 (BCD)** | CLK A (14) | **QA (12) → CLK B (1)** | QD QC QB QA counts **0000 → 1001**; QD = **fin/10** |

In MOD-10 the MOD-2 stage toggles every pulse and its falling edge (1 → 0) clocks the MOD-5 stage once every 2 pulses: 2 × 5 = 10 states.`,
            keys: ['grounded', 'MOD-2', 'fin/2', 'MOD-5', 'fin/5', 'QA (12) → CLK B (1)', '0000 → 1001', 'fin/10'],
            dg: [{
              type: 'chip', title: '7490', caption: 'Fig: 7490 as MOD-10 counter: QA wired back to CLK B, reset/set pins grounded',
              left: [{ pin: 'CLK A (14)', ext: 'fin →', in: true }, { pin: 'CLK B (1)', ext: '← QA' }, { pin: 'R0(1) (2)', ext: 'GND' }, { pin: 'R0(2) (3)', ext: 'GND' }, { pin: 'R9(1) (6)', ext: 'GND' }, { pin: 'R9(2) (7)', ext: 'GND' }],
              right: [{ pin: 'QA (12)', ext: '→ CLK B' }, { pin: 'QB (9)', ext: 'B' }, { pin: 'QC (8)', ext: 'C' }, { pin: 'QD (11)', ext: 'D = fin/10', hl: true }],
              w: 200,
            }],
          },
          {
            id: 'u3-7490-mod6', kind: 'circuit', drill: 'u3-modn',
            q: 'Design a MOD-6 counter using IC 7490.',
            a: `1. Connect the 7490 as a **MOD-10** counter (**QA → CLK B**, clock at CLK A).
2. The count must be 0 to 5 and **reset when 6 = 0110** (QD QC QB QA) appears.
3. In state 6, **QC = QB = 1**, and it is the first count where both are 1. So connect **QB → R0(1)** and **QC → R0(2)**; **R9 pins grounded**.
4. As soon as the count becomes 0110 both R0 inputs go high and the counter resets to 0000 (6 lasts only momentarily).

Stable states 0-5 ⇒ **MOD-6**.`,
            keys: ['MOD-10', 'QA → CLK B', '0110', 'QB → R0(1)', 'QC → R0(2)', 'R9 pins grounded', 'resets to 0000'],
            dg: [{
              type: 'chip', title: '7490', caption: 'Fig 3.22: MOD-6 using 7490: QB → R0(1), QC → R0(2)',
              left: [{ pin: 'CLK A', ext: 'Clock in →', in: true }, { pin: 'CLK B', ext: '← QA' }, { pin: 'R0(1)', ext: '← QB', hl: true }, { pin: 'R0(2)', ext: '← QC', hl: true }, { pin: 'R9(1)', ext: 'GND' }, { pin: 'R9(2)', ext: 'GND' }],
              right: [{ pin: 'QA', ext: '→ CLK B' }, { pin: 'QB', ext: '→ R0(1)', hl: true }, { pin: 'QC', ext: '→ R0(2)', hl: true }, { pin: 'QD', ext: '' }],
              w: 180,
            }],
          },
          {
            id: 'u3-7490-mod96', kind: 'design', drill: 'u3-modn',
            q: 'Design a MOD-96 counter using IC 7490.',
            a: `96 > 10, so **two decade counters are cascaded**: IC-1 counts the **units** digit, IC-2 the **tens** digit, both in MOD-10 mode (QA → CLK B).

**QD of the units counter drives CLK A of the tens counter**: QD goes 1 → 0 when the units go 9 → 0, giving one negative edge per 10 counts.

The counter must count 00 to 95 and **reset at 96**:

| | Tens = 9 | Units = 6 |
|---|---|---|
| BCD QD QC QB QA | 1001 | 0110 |
| Outputs that are 1 | QD, QA (tens) | QC, QB (units) |

So a **4-input AND gate** with inputs **QD(tens), QA(tens), QC(units), QB(units)** drives **R0(1), R0(2) of both ICs**; R9 inputs grounded. At 96 both counters reset to 00 ⇒ 96 states ⇒ **MOD-96**.`,
            keys: ['two decade counters', 'units', 'tens', 'QD of the units counter drives CLK A', '1001', '0110', '4-input AND', 'R0(1), R0(2) of both'],
            dg: [{ type: 'row', items: [
              { type: 'chip', title: '7490 units', caption: 'IC-1 (units)', left: [{ pin: 'CLK A', ext: 'Clock in', in: true }, { pin: 'CLK B', ext: '← QA' }, { pin: 'R0(1,2)', ext: '← AND', hl: true }, { pin: 'R9(1,2)', ext: 'GND' }], right: [{ pin: 'QA', ext: '→ CLK B' }, { pin: 'QB', ext: '→ AND', hl: true }, { pin: 'QC', ext: '→ AND', hl: true }, { pin: 'QD', ext: '→ CLK A (tens)' }], w: 150 },
              { type: 'chip', title: '7490 tens', caption: 'IC-2 (tens)', left: [{ pin: 'CLK A', ext: '← QD (units)', in: true }, { pin: 'CLK B', ext: '← QA' }, { pin: 'R0(1,2)', ext: '← AND', hl: true }, { pin: 'R9(1,2)', ext: 'GND' }], right: [{ pin: 'QA', ext: '→ CLK B, AND', hl: true }, { pin: 'QB', ext: '' }, { pin: 'QC', ext: '' }, { pin: 'QD', ext: '→ AND', hl: true }], w: 150 },
            ] }, { type: 'circuit', caption: 'Fig 3.23: reset logic of the MOD-96 counter (count 96 = 1001 0110)', gates: [{ id: 'a', type: 'and', in: ['QD (tens)', 'QA (tens)', 'QC (units)', 'QB (units)'], out: 'R0(1), R0(2) of both ICs' }] }],
          },
          {
            id: 'u3-7490-modn', kind: 'numerical', drill: 'u3-modn',
            q: 'Using IC 7490, design (a) a MOD-8 and (b) a MOD-7 counter. Which outputs go to the reset inputs?',
            a: `Method: connect as MOD-10 (QA → CLK B), write N in BCD (QD QC QB QA), and feed the outputs that are **1 in N** to the **R0 inputs** (R9 grounded).

**(a) MOD-8**: 8 = **1000** → only **QD = 1**. Connect **QD to both R0(1) and R0(2)**. Count 0-7, reset at 8.

**(b) MOD-7**: 7 = **0111** → QC, QB, QA are 1: three signals but only two R0 inputs. Use a 2-input **AND gate**: **AND(QB, QA) → R0(1)** and **QC → R0(2)** (or a 3-input AND driving both). Count 0-6, reset at 7.

Check: 0111 is the first count in 0-7 with QC = QB = QA = 1, so no earlier state triggers the reset.`,
            keys: ['MOD-10', '1 in N', 'R0', '1000', 'QD to both R0(1) and R0(2)', '0111', 'AND gate'],
          },
          {
            id: 'u3-pyq-7490', kind: 'pyq', drill: 'u3-modn',
            q: 'Draw the block diagram of IC 7490 and explain its working. Design a MOD-96 counter using IC 7490. [5]',
            a: `**Block diagram**: two independent negative-edge counters in one 14-pin IC: **MOD-2** (FF A, input CLK A pin 14, output QA pin 12) and **MOD-5** (FFs B, C, D, input CLK B pin 1, outputs QB 9, QC 8, QD 11); gated **R0(1), R0(2)** (pins 2, 3) reset to 0000, **R9(1), R9(2)** (pins 6, 7) set to 1001; VCC pin 5, GND pin 10.

**Working**: both R0 high → 0000; both R9 high → 1001; otherwise it counts. **QA → CLK B** with the clock at CLK A gives a **BCD (MOD-10)** counter 0000-1001, QD = fin/10.

**MOD-96**: two 7490s in MOD-10 mode; **QD(units) → CLK A(tens)**. 96 = **1001 0110** (tens, units) ⇒ **AND(QD tens, QA tens, QC units, QB units) → R0(1), R0(2) of both** ICs; R9 grounded. Counts 00-95, resets at 96.`,
            keys: ['MOD-2', 'MOD-5', 'R0', 'R9', 'QA → CLK B', 'BCD', 'QD(units) → CLK A(tens)', '1001 0110', 'AND'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-fsm',
        title: '3.4.1-3.4.2 Finite state machines: Mealy and Moore',
        cards: [
          {
            id: 'u3-fsm-def', kind: 'def',
            q: 'What is a finite state machine? Name its two models.',
            a: `A synchronous sequential circuit is also called a **Finite State Machine (FSM)** because it has a **finite number of states**. It consists of **next-state logic**, **memory (flip-flops)** that hold the present state, and **output logic**.

Two models:
1. **Mealy machine**: output depends on **present state and present input**.
2. **Moore machine**: output depends on the **present state only**.`,
            keys: ['finite number of states', 'next-state logic', 'memory', 'output logic', 'Mealy', 'Moore'],
          },
          {
            id: 'u3-mealy', kind: 'def',
            q: 'What is a Mealy machine? Draw its block diagram.',
            a: `A **Mealy machine** is a clocked sequential circuit (FSM) whose **next state and output both depend on the present state as well as the present input**.

- Next state = **F1(present state, inputs)**
- Outputs = **F2(present state, inputs)**

In the block diagram the **inputs go directly to the output logic** as well as to the next-state logic.`,
            keys: ['next state and output both depend', 'present state', 'present input', 'F1(present state, inputs)', 'F2(present state, inputs)', 'directly to the output logic'],
            dg: [FIG_MEALY],
          },
          {
            id: 'u3-moore', kind: 'def',
            q: 'What is a Moore machine? Draw its block diagram.',
            a: `A **Moore machine** is a clocked sequential circuit (FSM) whose **next state depends on the present state and the present input**, but whose **output depends on the present state only**.

- Next state = **F1(present state, inputs)**
- Outputs = **F2(present state)**

In the block diagram the output logic is fed **only by the flip-flop outputs**.`,
            keys: ['next state depends on the present state and the present input', 'output depends on the present state only', 'F1(present state, inputs)', 'F2(present state)', 'only by the flip-flop outputs'],
            dg: [FIG_MOORE],
          },
          {
            id: 'u3-mealy-vs-moore', kind: 'compare',
            q: 'Compare Mealy and Moore machines.',
            a: `| Mealy machine | Moore machine |
|---|---|
| Output depends on **present state and present input** | Output depends on **present state only** |
| Output written **on the transition arrow: input/output** (e.g. 1/0) | Output written **inside the state circle** (state/output) |
| Generally requires **fewer states** | Generally requires **more states** |
| Output can change as soon as the input changes (**asynchronous** to clock); **faster** response | Output changes only with the state (**synchronous** with clock); **one clock delay** |
| Input changes may cause **glitches** at the output | Output is **stable** during the clock period |`,
            keys: ['present state and present input', 'present state only', 'transition arrow', 'inside the state circle', 'fewer states', 'one clock delay', 'glitches', 'stable'],
          },
          {
            id: 'u3-pyq-mealy-moore', kind: 'pyq',
            q: 'Compare Mealy and Moore machines with block diagrams. [5]',
            a: `**Mealy** (block diagram: inputs X → next-state logic → flip-flops → output logic → Z, with X **also wired to the output logic** and the state fed back): **Z = F2(present state, X)**.

**Moore** (same, but the output logic sees **only the flip-flop outputs**): **Z = F2(present state)**.

Both: next state = F1(present state, X), clocked memory.

| Mealy | Moore |
|---|---|
| Z depends on state **and** input | Z depends on state only |
| Arc label input/output (1/0) | Output inside circle (S1/1) |
| Fewer states (detector for n bits: n states) | More states (n + 1) |
| Output responds immediately to input; may glitch | Output synchronous with clock, one clock delay, glitch-free |`,
            keys: ['also wired to the output logic', 'F2(present state, X)', 'only the flip-flop outputs', 'F2(present state)', 'input/output', 'fewer states', 'one clock delay'],
            dg: [FIG_MEALY, FIG_MOORE],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-state',
        title: '3.4.3-3.4.4 State diagram and state table',
        cards: [
          {
            id: 'u3-state-diagram', kind: 'def',
            q: 'What is a state diagram? Explain its elements.',
            a: `A **state diagram (state graph)** is a **pictorial representation** of the relationships between the **present state, the input, the next state and the output** of a sequential circuit: a graphical picture of its behaviour.

- **Node / vertex (circle)**: represents a **state**.
- **Arc / arm (directed line)**: represents a **transition** from one state to another, labelled **input/output** (Mealy). E.g. an arc A → B labelled **1/0** means: in state A, input 1 gives output 0 and the next state B.

For a Moore machine the output is written inside the circle.`,
            keys: ['pictorial representation', 'present state, the input, the next state and the output', 'node', 'state', 'arc', 'transition', 'input/output'],
            dg: [FSM_ABC],
          },
          {
            id: 'u3-sink-source', kind: 'def',
            q: 'Define sink vertex and source vertex of a state diagram with examples.',
            a: `- **Sink vertex**: a state which, **once entered, can never be left**: every arc leaving it returns to itself (**no outgoing arc** to any other state). Ex: state **D** in (a), whose only arc is the self-loop 0,1/0.
- **Source vertex**: a state with **no incoming arc** from any other state: once the machine leaves it, it **can never return**. Ex: state **A** in (b) (only the arc A → B, 1,0/1).`,
            keys: ['sink vertex', 'never be left', 'no outgoing arc', 'source vertex', 'no incoming arc', 'never return'],
            dg: [{ type: 'row', items: [
              { type: 'fsm', w: 420, h: 240, caption: '(a) D is a sink vertex', states: [{ id: 'A', x: 70, y: 80 }, { id: 'C', x: 250, y: 80 }, { id: 'B', x: 160, y: 180 }, { id: 'D', x: 320, y: 190, hl: true }],
                edges: [{ from: 'A', to: 'A', label: '0/0', loop: 'n' }, { from: 'A', to: 'C', label: '1/0' }, { from: 'C', to: 'A', label: '1/0' }, { from: 'C', to: 'B', label: '0/1' }, { from: 'B', to: 'A', label: '0/0' }, { from: 'B', to: 'D', label: '1/1' }, { from: 'D', to: 'D', label: '0,1/0', loop: 'e' }] },
              { type: 'fsm', w: 400, h: 250, caption: '(b) A is a source vertex', states: [{ id: 'A', x: 50, y: 60, hl: true }, { id: 'B', x: 190, y: 60 }, { id: 'C', x: 190, y: 190 }, { id: 'D', x: 310, y: 120 }],
                edges: [{ from: 'A', to: 'B', label: '1,0/1' }, { from: 'B', to: 'D', label: '0/1' }, { from: 'D', to: 'B', label: '1/0' }, { from: 'D', to: 'D', label: '0/0', loop: 'e' }, { from: 'B', to: 'C', label: '1/0' }, { from: 'C', to: 'C', label: '0/0', loop: 'w' }, { from: 'C', to: 'D', label: '1/1' }] },
            ] }],
          },
          {
            id: 'u3-ff-statediag', kind: 'concept',
            q: 'Draw the state diagrams of the D and J-K flip-flops.',
            a: `Two states, 0 and 1 (the value of Q); arcs are labelled with the inputs.

**D flip-flop** (label = D): from 0, **D = 0 stays in 0**, **D = 1 goes to 1**; from 1, D = 1 stays, D = 0 goes to 0.

**J-K flip-flop** (label = JK): from 0, **JK = 00 or 01** keep it at 0, **JK = 10 or 11** take it to 1; from 1, **JK = 00 or 10** keep it at 1, **JK = 01 or 11** take it to 0.

(These are just the characteristic tables drawn as graphs.)`,
            keys: ['D = 0 stays in 0', 'D = 1 goes to 1', 'JK = 00 or 01', 'JK = 10 or 11', 'JK = 00 or 10', 'JK = 01 or 11'],
            dg: [{ type: 'row', items: [
              { type: 'fsm', w: 300, h: 160, caption: 'Fig 3.28: D flip-flop', states: [{ id: '0', x: 80, y: 100 }, { id: '1', x: 220, y: 100 }], edges: [{ from: '0', to: '0', label: '0', loop: 'n' }, { from: '0', to: '1', label: '1' }, { from: '1', to: '0', label: '0' }, { from: '1', to: '1', label: '1', loop: 'n' }] },
              { type: 'fsm', w: 340, h: 160, caption: 'Fig 3.29: J-K flip-flop (label JK)', states: [{ id: '0', x: 90, y: 100 }, { id: '1', x: 250, y: 100 }], edges: [{ from: '0', to: '0', label: '00, 01', loop: 'n' }, { from: '0', to: '1', label: '10, 11' }, { from: '1', to: '0', label: '01, 11' }, { from: '1', to: '1', label: '00, 10', loop: 'n' }] },
            ] }],
          },
          {
            id: 'u3-state-table', kind: 'table', drill: 'u3-fsmout',
            q: 'What is a state table? Write the state table for the Mealy state diagram with states A, B, C (Fig 3.26b).',
            a: `The **state table** is the **tabular form** of describing a synchronous sequential circuit: it lists the **present state**, the **next state** and the **output** for **every combination of inputs**.

| Present state | X = 0: NS, Y | X = 1: NS, Y |
|---|---|---|
| A | A, 0 | B, 0 |
| B | C, 1 | A, 0 |
| C | A, 0 | C, 1 |

(Read straight off the arcs: A has the self-loop 0/0 and A → B 1/0; B → C 0/1 and B → A 1/0; C → A 0/0 and the self-loop 1/1.)`,
            keys: ['tabular form', 'present state', 'next state', 'output', 'every combination of inputs', 'C, 1'],
            dg: [FSM_ABC],
          },
          {
            id: 'u3-fsm-trace', kind: 'trace', drill: 'u3-fsmout',
            q: 'For the state table A: (A,0 | B,0), B: (C,1 | A,0), C: (A,0 | C,1) [NS, Y for X = 0 | X = 1], starting in A, find the state sequence and output for the input X = 1 0 1 1 0 0 1.',
            a: `Look up the row of the present state and the column of the input; the entry gives the output for this clock and the next state.

| Clock | PS | X | NS | Y |
|---|---|---|---|---|
| 1 | A | 1 | B | 0 |
| 2 | B | 0 | C | **1** |
| 3 | C | 1 | C | **1** |
| 4 | C | 1 | C | **1** |
| 5 | C | 0 | A | 0 |
| 6 | A | 0 | A | 0 |
| 7 | A | 1 | B | 0 |

States: **A → B → C → C → C → A → A → B**; output **Y = 0 1 1 1 0 0 0**.`,
            keys: ['present state', 'next state', 'A → B → C → C → C → A → A → B', '0 1 1 1 0 0 0'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-reduce',
        title: '3.4.5-3.4.7 State reduction, state assignment, design steps',
        cards: [
          {
            id: 'u3-state-equiv', kind: 'concept',
            q: 'When are two states equivalent? Why is state reduction done?',
            a: `Two states are **equivalent** if, **for every input**, they produce the **same output** and go to the **same (or equivalent) next state**.

One of two equivalent states can be **removed** and every reference to it **replaced by the other**.

Why: **fewer states ⇒ fewer flip-flops** (m states need n with m ≤ 2ⁿ) and **simpler next-state and output logic**; unused codes become don't-cares.`,
            keys: ['equivalent', 'for every input', 'same output', 'same (or equivalent) next state', 'removed', 'replaced', 'fewer flip-flops', 'simpler'],
          },
          {
            id: 'u3-state-reduction', kind: 'numerical',
            q: 'Reduce the state table: a: (c, b / 0, 0), b: (d, c / 0, 0), c: (g, d / 1, 1), d: (e, f / 1, 0), e: (f, a / 0, 1), f: (g, f / 1, 0), g: (f, a / 0, 1)  [next state X=0, X=1 / output X=0, X=1].',
            a: `**Step 1**: e and g have the same next states (f, a) and the same outputs (0, 1) ⇒ **g ≡ e**. Remove g, replace g by e: row c becomes (e, d), row f becomes (e, f).

**Step 2**: now d and f both have next states (e, f) and outputs (1, 0) ⇒ **d ≡ f**. Remove d, replace d by f: row b becomes (f, c), row c becomes (e, f).

**Step 3**: a and b have equal outputs (0, 0) but next states (c, b) vs (f, c); c and f have different outputs (1,1 vs 1,0) ⇒ **a ≢ b**. No other pair has equal outputs ⇒ no further reduction.

| PS | NS X=0 | NS X=1 | Y X=0 | Y X=1 |
|---|---|---|---|---|
| a | c | b | 0 | 0 |
| b | f | c | 0 | 0 |
| c | e | f | 1 | 1 |
| e | f | a | 0 | 1 |
| f | e | f | 1 | 0 |

**7 states → 5 states** (a, b, c, e, f). Still **3 flip-flops** (5 ≤ 2³), but the 3 unused codes are don't-cares that simplify the logic.`,
            keys: ['g ≡ e', 'd ≡ f', 'same next states', 'same outputs', 'no further reduction', '5 states', '3 flip-flops'],
            dg: [{ type: 'matrix', caption: 'Reduced state table (NS0, NS1 | Y0, Y1)', rows: ['a', 'b', 'c', 'e', 'f'], cols: ['NS X=0', 'NS X=1', 'Y X=0', 'Y X=1'],
              cells: [['c', 'b', '0', '0'], ['f', 'c', '0', '0'], ['e', 'f', '1', '1'], ['f', 'a', '0', '1'], ['e', 'f', '1', '0']], hl: [[1, 0], [2, 0], [2, 1], [4, 0]] }],
          },
          {
            id: 'u3-state-assign', kind: 'concept',
            q: 'What is state assignment? How many flip-flops are needed for m states?',
            a: `**State assignment** is assigning a **unique binary code** to each state of the machine.

For **m states**, **n flip-flops** are needed such that **m ≤ 2ⁿ**. Ex: 4 states A, B, C, D → 2 flip-flops: **A = 00, B = 01, C = 10, D = 11**.

A **good assignment** (e.g. giving **adjacent codes** to states that have **common next states**) makes the K-map groups larger and **reduces the combinational logic**.`,
            keys: ['unique binary code', 'm ≤ 2ⁿ', 'A = 00, B = 01, C = 10, D = 11', 'adjacent codes', 'common next states', 'reduces the combinational logic'],
          },
          {
            id: 'u3-design-steps', kind: 'method',
            q: 'List the design steps of a synchronous sequential circuit.',
            a: `1. **Specify the problem** (word description of the behaviour).
2. **Derive the state diagram**.
3. **Obtain the state table**.
4. **Reduce the number of states** (state reduction).
5. **Determine the number of flip-flops** and make the **state assignment**.
6. **Choose the type of flip-flops**.
7. **Derive the excitation table / equations**.
8. **Simplify** the flip-flop input and output functions using **K-maps**.
9. **Draw the logic diagram**.`,
            keys: ['state diagram', 'state table', 'reduce the number of states', 'number of flip-flops', 'state assignment', 'type of flip-flops', 'excitation table', 'K-maps', 'logic diagram'],
            dg: [{
              type: 'blocks', w: 360, h: 470, caption: 'Fig 3.30: design procedure',
              nodes: ['Specify the problem', 'Derive the state diagram', 'Obtain the state table', 'Reduce the states', 'No. of FFs + state assignment', 'Choose the flip-flop type', 'Excitation table / equations', 'Simplify with K-maps', 'Draw the logic diagram']
                .map((t, i) => ({ id: 'b' + i, x: 50, y: 10 + i * 51, w: 260, h: 34, text: t, shape: i === 0 || i === 8 ? 'round' : 'rect', hl: i === 6 })),
              edges: Array.from({ length: 8 }, (_, i) => ({ from: `b${i}.s`, to: `b${i + 1}.n` })),
            }],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-seqgen',
        title: '3.5 Sequence generator',
        cards: [
          {
            id: 'u3-seqgen-def', kind: 'def',
            q: 'What is a sequence generator? What are its types and design steps?',
            a: `A **sequence generator** is a circuit that produces a **sequence of signals, numbers or states in a particular order**. Used for **testing, debugging, encoding and control** systems.

Types:
1. **Binary number sequence generator**: produces a sequence of numbers (states) using a **counter**.
2. **Binary bit sequence generator**: produces a serial bit pattern using a **shift register with a next-state (feedback) decoder**.

Design steps: (1) draw the **state diagram**; (2) make the **state table** (current → next state each clock); (3) extend it with the **excitation table** of the chosen FF; (4) derive the FF input expressions with **K-maps**; (5) draw the **logic diagram**.`,
            keys: ['particular order', 'testing', 'counter', 'shift register', 'next-state (feedback) decoder', 'state table', 'excitation table', 'K-maps'],
            dg: [{
              type: 'blocks', w: 460, h: 210, caption: 'Fig 3.31: sequence generator = shift register + next-state decoder (feedback)',
              nodes: [{ id: 'd', x: 160, y: 20, w: 200, h: 50, text: 'Next-state decoder', hl: true }, { id: 'r', x: 160, y: 140, w: 200, h: 50, text: 'Shift register' }],
              edges: [{ from: [200, 140], to: [200, 70] }, { from: [260, 140], to: [260, 70] }, { from: [320, 140], to: [320, 70] },
                { from: 'd.w', to: 'r.w', via: [[110, 45], [110, 165]], label: 'serial input', lx: 55, ly: 105 }, { from: [450, 165], to: 'r.e', label: 'Clock', lx: 420, ly: 153 }],
            }],
          },
          {
            id: 'u3-seq-counter', kind: 'design', drill: 'u3-syncex',
            q: 'Design a synchronous counter for the sequence 0 → 1 → 3 → 4 → 5 → 7 → 0 using D flip-flops.',
            a: `Largest state 7 ⇒ **3 flip-flops** (Q3 Q2 Q1). **Unused states 2 (010) and 6 (110) are don't-cares**. For a D flip-flop **D = Qnext**.

| Q3 Q2 Q1 | Q3⁺ Q2⁺ Q1⁺ | D3 | D2 | D1 |
|---|---|---|---|---|
| 0 0 0 | 0 0 1 | 0 | 0 | 1 |
| 0 0 1 | 0 1 1 | 0 | 1 | 1 |
| 0 1 1 | 1 0 0 | 1 | 0 | 0 |
| 1 0 0 | 1 0 1 | 1 | 0 | 1 |
| 1 0 1 | 1 1 1 | 1 | 1 | 1 |
| 1 1 1 | 0 0 0 | 0 | 0 | 0 |

K-maps (rows Q3, columns Q2Q1, d = 2, 6):
- D3 = Σm(3, 4, 5) + d(2, 6) = **Q3Q2' + Q3'Q2 = Q3 ⊕ Q2**
- D2 = Σm(1, 5) ⇒ **D2 = Q2'Q1**
- D1 = Σm(0, 1, 4, 5) + d(2, 6) ⇒ **D1 = Q2'**

**Verification**: 000→001→011→100→101→111→000 ✓. **Unused**: 010 → 100 and 110 → 000, both enter the main sequence ⇒ **self-starting**.`,
            keys: ['3 flip-flops', "don't-cares", 'D = Qnext', 'Q3 ⊕ Q2', "D2 = Q2'Q1", "D1 = Q2'", 'self-starting'],
            dg: [{ type: 'row', items: [km(['Q3', 'Q2', 'Q1'], [3, 4, 5], [2, 6], ["Q3'Q2", "Q3Q2'"], 'D3 = Q3 ⊕ Q2'), km(['Q3', 'Q2', 'Q1'], [1, 5], [2, 6], ["Q2'Q1"], "D2 = Q2'Q1"), km(['Q3', 'Q2', 'Q1'], [0, 1, 4, 5], [2, 6], ["Q2'"], "D1 = Q2'")] },
              syncFig([{ title: 'D-FF1', ins: [['D', "Q2'"]], out: 'Q1' }, { title: 'D-FF2', ins: [['D', "Q2'Q1"]], out: 'Q2' }, { title: 'D-FF3', ins: [['D', 'Q3 ⊕ Q2']], out: 'Q3' }], { caption: 'Fig 3.32: counter for 0-1-3-4-5-7 using D flip-flops' }),
              { type: 'fsm', w: 470, h: 230, caption: 'State diagram with the unused states', states: [{ id: '0', x: 60, y: 60 }, { id: '1', x: 170, y: 60 }, { id: '3', x: 280, y: 60 }, { id: '4', x: 390, y: 60 }, { id: '5', x: 280, y: 170 }, { id: '7', x: 170, y: 170 }, { id: '2', x: 420, y: 170, hl: true }, { id: '6', x: 60, y: 170, hl: true }],
                edges: [{ from: '0', to: '1' }, { from: '1', to: '3' }, { from: '3', to: '4' }, { from: '4', to: '5' }, { from: '5', to: '7' }, { from: '7', to: '0' }, { from: '2', to: '4', hl: true }, { from: '6', to: '0', hl: true }] }],
          },
          {
            id: 'u3-seqgen-10110', kind: 'design',
            q: 'Design a sequence generator to generate the sequence 1 0 1 1 0 using a shift register (D flip-flops).',
            a: `Sequence length **S = 5**. Minimum flip-flops: **S ≤ 2ᴺ − 1** ⇒ 5 ≤ 2ᴺ − 1 ⇒ **N = 3** (minimum).

**Try N = 3** (shift Q3 → Q2 → Q1, new bit into Q3):

| Clock | Q3 Q2 Q1 |
|---|---|
| 1 | 1 0 1 |
| 2 | 0 1 0 |
| 3 | 1 0 1 |
| 4 | 1 1 0 |
| 5 | 0 1 1 |

State **101 occurs twice** (pulses 1, 3) with **different next states** (010, 110): a state must have a unique next state, so **N = 3 is not sufficient**.

**Take N = 4** (Q4 → Q3 → Q2 → Q1, feedback Y into D4, output from Q4):

| Clock | Q4 Q3 Q2 Q1 | Decimal | Y = next Q4 |
|---|---|---|---|
| 1 | 1 0 1 1 | 11 | 0 |
| 2 | 0 1 0 1 | 5 | 1 |
| 3 | 1 0 1 0 | 10 | 1 |
| 4 | 1 1 0 1 | 13 | 0 |
| 5 | 0 1 1 0 | 6 | 1 |

All 5 states distinct ✓. **Y = 1 for 5, 6, 10; Y = 0 for 11, 13; the other 11 states are don't-cares**.

K-map ⇒ **Y = Q4' + Q1' = (Q4·Q1)'**: **one NAND gate** of Q4 and Q1 feeds D4.

**Verification**: from 1011 the output Q4 is 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, … ✓`,
            keys: ['S ≤ 2ᴺ − 1', 'N = 3', 'occurs twice', 'different next states', 'N = 4', "don't-cares", "Q4' + Q1'", 'NAND'],
            dg: [km(['Q4', 'Q3', 'Q2', 'Q1'], [5, 6, 10], [0, 1, 2, 3, 4, 7, 8, 9, 12, 14, 15], ["Q4'", "Q1'"], "Y = Q4' + Q1' = NAND(Q4, Q1)"),
              syncFig([{ title: 'FF4', ins: [['D', 'Y = (Q4Q1)\'']], out: 'Q4' }, { title: 'FF3', ins: [['D', 'Q4']], out: 'Q3' }, { title: 'FF2', ins: [['D', 'Q3']], out: 'Q2' }, { title: 'FF1', ins: [['D', 'Q2']], out: 'Q1' }], { pitch: 210, x0: 150, caption: 'Fig 3.33: 10110 generator: 4-bit shift register, D4 = NAND(Q4, Q1); output taken from Q4' }),
              { type: 'circuit', caption: 'Feedback logic', gates: [{ id: 'n', type: 'nand', in: ['Q4', 'Q1'], out: 'Y → D4' }] }],
          },
          {
            id: 'u3-pyq-seqgen', kind: 'pyq',
            q: 'Compare Mealy and Moore machines. Design a sequence generator to generate the sequence 10110 using D flip-flops. [5]',
            a: `**Mealy vs Moore**: Mealy output = f(state, input), arcs labelled input/output, fewer states, may glitch; Moore output = f(state) only, output in the circle, more states, one clock delay, glitch-free.

**Sequence generator 10110** (shift register + feedback logic):
1. S = 5 ⇒ S ≤ 2ᴺ − 1 gives N ≥ 3.
2. N = 3: states 101, 010, 101, 110, 011: **101 repeats with two different next states** ⇒ not possible.
3. N = 4 (Q4 Q3 Q2 Q1, shift right, output Q4): states **1011, 0101, 1010, 1101, 0110** (11, 5, 10, 13, 6), all distinct.
4. Feedback **Y = next Q4**: Y = 1 for 5, 6, 10; 0 for 11, 13; rest don't-care.
5. K-map: **Y = Q4' + Q1' = NAND(Q4, Q1)** → D4.
6. Circuit: D4 = NAND(Q4, Q1), D3 = Q4, D2 = Q3, D1 = Q2, common clock; output 1 0 1 1 0 repeating from Q4.`,
            keys: ['input/output', 'one clock delay', 'S ≤ 2ᴺ − 1', 'repeats', 'N = 4', '1011, 0101, 1010, 1101, 0110', 'NAND(Q4, Q1)', 'D3 = Q4'],
          },
          {
            id: 'u3-self-start', kind: 'concept',
            q: 'What is a self-starting counter? How do you check it?',
            a: `A counter is **self-starting** if, from **any unused (invalid) state** it may power up in, it reaches the **main counting sequence** within a few clock pulses. If an unused state goes to itself or to another unused state for ever, the counter is **locked out** (lock-out).

**Check**: substitute every unused state into the derived flip-flop input equations, find its next state, and follow it until it enters the main sequence.

Examples from the notes:
- MOD-6 (JK): **110 → 111 → 000** ✓
- 0-1-3-4-5-7 (D): **010 → 100**, **110 → 000** ✓

If a design locks out, assign the don't-cares of the unused states explicitly (force them to a valid next state) or use the clear input.`,
            keys: ['self-starting', 'unused', 'main counting sequence', 'locked out', 'substitute', 'next state', '110 → 111 → 000'],
          },
        ],
      },
      // ------------------------------------------------------------------
      {
        id: 'u3-seqdet',
        title: '3.6 Sequence detector',
        cards: [
          {
            id: 'u3-seqdet-def', kind: 'def', drill: 'u3-seqdet',
            q: 'What is a sequence detector? Explain overlapping and non-overlapping detection with the sequence 101.',
            a: `A **sequence detector** is a sequential state machine that takes a **serial input bit stream** and produces **output 1 whenever the target sequence has been detected**. Used in communication systems, data processing and DSP.

Types:
- **Overlapping**: the **last bits of a detected sequence can be used as the first bits of the next**.
- **Non-overlapping**: after a detection the detector **starts afresh**.

Example, sequence **101**:

${F}
Input              : 0 1 1 0 1 0 1 0 1 1 0 0 1
Non-overlapping out: 0 0 0 0 1 0 0 0 1 0 0 0 0
Overlapping out    : 0 0 0 0 1 0 1 0 1 0 0 0 0
${F}

In the overlapping case the 1 that ends one 101 also starts the next, so outputs occur at bits **5, 7 and 9**; non-overlapping detects only at bits **5 and 9**.

State count for an n-bit pattern: **Mealy n states**, **Moore n + 1** states.`,
            keys: ['serial input', 'output 1', 'overlapping', 'first bits of the next', 'non-overlapping', 'starts afresh', '5, 7 and 9', 'Mealy n states', 'n + 1'],
          },
          {
            id: 'u3-seqdet-1010', kind: 'design', drill: 'u3-seqdet',
            q: 'Design a Mealy-type overlapping sequence detector for 1010 using D flip-flops: state diagram, state table, K-maps, equations.',
            a: `Test: X = 1 0 1 0 1 0 1 0 ⇒ desired Y = 0 0 0 1 0 1 0 1.

**Step 1: states**: A = nothing useful, B = "1", C = "10", D = "101".

**Step 2: state diagram**: from D, input 0 completes 1010 ⇒ **output 1**, and since overlapping is allowed the last "10" is kept ⇒ **go to C**. From D, input 1 ("1011") keeps only "1" ⇒ B.

**Step 3: state table and assignment A = 00, B = 01, C = 10, D = 11**

| PS | X = 0 | X = 1 |
|---|---|---|
| A | A, 0 | B, 0 |
| B | C, 0 | B, 0 |
| C | A, 0 | D, 0 |
| D | C, 1 | B, 0 |

| Q1 Q0 X | Q1⁺ = D1 | Q0⁺ = D0 | Y |
|---|---|---|---|
| 0 0 0 | 0 | 0 | 0 |
| 0 1 0 | 1 | 0 | 0 |
| 1 0 0 | 0 | 0 | 0 |
| 1 1 0 | 1 | 0 | 1 |
| 0 0 1 | 0 | 1 | 0 |
| 0 1 1 | 0 | 1 | 0 |
| 1 0 1 | 1 | 1 | 0 |
| 1 1 1 | 0 | 1 | 0 |

**Step 4: K-maps** (rows X, columns Q1Q0): **D1 = X'Q0 + XQ1Q0'**, **D0 = X**, **Y = X'Q1Q0**.

**Check**: X = 1 0 1 0 1 0 1 0 → A→B→C→D→C→D→C→D→C, Y = 0 0 0 1 0 1 0 1 ✓`,
            keys: ['state diagram', 'output 1', 'go to C', 'A = 00, B = 01, C = 10, D = 11', "D1 = X'Q0 + XQ1Q0'", 'D0 = X', "Y = X'Q1Q0"],
            dg: [FSM_1010,
              { type: 'row', items: [km(['X', 'Q1', 'Q0'], [1, 3, 6], [], ["X'Q0", "XQ1Q0'"], "D1 = X'Q0 + XQ1Q0'"), km(['X', 'Q1', 'Q0'], [4, 5, 6, 7], [], ['X'], 'D0 = X'), km(['X', 'Q1', 'Q0'], [3], [], ["X'Q1Q0"], "Y = X'Q1Q0")] },
              { type: 'circuit', caption: 'Fig 3.35: next-state and output logic (FF1 gets D1, FF0 gets D0 = X, common clock)', gates: [
                { id: 'a1', type: 'and', in: ["X'", 'Q0'] }, { id: 'a2', type: 'and', in: ['X', 'Q1', "Q0'"] }, { id: 'o1', type: 'or', in: ['a1', 'a2'], out: 'D1' },
                { id: 'y', type: 'and', in: ["X'", 'Q1', 'Q0'], out: 'Y' }] }],
          },
          {
            id: 'u3-pyq-1010', kind: 'pyq', drill: 'u3-seqdet',
            q: 'Design a Mealy-type overlapping sequence detector to detect the sequence 1010 using D flip-flops. Draw the state diagram, state table, K-maps and circuit. [5]',
            a: `1. **States** (Mealy, 4-bit pattern ⇒ 4 states): A (start), B (1), C (10), D (101).
2. **Transitions**: A: 0→A/0, 1→B/0; B: 0→C/0, 1→B/0; C: 0→A/0, 1→D/0; D: **0→C/1** (detected, overlap keeps "10"), 1→B/0.
3. **Assignment** A = 00, B = 01, C = 10, D = 11 ⇒ 2 D flip-flops (Q1 Q0).
4. **Excitation** (D = next state): D1 = 1 for (Q1Q0X) = 010, 101, 110; D0 = 1 whenever X = 1; Y = 1 only for 110.
5. **K-maps** ⇒ **D1 = X'Q0 + XQ1Q0'**, **D0 = X**, **Y = X'Q1Q0**.
6. **Circuit**: two AND gates + OR → D1; X → D0 directly; 3-input AND (X', Q1, Q0) → Y; common clock.
7. **Test**: X = 10101010 → Y = 00010101 ✓ (overlapping detections at bits 4, 6, 8).`,
            keys: ['4 states', 'D: 0→C/1', 'overlap', 'A = 00, B = 01, C = 10, D = 11', "D1 = X'Q0 + XQ1Q0'", 'D0 = X', "Y = X'Q1Q0", '00010101'],
            dg: [FSM_1010],
          },
          {
            id: 'u3-moore-101', kind: 'design', drill: 'u3-seqdet',
            q: 'Design a Moore-type overlapping detector for 101 using D flip-flops (extension of the notes\' method).',
            a: `Moore ⇒ output belongs to a state, so **n + 1 = 4 states**: S0 (start, Y=0), S1 ("1", Y=0), S2 ("10", Y=0), S3 ("101", **Y = 1**).

| PS | X = 0 | X = 1 | Y |
|---|---|---|---|
| S0 = 00 | S0 | S1 | 0 |
| S1 = 01 | S2 | S1 | 0 |
| S2 = 10 | S0 | S3 | 0 |
| S3 = 11 | S2 | S1 | **1** |

(From S3 = "101": input 0 gives "1010" whose useful suffix is "10" → S2; input 1 gives "1011" → "1" → S1: overlapping.)

Excitation (D = next state), minterms in order Q1 Q0 X:
- D1 = Σm(2, 5, 6) = **Q0X' + Q1Q0'X**
- D0 = Σm(1, 3, 5, 7) = **X**
- **Y = Q1Q0** (output from the state only)

Test X = 1 0 1 0 1 → states S1 S2 S3 S2 S3 → Y = 0 0 1 0 1: the 1 appears **one clock after** the Mealy version would give it (Moore delay).`,
            keys: ['n + 1 = 4 states', 'S3', 'Y = 1', 'overlapping', "Q0X' + Q1Q0'X", 'D0', 'Y = Q1Q0', 'one clock after'],
            dg: [{ type: 'fsm', w: 520, h: 290, start: 'S0', caption: 'Moore 101 overlapping detector (output under the state name)', states: [{ id: 'S0', x: 80, y: 180, sub: '0' }, { id: 'S1', x: 210, y: 180, sub: '0' }, { id: 'S2', x: 340, y: 180, sub: '0' }, { id: 'S3', x: 460, y: 180, sub: '1', hl: true }],
              edges: [{ from: 'S0', to: 'S0', label: '0', loop: 'n' }, { from: 'S0', to: 'S1', label: '1' }, { from: 'S1', to: 'S1', label: '1', loop: 'n' }, { from: 'S1', to: 'S2', label: '0' }, { from: 'S2', to: 'S0', label: '0', bend: 100 }, { from: 'S2', to: 'S3', label: '1' }, { from: 'S3', to: 'S2', label: '0' }, { from: 'S3', to: 'S1', label: '1', bend: -55 }] },
              km(['Q1', 'Q0', 'X'], [2, 5, 6], [], ["Q0X'", "Q1Q0'X"], "D1 = Q0X' + Q1Q0'X (rows Q1, columns Q0X)")],
          },
        ],
      },
    ],
  });
})();
