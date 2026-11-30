/* Unit 4: Computer Organization & Architecture. Sources: Unit_4_Computer_Organization_Architecture.pdf, LDCO_Unit4_Interactive_Notes.pdf */
(function () {
  const F = '```';
  // block-diagram shorthands
  const N = (id, x, y, w, h, text, o = {}) => ({ id, x, y, w, h, text, ...o });
  const T = (id, x, y, w, h, text, o = {}) => ({ id, x, y, w, h, text, shape: 'text', ...o });
  const BUS = (id, x, y, w, h) => ({ id, x, y, w, h, text: '', hl: true });
  const E = (from, to, o = {}) => ({ from, to, ...o });
  const W = (from, to, o = {}) => ({ from, to, arrow: false, ...o });
  const bf = (w, text, label, c) => ({ w, text, label, c });

  // ---------- shared figures ----------
  const figFunctional = {
    type: 'blocks', w: 560, h: 250, caption: 'Fig 4.1: Functional units of a computer (grey = data / instructions, orange = control signals from the CU)',
    nodes: [N('in', 20, 20, 110, 46, 'Input unit'), N('mem', 225, 20, 110, 46, 'Memory'), N('out', 430, 20, 110, 46, 'Output unit'),
      N('cu', 140, 160, 120, 50, 'Control unit'), N('alu', 310, 160, 130, 50, 'ALU +\nregisters'), T('cpu', 140, 215, 300, 24, 'CPU = CU + ALU + registers')],
    edges: [E('in.e', 'mem.w'), E('mem.e', 'out.w'), E('mem.s-50', 'cu.n', { label: 'instruction', lx: 160, ly: 105 }), E('mem.s20', 'alu.n-25', { via: [[300, 125], [350, 125]], label: 'operands', lx: 262, ly: 125 }), E('alu.n25', 'mem.s50', { via: [[400, 100], [330, 100]], label: 'result', lx: 430, ly: 100 }),
      E('cu.e', 'alu.w', { label: 'control', hl: true }), E('cu.w', 'in.s', { via: [[75, 185]], hl: true }), E('alu.e', 'out.s', { via: [[485, 185]], hl: true })],
  };
  const figCPU = {
    type: 'blocks', w: 470, h: 260, caption: 'Fig 4.2: Typical CPU (register) organization',
    nodes: [N('cpu', 10, 80, 450, 170, '', { dim: true }), T('cl', 380, 84, 70, 18, 'CPU'), N('mm', 160, 10, 150, 40, 'Main memory'),
      N('mar', 30, 105, 80, 34, 'MAR'), N('pc', 30, 150, 80, 34, 'PC'), N('ir', 30, 195, 80, 34, 'IR'),
      N('mdr', 195, 105, 80, 34, 'MDR'), N('gpr', 195, 150, 80, 80, 'R0\nR1\n…\nRn−1'),
      N('alu', 330, 115, 110, 40, 'ALU'), N('cu', 330, 180, 110, 40, 'CU')],
    edges: [E('mar.n', 'mm.w', { label: 'address', lx: 110, ly: 20 }), E('mm.s15', 'mdr.n', { label: 'data' }), E('mdr.n-20', 'mm.s-5')],
  };
  const figCU = {
    type: 'blocks', w: 520, h: 230, caption: 'Fig 4.3: Block diagram of the control unit',
    nodes: [N('ir', 170, 10, 150, 36, 'Instruction register'), N('cu', 170, 90, 150, 80, 'Control\nunit', { hl: true }), T('fl', 10, 100, 80, 20, 'Flags'), T('ck', 10, 140, 80, 20, 'Clock'),
      BUS('cb', 470, 50, 6, 170), T('cbl', 430, 20, 90, 24, 'Control bus'), T('ci', 330, 70, 130, 18, 'signals within CPU')],
    edges: [E('ir.s', 'cu.n'), E([90, 110], 'cu.w-20'), E([90, 150], 'cu.w20'), E('cu.e-30', [430, 100]), E([470, 130], 'cu.e', { label: 'from control bus', lx: 395, ly: 121 }), E('cu.e30', [470, 160], { label: 'to control bus', lx: 395, ly: 177 })],
  };
  const figBus = {
    type: 'blocks', w: 560, h: 190, caption: 'Fig 4.4: Bus interconnection scheme: every module taps the control, address and data lines',
    nodes: [N('u1', 20, 10, 80, 36, 'CPU'), N('u2', 120, 10, 80, 36, 'Memory'), N('u3', 220, 10, 80, 36, 'Memory'), N('u4', 320, 10, 80, 36, 'I/O'), N('u5', 420, 10, 80, 36, 'I/O'),
      BUS('cb', 10, 90, 500, 4), BUS('ab', 10, 130, 500, 4), BUS('db', 10, 170, 500, 4),
      T('l1', 512, 82, 48, 18, 'control'), T('l2', 512, 122, 48, 18, 'address'), T('l3', 512, 162, 48, 18, 'data')],
    edges: [1, 2, 3, 4, 5].flatMap((k) => { const x = 60 + (k - 1) * 100; return [W(`u${k}.s-25`, [x - 25, 90]), W(`u${k}.s`, [x, 130]), W(`u${k}.s25`, [x + 25, 170])]; }),
  };
  const figBusTrad = {
    type: 'blocks', w: 520, h: 380, caption: 'Fig 4.5(a): Traditional bus hierarchy: local bus, system bus, expansion bus',
    nodes: [N('p', 20, 10, 100, 40, 'Processor'), N('c', 170, 10, 90, 40, 'Cache'), BUS('lb', 10, 80, 300, 4), T('lbl', 320, 72, 80, 18, 'Local bus'),
      N('lio', 50, 110, 140, 40, 'Local I/O\ncontroller'), N('mm', 20, 175, 110, 40, 'Main memory'), BUS('sb', 10, 240, 460, 4), T('sbl', 380, 222, 90, 18, 'System bus'),
      N('nw', 20, 280, 90, 36, 'Network'), N('scsi', 130, 280, 80, 36, 'SCSI'), N('ex', 300, 270, 150, 44, 'Expansion bus\ninterface'), BUS('eb', 10, 350, 460, 4), T('ebl', 380, 356, 100, 18, 'Expansion bus')],
    edges: [W('p.s', [70, 80]), W('c.s', [215, 240]), W('lio.n', [120, 84]), W('mm.s', [75, 240]), W('ex.n', [375, 244]), W('nw.s', [65, 350]), W('scsi.s', [170, 350]), W('ex.s', [375, 350])],
  };
  const figBusHP = {
    type: 'blocks', w: 520, h: 330, caption: 'Fig 4.5(b): High-performance hierarchy: a high-speed (mezzanine) bus for fast devices, joined by a cache/bridge',
    nodes: [N('p', 20, 10, 100, 40, 'Processor'), N('c', 150, 10, 110, 40, 'Cache /\nbridge'), N('mm', 300, 10, 110, 40, 'Main memory'),
      BUS('sb', 10, 100, 440, 4), T('sbl', 10, 82, 90, 18, 'System bus'),
      N('gr', 20, 130, 90, 36, 'Graphics'), N('vid', 250, 130, 80, 36, 'Video'), N('lan', 345, 130, 80, 36, 'LAN'),
      BUS('hb', 10, 190, 440, 4), T('hbl', 10, 196, 110, 18, 'High-speed bus'),
      N('mo', 20, 235, 90, 36, 'Modem'), N('se', 130, 235, 80, 36, 'Serial'), N('ex', 300, 225, 130, 44, 'Expansion\ninterface'),
      BUS('eb', 10, 305, 440, 4), T('ebl', 10, 311, 110, 18, 'Expansion bus')],
    edges: [W('p.s', 'c.s-25', { via: [[70, 66], [180, 66]], label: 'local bus', lx: 125, ly: 76 }), W('c.s25', [230, 100]), W('mm.s', [355, 100]), W('c.s', [205, 190]),
      W('gr.s', [65, 190]), W('vid.s', [290, 190]), W('lan.s', [385, 190]), W('ex.n', [365, 194]), W('ex.s', [365, 305]), W('mo.s', [65, 305]), W('se.s', [170, 305])],
  };
  const figVN = {
    type: 'blocks', w: 340, h: 310, caption: 'Fig 4.6: Von Neumann architecture: one memory, one set of buses',
    nodes: [N('mem', 50, 10, 240, 46, 'Main memory\n(instructions + data)'), N('cpu', 20, 105, 300, 130, '', { dim: true }), T('cl', 20, 108, 300, 18, 'Central Processing Unit'),
      N('reg', 35, 132, 120, 40, 'Registers + PC'), N('alu', 185, 132, 120, 40, 'ALU'), N('cu', 35, 185, 270, 36, 'Control unit'), N('io', 70, 265, 200, 36, 'Input / Output system')],
    edges: [E('cpu.n-80', 'mem.s-80', { label: 'address' }), E('mem.s60', 'cpu.n60', { label: 'data / instr.', lx: 292, ly: 82 }), E('cpu.n80', 'mem.s80'), E('cpu.s', 'io.n'), E('io.n20', 'cpu.s20')],
  };
  const figHarv = {
    type: 'blocks', w: 380, h: 310, caption: 'Fig 4.7: Harvard architecture: separate instruction and data memories and buses',
    nodes: [N('im', 10, 10, 150, 46, 'Instruction\nmemory'), N('dm', 220, 10, 150, 46, 'Data\nmemory'), N('cpu', 10, 105, 360, 130, '', { dim: true }), T('cl', 10, 108, 360, 18, 'Central Processing Unit'),
      N('reg', 25, 132, 150, 40, 'Registers + PC'), N('alu', 205, 132, 150, 40, 'ALU'), N('cu', 25, 185, 330, 36, 'Control unit'), N('io', 90, 265, 200, 36, 'Input / Output system')],
    edges: [E('im.s-40', 'cpu.n-145', { label: 'instr.' }), E('cpu.n-115', 'im.s-10'), E('cpu.n-75', 'im.s30', { label: 'addr' }),
      E('cpu.n75', 'dm.s-30', { label: 'addr', lx: 240, ly: 80 }), E('dm.s10', 'cpu.n115', { label: 'data', lx: 350, ly: 80 }), E('cpu.n135', 'dm.s30'), E('cpu.s', 'io.n'), E('io.n20', 'cpu.s20')],
  };
  const figRISC = {
    type: 'blocks', w: 360, h: 220, caption: 'Fig 4.8: RISC architecture: hardwired CU, separate instruction and data caches',
    nodes: [N('hcu', 10, 10, 140, 44, 'Hardwired\ncontrol unit', { hl: true }), N('dp', 210, 10, 140, 44, 'Data path'), N('ic', 10, 95, 140, 40, 'Instruction cache'), N('dc', 210, 95, 140, 40, 'Data cache'), N('mm', 10, 170, 340, 40, 'Main memory')],
    edges: [W('hcu.e', 'dp.w'), W('hcu.s', 'ic.n'), W('dp.s', 'dc.n'), W('ic.s', [80, 170]), W('dc.s', [280, 170])],
  };
  const figCISC = {
    type: 'blocks', w: 380, h: 220, caption: 'Fig 4.9: CISC architecture: micro-programmed CU, one unified cache',
    nodes: [N('cu', 10, 10, 130, 44, 'Control unit'), N('dp', 210, 10, 160, 44, 'Instruction and\ndata path'), N('mp', 10, 95, 130, 44, 'Micro-program\ncontrol unit', { hl: true }), N('c', 230, 95, 120, 36, 'Cache'), N('mm', 230, 170, 120, 36, 'Main memory')],
    edges: [W('cu.e', 'dp.w'), W('cu.s', 'mp.n'), W('dp.s', 'c.n'), W('c.s', 'mm.n')],
  };
  const figBasic = {
    type: 'blocks', w: 260, h: 260, caption: 'Fig 4.10: Basic instruction cycle',
    nodes: [N('f', 40, 10, 150, 36, 'Fetch instruction'), N('d', 40, 75, 150, 36, 'Decode instruction'), N('o', 40, 140, 150, 36, 'Fetch operands'), N('x', 40, 205, 150, 36, 'Execute instruction')],
    edges: [E('f.s', 'd.n'), E('d.s', 'o.n'), E('o.s', 'x.n'), E('x.e', 'f.e', { via: [[230, 223], [230, 28]] })],
  };
  const figState = {
    type: 'blocks', w: 650, h: 250, caption: 'Fig 4.11: Instruction cycle state diagram (top row = memory/I-O access, bottom row = internal CPU operations)',
    nodes: [N('if', 10, 20, 110, 46, 'Instruction\nfetch', { shape: 'round', hl: true }), N('of', 260, 20, 110, 46, 'Operand\nfetch', { shape: 'round', hl: true }), N('os', 510, 20, 110, 46, 'Operand\nstore', { shape: 'round', hl: true }),
      N('iac', 10, 140, 110, 50, 'Instr. address\ncalculation', { shape: 'round' }), N('iod', 135, 140, 110, 50, 'Instr. operation\ndecoding', { shape: 'round' }), N('oac', 260, 140, 110, 50, 'Operand addr.\ncalculation', { shape: 'round' }),
      N('do', 385, 140, 110, 50, 'Data\noperation', { shape: 'round' }), N('oac2', 510, 140, 110, 50, 'Operand addr.\ncalculation', { shape: 'round' })],
    edges: [E('iac.n', 'if.s'), E('if.e', 'iod.n'), E('iod.e', 'oac.w'), E('oac.n-15', 'of.s-15'), E('of.s15', 'oac.n15', { label: 'n operands', lx: 382, ly: 103 }), E('of.e', 'do.n'), E('do.e', 'oac2.w'),
      E('oac2.n-15', 'os.s-15'), E('os.s15', 'oac2.n15', { label: 'n results', lx: 515, ly: 103 }),
      E('os.e', 'oac.s', { via: [[640, 43], [640, 225], [315, 225]], label: 'string / vector data', lx: 470, ly: 236 }), E([315, 225], 'iac.s', { via: [[65, 225]], label: 'instruction complete, fetch next', lx: 190, ly: 236 })],
  };
  const figIntCycle = {
    type: 'blocks', w: 660, h: 215, caption: 'Fig 4.12: Instruction cycle with interrupts',
    nodes: [T('t1', 120, 0, 120, 16, 'Fetch cycle'), T('t2', 290, 0, 120, 16, 'Execute cycle'), T('t3', 480, 0, 160, 16, 'Interrupt cycle'),
      N('st', 10, 80, 70, 40, 'START', { shape: 'round' }), N('f', 120, 80, 120, 40, 'Fetch next\ninstruction'), N('x', 290, 80, 120, 40, 'Execute\ninstruction'),
      N('i', 480, 70, 160, 60, 'Check for interrupt;\nprocess interrupt', { hl: true }), N('h', 310, 170, 80, 34, 'HALT', { shape: 'round' })],
    edges: [E('st.e', 'f.w'), E('f.e', 'x.w'), E('x.e', 'i.w', { label: 'enabled' }), E('x.n', 'f.n30', { via: [[350, 52], [210, 52]], label: 'interrupts disabled', lx: 280, ly: 44 }),
      E('i.n', 'f.n-30', { via: [[560, 26], [150, 26]] }), E('x.s', 'h.n')],
  };
  const figDatapath = {
    type: 'blocks', w: 560, h: 430, caption: 'Fig 4.13: Three-bus organization of the data path (A, B = source buses, C = result bus)',
    nodes: [T('la', 30, 0, 20, 18, 'A'), T('lb', 60, 0, 20, 18, 'B'), T('lc', 510, 0, 20, 18, 'C'), T('lt', 90, 0, 160, 18, '← internal buses'),
      BUS('ba', 38, 22, 5, 395), BUS('bb', 68, 22, 5, 395), BUS('bc', 518, 22, 5, 395),
      N('inc', 220, 30, 110, 30, 'Incrementer'), N('pc', 220, 80, 110, 32, 'PC'), N('rf', 220, 140, 110, 32, 'Register file'), N('mux', 150, 205, 50, 30, 'MUX'),
      N('alu', 250, 195, 80, 60, 'ALU', { hl: true }), T('k4', 140, 245, 70, 18, 'constant 4'), N('ir', 220, 290, 110, 32, 'IR'), N('dec', 95, 290, 100, 32, 'Instr. decoder'),
      N('mdr', 330, 340, 80, 30, 'MDR'), N('mar', 330, 382, 80, 30, 'MAR'), T('md', 200, 345, 120, 20, 'memory data lines'), T('ma', 200, 387, 120, 20, 'memory address')],
    edges: [E('inc.s', 'pc.n'), E('pc.w-6', [43, 90]), E('pc.w6', [73, 102]), E([518, 96], 'pc.e'),
      E('rf.w-6', [43, 150]), E('rf.w6', [73, 162]), E([518, 156], 'rf.e'),
      E([43, 210], 'alu.w-15', { label: 'A', lx: 230, ly: 200 }), E([73, 220], 'mux.w'), E('mux.e', 'alu.w15', { label: 'B', lx: 230, ly: 222 }), E('k4.n', 'mux.s'),
      E('alu.e', [518, 225], { label: 'R' }), E([518, 306], 'ir.e'), E('ir.w', 'dec.e'),
      E('mdr.e', [518, 355]), E([518, 362], 'mdr.e7', { arrow: true }), W('md.e', 'mdr.w'), E([518, 397], 'mar.e'), E('mar.w', 'ma.e')],
  };
  const figTransfer = {
    type: 'blocks', w: 430, h: 230, caption: 'Fig 4.14: Transfer of control via interrupt: finish instruction i, run the ISR, resume at i + 1',
    nodes: [T('up', 40, 4, 120, 18, 'User program'), T('ih', 280, 4, 130, 18, 'Interrupt handler'),
      ...['1', '2', '…', 'i', 'i + 1', '…', 'M'].map((v, k) => N('u' + k, 40, 30 + 24 * k, 120, 24, v, k === 3 ? { hl: true } : {})),
      N('isr', 280, 60, 120, 110, 'ISR'), T('note', 0, 196, 230, 18, 'interrupt occurs during instruction i')],
    edges: [E('u3.e', 'isr.n', { via: [[220, 114], [220, 40], [340, 40]] }), E('isr.s', 'u4.e', { via: [[340, 190], [230, 190], [230, 138]] })],
  };
  const figIntSteps = {
    type: 'blocks', w: 520, h: 190, caption: 'Fig 4.15: Interrupt handling mechanism (follow the top row, then the bottom row right to left)',
    nodes: [N('a', 10, 10, 140, 50, 'Interrupt\noccurs', { shape: 'round' }), N('b', 190, 10, 140, 50, 'Save context\n(PC, registers)'), N('c', 370, 10, 140, 50, 'Identify source\n(vector table)'),
      N('d', 370, 120, 140, 50, 'Execute ISR', { hl: true }), N('e', 190, 120, 140, 50, 'Restore\ncontext'), N('f', 10, 120, 140, 50, 'Resume normal\nexecution', { shape: 'round' })],
    edges: [E('a.e', 'b.w'), E('b.e', 'c.w'), E('c.s', 'd.n'), E('d.w', 'e.e'), E('e.w', 'f.e')],
  };
  const figIntTypes = {
    type: 'blocks', w: 520, h: 170, caption: 'Fig 4.16: Classification of interrupts',
    nodes: [N('r', 200, 10, 120, 34, 'Interrupts', { hl: true }), N('hw', 40, 70, 160, 34, 'Hardware'), N('sw', 320, 70, 160, 34, 'Software'),
      N('m', 10, 128, 105, 34, 'Maskable'), N('nm', 125, 128, 115, 34, 'Non-maskable'), N('no', 290, 128, 100, 34, 'Normal'), N('ex', 400, 128, 110, 34, 'Exception')],
    edges: [W('r.s', 'hw.n'), W('r.s', 'sw.n'), W('hw.s', 'm.n'), W('hw.s', 'nm.n'), W('sw.s', 'no.n'), W('sw.s', 'ex.n')],
  };
  const figPolling = {
    type: 'blocks', w: 600, h: 230, caption: 'Fig 4.17: Programmed I/O with polling: the CPU busy-waits in the status loop',
    nodes: [N('a', 10, 80, 100, 50, 'Issue read\ncommand'), N('b', 140, 80, 100, 50, 'Read status\nregister'), N('c', 270, 70, 100, 70, 'Ready?', { shape: 'diamond' }),
      N('d', 400, 80, 110, 50, 'Read word,\nwrite to memory'), N('e', 530, 75, 60, 60, 'Done?', { shape: 'diamond' })],
    edges: [E('a.e', 'b.w'), E('b.e', 'c.w'), E('c.e', 'd.w', { label: 'yes' }), E('c.n', 'b.n', { via: [[320, 30], [190, 30]], label: 'no: keep polling (busy-wait)', lx: 255, ly: 20, hl: true }),
      E('d.e', 'e.w'), E('e.s', 'a.s', { via: [[560, 200], [60, 200]], label: 'no: next word', lx: 310, ly: 212 })],
  };
  const figDMA = {
    type: 'blocks', w: 600, h: 270, caption: 'Fig 4.18: DMA block diagram: HOLD / HLDA handshake, then device ↔ memory directly',
    nodes: [BUS('sb', 10, 20, 560, 5), T('sbl', 330, 0, 260, 16, 'System bus (address, data, control)'),
      N('cpu', 10, 80, 100, 50, 'CPU'), N('dma', 260, 75, 130, 60, 'DMA\ncontroller', { hl: true }), N('mm', 450, 80, 120, 50, 'Main\nmemory'), N('io', 260, 205, 130, 44, 'I/O device\n(e.g. disk)')],
    edges: [W('cpu.n', [60, 25]), W('dma.n', [325, 25]), W('mm.n', [510, 25]), E('dma.w-12', 'cpu.e-12', { label: 'HOLD (bus request)', lx: 185, ly: 82 }), E('cpu.e12', 'dma.w12', { label: 'HLDA (bus grant)', lx: 185, ly: 128 }),
      E('io.n', 'dma.s', { label: 'DMA request / ACK, data' }), E('dma.s-45', 'cpu.s', { via: [[280, 170], [60, 170]], label: 'interrupt when count = 0', lx: 150, ly: 160 })],
  };
  const figHier = {
    type: 'blocks', w: 560, h: 260, caption: 'Fig 4.19: Memory hierarchy: going down, capacity and access time increase, cost per bit decreases',
    nodes: [T('up', 0, 0, 220, 18, '↑ faster, costlier per bit', { align: 'start' }),
      ...[['Registers (flip-flops)', 140], ['Cache (SRAM)', 210], ['Main memory (DRAM)', 280], ['Secondary: magnetic disk', 350], ['Tertiary: magnetic tape', 420]].map(([t, w], k) => N('l' + k, 230 - w / 2, 24 + 42 * k, w, 36, t, k === 1 ? { hl: true } : {})),
      ...[0, 1, 2, 3, 4].map((k) => T('t' + k, 460, 24 + 42 * k, 90, 36, 'Level-' + k)),
      T('dn', 0, 236, 260, 18, '↓ bigger, slower, cheaper', { align: 'start' })],
    edges: [],
  };
  const figCache = {
    type: 'blocks', w: 470, h: 90, caption: 'Fig 4.20: Cache between CPU and main memory: words to the CPU, blocks from memory',
    nodes: [N('cpu', 10, 30, 90, 44, 'CPU'), N('c', 190, 30, 90, 44, 'Cache', { hl: true }), N('m', 370, 30, 90, 44, 'Main\nmemory')],
    edges: [E('cpu.e', 'c.w', { label: 'word', lx: 145, ly: 68 }), E('c.w-12', 'cpu.e-12'), E('c.e', 'm.w', { label: 'block', lx: 325, ly: 68 }), E('m.w-12', 'c.e-12')],
  };
  const figHitMiss = {
    type: 'blocks', w: 610, h: 170, caption: 'Fig 4.21: Hit / miss decision',
    nodes: [N('r', 10, 55, 110, 50, 'CPU requests\naddress'), N('q', 150, 45, 100, 70, 'In cache?', { shape: 'diamond' }),
      N('h', 300, 10, 250, 46, 'HIT: word sent from cache', { hl: true }), N('m', 300, 105, 300, 56, 'MISS: copy block from main memory\n(mapping; replace if full) → word to CPU')],
    edges: [E('r.e', 'q.w'), E('q.n', 'h.w', { label: 'yes', lx: 240, ly: 22 }), E('q.s', 'm.w', { label: 'no', lx: 240, ly: 145 })],
  };
  const bitsDirect = { type: 'bits', fields: [bf(2, 'Tag', 'rest', 0), bf(2, 'Line number', 'log₂(lines)', 1), bf(2, 'Word / offset', 'log₂(block)', 2)], caption: 'Direct mapping: Tag + Line = block number' };
  const bitsFA = { type: 'bits', fields: [bf(4, 'Tag (= block number)', 'rest', 0), bf(2, 'Word / offset', 'log₂(block)', 2)], caption: 'Fully associative: no line field' };
  const bitsSA = { type: 'bits', fields: [bf(3, 'Tag', 'rest', 0), bf(1, 'Set number', 'log₂(sets)', 1), bf(2, 'Word / offset', 'log₂(block)', 2)], caption: 'k-way set associative: Tag + Set = block number' };
  const figSRAM = {
    type: 'blocks', w: 470, h: 270, caption: 'Fig 4.22: Six-transistor (6T) SRAM cell: two cross-coupled inverters (T1–T4) + access transistors T5, T6',
    nodes: [BUS('wl', 20, 20, 420, 3), T('wll', 160, 0, 160, 16, 'Word line (WL)'),
      BUS('blb', 40, 20, 3, 220), BUS('bl', 417, 20, 3, 220), T('l1', 22, 244, 40, 18, "BL'"), T('l2', 400, 244, 40, 18, 'BL'),
      N('t5', 75, 120, 45, 30, 'T5'), N('t6', 340, 72, 45, 30, 'T6'),
      N('i1', 190, 70, 60, 34, '', { shape: 'not' }), N('i2', 190, 160, 60, 34, '', { shape: 'not' }),
      T('n1', 190, 106, 60, 16, 'T1, T2'), T('n2', 190, 196, 60, 16, 'T3, T4'), T('q', 296, 66, 30, 16, 'Q'), T('qb', 136, 66, 30, 16, "Q'")],
    edges: [W([41, 135], 't5.w'), W('t5.e', [150, 135]), W([97, 21], 't5.n'), W([150, 135], [150, 87]), W([150, 87], 'i1.w'),
      W('i1.e', [310, 87]), W([310, 87], 't6.w'), W('t6.e', [418, 87]), W([362, 21], 't6.n'),
      W([310, 87], 'i2.w', { via: [[310, 225], [170, 225], [170, 177]] }), W('i2.e', [150, 135], { via: [[275, 177], [275, 135]] })],
  };
  const figDRAM = {
    type: 'blocks', w: 380, h: 250, caption: 'Fig 4.23: One-transistor one-capacitor (1T1C) DRAM cell',
    nodes: [BUS('wl', 20, 30, 330, 3), T('wll', 230, 8, 130, 18, 'Word line (WL)'), BUS('bl', 60, 30, 3, 200), T('bll', 66, 222, 90, 18, 'Bit line (BL)', { align: 'start' }),
      N('t', 140, 90, 70, 36, 'T', { hl: true }), T('tl', 215, 90, 140, 36, 'access transistor\n(switch)', { align: 'start' }),
      BUS('c1', 200, 150, 50, 3), BUS('c2', 200, 160, 50, 3), T('cl', 255, 146, 110, 20, 'C (storage)', { align: 'start' }), T('g', 200, 196, 50, 20, '⏚ ground')],
    edges: [W([175, 31], 't.n'), W([61, 108], 't.w'), W('t.e', [225, 150], { via: [[225, 108]] }), W([225, 163], [225, 196])],
  };
  const figChip = (() => {
    const nodes = [N('dec', 60, 40, 90, 150, '4-to-16\naddress\ndecoder', { hl: true }), N('sw', 200, 225, 330, 36, 'Sense / write circuits'), T('ttl', 200, 0, 330, 18, 'Memory cells: 16 words × 8 bits'),
      T('dl', 200, 290, 330, 18, 'Data input / output lines  D7 … D0'), T('dots', 330, 112, 60, 30, '⋮')];
    const edges = [];
    ['A0', 'A1', 'A2', 'A3'].forEach((a, k) => { nodes.push(T('a' + k, 0, 52 + 34 * k, 34, 18, a)); edges.push(E([34, 61 + 34 * k], [60, 61 + 34 * k])); });
    [['W0', 50], ['W1', 90], ['W15', 170]].forEach(([w, y], r) => {
      nodes.push(T('wl' + r, 152, y - 18, 40, 16, w));
      edges.push(W([150, y], [530, y]));
      for (let b = 0; b < 8; b++) nodes.push(N(`c${r}${b}`, 205 + b * 40, y - 9, 30, 18, ''));
    });
    for (let b = 0; b < 8; b++) {
      nodes.push(T('bh' + b, 205 + b * 40, 20, 30, 16, 'b' + (7 - b)));
      edges.push(W([220 + b * 40, 36], [220 + b * 40, 225]), E([220 + b * 40, 261], [220 + b * 40, 286]));
    }
    nodes.push(T('rw', 545, 222, 50, 18, 'R/W'), T('cs', 545, 246, 50, 18, 'CS'));
    edges.push(E([545, 231], [530, 231]), E([545, 255], [530, 255]));
    return { type: 'blocks', w: 600, h: 315, caption: 'Fig 4.24: Internal organization of a 16 × 8 memory chip', nodes, edges };
  })();
  const figMemClass = {
    type: 'blocks', w: 560, h: 190, caption: 'Fig 4.25: Classification of semiconductor memories',
    nodes: [N('r', 190, 5, 180, 32, 'Semiconductor memories', { hl: true }), N('v', 60, 60, 110, 32, 'Volatile'), N('nv', 370, 60, 120, 32, 'Non-volatile'),
      N('s', 10, 115, 75, 30, 'SRAM'), N('d', 100, 115, 75, 30, 'DRAM'), N('rom', 290, 115, 80, 30, 'ROM'), N('fl', 450, 115, 80, 30, 'Flash'),
      N('p', 200, 158, 70, 28, 'PROM'), N('ep', 280, 158, 80, 28, 'EPROM'), N('eep', 370, 158, 80, 28, 'EEPROM'), N('nor', 460, 158, 45, 28, 'NOR'), N('nand', 508, 158, 50, 28, 'NAND')],
    edges: [W('r.s', 'v.n'), W('r.s', 'nv.n'), W('v.s', 's.n'), W('v.s', 'd.n'), W('nv.s', 'rom.n'), W('nv.s', 'fl.n'), W('rom.s', 'p.n'), W('rom.s', 'ep.n'), W('rom.s', 'eep.n'), W('fl.s', 'nor.n'), W('fl.s', 'nand.n')],
  };
  const traceFIFO = {
    type: 'matrix', rows: ['Line 0', 'Line 1', 'Line 2', 'H/M'], cols: ['7', '0', '1', '2', '0', '3', '0', '4', '2', '3', '0', '3', '2'],
    cells: [['7', '7', '7', '2', '2', '2', '2', '4', '4', '4', '0', '0', '0'], ['', '0', '0', '0', '0', '3', '3', '3', '2', '2', '2', '2', '2'], ['', '', '1', '1', '1', '1', '0', '0', '0', '3', '3', '3', '3'], [...'MMMMHMMMMMMHH']],
    hl: [[3, 4], [3, 11], [3, 12]], caption: 'FIFO trace, 3 lines: 3 hits, hit ratio 3/13 = 0.231',
  };
  const traceLRU = {
    type: 'matrix', rows: ['Line 0', 'Line 1', 'Line 2', 'H/M'], cols: ['7', '0', '1', '2', '0', '3', '0', '4', '2', '3', '0', '3', '2'],
    cells: [['7', '7', '7', '2', '2', '2', '2', '4', '4', '4', '0', '0', '0'], ['', '0', '0', '0', '0', '0', '0', '0', '0', '3', '3', '3', '3'], ['', '', '1', '1', '1', '3', '3', '3', '2', '2', '2', '2', '2'], [...'MMMMHMHMMMMHH']],
    hl: [[3, 4], [3, 6], [3, 11], [3, 12]], caption: 'LRU trace, 3 lines: 4 hits, hit ratio 4/13 = 0.308',
  };

  window.CRAM = window.CRAM || [];
  window.CRAM.push({
    unit: 4,
    title: 'Computer Organization & Architecture',
    cheat: [
      ['Architecture vs organization', 'Architecture = what the programmer sees (instruction set, addressing modes, word size); organization = how it is built (control signals, buses, memory technology). MUL instruction exists = architecture; done by a multiplier circuit = organization'],
      ['Functional units', 'Input, Memory, ALU, Control, Output + buses. Trick: "I Mean, ALl Can Obey Buses"'],
      ['CPU', 'CU + ALU + registers; functions: fetch, decode, fetch operands, process, store, control'],
      ['Registers', 'PC = address of next instruction; IR = current instruction; MAR = address to memory; MDR/MBR = data to/from memory; AC = ALU result; GPR R0…Rn−1'],
      ['Fetch micro-ops', 'MAR ← PC; MDR ← M[MAR]; IR ← MDR; PC ← PC + 1'],
      ['CU basic operations', 'Fetch, Decode, Execute, Store: "Fast Dogs Eat Sausages"'],
      ['I/O module functions', 'Control & timing, Processor comm., Device comm., Data buffering, Error detection ("CPDDE")'],
      ['System bus', 'Data bus bidirectional (width = performance); address bus unidirectional CPU → mem/I-O (width = max memory); control bus = read/write, interrupt, bus request, clock'],
      ['Address lines', 'n lines → 2ⁿ locations: 16 → 64 K, 20 → 1 M, 32 → 4 G; 256 KB → 18 lines'],
      ['Control lines (11)', 'MEMR, MEMW, IOR, IOW, Transfer ACK, Bus request, Bus grant, Interrupt request, Interrupt ACK, Clock, Reset'],
      ['Single bus problems', 'Propagation delay, long data paths, bottleneck when demand nears bus capacity → multiple-bus hierarchy'],
      ['Bus hierarchy', 'Local bus (CPU–cache) → system bus (memory) → high-speed bus (graphics, LAN) → expansion bus (slow I/O), joined by bridges'],
      ['Von Neumann', 'One memory + one bus for instructions and data (stored program) → Von Neumann bottleneck; PCs'],
      ['Harvard', 'Separate instruction and data memories + buses → simultaneous access; microcontrollers, DSPs'],
      ['RISC', 'Few simple fixed-length instructions, 1 cycle, load/store only, many registers, hardwired CU, easy pipelining (ARM, MIPS)'],
      ['CISC', 'Many complex variable-length instructions, multi-cycle, 5–20 addressing modes, few registers, micro-programmed CU (x86)'],
      ['Hardwired vs micro-programmed', 'Hardwired: gates, fast, hard to change (RISC). Micro-programmed: control memory of micro-instructions, slower, flexible (CISC)'],
      ['Instruction cycle', 'Fetch → decode → operand address calc → operand fetch → execute → store; interrupt cycle after execute if enabled'],
      ['State diagram', 'iac → if → iod → oac → of → do → oac → os; top row uses the bus, bottom row is internal'],
      ['Three-bus data path', 'Buses A, B carry two operands, bus C the result → R3 ← R1 + R2 in one cycle (single bus needs ~3)'],
      ['Interrupt steps', 'Raise → save PC + registers → identify via vector table → ISR → restore context → resume'],
      ['Multiple interrupts', 'Polling (check IRQ bits in order), vectored (device sends ISR address), nesting (priority)'],
      ['Interrupt types', 'Hardware: maskable / non-maskable (NMI, power failure); software: normal (system call, trap) / exception (divide by zero)'],
      ['I/O techniques', 'Programmed I/O (CPU polls, busy-waits) < interrupt-driven (CPU moves each word in ISR) < DMA (DMAC moves the block, one interrupt at the end)'],
      ['DMA steps', 'CPU loads address, count, direction → DMA request → HOLD → HLDA → block transfer (address++, count−−) → interrupt at count 0'],
      ['DMA modes', 'Burst (whole block, fastest), cycle stealing (one word per stolen cycle), transparent (only idle bus cycles, slowest)'],
      ['Disk access time', 'Seek time + rotational latency + transfer time; disk uses DMA'],
      ['Memory hierarchy', 'Registers → cache (SRAM) → main (DRAM) → disk → tape; works because of temporal + spatial locality'],
      ['Hit ratio / Tavg', 'h = hits / references; Tavg = h·Tc + (1 − h)(Tc + Tm). 0.95, 10 ns, 100 ns → 15 ns'],
      ['Direct mapping', 'line = block mod lines; Tag | Line | Offset; one comparator, conflict misses'],
      ['Fully associative', 'any free line; Tag | Offset; compare every tag in parallel; needs replacement'],
      ['k-way set associative', 'set = block mod (lines/k); Tag | Set | Offset; k = 1 direct, k = lines fully associative'],
      ['Field widths', 'offset = log₂(block size); line = log₂(lines); set = log₂(lines/k); tag = address bits − rest'],
      ['Replacement', 'FIFO (oldest arrival), LRU (unused longest, best practical), LFU (fewest uses), Random, OPT (benchmark); none for direct'],
      ['SRAM cell', '6T: cross-coupled inverters T1–T4 + access T5, T6 on word line; no refresh; cache. "Static = Speedy, Small, Six"'],
      ['DRAM cell', '1T1C: charge on capacitor; read precharge BL to VDD/2, destructive, write back; refresh every few ms; main memory. "Dynamic = Dense"'],
      ['Memory chip', '2ᵐ × n chip: m address lines, n data lines; decoder → word lines, sense/write per column, R/W, CS'],
      ['Building memory', 'chips = (M/m) × (W/w); high address bits → decoder → CS of each row of chips'],
    ],
    checklist: [
      'Start every theory answer with a one-line definition, then a neat labelled block diagram (functional units, bus, VN/Harvard, DMA, hierarchy, cells)',
      'Show the dashed control lines from the CU in functional-unit diagrams; label every bus direction',
      'For a "compare" question give a table with at least 6 points and an example per column',
      'Instruction cycle: draw the state diagram and say which states use the bus; add the interrupt cycle after execute',
      'Cache numericals: write MM size, block size and lines as powers of 2 first, then offset, line/set and tag bits, then draw | Tag | Line | Offset |',
      'Verify a mapping by block mod lines (or sets) and check the fields add up to the address width',
      'Replacement traces: draw the full table (lines × references) with H/M row, then hits, misses and hit ratio as a fraction and decimal',
      'Tavg: state the model (cache checked first: misses cost Tc + Tm) before substituting',
      'SRAM/DRAM: draw the cell, explain hold/read/write (and refresh for DRAM), finish with the comparison table',
    ],
    topics: [
      {
        id: 'u4-intro',
        title: '4.1 Organization vs architecture, functional units',
        cards: [
          {
            id: 'u4-org-arch', kind: 'compare',
            q: 'Differentiate between computer organization and computer architecture.',
            a: `**Computer architecture** is the functional design of a computer **as seen by the programmer**: instruction set, data types, addressing modes, word size, number of registers, I/O mechanism. It answers **"what does it do?"**

**Computer organization** describes the **physical and operational units** and how the hardware is **interconnected** to realise the architecture: control signals, interfaces, bus widths, memory technology. It answers **"how is it built?"**

| Point | Architecture | Organization |
|---|---|---|
| Deals with | What the computer does (logical view) | How it is done (physical / structural view) |
| Visible to | Programmer, compiler writer | Hardware designer (hidden from programmer) |
| Examples | Instruction set, addressing modes, word size | Control signals, interfaces, memory technology |
| Multiply example | Is there a **multiply instruction**? | Done by a **dedicated multiplier** or by repeated addition? |
| Order of design | Decided first | Decided after the architecture |`,
            keys: ['seen by the programmer', 'instruction set', 'addressing modes', 'physical', 'interconnected', 'control signals', 'multiply instruction', 'dedicated multiplier'],
            tip: 'The whole Intel x86 family shares one architecture but has many different organizations.',
          },
          {
            id: 'u4-func-units', kind: 'concept',
            q: 'What are the functional units of a computer? What basic functions does a computer perform?',
            a: `Five functional blocks: (1) **Central Processing Unit (CPU)**, (2) **Memory**, (3) **Input unit**, (4) **Output unit**, (5) **System interconnection (buses)**.

The basic functions of a computer are **data processing**, **data storage**, **data movement** (between the computer and the outside world) and **control** of these three.

Data flow: input → **memory** (programs and data are stored first) → the **control unit** fetches instructions → operands go to the **ALU** → results back to memory → output unit. The CU sends **control signals** (dashed lines) to every unit.`,
            keys: ['CPU', 'memory', 'input unit', 'output unit', 'buses', 'data processing', 'data storage', 'data movement', 'control'],
            tip: '"I Mean, ALl Can Obey Buses": Input, Memory, ALU, Control, Output, Buses.',
            dg: [figFunctional],
          },
          {
            id: 'u4-func-table', kind: 'table',
            q: 'Give the function and examples of each functional unit of a computer.',
            a: `| Unit | Function | Types / examples |
|---|---|---|
| Input unit | Provides data and control signals; **converts data into binary** form | Keyboard, mouse, microphone, camera, scanner |
| Memory | Electronic **"scratch-pad"**: stores programs, data, intermediate results | Primary (RAM, ROM, cache), secondary (disk); auxiliary/backing storage |
| ALU | Performs **arithmetic and logical** operations | Part of CPU (integer ALU, floating-point unit) |
| Control unit | **Directs and coordinates** all activities; issues control signals | Hardwired / micro-programmed |
| Output unit | Communicates **results** to the user | Monitor, printer, speakers |
| Buses | Set of wires that **interconnect** the units | Data, address and control bus |`,
            keys: ['converts data into binary', 'scratch-pad', 'arithmetic and logical', 'directs and coordinates', 'results', 'interconnect'],
          },
          {
            id: 'u4-communication', kind: 'method',
            q: 'Explain how the units communicate inside a computer when a program runs.',
            a: `1. A program (instructions + data) is fed in through the **input unit** and **stored in memory**.
2. The **control unit fetches instructions** from memory one by one.
3. The CU **decodes** each instruction and issues **control signals** to the other units (read/write to memory, add/shift to the ALU).
4. **Operands** travel from memory to the **ALU**, which performs the operation.
5. The **result is stored** in memory, or temporarily in CU/ALU **registers** for the next instruction.
6. Final results leave through the **output unit**.

The **CU, ALU and registers together form the CPU**. Solid lines = data, dashed lines = control signals.`,
            keys: ['stored in memory', 'fetches instructions', 'decodes', 'control signals', 'operands', 'result is stored', 'output unit'],
          },
          {
            id: 'u4-pyq-func', kind: 'pyq',
            q: 'Draw the functional block diagram of a computer and explain the functions of each unit. Explain the role of the registers AC, MAR, MDR, PC and IR. [5]',
            a: `**Diagram:** Input → Memory → Output on top; CPU (Control unit + ALU/registers) below; memory ↔ CPU carries instructions, operands and results; dashed control lines from the CU to every unit (Fig 4.1).

**Units:** **Input** accepts data and converts it to binary; **memory** stores programs and data (primary RAM/ROM/cache, secondary disk); **ALU** does arithmetic and logic; **control unit** fetches, decodes and issues control signals; **output** presents results; **buses** interconnect them.

**Registers:**
- **AC (accumulator):** holds an operand and receives the **ALU result**.
- **MAR:** holds the **address** of the memory location to be accessed (drives the address bus).
- **MDR:** holds the **data** read from / to be written to memory (connected to the data bus).
- **PC:** holds the **address of the next instruction**; incremented after each fetch.
- **IR:** holds the **instruction currently being executed**, for the decoder.

Fetch in register-transfer form: MAR ← PC; MDR ← M[MAR]; IR ← MDR; PC ← PC + 1.`,
            keys: ['converts it to binary', 'control unit', 'ALU result', 'address', 'data', 'address of the next instruction', 'instruction currently being executed', 'MAR ← PC'],
            tip: 'Writing the four fetch micro-operations earns full marks for "role of PC, MAR, MDR, IR".',
            dg: [figFunctional],
          },
        ],
      },
      {
        id: 'u4-cpu',
        title: '4.2 CPU: organization, registers, ALU, control unit',
        cards: [
          {
            id: 'u4-cpu-def', kind: 'list',
            q: 'What is the CPU? List its functions and types.',
            a: `The **CPU** (processor) is the **brain of the computer**. It has three subsystems: the **Control Unit (CU)**, the **Arithmetic Logic Unit (ALU)** and the **Registers**. The speed of the computer is defined by the architecture of the processor.

**Functions:**
1. **Fetch** instructions from memory.
2. **Decode** (interpret) instructions.
3. **Fetch data** (operands) from memory or I/O.
4. **Process data**: arithmetic/logic in the ALU.
5. **Write (store)** results to memory or I/O.
6. **Control** and coordinate all other units.

**Types:** by instruction set (**RISC, CISC**); by word length (**8-, 16-, 32-, 64-bit**); by cores (**single-core, multi-core**); by use (general-purpose microprocessor, **microcontroller**, DSP, GPU); by register organization (single-accumulator, general-register, stack).`,
            keys: ['brain of the computer', 'control unit', 'ALU', 'registers', 'fetch', 'decode', 'RISC', 'word length', 'multi-core'],
            dg: [figCPU],
          },
          {
            id: 'u4-registers', kind: 'table',
            q: 'What is a register? Give the function of AC, MAR, MDR, GPR, PC, IR, MBR and DR.',
            a: `A **register** is a special, **very fast temporary storage** location **inside the CPU** (built from flip-flops, level 0 of the hierarchy). It quickly accepts, stores and transfers data and instructions **being used immediately**.

| Register | Function |
|---|---|
| **AC** Accumulator | Data taken from memory and the **intermediate/final results** of ALU operations |
| **MAR** Memory Address Register | **Address** of the memory location to be accessed |
| **MDR** Memory Data Register | **Data** to be written into / read from the addressed location |
| **GPR** R0 … R(n−1) | Any temporary data during processing |
| **PC** Program Counter | **Address of the next instruction** to be fetched |
| **IR** Instruction Register | The **instruction currently being executed** |
| **MBR** Memory Buffer Register | Buffer between memory and CPU (data or memory commands); many books treat it as the MDR |
| **DR** Data Register | Holds a memory operand |`,
            keys: ['very fast temporary storage', 'inside the CPU', 'accumulator', 'address', 'data', 'address of the next instruction', 'instruction currently being executed'],
            tip: 'The notes once expand IR as "index register": wrong. IR = Instruction Register (an index register is used for indexed addressing).',
            dg: [figCPU],
          },
          {
            id: 'u4-fetch-microops', kind: 'trace',
            q: 'Write the register transfers for fetching an instruction. Which registers are involved?',
            a: `${F}
T1:  MAR ← PC           address of next instruction to memory
T2:  MDR ← M[MAR]       memory read
     PC  ← PC + 1       point to the following instruction
T3:  IR  ← MDR          instruction into IR for decoding
${F}
**MAR** and **MDR** are the CPU's only "doors" to memory: MAR says **where**, MDR carries **what**. **PC** holds the address of the next instruction; **IR** holds the instruction for the **decoder**. The PC can be incremented by its own incrementer while memory is busy.`,
            keys: ['MAR ← PC', 'MDR ← M[MAR]', 'PC ← PC + 1', 'IR ← MDR', 'where', 'what'],
          },
          {
            id: 'u4-alu', kind: 'def',
            q: 'What is the ALU? What operations does it perform and what does it output?',
            a: `The **Arithmetic Logic Unit** contains the electronic circuits that perform **arithmetic and logical operations**.
- **Arithmetic:** ADD, SUBTRACT, MULTIPLY, DIVIDE, INCREMENT, DECREMENT.
- **Logical:** COMPARE, SHIFT, ROTATE, AND, OR, NOT, XOR.

Inputs: two **operands from registers** and an **operation select** from the CU. Output: the **result to a register / accumulator**, plus **status flags** **Z** (zero), **C** (carry), **S** (sign), **V** (overflow) that the CU uses for conditional branches. Internally: adders (with carry look-ahead), logic gates, shifters and a multiplexer that picks the output.`,
            keys: ['arithmetic and logical', 'ADD', 'SHIFT', 'operands from registers', 'operation select', 'status flags', 'zero', 'carry', 'overflow'],
            dg: [{ type: 'blocks', w: 460, h: 220, caption: 'Fig 4.26: ALU inputs and outputs', nodes: [N('a', 110, 10, 90, 30, 'Operand A'), N('b', 260, 10, 90, 30, 'Operand B'), N('alu', 150, 80, 160, 60, 'ALU', { hl: true }), T('op', 0, 95, 130, 30, 'operation select\n(from CU)'), T('fl', 340, 95, 120, 30, 'flags Z C S V\n(to CU)'), N('r', 150, 175, 160, 34, 'Result → register / AC')], edges: [E('a.s', 'alu.n-25'), E('b.s', 'alu.n25'), E([130, 110], 'alu.w'), E('alu.e', [340, 110]), E('alu.s', 'r.n')] }],
          },
          {
            id: 'u4-cu', kind: 'concept',
            q: 'What is the control unit? Draw its block diagram and state its basic operations.',
            a: `The **control unit** directs and coordinates most of the computer's activities. It **does not execute instructions itself**; it tells the other parts what to do: it determines the movement of signals between **main memory and ALU** and the **control signals between CPU and I/O**.

**Inputs:** **instruction register** (opcode), **flags** (result of the previous ALU operation), **clock** (one control step per pulse), **control signals from the control bus** (interrupt requests, acknowledgements).
**Outputs:** **control signals within the CPU** (register transfers, ALU operation) and **control signals to the control bus** (memory read/write, I/O read/write).

It repeats four basic operations: **Fetching**, **Decoding**, **Executing**, **Storing**.`,
            keys: ['does not execute instructions', 'instruction register', 'flags', 'clock', 'control bus', 'within the CPU', 'fetching', 'storing'],
            tip: 'Fetch, Decode, Execute, Store: "Fast Dogs Eat Sausages".',
            dg: [figCU],
          },
          {
            id: 'u4-hw-micro', kind: 'compare',
            q: 'Compare hardwired and micro-programmed control units.',
            a: `| Point | Hardwired CU | Micro-programmed CU |
|---|---|---|
| How signals are made | **Fixed combinational logic** (gates, decoders, flip-flops, sequence counter) | **Micro-instructions** stored in a **control memory**; each step reads a control word |
| Speed | **Faster** | Slower (a memory read per step) |
| Flexibility | Hard to modify: **redesign the circuit** | Easy: **change the microprogram** |
| Suits | Small, simple instruction sets → **RISC** | Large, complex instruction sets → **CISC** |
| Design | Complex for large instruction sets | Systematic, cheaper to design |`,
            keys: ['fixed combinational logic', 'control memory', 'micro-instructions', 'faster', 'change the microprogram', 'RISC', 'CISC'],
          },
          {
            id: 'u4-memory-types', kind: 'concept',
            q: 'Explain the types of memory: primary (RAM, ROM), cache and secondary.',
            a: `Memory holds calculations, data and work in progress. Two types: **primary** and **secondary**.
- **RAM:** the processor directly stores and retrieves from it; organized as **locations with unique addresses**; **access time is the same for every location**; **volatile**.
- **ROM:** contents cannot be modified (or only slowly/with difficulty); holds **firmware** (e.g. BIOS boot code); random access and **non-volatile**.
- **Cache:** **high-speed** memory between processor and RAM, close to the CPU; needed because the **CPU is much faster than main memory**; keeps frequently used data from DRAM.
- **Secondary:** not directly accessed by the CPU (data is first brought into RAM); large, cheap, non-volatile: hard disk, SSD, optical disk, tape.`,
            keys: ['primary', 'secondary', 'same for every location', 'volatile', 'firmware', 'non-volatile', 'CPU is much faster'],
          },
        ],
      },
      {
        id: 'u4-bus',
        title: '4.3 I/O modules, system bus and bus hierarchies',
        cards: [
          {
            id: 'u4-io-module', kind: 'list',
            q: 'Why are I/O devices connected through an I/O module? Classify I/O devices and list the functions of an I/O module.',
            a: `Peripherals **differ in speed, data format and word length** from the CPU and are much slower, so they connect to the system bus through an **I/O module** (interface / controller).

**Types of devices:** **human-readable** (display, printer, keyboard), **machine-readable** (disk, sensors), **communication** (modem, network card).

**Functions of an I/O module:**
1. **Control and timing**: coordinates traffic between internal resources and devices.
2. **Processor communication**: command decoding, data exchange, status reporting (BUSY/READY), address recognition.
3. **Device communication**: commands, status and data to/from the device.
4. **Data buffering**: matches fast memory to slow devices.
5. **Error detection**: mechanical/electrical faults, transmission errors (parity).`,
            keys: ['speed, data format and word length', 'human-readable', 'machine-readable', 'communication', 'control and timing', 'processor communication', 'data buffering', 'error detection'],
            tip: '"CPDDE": Control, Processor comm., Device comm., Data buffering, Error detection.',
            dg: [{ type: 'blocks', w: 560, h: 200, caption: 'Fig 4.27: Block diagram of an I/O module', nodes: [BUS('sb', 20, 20, 5, 170), T('sbl', 0, 0, 70, 16, 'System bus'), N('m', 110, 15, 230, 175, '', { dim: true }), T('ml', 110, 18, 230, 16, 'I/O module'), N('dr', 125, 40, 200, 36, 'Data registers (buffer)'), N('sr', 125, 88, 200, 36, 'Status / control registers'), N('lg', 125, 136, 200, 36, 'I/O logic (address decode)'), N('d1', 400, 40, 140, 40, 'Device interface 1'), N('d2', 400, 130, 140, 40, 'Device interface 2')], edges: [W([25, 58], 'dr.w', { label: 'data', lx: 60, ly: 50 }), W([25, 106], 'sr.w', { label: 'address', lx: 64, ly: 98 }), W([25, 154], 'lg.w', { label: 'control', lx: 64, ly: 146 }), W('dr.e', 'd1.w'), W('lg.e', 'd2.w'), W('sr.e', 'd1.w10')] }],
          },
          {
            id: 'u4-sysbus', kind: 'concept',
            q: 'What is a system bus? Explain the data, address and control buses.',
            a: `The **system bus** is the set of wires that interconnects CPU, memory and I/O and carries a group of bits **in a controlled manner**. It is logically divided into the **address bus, data bus and control bus**.

| Bus | Direction | Carries | Key fact |
|---|---|---|---|
| **Data bus** | **Bidirectional** | Data, instructions, command codes | Its **width** (8/16/32/64) is a key determinant of **performance** |
| **Address bus** | **Unidirectional** (CPU → memory/I-O) | Location of data in memory / I/O port | Width decides the **maximum memory**: n lines → 2ⁿ locations |
| **Control bus** | Individual lines, both ways | Status (ready / not ready), type of operation (read/write) | Memory read/write, interrupt request, bus request, clock |

Physically the bus is parallel tracks on a backplane/motherboard; CPU, memory and I/O boards plug into it (modularity).`,
            keys: ['controlled manner', 'data bus', 'bidirectional', 'address bus', 'unidirectional', 'maximum memory', 'control bus', 'read/write'],
            dg: [figBus],
          },
          {
            id: 'u4-addr-num', kind: 'numerical',
            q: 'Find the addressable memory for 16-, 20- and 32-bit address buses, and the address lines needed for 256 KB of byte-addressable memory.',
            a: `Maximum addressable locations = **2ⁿ**, n = number of address lines.
${F}
(a) 16 lines (8080/8085): 2^16 = 65,536     = 64 K  → 64 KB
(b) 20 lines (8086):      2^20 = 1,048,576  = 1 M   → 1 MB
(c) 32 lines:             2^32              = 4 G   → 4 GB
(d) 256 KB = 256 × 1024 = 2^8 × 2^10 = 2^18 → 18 address lines
${F}
(1 K = 2¹⁰, 1 M = 2²⁰, 1 G = 2³⁰; byte-addressable means one location = 1 byte.)`,
            keys: ['2ⁿ', '64 K', '1 MB', '4 GB', '2^18', '18 address lines'],
            drill: 'u4-addr',
          },
          {
            id: 'u4-control-lines', kind: 'table',
            q: 'List the typical control lines of a system bus and their purpose.',
            a: `| Control line | Purpose |
|---|---|
| **Memory write** | Data on the data bus is written into the addressed location |
| **Memory read** | Data from the addressed location is placed on the data bus |
| **I/O write** | Data on the bus is output to the addressed I/O port |
| **I/O read** | Data from the addressed I/O port is placed on the bus |
| **Transfer ACK** | Data has been accepted from / placed on the bus |
| **Bus request** | A module needs to gain control of the bus |
| **Bus grant** | A requesting module has been granted the bus |
| **Interrupt request** | An interrupt is pending |
| **Interrupt ACK** | The pending interrupt has been recognised |
| **Clock** | Synchronises operations |
| **Reset** | Initialises all modules |`,
            keys: ['memory write', 'memory read', 'I/O write', 'I/O read', 'transfer ACK', 'bus request', 'bus grant', 'interrupt request', 'clock', 'reset'],
            tip: 'Read/Write × Memory/I-O (4) + bus Request/Grant + interrupt Request/ACK + Transfer ACK + Clock + Reset = 11 lines.',
          },
          {
            id: 'u4-bus-arb', kind: 'method',
            q: 'How is information processed on a shared bus? What is bus arbitration?',
            a: `The bus is **common to all units**, so before sending a unit must check that the bus is **free**. The **CPU is the bus master** and decides who gets the bus when several units want it (**bus arbitration**):
1. A unit raises **Bus Request** to the CPU.
2. It **waits** and does not touch the bus until sanctioned.
3. The CPU finishes its current bus cycle and raises **Bus Grant**.
4. The unit uses the bus, then **releases** it.

Arbitration may be **centralised** (one arbiter, e.g. **daisy chaining**, where the grant passes from device to device in priority order) or **distributed** (devices decide among themselves).`,
            keys: ['common to all units', 'free', 'bus master', 'bus request', 'waits', 'bus grant', 'centralised', 'daisy chaining'],
          },
          {
            id: 'u4-single-bus', kind: 'compare',
            q: 'What are the drawbacks of a single-bus structure? How does a multiple-bus structure overcome them?',
            a: `**Single bus:** all units share one bus. Simple and cheap, but with many devices:
1. **Propagation delay** grows (longer wires, more loads).
2. **Long data paths**, so coordinating bus use hurts performance.
3. The bus becomes a **bottleneck** when total transfer demand approaches **bus capacity**.

**Double / multiple bus:** one bus fetches **instructions** while another fetches the **data**, in parallel, removing the bottleneck. In a **bus hierarchy** buses of different speeds are arranged in levels, so each bus is short and lightly loaded, transfers on different buses happen **simultaneously** and **I/O traffic is isolated from memory traffic**. Inside the CPU the same idea gives the three-bus data path.`,
            keys: ['propagation delay', 'long data paths', 'bottleneck', 'bus capacity', 'instructions', 'simultaneously', 'isolated'],
          },
          {
            id: 'u4-bus-hier', kind: 'concept',
            q: 'Explain the traditional and high-performance multiple-bus hierarchies.',
            a: `**Traditional:** a **local bus** connects the processor to the **cache** (and a local I/O controller); the cache controller connects to the **system bus** carrying **main memory**; an **expansion bus interface** connects slower I/O (network, SCSI, serial) to an **expansion bus**. Memory–processor traffic is **isolated from I/O traffic**.

**High-performance:** a **mezzanine / high-speed bus** is added for fast devices (**graphics, video, LAN**), connected through a **cache/bridge**; slow devices (modem, serial) stay on the **expansion bus**. The bridge buffers and converts between buses of different speeds so the slow world never stalls the fast world.

Advantages: less propagation delay, parallel transfers, I/O isolated from memory traffic, easy to add devices.`,
            keys: ['local bus', 'cache', 'system bus', 'expansion bus', 'isolated from I/O traffic', 'high-speed bus', 'graphics', 'bridge'],
            dg: [figBusTrad, figBusHP],
          },
          {
            id: 'u4-pyq-bus', kind: 'pyq',
            q: 'What is a system bus? Explain the address, data and control buses with a neat diagram and list the typical control lines. How many address lines are required to address 256 KB of byte-addressable memory? [5]',
            a: `**System bus:** the shared set of wires interconnecting CPU, memory and I/O, divided into address, data and control buses (diagram: modules on top, each tapping the three bus groups).

- **Data bus:** **bidirectional**; carries data/instructions; its width sets **performance**.
- **Address bus:** **unidirectional** CPU → memory/I-O; its width sets the **maximum memory** (2ⁿ).
- **Control bus:** status and command signals; decides **read or write**.

**Control lines:** memory read/write, I/O read/write, transfer ACK, bus request/grant, interrupt request/ACK, clock, reset.

**Numerical:**
${F}
256 KB = 2^8 × 2^10 = 2^18 bytes  →  n = 18 address lines
${F}`,
            keys: ['bidirectional', 'unidirectional', 'maximum memory', 'read or write', 'bus request', 'interrupt request', '2^18', '18 address lines'],
            dg: [figBus],
            drill: 'u4-addr',
          },
          {
            id: 'u4-pyq-hier', kind: 'pyq',
            q: 'Explain single-bus and multiple-bus hierarchies (traditional and high-performance) with neat diagrams. [5]',
            a: `1. **Single bus:** all units on one bus → **propagation delay**, **long data paths**, **bottleneck** near bus capacity.
2. **Traditional hierarchy:** processor ↔ cache on the **local bus**; cache ↔ main memory on the **system bus**; slow I/O (network, SCSI) on the **expansion bus** via an expansion bus interface.
3. **High-performance hierarchy:** adds a **high-speed (mezzanine) bus** for graphics, video and LAN behind a **cache/bridge**; modem/serial stay on the expansion bus.
4. **Why it works:** devices grouped by speed, each bus short and lightly loaded, **parallel transfers**, **I/O isolated** from memory traffic, easy to add devices.`,
            keys: ['propagation delay', 'bottleneck', 'local bus', 'system bus', 'expansion bus', 'high-speed', 'bridge', 'parallel transfers'],
            tip: 'List the single-bus drawbacks first, then draw both hierarchies, then the advantages.',
            dg: [figBusTrad, figBusHP],
          },
        ],
      },
      {
        id: 'u4-vn',
        title: '4.4 Von Neumann and Harvard architecture',
        cards: [
          {
            id: 'u4-vonneumann', kind: 'concept',
            q: 'Explain the Von Neumann architecture. What is the Von Neumann bottleneck?',
            a: `Proposed by John von Neumann (1945), based on the **stored-program concept**:
- Uses a **single processor**.
- **One memory for both instructions and data**, with a **single set of address/data buses**.
- Executes programs by the **fetch–decode–execute** cycle, one instruction after another.
- CPU = registers + PC, ALU, control unit; I/O system attached to the CPU.

**Von Neumann bottleneck:** instructions and data share one bus, so they **cannot be fetched simultaneously**; the CPU waits on the memory path.`,
            keys: ['stored-program', 'single processor', 'one memory', 'single set of address/data buses', 'fetch–decode–execute', 'cannot be fetched simultaneously'],
            dg: [figVN],
          },
          {
            id: 'u4-harvard', kind: 'list',
            q: 'State the features, advantages and disadvantages of the Harvard architecture.',
            a: `**Harvard:** physically **separate memories and buses for instructions and data**.

**Features:**
1. **Separate memory spaces**: instruction and data memory accessed simultaneously.
2. **Fixed instruction length**: simplifies fetch.
3. **Parallel instruction and data access** in the same cycle.
4. **More efficient memory usage**: each memory optimised independently (e.g. different word widths).
5. **Suitable for embedded systems** (real-time; PIC, AVR, DSPs).
6. **Limited flexibility**: instructions are hard to modify at run time.

**Advantages:** fast, efficient data access; better performance; real-time suitability; **security** (separation protects against buffer-overflow code injection).
**Disadvantages:** **complexity** (two memories, two buses); **higher memory requirements** (free space in one cannot be used by the other); **code size limitations**.`,
            keys: ['separate memories and buses', 'simultaneously', 'fixed instruction length', 'parallel', 'embedded', 'limited flexibility', 'security', 'complexity'],
            dg: [figHarv],
          },
          {
            id: 'u4-vn-harvard', kind: 'compare',
            q: 'Compare Von Neumann and Harvard architectures.',
            a: `| Point | Von Neumann | Harvard |
|---|---|---|
| Memory | **Single memory** for instructions and data | **Separate** instruction and data memories |
| Buses | One set of address/data buses | **Separate buses** for each |
| Access | Instruction and data **one after another** | Fetched **simultaneously** |
| Speed | Slower (**bottleneck**) | Faster |
| Cost / complexity | Cheaper, simpler | Costlier, more complex |
| Memory usage | Free space shared by code or data | Space in one cannot be used by the other |
| Self-modifying code | Possible | Not easily possible |
| Used in | **General-purpose PCs**, laptops | **Microcontrollers, DSPs**, embedded systems |`,
            keys: ['single memory', 'separate', 'separate buses', 'simultaneously', 'bottleneck', 'general-purpose PCs', 'microcontrollers'],
            tip: 'Modern PCs are "modified Harvard": unified main memory but split L1 instruction and data caches.',
          },
          {
            id: 'u4-pyq-vnh', kind: 'pyq',
            q: 'Compare Von Neumann and Harvard architectures with neat diagrams. State the advantages and disadvantages of Harvard architecture. [5]',
            a: `**Diagrams:** Von Neumann: one main memory (instructions + data) connected to the CPU by one address path and one data/instruction path. Harvard: instruction memory and data memory, each with its own address and data path to the CPU.

**Comparison:** single vs **separate memories**; one vs **separate buses**; sequential vs **simultaneous** instruction and data access; slower (**Von Neumann bottleneck**) vs faster; cheaper vs costlier; flexible vs fixed memory split; PCs vs **microcontrollers/DSPs**.

**Harvard advantages:** fast, efficient data access; better performance; suitable for **real-time/embedded** applications; **security** against buffer-overflow attacks.
**Harvard disadvantages:** **complexity**; **higher memory requirements**; **code size limitations**.`,
            keys: ['separate memories', 'separate buses', 'simultaneous', 'Von Neumann bottleneck', 'microcontrollers', 'real-time', 'security', 'complexity'],
            dg: [{ type: 'row', items: [figVN, figHarv], arrow: 'vs' }],
          },
        ],
      },
      {
        id: 'u4-risc',
        title: '4.5 RISC and CISC architecture',
        cards: [
          {
            id: 'u4-risc-feat', kind: 'list',
            q: 'State the features, advantages and disadvantages of RISC.',
            a: `**RISC (Reduced Instruction Set Computer)** features:
1. **One-cycle execution** for most instructions.
2. **Pipelining**: several instructions overlap.
3. **Large number of registers** (32 or more).
4. **Simple addressing modes, fixed-length instructions** (suit pipelining).
5. **Load/store**: only LOAD and STORE access memory; arithmetic is register-to-register.
6. Simple, limited instruction set; **hardwired control unit**.

**Advantages:** easy to decode and execute quickly; **lower power**; pipelining gives faster overall execution; **smaller chip** (cheap).
**Disadvantages:** complex tasks need **many instructions**; **more program memory**; RISC development can be costly; some complex operations are not single instructions.

Examples: ARM, MIPS, SPARC, RISC-V.`,
            keys: ['one-cycle', 'pipelining', 'large number of registers', 'fixed-length', 'LOAD and STORE', 'hardwired', 'lower power', 'many instructions'],
            dg: [figRISC],
          },
          {
            id: 'u4-cisc-feat', kind: 'list',
            q: 'State the characteristics, advantages and disadvantages of CISC.',
            a: `**CISC (Complex Instruction Set Computer)** characteristics:
1. **Short code length**, so it needs very little RAM.
2. Complex instructions may take **several clock cycles**.
3. **Fewer instructions** needed to write a program; easier assembly programming.
4. Supports complex data structures; **easy compilation** of high-level languages.
5. **Fewer registers, more addressing modes (5 to 20)**; variable-length instructions; memory operands allowed in arithmetic.
6. **Micro-programmed control unit** (Intel x86).

**Advantages:** compiler needs little effort; short code minimises memory; **one instruction does several low-level tasks**.
**Disadvantages:** **slower execution** than RISC; **more power**; **larger chip**; pipelining is hard (varying lengths/timings).`,
            keys: ['short code length', 'several clock cycles', 'fewer instructions', '5 to 20', 'micro-programmed', 'slower execution', 'more power', 'larger chip'],
            dg: [figCISC],
          },
          {
            id: 'u4-risc-cisc', kind: 'compare',
            q: 'Differentiate between RISC and CISC.',
            a: `| Point | RISC | CISC |
|---|---|---|
| Instruction set | **Small, simple** | **Large, complex** |
| Instruction length | **Fixed** | **Variable** |
| Execution time | Mostly **one clock cycle** | **Multiple** cycles |
| Addressing modes | Few, simple | Many (5 to 20) |
| Registers | **Large number** | Fewer |
| Memory access | Only **LOAD/STORE** | Most instructions |
| Control unit | **Hardwired** | **Micro-programmed** |
| Pipelining | Highly efficient | Difficult |
| Code size | Larger programs | Shorter programs |
| Emphasis | Software (compiler) | Hardware |
| Power / chip | Low / small | High / large |
| Examples | ARM, MIPS, SPARC | Intel x86, Motorola 68000 |`,
            keys: ['fixed', 'variable', 'one clock cycle', 'large number', 'LOAD/STORE', 'hardwired', 'micro-programmed', 'pipelining'],
            tip: 'Multiply two memory numbers: CISC "MULT 2:3, 5:2" (one instruction); RISC LOAD A, LOAD B, PROD A,B, STORE (four).',
            dg: [{ type: 'row', items: [figRISC, figCISC], arrow: 'vs' }],
          },
          {
            id: 'u4-pyq-risc', kind: 'pyq',
            q: 'Differentiate between RISC and CISC architectures. State the features of RISC processors. [5]',
            a: `**Difference (table):** small/simple vs large/complex instruction set; **fixed vs variable** length; **1 cycle vs many**; few vs 5–20 addressing modes; many vs few registers; **load/store only** vs memory operands everywhere; **hardwired vs micro-programmed** CU; easy vs hard pipelining; larger vs shorter code; low vs high power; ARM/MIPS vs x86.

**RISC features:**
1. One-cycle execution.
2. **Pipelining**.
3. **Large register set**.
4. Simple addressing modes, **fixed-length** instructions.
5. Only **LOAD and STORE** access memory.
6. Simple, limited instructions reduce execution time; **hardwired** control unit.`,
            keys: ['fixed vs variable', 'load/store', 'hardwired vs micro-programmed', 'pipelining', 'large register set', 'fixed-length', 'LOAD and STORE'],
          },
        ],
      },
      {
        id: 'u4-icycle',
        title: '4.6 Instruction cycle',
        cards: [
          {
            id: 'u4-icycle-def', kind: 'table',
            q: 'What is the instruction cycle? Give its steps with responsibility and actions.',
            a: `The **sequence of operations involved in fetching one instruction and executing it** is the **instruction cycle**; the CPU repeats it from power-on.

| No. | Activity | By | Action |
|---|---|---|---|
| 1 | **Instruction fetch** | CU | PC → MAR, memory read, instruction into **IR**; increment **PC** |
| 2 | **Instruction decode** | CU | Analyse the **OPCODE**, find the instruction type |
| 3 | **Operand address calculation** | CU | Determine the operand addresses |
| 4 | **Operand fetch** | CU | Fetch operands from memory/registers to the ALU |
| 5 | **Execute** | **ALU** | Do the arithmetic or logic operation |
| 6 | **Result store** | CU | Store the result in memory or a register |

Only step 5 belongs to the ALU; the other five are the control unit's.`,
            keys: ['fetching one instruction and executing it', 'instruction fetch', 'decode', 'OPCODE', 'operand address calculation', 'operand fetch', 'execute', 'result store'],
            dg: [figBasic],
          },
          {
            id: 'u4-state-diag', kind: 'concept',
            q: 'Draw and explain the instruction cycle state diagram.',
            a: `States (in order): **iac** instruction address calculation → **if** instruction fetch → **iod** instruction operation decoding → **oac** operand address calculation → **of** operand fetch → **do** data operation → **oac** → **os** operand store.

- **Upper states** (if, of, os) involve **memory / I/O access** (use the bus); **lower states** are **internal CPU operations**.
- **Multiple operands** loop between oac and of; **multiple results** loop between oac and os.
- **"Instruction complete, fetch next instruction"** returns to iac.
- **"Return for string or vector data"** goes back to oac for the next element without a new fetch.
- Some states may be **skipped** (no memory operand: iod → do directly).`,
            keys: ['instruction address calculation', 'instruction fetch', 'operation decoding', 'operand fetch', 'data operation', 'operand store', 'memory / I/O access', 'internal CPU operations', 'string or vector'],
            dg: [figState],
          },
          {
            id: 'u4-icycle-int', kind: 'concept',
            q: 'Explain the instruction cycle with interrupts.',
            a: `An **interrupt cycle** is added **after the execute cycle**:
1. START → **fetch** next instruction → **execute** it.
2. If **interrupts are disabled**, go straight back to fetch.
3. If **interrupts are enabled**, the processor **checks for a pending interrupt** after every instruction.
4. If one is pending, it **saves the context (PC)** and **loads the PC with the start address of the interrupt handler**, so the next fetch is the first ISR instruction.
5. HALT ends the cycle.

The CPU checks only **between instructions**, so the current instruction always finishes first.`,
            keys: ['interrupt cycle', 'after the execute', 'disabled', 'enabled', 'checks for a pending interrupt', 'saves the context', 'start address of the interrupt handler', 'between instructions'],
            dg: [figIntCycle],
          },
          {
            id: 'u4-pyq-icycle', kind: 'pyq',
            q: 'What is an instruction cycle? Draw the instruction cycle state diagram and explain the instruction cycle with interrupts. [5]',
            a: `**Instruction cycle:** the sequence of operations to **fetch one instruction and execute it**: fetch, decode, operand address calculation, operand fetch, execute, store.

**State diagram:** iac → if → iod → oac → of → do → oac → os, with loops for **multiple operands**, **multiple results**, **string/vector data** and "instruction complete, fetch next". **Top states access memory/I-O; bottom states are internal.**

**With interrupts:** an **interrupt cycle follows execute**. If interrupts are **enabled** and one is pending, the CPU **saves the PC/context** and **loads the ISR start address into PC**; if **disabled**, it fetches the next instruction. HALT stops the loop.`,
            keys: ['fetch one instruction and execute it', 'iac', 'operand fetch', 'multiple operands', 'top states access memory', 'interrupt cycle follows execute', 'saves the PC', 'ISR start address'],
            dg: [figState, figIntCycle],
          },
        ],
      },
      {
        id: 'u4-datapath',
        title: '4.7 Data path in a CPU',
        cards: [
          {
            id: 'u4-datapath-3bus', kind: 'concept',
            q: 'What is a data path? Explain the three-bus organization of the data path.',
            a: `The **data path** is the collection of functional units (**registers, ALU, buses, multiplexers, incrementer**) through which data flows during execution, with their interconnections; the **control unit** generates the signals that steer data through it (**CPU = data path + control**).

Three-bus organization:
1. **Buses A and B** carry the two **source operands** from the register file (or PC/MDR/IR) to ALU inputs A and B.
2. **Bus C** carries the ALU **result R** back to the destination register.
3. The **register file** has two read ports and one write port.
4. An **incrementer** updates the PC (PC + 4 / PC + 1) independently of the ALU; a **MUX** can select a **constant 4** at ALU input B.
5. **MAR** drives the memory address lines, **MDR** connects to the memory data lines; **IR** feeds the **instruction decoder**.

Because two operands and a result move in the **same clock cycle**, R3 ← R1 + R2 completes in **one cycle**: faster than a single-bus data path.`,
            keys: ['registers, ALU, buses', 'control unit', 'buses A and B', 'source operands', 'bus C', 'result', 'incrementer', 'one cycle'],
            dg: [figDatapath],
          },
          {
            id: 'u4-singlebus-ops', kind: 'trace',
            q: 'Write the control steps for ADD R3, R1, R2 on a single-bus data path. Why is the three-bus data path faster?',
            a: `Single internal bus with temporary registers **Y** (ALU input) and **Z** (ALU output):
${F}
Step 1: PCout, MARin, Read, Select4, Add, Zin   start fetch, compute PC + 4
Step 2: Zout, PCin, Yin, WMFC                   update PC, wait for memory
Step 3: MDRout, IRin                            instruction into IR
Step 4: R1out, Yin                              first operand to Y
Step 5: R2out, SelectY, Add, Zin                Y + R2 → Z
Step 6: Zout, R3in, End                         result into R3
${F}
"out" = put the register on the bus, "in" = load from the bus, WMFC = wait for memory function completed. Each row is one clock cycle.

The **execute** part needs **three steps** (4–6) because **only one value can travel on the bus at a time**. With **three buses**, R1 and R2 go out on A and B together and the result returns on C: **one step**.`,
            keys: ['PCout, MARin', 'WMFC', 'MDRout, IRin', 'R1out, Yin', 'R2out', 'Zout, R3in', 'one value', 'three buses'],
          },
        ],
      },
      {
        id: 'u4-int',
        title: '4.8 Interrupts',
        cards: [
          {
            id: 'u4-int-def', kind: 'def',
            q: 'What is an interrupt? How is control transferred when one occurs?',
            a: `An **interrupt** is a signal emitted by **hardware or software** when a process or event **needs immediate attention**. It alerts the processor to a high-priority task, so the current program is paused. One bus control line, the **Interrupt Request (IRQ / INTR) line**, is dedicated to it; the routine executed in response is the **Interrupt Service Routine (ISR)**.

Transfer of control: the interrupt arrives during instruction **i**; the CPU **finishes i**, **saves the PC (address of i + 1)** and registers, **jumps to the ISR**, runs it to completion, **restores** the context and **resumes at i + 1** as if nothing happened.`,
            keys: ['hardware or software', 'immediate attention', 'interrupt request', 'interrupt service routine', 'finishes', 'saves the PC', 'resumes at i + 1'],
            tip: 'The notes call the bus line "the ISR": the line is IRQ; the ISR is the program it triggers.',
            dg: [figTransfer],
          },
          {
            id: 'u4-int-steps', kind: 'method',
            q: 'Explain the interrupt handling mechanism (interrupt processing steps).',
            a: `1. An **interrupt is raised**: an I/O interrupt or a system interrupt.
2. The current state, **registers and program counter, is saved** (usually on the stack).
3. The interrupt and its handler are **identified through the interrupt vector table**.
4. **Control shifts to the interrupt handler** (a function in kernel space).
5. The **ISR performs** the tasks to service the interrupt.
6. The saved status is **retrieved (context restored)**.
7. **Control returns** to the interrupted process; normal execution continues.`,
            keys: ['interrupt is raised', 'program counter', 'saved', 'interrupt vector table', 'interrupt handler', 'ISR', 'context restored', 'control returns'],
            dg: [figIntSteps],
          },
          {
            id: 'u4-int-multi', kind: 'compare',
            q: 'How are multiple interrupts handled? Explain polling, vectored interrupts and interrupt nesting.',
            a: `When several devices request at once, the CPU needs extra information to decide which to serve first:

| Method | How it works | Trade-off |
|---|---|---|
| **Polling** | CPU checks the **IRQ bit** of each device in turn; the **first found set** is serviced | Simple; **time wasted** interrogating all devices; priority = polling order |
| **Vectored interrupts** | The device **identifies itself** by sending a special code over the bus: the **interrupt vector** (ISR start address or where it is stored) | Fast: jump straight to the right ISR |
| **Interrupt nesting** | Devices in a **priority structure**; during an ISR only **higher-priority** requests are accepted | Urgent devices are never delayed by lower ones |`,
            keys: ['polling', 'IRQ bit', 'first found', 'time wasted', 'vectored', 'identifies itself', 'interrupt vector', 'priority structure'],
          },
          {
            id: 'u4-int-types', kind: 'list',
            q: 'Classify interrupts with examples.',
            a: `- **Hardware interrupt:** signal from an external device (pressing a key).
  - **Maskable:** can be **delayed/disabled (masked)** while a higher-priority interrupt is served (keyboard, printer, timer on INTR).
  - **Non-maskable (NMI):** **cannot be delayed**; processed immediately (**power failure**, memory parity error).
- **Software interrupt:** caused by an instruction.
  - **Normal:** deliberate, e.g. a **system call**: fork() executes a **trap** that jumps through the **trap table** to sys_fork() and returns.
  - **Exception:** **unplanned** interrupt while executing, e.g. **division by zero**, invalid opcode.`,
            keys: ['hardware', 'maskable', 'non-maskable', 'power failure', 'software', 'system call', 'trap', 'exception', 'division by zero'],
            dg: [figIntTypes],
          },
          {
            id: 'u4-pyq-int', kind: 'pyq',
            q: 'Define interrupt. Explain the interrupt processing steps and the methods of handling multiple interrupts (polling, vectored interrupts, interrupt nesting). [5]',
            a: `**Interrupt:** a hardware/software signal that an event needs **immediate attention**; the CPU suspends the current program and runs an **ISR**, signalled on the **IRQ** line.

**Steps:** (1) interrupt raised; (2) **save PC and registers**; (3) identify via **interrupt vector table**; (4) jump to handler; (5) **execute ISR**; (6) **restore context**; (7) resume the interrupted program.

**Multiple interrupts:**
- **Polling:** check each device's IRQ bit in order; first set is served; simple but slow.
- **Vectored:** device sends its **interrupt vector** (ISR address) over the bus.
- **Nesting:** **priority structure**; a higher-priority request may interrupt a lower-priority ISR.`,
            keys: ['immediate attention', 'ISR', 'save PC and registers', 'interrupt vector table', 'restore context', 'polling', 'interrupt vector', 'priority structure'],
            dg: [figIntSteps],
          },
        ],
      },
      {
        id: 'u4-io',
        title: '4.9 I/O techniques: programmed I/O, interrupt-driven I/O, DMA, peripherals',
        cards: [
          {
            id: 'u4-pio', kind: 'concept',
            q: 'Explain programmed I/O (polling) and interrupt-driven I/O.',
            a: `**Programmed I/O (polling):** the CPU issues a command to the I/O module and then **repeatedly checks (polls) the status register** until the device is ready; then it **transfers each word** between device and memory through its own registers. Simple, but the CPU **wastes time busy-waiting** (devices are thousands of times slower).

**Interrupt-driven I/O:** the CPU issues the I/O command and **continues with other work**. When the device is ready it **raises an interrupt**; the CPU runs the **ISR** to transfer the data. **No busy-waiting**, but **every word still passes through the CPU**.`,
            keys: ['repeatedly checks', 'status register', 'transfers each word', 'busy-waiting', 'continues with other work', 'raises an interrupt', 'every word still passes through the CPU'],
            dg: [figPolling],
          },
          {
            id: 'u4-dma', kind: 'method',
            q: 'What is DMA? Explain the DMA operation steps with a block diagram.',
            a: `**DMA (Direct Memory Access):** for large block transfers (disk), a **DMA controller** transfers data **directly between the I/O device and main memory without CPU involvement** for each word.

1. The **CPU initialises the DMA controller**: **starting memory address, word count, direction** (read/write) and device address, then continues its own work.
2. The device requests a transfer (**DMA request**); the DMAC sends **HOLD (bus request)** to the CPU.
3. The CPU **completes the current bus cycle**, releases the buses and replies with **HLDA (bus grant)**.
4. The DMAC puts addresses on the address bus and transfers data **directly between device and memory**, **incrementing the address and decrementing the count**.
5. When the **count reaches zero**, it releases the bus and sends an **interrupt** to the CPU.`,
            keys: ['DMA controller', 'without CPU involvement', 'starting memory address', 'word count', 'HOLD', 'HLDA', 'decrementing the count', 'interrupt'],
            dg: [figDMA],
          },
          {
            id: 'u4-dma-modes', kind: 'list',
            q: 'Explain the DMA transfer modes.',
            a: `1. **Burst (block) mode:** the DMAC keeps the bus until the **whole block** is transferred; **fastest**; the CPU is **held off the bus** meanwhile.
2. **Cycle-stealing mode:** the DMAC takes the bus for **one word at a time**, **"stealing" a bus cycle** between CPU cycles; CPU slows slightly but is never blocked for long.
3. **Transparent mode:** the DMAC uses the bus **only when the CPU is not using it**; **slowest** transfer, but the CPU is **never stopped**.`,
            keys: ['burst', 'whole block', 'fastest', 'cycle-stealing', 'one word at a time', 'transparent', 'not using it', 'never stopped'],
          },
          {
            id: 'u4-io-compare', kind: 'compare',
            q: 'Compare programmed I/O, interrupt-driven I/O and DMA.',
            a: `| Point | Programmed I/O | Interrupt-driven I/O | DMA |
|---|---|---|---|
| Who checks readiness | **CPU polls** continuously | **Device interrupts** CPU | DMAC handles it |
| Who moves data | CPU, every word | CPU, every word (in ISR) | **DMAC, whole block** |
| CPU waiting | **Busy-waiting** | No waiting | No waiting |
| Data path | Device ↔ CPU ↔ memory | Device ↔ CPU ↔ memory | **Device ↔ memory directly** |
| CPU involvement | Full | Each word | **Only at start and end** of block |
| Speed | **Slowest** | Medium | **Fastest** |
| Hardware | Simple | Interrupt logic | **Extra DMA controller** |
| Suited for | Simple, slow devices | **Keyboard, mouse** | **Disk**, network, graphics |`,
            keys: ['CPU polls', 'device interrupts', 'busy-waiting', 'device ↔ memory directly', 'only at start and end', 'slowest', 'fastest', 'DMA controller'],
          },
          {
            id: 'u4-pyq-dma', kind: 'pyq',
            q: 'Explain DMA with a neat block diagram and compare programmed I/O, interrupt-driven I/O and DMA. [5]',
            a: `**DMA:** a **DMA controller** moves a block **directly between device and memory**; the CPU only sets it up and takes **one interrupt at the end**.

**Block diagram:** CPU, DMA controller and main memory on the system bus; I/O device on the DMAC; **HOLD** DMAC → CPU, **HLDA** CPU → DMAC, interrupt to the CPU at the end.

**Steps:** CPU loads **address, count, direction** → DMA request → **HOLD** → CPU finishes its bus cycle, **HLDA** → DMAC transfers words (address++, count−−) → count = 0 → **interrupt**. Modes: burst, cycle stealing, transparent.

**Comparison:** programmed I/O: CPU **busy-waits** and moves every word (slowest); interrupt-driven: no waiting but CPU moves every word in the ISR (medium); DMA: **device ↔ memory directly**, CPU free (fastest, needs a DMAC).`,
            keys: ['DMA controller', 'directly between device and memory', 'HOLD', 'HLDA', 'address, count', 'interrupt', 'busy-waits', 'fastest'],
            tip: 'Better than programmed I/O because the CPU neither busy-waits nor moves each word: one interrupt per block.',
            dg: [figDMA],
          },
          {
            id: 'u4-peripherals', kind: 'concept',
            q: 'Explain the typical peripheral interfaces: keyboard, disk and display.',
            a: `- **Keyboard:** a **matrix of key switches** scanned by a **keyboard controller** (rows driven, columns read). A key press gives a **scan code**, stored in a buffer, and the controller **raises an interrupt**; the ISR converts it to ASCII. Slow, character-at-a-time → **interrupt-driven I/O** (PS/2, USB).
- **Disk:** magnetic platters divided into **tracks and sectors**, read/write heads on an actuator arm. A **disk controller** accepts seek/read/write commands, positions the head, checks errors (ECC) and moves whole sectors to memory by **DMA**. **Access time = seek time + rotational latency + transfer time** (SATA, SCSI, NVMe).
- **Display:** a **display controller** holds the image in a **frame buffer / video RAM** (one location per pixel) and continuously **refreshes** the screen row by row (raster scan) with **H-sync/V-sync** timing; the CPU/GPU only writes changes into the frame buffer (VGA, HDMI, DisplayPort).`,
            keys: ['scan code', 'interrupt', 'tracks and sectors', 'disk controller', 'DMA', 'seek time + rotational latency + transfer time', 'frame buffer', 'refreshes'],
            dg: [{ type: 'blocks', w: 620, h: 90, caption: 'Fig 4.28: Keyboard interface: key matrix → controller → interface → IRQ → ISR', nodes: [N('k', 10, 20, 100, 50, 'Key matrix\n(rows × cols)'), N('c', 150, 20, 100, 50, 'Keyboard\ncontroller'), N('i', 330, 20, 120, 50, 'Interface\ndata + status'), N('cpu', 495, 20, 120, 50, 'CPU (ISR)\n→ ASCII', { hl: true })], edges: [E('k.e', 'c.w'), E('c.e', 'i.w', { label: 'scan code' }), E('i.e', 'cpu.w', { label: 'IRQ' })] },
              { type: 'blocks', w: 680, h: 90, caption: 'Fig 4.29: Disk and display interfaces', nodes: [N('d', 10, 20, 90, 50, 'Disk\n(tracks)'), N('dc', 130, 20, 100, 50, 'Disk\ncontroller'), N('m', 300, 20, 80, 50, 'Main\nmemory'), N('fb', 420, 20, 100, 50, 'Frame\nbuffer'), N('vc', 575, 20, 100, 50, 'Display\ncontroller')], edges: [E('d.e', 'dc.w'), E('dc.e', 'm.w', { label: 'DMA' }), E('fb.e', 'vc.w', { label: 'refresh' })] }],
          },
        ],
      },
      {
        id: 'u4-hier',
        title: '4.10 Memory hierarchy',
        cards: [
          {
            id: 'u4-hierarchy', kind: 'concept',
            q: 'What is the memory hierarchy? Why is it needed? Explain its levels.',
            a: `**Need:** the three key characteristics of memory, **cost, capacity and access time**, trade off: faster memory costs more per bit, larger memory is slower. A **memory hierarchy** balances this: **small, fast, expensive** memories near the CPU, **large, slow, cheap** ones farther away.

| Level | Memory | Built with | Size |
|---|---|---|---|
| 0 | **Registers** (inside CPU, least access time) | **Flip-flops** | Bytes to hundreds of bytes |
| 1 | **Cache** (frequently accessed program segments) | **SRAM** | KB to a few MB |
| 2 | **Main memory** (talks to CPU, and to auxiliary memory via I/O processor) | **DRAM** | Few GB |
| 3 | **Secondary** (backup) | Magnetic disk | Few TB |
| 4 | **Tertiary** (removable files) | Magnetic tape | 1–20 TB |

Going down: **cost per bit decreases, capacity increases, access time increases, frequency of access by the CPU decreases**. It works because of **locality of reference**.`,
            keys: ['cost, capacity and access time', 'registers', 'flip-flops', 'cache', 'SRAM', 'DRAM', 'cost per bit decreases', 'access time increases'],
            dg: [figHier],
          },
          {
            id: 'u4-locality', kind: 'def',
            q: 'What is locality of reference? Why does it make cache and the hierarchy work?',
            a: `Programs do not access memory randomly:
- **Temporal locality:** an item used now will probably be **used again soon** (loop variables, loop code).
- **Spatial locality:** items **near** a used item will probably be used soon (next instruction, next array element).

So keeping **recently used blocks** in a small fast level catches most accesses; copying a **whole block** on a miss exploits spatial locality.`,
            keys: ['temporal locality', 'used again soon', 'spatial locality', 'near', 'recently used blocks', 'whole block'],
          },
          {
            id: 'u4-pyq-memhier', kind: 'pyq',
            q: 'Explain the memory hierarchy with a neat diagram. Why is it needed? [4]',
            a: `**Need:** **cost, capacity and access time** trade off; no one technology gives all three, so a hierarchy places a little fast memory near the CPU and a lot of cheap memory farther away.

**Diagram:** pyramid: registers (L0) → cache, SRAM (L1) → main memory, DRAM (L2) → magnetic disk (L3) → magnetic tape (L4).

**Levels:** registers: flip-flops, fastest, smallest; cache: SRAM, KB–MB; main memory: DRAM, GB; secondary disk: TB backup; tertiary tape: removable, cheapest, largest.

**Trend going down:** **capacity and access time increase**, **cost per bit decreases**, frequency of CPU access decreases. Works because of **temporal and spatial locality**.`,
            keys: ['cost, capacity and access time', 'registers', 'SRAM', 'DRAM', 'magnetic tape', 'capacity and access time increase', 'cost per bit decreases', 'locality'],
            dg: [figHier],
          },
        ],
      },
      {
        id: 'u4-cache',
        title: '4.11 Cache memory, hit ratio and access time',
        cards: [
          {
            id: 'u4-cache-def', kind: 'concept',
            q: 'What is cache memory? Define cache hit, cache miss and hit ratio.',
            a: `**Cache** is a small, very fast **(static) RAM** on the path **between the CPU and main memory**; it transfers data at a speed that **matches the processor**. Data moves as **words between cache and CPU** and as **blocks between cache and main memory** (pages between main memory and disk). It works on **locality of reference**.

- **Cache hit:** the required word **is present** in the cache and is delivered from it.
- **Cache miss:** the word is **not present**; the **block containing it** is brought from main memory (placed by the **mapping** technique; a **replacement policy** picks a victim if full).
- **Hit ratio h = hits / total references**; miss ratio = 1 − h.`,
            keys: ['static RAM', 'between the CPU and main memory', 'words', 'blocks', 'locality of reference', 'cache hit', 'cache miss', 'hits / total references'],
            dg: [figCache, figHitMiss],
          },
          {
            id: 'u4-amat-num', kind: 'numerical',
            q: 'A program makes 1000 memory references, 950 found in the cache. Tc = 10 ns, Tm = 100 ns; on a miss the cache is checked first and then main memory. Find h, the average access time and the speed-up.',
            a: `${F}
h = 950 / 1000 = 0.95          miss ratio = 1 − h = 0.05

Tavg = h·Tc + (1 − h)(Tc + Tm)
     = 0.95 × 10 + 0.05 × (10 + 100)
     = 9.5 + 5.5 = 15 ns

Without cache every access = 100 ns
Speed-up = 100 / 15 ≈ 6.67
${F}
If cache and memory are accessed **simultaneously** (miss costs only Tm), Tavg = h·Tc + (1 − h)·Tm = 9.5 + 5 = 14.5 ns. State the model you use.`,
            keys: ['h = 950 / 1000 = 0.95', 'Tavg = h·Tc + (1 − h)(Tc + Tm)', '9.5 + 5.5', '15 ns', 'speed-up', '6.67'],
            tip: 'Second example from the study notes: h = 0.9, Tc = 10, Tm = 100 → 0.9×10 + 0.1×110 = 20 ns.',
            drill: 'u4-amat',
          },
          {
            id: 'u4-pyq-amat', kind: 'pyq',
            q: 'Define hit ratio. A cache with access time 10 ns has a hit ratio of 0.9; main memory access time is 100 ns. Find the average access time (cache checked first) and the speed-up over no cache.',
            a: `**Hit ratio** h = number of hits / total references (fraction of accesses served by the cache).
${F}
Tavg = h·Tc + (1 − h)(Tc + Tm)
     = 0.9 × 10 + 0.1 × (10 + 100)
     = 9 + 11 = 20 ns
Speed-up = Tm / Tavg = 100 / 20 = 5
${F}
Raising h from 0.9 to 0.95 cuts Tavg from 20 ns to 15 ns: hit ratio dominates performance.`,
            keys: ['hits / total references', 'h·Tc + (1 − h)(Tc + Tm)', '9 + 11', '20 ns', '5'],
            drill: 'u4-amat',
          },
        ],
      },
      {
        id: 'u4-map',
        title: '4.12 Cache mapping: direct, fully associative, set associative',
        cards: [
          {
            id: 'u4-map-def', kind: 'def',
            q: 'What is cache mapping? Name the three techniques and the one question that separates them.',
            a: `**Cache mapping** defines **how a block from main memory is mapped to the cache** on a cache miss, i.e. the technique by which main-memory contents are brought into the cache. (Similarly **virtual memory mapping** maps pages between main memory and secondary storage.)

1. **Direct mapping**: a block can go to **exactly one line**.
2. **Fully associative mapping**: **any line**.
3. **K-way set associative mapping**: **any of the k lines in one set**.

Vocabulary: main memory is divided into **blocks**, the cache into **lines** of the same size; the address is split into **tag**, **line/set** and **word (block offset)** fields.

The notes' running example: main memory = **64 words** (6-bit address), block = **4 words** → **16 blocks**, offset = log₂4 = **2 bits**.`,
            keys: ['how a block from main memory is mapped', 'cache miss', 'direct', 'fully associative', 'set associative', 'exactly one line', 'any line', 'k lines in one set'],
          },
          {
            id: 'u4-direct', kind: 'concept',
            q: 'Explain direct mapping with the address split. Use the notes\' 64-word memory and 16-word cache.',
            a: `A block can map **only to one particular line**:
**Cache line = (main memory block address) mod (number of lines in cache)**

Address = **| Tag | Line number | Word offset |**; **Tag + Line = block number**.

Example: cache 16 words / 4 = **4 lines** → offset 2 bits, line = log₂4 = **2 bits**, tag = 6 − 2 − 2 = **2 bits**. Address **00 00 01** → tag 00, line 00, offset 01: word 1 of block 0, placed in **line 0** with tag 00.

| Block | Tag | Line | Words |
|---|---|---|---|
| 0000 | 00 | 00 | 0–3 |
| 0001 | 00 | 01 | 4–7 |
| 0010 | 00 | 10 | 8–11 |
| 0011 | 00 | 11 | 12–15 |
| 0100 | 01 | 00 | 16–19 |
| 1111 | 11 | 11 | 60–63 |

Blocks **0, 4, 8, 12 all compete for line 0** and are told apart by the **tag**; if block 4 is needed while block 0 is in line 0, block 0 is replaced. Lookup: go straight to the line, **compare one tag**.`,
            keys: ['only to one particular line', 'block address) mod (number of lines', 'Tag | Line', 'tag + line = block number', '2 bits', '0, 4, 8, 12', 'compare one tag'],
            tip: 'Line = low bits of the block number, tag = the high bits left over.',
            viz: 'cache',
            drill: 'u4-direct',
            dg: [{ type: 'matrix', rows: ['Line 0 (00)', 'Line 1 (01)', 'Line 2 (10)', 'Line 3 (11)'], cols: ['blocks that map here', 'tags'], cells: [['0, 4, 8, 12', '00 01 10 11'], ['1, 5, 9, 13', '00 01 10 11'], ['2, 6, 10, 14', '00 01 10 11'], ['3, 7, 11, 15', '00 01 10 11']], hl: [[0, 0]], caption: 'Fig 4.30: Direct mapping, 16 blocks → 4 lines: line = block mod 4' }, { type: 'bits', fields: [bf(2, 'Tag 2', 'tag', 0), bf(2, 'Line 2', 'line', 1), bf(2, 'Offset 2', 'word', 2)], caption: '6-bit address, 4-line direct-mapped cache' }, bitsDirect],
          },
          {
            id: 'u4-word54', kind: 'numerical',
            q: 'In the notes\' direct-mapped cache (64-word memory, 4-word blocks, 4 lines), where does word 54 go?',
            a: `${F}
54 = 110110  →  tag | line | offset = 11 | 01 | 10
tag = 11 (3), line = 01 (1), offset = 10 (2)
${F}
Check: block = ⌊54/4⌋ = **13**, 13 mod 4 = **line 1**; word 54 is the **3rd word (offset 2)** of block 13 (words 52–55); tag = ⌊13/4⌋ = 3 = 11₂ ✓.`,
            keys: ['110110', '11 | 01 | 10', 'line 1', 'block 13', 'offset 2', 'tag = 11'],
            drill: 'u4-direct',
            dg: [{ type: 'bits', fields: [{ bits: '11', label: 'Tag', c: 0 }, { bits: '01', label: 'Line', c: 1 }, { bits: '10', label: 'Offset', c: 2 }], caption: 'Word 54 = 11 01 10' }],
          },
          {
            id: 'u4-direct-pros', kind: 'list',
            q: 'State the advantages and disadvantages of direct mapping.',
            a: `**Advantages:**
1. **Simplest** type of mapping.
2. **Only one tag compared** while searching (one comparator) → **fastest search**.
3. **Least expensive** hardware.
4. **No replacement algorithm** needed (the line is fixed).

**Disadvantages:**
1. A block can go to **only one line**, so it must be replaced on every tag conflict → poor performance.
2. Many **conflict misses** when several blocks map to the same line (blocks 0 and 4 keep evicting each other), lowering the **hit rate** even when other lines are empty.`,
            keys: ['simplest', 'one tag compared', 'fastest search', 'least expensive', 'only one line', 'conflict misses', 'hit rate'],
          },
          {
            id: 'u4-fully', kind: 'concept',
            q: 'Explain fully associative mapping with its address split and the notes\' example (64-word memory, 32-word cache).',
            a: `A block can map to **any line of the cache that is freely available**; if all lines are full, a **replacement algorithm** (FIFO, LRU, LFU, Random) picks a victim. Address = **| Tag (= block number) | Word offset |**: there is **no line field**, so the tag stores the **whole block number** and the hardware compares the address tag with **every line's tag in parallel**.

Example: 64 words = 16 blocks; cache 32 words = **8 lines**; address | Tag 4 | Offset 2 |.
- Block 1 (words 4–7) → line 1 with tag **0001**.
- Block 8 (words 32–35) → line 2 with tag **1000**.
- Block 5 (words 20–23) → any other free line (tag 0101).
- Word 34 = **1000 10** → tag 1000, offset 10 → hit if any line holds tag 1000.

**Correction:** the notes' cache table shows tag 0010 for words 32–35; 32/4 = block 8, so the tag is **1000** (0010 would hold words 8–11).

**Advantages:** very flexible; fewest **conflict misses** (best hit ratio for a given size). **Disadvantages:** **expensive**: large tag per line and **a comparator per line**; needs a replacement algorithm.`,
            keys: ['any line', 'freely available', 'replacement algorithm', 'Tag (= block number)', 'no line field', 'in parallel', '1000', 'comparator per line'],
            viz: 'cache',
            dg: [{ type: 'matrix', rows: ['Line 0', 'Line 1', 'Line 2', 'Line 3', 'Line 4–7'], cols: ['Tag', 'Data (words)'], cells: [['', ''], ['0001', '4, 5, 6, 7'], ['1000', '32, 33, 34, 35'], ['0101', '20, 21, 22, 23'], ['', 'free']], hl: [[2, 0]], caption: 'Fig 4.31: Fully associative cache contents (tag = full block number)' }, bitsFA],
          },
          {
            id: 'u4-setassoc', kind: 'concept',
            q: 'Explain k-way set associative mapping with its address split and the notes\' 2-way example.',
            a: `Cache lines are grouped into **sets of k lines**. A block maps to **only one particular set** but may occupy **any free line within that set**:
**Set = (block address) mod (number of sets)**, **number of sets = lines / k**.

It is **direct mapping to choose the set + fully associative within the set**, so it **needs a replacement algorithm**. Address = **| Tag | Set | Word offset |**; Tag + Set = block number.

Example (k = 2, 6 lines): 6/2 = **3 sets**; block j → set (j mod 3), either line.
Example (notes): cache 16 words = 4 lines, 2-way → **2 sets** → set field **1 bit**; address **| Tag 3 | Set 1 | Offset 2 |**.

| Block | Tag | Set |
|---|---|---|
| 0000 | 000 | 0 |
| 0001 | 000 | 1 |
| 0010 | 001 | 0 |
| 0011 | 001 | 1 |

Word 14 = **001 1 10** → block 3, tag 001, **set 1**, offset 2. (Block 7 = 0111 → set 1, tag 011.)`,
            keys: ['sets of k lines', 'one particular set', 'any free line within that set', 'mod (number of sets)', 'lines / k', 'replacement algorithm', 'Tag | Set', 'set 1'],
            viz: 'cache',
            drill: 'u4-setassoc',
            dg: [{ type: 'matrix', rows: ['Set 0: line 0', 'Set 0: line 1', 'Set 1: line 2', 'Set 1: line 3'], cols: ['may hold'], cells: [['even blocks 0, 2, 4 … 14'], ['even blocks 0, 2, 4 … 14'], ['odd blocks 1, 3, 5 … 15'], ['odd blocks 1, 3, 5 … 15']], hl: [[2, 0], [3, 0]], caption: 'Fig 4.32: 2-way set associative, 4 lines = 2 sets: set = block mod 2' }, { type: 'bits', fields: [{ bits: '001', label: 'Tag', c: 0 }, { bits: '1', label: 'Set', c: 1 }, { bits: '10', label: 'Offset', c: 2 }], caption: 'Word 14 = 001 1 10' }, bitsSA],
          },
          {
            id: 'u4-setassoc-pros', kind: 'list',
            q: 'State the advantages and disadvantages of set associative mapping and its special cases.',
            a: `**Advantages:** the **best hit ratio for a practical cost**: **fewer conflict misses than direct** mapping with **much less search hardware than fully associative** (only **k tags** compared); performance considerably better.

**Disadvantages:** **more expensive than direct** mapping; **cost increases as k increases**; needs a **replacement algorithm**.

**Special cases:** **k = 1 → direct mapping**; **k = number of lines (one set) → fully associative**.`,
            keys: ['best hit ratio', 'fewer conflict misses', 'less search hardware', 'k tags', 'more expensive than direct', 'k = 1', 'fully associative'],
            tip: 'Fully associative has the best hit ratio for a given size; set associative gives nearly that at a fraction of the comparator cost.',
          },
          {
            id: 'u4-map-compare', kind: 'compare',
            q: 'Compare direct, fully associative and set associative mapping.',
            a: `| Point | Direct | Fully associative | K-way set associative |
|---|---|---|---|
| Where a block goes | **One fixed line** | **Any line** | **Any line in one fixed set** |
| Placement rule | block mod lines | next free line | block mod sets |
| Address fields | Tag, Line, Offset | Tag, Offset | Tag, Set, Offset |
| Tag comparisons | **1** | **All lines** | **k** |
| Replacement algorithm | Not needed | Needed | Needed |
| Conflict misses | Many | Fewest | Few |
| Hit ratio | Lowest | Highest | Close to fully associative |
| Cost | Cheapest | Costliest | Medium |`,
            keys: ['one fixed line', 'any line', 'one fixed set', 'tag comparisons', 'not needed', 'all lines', 'k'],
            dg: [{ type: 'row', items: [bitsDirect, bitsFA, bitsSA], arrow: '·' }],
          },
        ],
      },
      {
        id: 'u4-mapnum',
        title: '4.13 Solved numericals on cache mapping',
        cards: [
          {
            id: 'u4-num1', kind: 'numerical',
            q: 'A byte-addressable 64 KB main memory has a 2 KB cache with 16-byte blocks. Find the address format for direct, fully associative and 4-way set associative mapping, and where address 1A2B H maps.',
            a: `${F}
MM = 64 KB = 2^16 → address = 16 bits
Block = 16 B = 2^4 → offset = 4 bits
Lines = 2 KB / 16 B = 2^11 / 2^4 = 128

(a) Direct:   line = log2 128 = 7, tag = 16 − 7 − 4 = 5   | 5 | 7 | 4 |
(b) Fully:    tag = 16 − 4 = 12                          | 12 | 4 |
(c) 4-way:    sets = 128/4 = 32 → 5 bits, tag = 16−5−4 = 7  | 7 | 5 | 4 |

1A2B H = 0001 1010 0010 1011
Direct: 00011 | 0100010 | 1011 → tag 3, line 34, offset 11
        check: block = 1A2 H = 418, 418 mod 128 = 34 ✓
4-way:  0001101 | 00010 | 1011 → tag 13, set 2, offset 11
        check: 418 mod 32 = 2 ✓
Fully:  tag = 000110100010 = 1A2 H (block 418), offset 1011
${F}`,
            keys: ['2^16', 'offset = 4 bits', '128', '| 5 | 7 | 4 |', '| 12 | 4 |', '| 7 | 5 | 4 |', 'line 34', 'set 2'],
            drill: 'u4-formats',
            dg: [{ type: 'bits', fields: [{ bits: '00011', label: 'Tag 5', c: 0 }, { bits: '0100010', label: 'Line 7', c: 1 }, { bits: '1011', label: 'Offset 4', c: 2 }], caption: '1A2B H, direct mapped: line 34' }, { type: 'bits', fields: [{ bits: '0001101', label: 'Tag 7', c: 0 }, { bits: '00010', label: 'Set 5', c: 1 }, { bits: '1011', label: 'Offset 4', c: 2 }], caption: '1A2B H, 4-way: set 2' }],
          },
          {
            id: 'u4-num2', kind: 'numerical',
            q: 'A processor has a 32-bit address, a 64 KB cache and 32-byte blocks. Find tag, line/set and offset bits for direct, 8-way set associative and fully associative mapping.',
            a: `${F}
Offset = log2 32 = 5 bits
Lines  = 64 KB / 32 B = 2^16 / 2^5 = 2^11 = 2048

Direct: line = 11, tag = 32 − 11 − 5 = 16       | 16 | 11 | 5 |
8-way:  sets = 2048 / 8 = 256 → set = 8 bits
        tag = 32 − 8 − 5 = 19                  | 19 | 8 | 5 |
Fully:  tag = 32 − 5 = 27                      | 27 | 5 |
${F}`,
            keys: ['offset = log2 32 = 5', '2048', '| 16 | 11 | 5 |', '256', '| 19 | 8 | 5 |', '| 27 | 5 |'],
            drill: 'u4-setassoc',
            dg: [{ type: 'bits', fields: [bf(16, 'Tag 16', 'direct', 0), bf(11, 'Line 11', '', 1), bf(5, 'Offset 5', '', 2)], caption: 'Direct' }, { type: 'bits', fields: [bf(19, 'Tag 19', '8-way', 0), bf(8, 'Set 8', '', 1), bf(5, 'Offset 5', '', 2)], caption: '8-way set associative' }],
          },
          {
            id: 'u4-num3', kind: 'numerical',
            q: 'A cache has 8 lines. To which line/set does block 25 map in (a) direct, (b) 2-way set associative mapping? (c) In a 6-line 2-way cache?',
            a: `${F}
(a) Direct: line = 25 mod 8 = 1
(b) 2-way:  sets = 8 / 2 = 4;  set = 25 mod 4 = 1  (either line of set 1)
(c) 6 lines, 2-way: sets = 6 / 2 = 3;  set = 25 mod 3 = 1
${F}
Self-test variant: 8 lines, block 21 → direct line 21 mod 8 = **5**; 2-way: 4 sets, 21 mod 4 = **set 1**.`,
            keys: ['25 mod 8 = 1', 'sets = 8 / 2 = 4', '25 mod 4 = 1', 'sets = 6 / 2 = 3', '25 mod 3 = 1'],
            drill: 'u4-blockmap',
          },
          {
            id: 'u4-pyq-map', kind: 'pyq',
            q: 'A byte-addressable main memory of 128 KB has an 8 KB cache with 64-byte blocks. Show the address format for direct, fully associative and 2-way set associative mapping. To which cache line (direct mapping) does main-memory block 300 map? [5]',
            a: `${F}
MM = 128 KB = 2^17 → address = 17 bits
Block = 64 B = 2^6 → offset = 6 bits
Lines = 8 KB / 64 B = 2^13 / 2^6 = 2^7 = 128

Direct:  line = 7, tag = 17 − 7 − 6 = 4          | Tag 4 | Line 7 | Offset 6 |
Fully:   tag = 17 − 6 = 11                       | Tag 11 | Offset 6 |
2-way:   sets = 128/2 = 64 → 6 bits
         tag = 17 − 6 − 6 = 5                    | Tag 5 | Set 6 | Offset 6 |

Block 300 (direct): line = 300 mod 128 = 44   (tag = ⌊300/128⌋ = 2)
${F}
Check: each format adds to 17 bits.`,
            keys: ['2^17', 'offset = 6 bits', '128', '| Tag 4 | Line 7 | Offset 6 |', '| Tag 11 | Offset 6 |', '| Tag 5 | Set 6 | Offset 6 |', '300 mod 128 = 44'],
            drill: 'u4-formats',
            dg: [{ type: 'bits', fields: [bf(4, 'Tag 4', '', 0), bf(7, 'Line 7', '', 1), bf(6, 'Offset 6', '', 2)], caption: 'Direct, 17-bit address' }, { type: 'bits', fields: [bf(5, 'Tag 5', '', 0), bf(6, 'Set 6', '', 1), bf(6, 'Offset 6', '', 2)], caption: '2-way set associative' }],
          },
        ],
      },
      {
        id: 'u4-repl',
        title: '4.14 Cache replacement policies',
        cards: [
          {
            id: 'u4-repl-pol', kind: 'list',
            q: 'Why is a replacement policy needed? Explain FIFO, LRU, LFU and Random replacement.',
            a: `When a new block must enter a **full cache** (fully associative) or a **full set** (set associative), an existing block must be evicted. **Direct mapping needs no algorithm**: the line is fixed.

1. **FIFO (First-In First-Out):** replace the block that has been **in the cache the longest** (a queue / round-robin pointer; ignores use).
2. **LRU (Least Recently Used):** replace the block **not referenced for the longest time**; best use of locality, **most popular**; needs usage tracking.
3. **LFU (Least Frequently Used):** replace the block with the **fewest references** (a counter per line).
4. **Random (RR):** pick a line **at random**; simple hardware, only slightly worse than usage-based policies.

(**Optimal**, replacing the block not needed for the longest future time, is not implementable and is used only as a benchmark.)`,
            keys: ['full cache', 'full set', 'direct mapping needs no algorithm', 'FIFO', 'longest', 'LRU', 'not referenced for the longest time', 'LFU', 'random'],
            viz: 'cache',
          },
          {
            id: 'u4-fifo-trace', kind: 'trace',
            q: 'A fully associative cache has 3 lines, initially empty. Trace the reference string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2 under FIFO. Find hits, misses and hit ratio.',
            a: `FIFO evicts the block that **arrived earliest**; a hit does not change its age.
${F}
Ref    7  0  1  2  0  3  0  4  2  3  0  3  2
Line0  7  7  7  2  2  2  2  4  4  4  0  0  0
Line1  -  0  0  0  0  3  3  3  2  2  2  2  2
Line2  -  -  1  1  1  1  0  0  0  3  3  3  3
H/M    M  M  M  M  H  M  M  M  M  M  M  H  H
${F}
Evictions: 2 replaces 7; 3 replaces **0** (oldest, though just used); 0 replaces 1; 4 replaces 2; 2 replaces 3; 3 replaces 0; 0 replaces 4.

**Misses = 10, Hits = 3, hit ratio = 3/13 = 0.231**`,
            keys: ['arrived earliest', '3 replaces 0', 'misses = 10', 'hits = 3', '3/13', '0.231'],
            drill: 'u4-repl',
            dg: [traceFIFO],
          },
          {
            id: 'u4-lru-trace', kind: 'trace',
            q: 'Trace the same string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2 on a 3-line fully associative cache under LRU. Why does LRU do better than FIFO here?',
            a: `LRU evicts the block **referenced longest ago**; every hit refreshes the block.
${F}
Ref    7  0  1  2  0  3  0  4  2  3  0  3  2
Line0  7  7  7  2  2  2  2  4  4  4  0  0  0
Line1  -  0  0  0  0  0  0  0  0  3  3  3  3
Line2  -  -  1  1  1  3  3  3  2  2  2  2  2
H/M    M  M  M  M  H  M  H  M  M  M  M  H  H
${F}
**Misses = 9, Hits = 4, hit ratio = 4/13 = 0.308**

Key step: at the 6th reference (3), FIFO evicts **0** (oldest arrival, although just used) while LRU evicts **1** (least recently used). So the next reference to 0 **hits under LRU** and misses under FIFO: one extra hit.`,
            keys: ['referenced longest ago', 'misses = 9', 'hits = 4', '4/13', '0.308', 'evicts 1', 'extra hit'],
            drill: 'u4-repl',
            dg: [traceLRU],
          },
          {
            id: 'u4-pyq-repl', kind: 'pyq',
            q: 'A 3-line fully associative cache is initially empty. For the block references 7, 0, 1, 2, 0, 3, 0, 4 compare FIFO and LRU (show the cache contents after each reference and the hit ratio).',
            a: `${F}
Ref    7    0    1    2    0    3    0    4
FIFO   7    70   701  201  201H 231  230  430     hits = 1
LRU    7    70   701  201  201H 203  203H 403     hits = 2
${F}
At reference **3**: FIFO evicts **0** (oldest arrival among 0, 1, 2) so the next 0 **misses**; LRU evicts **1** (least recently used), keeping 0, so the next 0 **hits**. At 4, LRU evicts 2 (unused longest).

**FIFO hit ratio = 1/8 = 12.5 %; LRU hit ratio = 2/8 = 25 %.** LRU exploits **temporal locality**.`,
            keys: ['FIFO evicts 0', 'LRU evicts 1', 'hits = 1', 'hits = 2', '1/8', '2/8', 'temporal locality'],
            drill: 'u4-repl',
            dg: [{ type: 'matrix', rows: ['FIFO', 'LRU'], cols: ['7', '0', '1', '2', '0', '3', '0', '4'], cells: [['7', '70', '701', '201', '201', '231', '230', '430'], ['7', '70', '701', '201', '201', '203', '203', '403']], hl: [[0, 4], [1, 4], [1, 6]], caption: 'Cache contents (line 0, 1, 2) after each reference; hits highlighted' }],
          },
        ],
      },
      {
        id: 'u4-mem',
        title: '4.15 Memory subsystem: semiconductor memory, SRAM and DRAM cells',
        cards: [
          {
            id: 'u4-semi', kind: 'concept',
            q: 'What is semiconductor memory? Classify semiconductor memories and define RAM.',
            a: `**Semiconductor memory** stores digital data in **binary** using semiconductor material (usually **silicon**); it is the main memory of computers, storing data and instructions temporarily or permanently. **Memory cell:** the **smallest storage unit, holding 1 bit**; each address usually refers to a **byte**.

**Classification:** **volatile** → **SRAM, DRAM**; **non-volatile** → **ROM** (PROM: programmable once; EPROM: UV-erasable; EEPROM: electrically erasable byte by byte) and **Flash** (NOR: random access, firmware; NAND: dense, block access, SSDs/pen drives).

**RAM:** the **volatile** primary memory, erased at power-off; holds data actively used by running programs (the OS is loaded into it at boot); a **grid of cells with unique addresses**, read or written in **any order**; speeds up processing and multitasking.`,
            keys: ['binary', 'silicon', 'smallest storage unit', '1 bit', 'volatile', 'SRAM, DRAM', 'non-volatile', 'ROM', 'flash'],
            dg: [figMemClass],
          },
          {
            id: 'u4-sram', kind: 'concept',
            q: 'Draw a six-transistor SRAM cell and explain its hold, read and write operations.',
            a: `**Structure:** **6 transistors**. **T1–T4** form **two cross-coupled CMOS inverters** (a **flip-flop / latch**; T2, T4 PMOS to supply, T1, T3 NMOS to ground) that store the bit. **T5, T6** are **access transistors**, gated by the **word line**, connecting the latch nodes to the **bit lines BL and BL'**.

- **Hold:** WL = 0, T5/T6 off; the latch keeps its value **as long as power is applied**: **no refresh** ("static").
- **Write:** the value and its complement are driven on **BL and BL'**, the **word line is activated**; the strong bit lines **force the latch** to the new state.
- **Read:** both bit lines are **precharged**, the word line is activated; the cell pulls one bit line low and a **sense amplifier** detects the difference. The read is **non-destructive**.

**Features:** flip-flop storage; used as **cache**; **faster** than DRAM; low density (more chips needed); **expensive**; needs continuous power.`,
            keys: ['6 transistors', 'cross-coupled', 'latch', 'access transistors', 'word line', 'BL', 'no refresh', 'precharged', 'sense amplifier'],
            tip: 'SRAM = Static = Speedy, Small, Six transistors.',
            dg: [figSRAM],
          },
          {
            id: 'u4-dram', kind: 'concept',
            q: 'Draw a DRAM cell and explain its write, read and refresh operations.',
            a: `**Structure:** **one transistor and one capacitor (1T1C)**. A **charged capacitor = 1**, discharged = 0; the transistor is a **switch controlled by the word line**, connecting the capacitor to the **bit line**.

- **Write:** word line activated; the bit line is driven to **VDD** (write 1: capacitor charges) or **0 V** (write 0: discharges).
- **Read:** the bit line is **precharged to VDD/2**, the word line is activated. A stored 1 shares charge onto the bit line and its voltage **rises slightly**; a stored 0 makes it **fall slightly**. A **sense amplifier** detects this. Reading is **destructive**, so the value is **written back**.
- **Refresh:** the capacitor **leaks**, so every cell must be **refreshed periodically (every few ms)**: hence "dynamic".

**Features:** main memory; inexpensive; **high density**, less space and less power per bit.`,
            keys: ['one transistor and one capacitor', 'charged capacitor', 'word line', 'VDD/2', 'rises slightly', 'sense amplifier', 'destructive', 'written back', 'refreshed periodically'],
            tip: 'DRAM = Dynamic = Dense, needs constant refresh.',
            dg: [figDRAM, { type: 'matrix', rows: ['Read 1', 'Read 0'], cols: ['capacitor', 'bit line before', 'bit line after', 'sense amp'], cells: [['VDD', 'VDD/2', 'slightly above', '1'], ['GND', 'VDD/2', 'slightly below', '0']], caption: 'Fig 4.33: DRAM read with the bit line precharged to VDD/2' }],
          },
          {
            id: 'u4-sram-dram', kind: 'compare',
            q: 'Compare SRAM and DRAM.',
            a: `| Point | SRAM | DRAM |
|---|---|---|
| Storage element | **Flip-flop** (latch) | **Capacitor** |
| Transistors per bit | **6** | **1 + 1 capacitor** |
| Refresh | **Not required** | **Required periodically** |
| Speed | **Faster** (≈ 1–10 ns) | Slower (≈ 50–70 ns) |
| Density | Low | **High** |
| Cost per bit | High | **Low** |
| Read | Non-destructive | **Destructive** (write-back) |
| Power | Constant power to hold data | Lower power per bit, plus refresh power |
| Use | **Cache** | **Main memory** |

Both are **volatile**.`,
            keys: ['flip-flop', 'capacitor', '6', 'refresh', 'faster', 'density', 'cost per bit', 'cache', 'main memory'],
          },
          {
            id: 'u4-pyq-cells', kind: 'pyq',
            q: 'Explain the memory hierarchy with a neat diagram. Draw and explain SRAM and DRAM cells and compare them. [5]',
            a: `**Hierarchy:** registers (flip-flops) → cache (**SRAM**) → main memory (**DRAM**) → disk → tape; going down capacity and access time increase, cost per bit decreases (pyramid).

**SRAM cell:** **6T**: cross-coupled inverters **T1–T4** hold the bit; **T5, T6** connect to **BL/BL'** under the **word line**. Write: drive BL/BL', raise WL, latch flips. Read: precharge, raise WL, **sense amplifier**. **No refresh**.

**DRAM cell:** **1T1C**: charge on the capacitor = 1. Write: drive BL to VDD/0, raise WL. Read: precharge BL to **VDD/2**, raise WL, sense the small rise/fall, **write back** (destructive). **Refresh** every few ms.

**Compare:** flip-flop vs capacitor; 6 vs 1 transistor; no refresh vs refresh; faster vs slower; low vs high density; costly vs cheap; **cache vs main memory**.`,
            keys: ['SRAM', 'DRAM', '6T', 'cross-coupled', 'sense amplifier', '1T1C', 'VDD/2', 'refresh', 'cache vs main memory'],
            dg: [figSRAM, figDRAM],
          },
        ],
      },
      {
        id: 'u4-chip',
        title: '4.16 Internal organization of a memory chip',
        cards: [
          {
            id: 'u4-chip-org', kind: 'concept',
            q: 'Explain the internal organization of a 16 × 8 memory chip.',
            a: `Cells form an array of **rows (words)** and **columns (bits)**: 16 words × 8 bits = **128 cells**.
1. **16 = 2⁴ words → 4 address lines (A3–A0)**; 8 bits → **8 data lines (D7–D0)**.
2. A **4-to-16 address decoder** activates **exactly one word line** (W0 … W15); every cell of that row connects to its **bit lines**.
3. Each column has a **sense/write circuit** on a data line: during **read** it senses the cell and drives the output; during **write** it drives the bit line with the input.
4. **R/W** selects read or write; **CS (chip select)** enables the chip, used to **combine several chips** into a larger memory.

Pins: 4 address + 8 data + R/W + CS + power + ground = **16 pins**.`,
            keys: ['rows (words)', 'columns (bits)', '4 address lines', '8 data lines', '4-to-16', 'exactly one word line', 'sense/write circuit', 'R/W', 'chip select'],
            dg: [figChip],
          },
          {
            id: 'u4-chip-num', kind: 'numerical',
            q: 'Find the address and data lines for 16 × 8, 1K × 8, 64K × 16 and 4K × 16 memories, and the row/column address bits of a 1M × 1 square array.',
            a: `For **2ᵐ words × n bits**: **address lines = m, data lines = n**.
${F}
(a) 16 × 8:   16 = 2^4      → 4 address, 8 data lines;  cells = 128
(b) 1K × 8:   1024 = 2^10   → 10 address, 8 data;       cells = 8192
(c) 64K × 16: 65536 = 2^16  → 16 address, 16 data
(d) 4K × 16:  4096 = 2^12   → 12 address, 16 data
(e) 1M × 1 square: 2^20 cells = 1024 rows × 1024 columns
              → 10 row-address + 10 column-address bits
${F}`,
            keys: ['address lines = m', 'data lines = n', '4 address', '10 address', '16 address', '12 address', '1024 rows × 1024 columns', '10 row-address'],
            drill: 'u4-addr',
          },
          {
            id: 'u4-chip-2d', kind: 'concept',
            q: 'Why are larger memory chips organized as a 2-D (row/column) array? Explain with a 1K × 1 example.',
            a: `A **1K × 1** memory (1024 cells) as one tall column would need a **10-to-1024 decoder**. Instead it is a **32 × 32 array**: **5 address bits select a row** (5-to-32 decoder) and **5 bits select a column** through a 32-to-1 **multiplexer/demultiplexer**. **Two small decoders replace one huge one.**

DRAM chips go further: row and column addresses are **multiplexed on the same pins** using **RAS** (row address strobe) and **CAS** (column address strobe), **halving the address pins**.`,
            keys: ['10-to-1024', '32 × 32', '5 address bits', 'row', 'column', 'multiplexer', 'two small decoders', 'RAS', 'CAS'],
            drill: 'u4-chip',
          },
          {
            id: 'u4-chip-build', kind: 'numerical',
            q: 'How many 256K × 1 chips are needed for a 1M × 8 memory? How are the chips selected?',
            a: `${F}
Chips = (1M / 256K) × (8 / 1) = 4 × 8 = 32 chips
  8 chips side by side give the 8-bit word (one row)
  4 rows give 1M words
Memory address lines: 1M = 2^20 → 20 (A19–A0)
Each chip: 256K = 2^18 → 18 lines (A17–A0, common to all)
Remaining 2 lines (A19–A18) → 2-to-4 decoder → CS of each row
${F}
Only the row whose **CS** is active responds; the others stay off the data bus.`,
            keys: ['(1M / 256K) × (8 / 1)', '32 chips', '20', '18 lines', '2-to-4 decoder', 'CS'],
            drill: 'u4-chip',
            dg: [{ type: 'bits', fields: [bf(2, 'Decoder 2', 'A19–A18 → CS', 0), bf(18, 'Chip address 18', 'A17–A0 to every chip', 1)], caption: '20-bit address for 1M × 8 from 256K × 1 chips' }],
          },
          {
            id: 'u4-pyq-chip', kind: 'pyq',
            q: 'How many address and data lines are needed for a 4K × 16 memory? Draw and explain the internal organization of a memory chip. [5]',
            a: `${F}
4K = 4096 = 2^12 words → 12 address lines
16 bits per word       → 16 data lines
${F}
**Organization (16 × 8 example):** cells in **rows = words** and **columns = bits**; **m address lines → m-to-2ᵐ decoder → one word line** active; every column has **bit lines** to a **sense/write circuit** that drives a data line; **R/W** chooses read or write; **CS** enables the chip so several chips can form a larger memory. Large chips use a **row/column (2-D) array** with two smaller decoders.`,
            keys: ['2^12', '12 address lines', '16 data lines', 'decoder', 'word line', 'sense/write circuit', 'R/W', 'CS'],
            drill: 'u4-addr',
            dg: [figChip],
          },
        ],
      },
    ],
  });
})();
