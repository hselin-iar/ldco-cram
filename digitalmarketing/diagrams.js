/* Diagram renderer: turns small data specs into inline SVG/HTML strings.
   Works in the browser (window.CRAM_DRAW) and in Node (module.exports) so specs can be checked headlessly.

   Spec types (every spec may carry `caption`):
   array  { cells:[v|null], index?:true|false|[labels], start?:0, hl?:[i], dim?:[i], ptr?:{i:'label'|['a','b']}, wrap?:bool, name? }
   list   { kind:'single'|'double'|'circular'|'circular-double', nodes:[v], head?:'head', ptr?:{i:'temp'}, hl?:[i] }
   stack  { items:[bottom..top], size?:n, hl?:[i] }
   tree   { root:{ v, c:[child|null, ...], note?, hl? }, general?:bool }   binary by default: c = [left, right]
   graph  { nodes:[{id,x,y,hl?}], edges:[[a,b,w?]], directed?:bool, hl?:[[a,b]] }   x,y on a small grid (0..8)
   matrix { rows:[labels], cols:[labels], cells:[[v]], hl?:[[r,c]] }
   hash   { slots:[v|null], chains?:{i:[v]}, links?:[[from,to]], hl?:[i], extra?:{title:'Chain', vals:[v]} }
   row    { items:[spec], arrow?:'→' }   side-by-side steps (before → after)
   kmap, bits, blocks, chip, circuit, timing, fsm: see the comment above each renderer (logic design figures)
   funnel, hub, steps, bars, timeline, cycle: marketing figures, see the comment above each renderer (bottom of the file)
*/
(function (root) {
  'use strict';
  let uid = 0;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tw = (s, px = 15) => String(s ?? '').length * px * 0.6;

  function svg(w, h, body) {
    const id = 'dg' + (++uid);
    const defs = `<defs><marker id="${id}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dg-head"/></marker>` +
      `<marker id="${id}h" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dg-head hl"/></marker></defs>`;
    return `<svg class="dg-svg" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" width="${Math.ceil(w)}" height="${Math.ceil(h)}" role="img">${defs}${body.replace(/MARK\b/g, `url(#${id}a)`).replace(/MARKH\b/g, `url(#${id}h)`)}</svg>`;
  }
  const text = (x, y, s, cls = 'dg-t', anchor = 'middle') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}" dominant-baseline="central">${esc(s)}</text>`;
  const line = (x1, y1, x2, y2, cls = 'dg-l', arrow = true) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"${arrow ? ` marker-end="${cls.includes('hl') ? 'MARKH' : 'MARK'}"` : ''}/>`;
  const rect = (x, y, w, h, cls = 'dg-box') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="${cls}"/>`;
  const has = (arr, i) => Array.isArray(arr) && arr.includes(i);
  const ptrs = (p, i) => { const v = p && p[i]; return v == null ? [] : Array.isArray(v) ? v : [v]; };

  // ---------- array ----------
  function array(s) {
    const cells = s.cells || [];
    const cw = Math.max(44, ...cells.map((v) => tw(v) + 18));
    const ch = 40;
    const nameW = s.name ? tw(s.name, 14) + 14 : 0;
    const maxPtr = Math.max(0, ...cells.map((_, i) => ptrs(s.ptr, i).length));
    const top = maxPtr ? 30 + maxPtr * 16 : 8;
    const x0 = 10 + nameW;
    let b = '';
    if (s.name) b += text(x0 - 8, top + ch / 2, s.name, 'dg-t dg-name', 'end');
    cells.forEach((v, i) => {
      const x = x0 + i * cw;
      const cls = has(s.hl, i) ? 'dg-box hl' : has(s.dim, i) ? 'dg-box dim' : 'dg-box';
      b += rect(x, top, cw, ch, cls);
      if (v != null && v !== '') b += text(x + cw / 2, top + ch / 2, v, has(s.dim, i) ? 'dg-t dim' : 'dg-t');
      if (s.index !== false) {
        const lab = Array.isArray(s.index) ? s.index[i] : (s.start || 0) + i;
        b += text(x + cw / 2, top + ch + 12, lab, 'dg-idx');
      }
      const ps = ptrs(s.ptr, i);
      if (ps.length) {
        ps.forEach((p, k) => { b += text(x + cw / 2, top - 24 - (ps.length - 1 - k) * 16, p, 'dg-ptr'); });
        b += line(x + cw / 2, top - 15, x + cw / 2, top - 1, 'dg-l hl');
      }
    });
    let h = top + ch + (s.index !== false ? 22 : 8);
    if (s.wrap && cells.length > 1) {
      const xa = x0 + (cells.length - 0.5) * cw, xb = x0 + cw / 2, yb = h + 4;
      b += `<path d="M${xa},${top + ch + (s.index !== false ? 20 : 4)} C${xa},${yb + 22} ${xb},${yb + 22} ${xb},${top + ch + (s.index !== false ? 20 : 4)}" class="dg-l dg-curve" marker-end="MARK"/>`;
      b += text((xa + xb) / 2, yb + 22, 'wraps around', 'dg-idx');
      h += 34;
    }
    return svg(x0 + cells.length * cw + 10, h, b);
  }

  // ---------- linked list ----------
  function list(s) {
    const nodes = s.nodes || [];
    const kind = s.kind || 'single';
    const dbl = kind.includes('double');
    const circ = kind.includes('circular');
    const dw = Math.max(40, ...nodes.map((v) => tw(v) + 16));
    const pw = 22;
    const nw = dw + pw * (dbl ? 2 : 1);
    const gap = 42;
    const nh = 36;
    const labels = nodes.map((_, i) => [...(i === 0 && s.head !== false ? [s.head || 'head'] : []), ...ptrs(s.ptr, i)]);
    const maxL = Math.max(0, ...labels.map((l) => l.length));
    const top = (maxL ? 30 + maxL * 16 : 10) + (kind === 'circular-double' ? 14 : 0);
    const x0 = 14;
    let b = '';
    nodes.forEach((v, i) => {
      const x = x0 + i * (nw + gap);
      const cls = has(s.hl, i) ? 'dg-box hl' : 'dg-box';
      b += rect(x, top, nw, nh, cls);
      let dx = x;
      if (dbl) { b += `<line x1="${x + pw}" y1="${top}" x2="${x + pw}" y2="${top + nh}" class="dg-div"/>`; dx = x + pw; }
      b += text(dx + dw / 2, top + nh / 2, v);
      b += `<line x1="${dx + dw}" y1="${top}" x2="${dx + dw}" y2="${top + nh}" class="dg-div"/>`;
      const nx = dx + dw + pw / 2;
      const last = i === nodes.length - 1;
      if (!last) {
        b += `<circle cx="${nx}" cy="${top + (dbl ? nh / 3 : nh / 2)}" r="2.5" class="dg-dot"/>`;
        b += line(nx, top + (dbl ? nh / 3 : nh / 2), x + nw + gap, top + (dbl ? nh / 3 : nh / 2));
        if (dbl) {
          b += `<circle cx="${x + nw + gap + pw / 2}" cy="${top + (2 * nh) / 3}" r="2.5" class="dg-dot"/>`;
          b += line(x + nw + gap + pw / 2, top + (2 * nh) / 3, x + nw, top + (2 * nh) / 3);
        }
      } else if (!circ) {
        b += text(nx, top + nh / 2, '╳', 'dg-null');
      }
      if (dbl && i === 0 && !circ) b += text(x + pw / 2, top + nh / 2, '╳', 'dg-null');
      const lift = kind === 'circular-double' ? 14 : 0;
      labels[i].forEach((l, k) => { b += text(x + nw / 2, top - 24 - lift - (labels[i].length - 1 - k) * 16, l, 'dg-ptr'); });
      if (labels[i].length) b += line(x + nw / 2, top - 15 - lift, x + nw / 2, top - 1 - (lift ? 9 : 0), 'dg-l hl');
    });
    let h = top + nh + 14;
    const w = x0 + nodes.length * (nw + gap) - gap + 14;
    if (circ && nodes.length) {
      const lx = x0 + (nodes.length - 1) * (nw + gap) + nw - pw / 2;
      const fx = x0 + (dbl ? pw + dw / 2 : nw / 3);
      const yb = top + nh + 26;
      b += `<circle cx="${lx}" cy="${top + nh / 2}" r="2.5" class="dg-dot"/>`;
      b += `<path d="M${lx},${top + nh / 2} L${lx},${yb} L${fx},${yb} L${fx},${top + nh + 1}" class="dg-l dg-curve" marker-end="MARK"/>`;
      if (dbl) {
        const px = x0 + pw / 2, ly = x0 + (nodes.length - 1) * (nw + gap) + nw / 2;
        b += `<path d="M${px},${top} L${px},${top - 8} L${ly},${top - 8} L${ly},${top - 1}" class="dg-l dg-curve" marker-end="MARK"/>`;
      }
      h = yb + 10;
    }
    return svg(w, h, b);
  }

  // ---------- stack ----------
  function stack(s) {
    const items = s.items || [];
    const n = Math.max(items.length, s.size || 0, 1);
    const cw = Math.max(70, ...items.map((v) => tw(v) + 24));
    const ch = 32;
    const x0 = 40, y0 = 10;
    let b = '';
    for (let k = 0; k < n; k++) {
      const i = n - 1 - k; // draw top first
      const y = y0 + k * ch;
      const v = items[i];
      b += rect(x0, y, cw, ch, has(s.hl, i) ? 'dg-box hl' : v == null ? 'dg-box dim' : 'dg-box');
      if (v != null) b += text(x0 + cw / 2, y + ch / 2, v);
      b += text(x0 - 10, y + ch / 2, i, 'dg-idx', 'end');
    }
    if (items.length) {
      const ty = y0 + (n - items.length) * ch + ch / 2;
      b += line(x0 + cw + 46, ty, x0 + cw + 4, ty, 'dg-l hl');
      b += text(x0 + cw + 50, ty, 'top', 'dg-ptr', 'start');
    } else {
      b += text(x0 + cw + 10, y0 + n * ch - ch / 2, 'top = -1 (empty)', 'dg-ptr', 'start');
    }
    return svg(x0 + cw + (items.length ? 90 : 150), y0 + n * ch + 10, b);
  }

  // ---------- tree ----------
  function tree(s) {
    const R = 18, dx = 46, dy = 62;
    const nodes = [];
    let cursor = 0, maxD = 0;
    const general = !!s.general;
    function place(n, d) {
      if (!n) return null;
      maxD = Math.max(maxD, d);
      const me = { n, d, kids: [] };
      const c = n.c || [];
      if (!general) {
        const L = place(c[0], d + 1);
        me.x = cursor++;
        const Rn = place(c[1], d + 1);
        me.kids = [L, Rn].filter(Boolean);
      } else {
        const kids = c.map((k) => place(k, d + 1)).filter(Boolean);
        me.kids = kids;
        me.x = kids.length ? (kids[0].x + kids[kids.length - 1].x) / 2 : cursor++;
      }
      nodes.push(me);
      return me;
    }
    place(s.root, 0);
    const wide = Math.max(1, ...nodes.map((m) => tw(m.n.v, 14) + 10 > 2 * R ? (tw(m.n.v, 14) + 10) / (2 * R) : 1));
    const sx = dx * Math.min(wide, 1.8);
    const px = (m) => 30 + m.x * sx + (wide > 1 ? 10 : 0);
    const py = (m) => 26 + m.d * dy;
    let b = '';
    for (const m of nodes) for (const k of m.kids) {
      const x1 = px(m), y1 = py(m), x2 = px(k), y2 = py(k);
      const len = Math.hypot(x2 - x1, y2 - y1);
      const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      b += line(x1 + ux * R, y1 + uy * R, x2 - ux * R, y2 - uy * R, k.n.hle ? 'dg-l hl' : 'dg-l', false);
    }
    for (const m of nodes) {
      const rw = Math.max(R, (tw(m.n.v, 14) + 10) / 2);
      b += rw > R
        ? `<rect x="${px(m) - rw}" y="${py(m) - R}" width="${2 * rw}" height="${2 * R}" rx="${R}" class="dg-node${m.n.hl ? ' hl' : ''}"/>`
        : `<circle cx="${px(m)}" cy="${py(m)}" r="${R}" class="dg-node${m.n.hl ? ' hl' : ''}"/>`;
      b += text(px(m), py(m), m.n.v, 'dg-t');
      if (m.n.note != null) b += text(px(m) + rw + 4, py(m) - R + 2, m.n.note, 'dg-note', 'start');
    }
    const w = Math.max(...nodes.map((m) => px(m))) + 60;
    return svg(Math.max(w, 80), 26 + maxD * dy + R + 14, b);
  }

  // ---------- graph ----------
  function graph(s) {
    const S = 78, R = 18, pad = 30;
    const pos = {};
    for (const n of s.nodes) pos[n.id] = { x: pad + n.x * S, y: pad + n.y * S, n };
    const hl = new Set((s.hl || []).map(([a, b]) => a + '|' + b));
    const isHl = (a, b) => hl.has(a + '|' + b) || (!s.directed && hl.has(b + '|' + a));
    const pairs = new Set(s.edges.map(([a, b]) => a + '|' + b));
    let b = '';
    for (const [a, c, w] of s.edges) {
      const A = pos[a], C = pos[c];
      if (!A || !C) continue;
      const cls = isHl(a, c) ? 'dg-l hl' : 'dg-l';
      if (a === c) { // self loop
        b += `<path d="M${A.x - 8},${A.y - R + 2} C${A.x - 30},${A.y - 62} ${A.x + 30},${A.y - 62} ${A.x + 8},${A.y - R + 2}" class="${cls} dg-curve"${s.directed ? ' marker-end="' + (cls.includes('hl') ? 'MARKH' : 'MARK') + '"' : ''}/>`;
        if (w != null) b += label(A.x, A.y - 50, w);
        continue;
      }
      const len = Math.hypot(C.x - A.x, C.y - A.y);
      const ux = (C.x - A.x) / len, uy = (C.y - A.y) / len;
      const both = s.directed && pairs.has(c + '|' + a);
      if (both) {
        const nx = -uy * 10, ny = ux * 10;
        const mx = (A.x + C.x) / 2 + nx * 2, my = (A.y + C.y) / 2 + ny * 2;
        b += `<path d="M${A.x + ux * R + nx * 0.6},${A.y + uy * R + ny * 0.6} Q${mx},${my} ${C.x - ux * R + nx * 0.6},${C.y - uy * R + ny * 0.6}" class="${cls} dg-curve" marker-end="${cls.includes('hl') ? 'MARKH' : 'MARK'}"/>`;
        if (w != null) b += label(mx, my, w);
        continue;
      }
      b += line(A.x + ux * R, A.y + uy * R, C.x - ux * (R + (s.directed ? 1 : 0)), C.y - uy * (R + (s.directed ? 1 : 0)), cls, !!s.directed);
      if (w != null) b += label((A.x + C.x) / 2, (A.y + C.y) / 2, w);
    }
    for (const id in pos) {
      const { x, y, n } = pos[id];
      b += `<circle cx="${x}" cy="${y}" r="${R}" class="dg-node${n.hl ? ' hl' : ''}"/>` + text(x, y, n.label ?? id);
      if (n.note != null) b += text(x + R + 3, y - R + 2, n.note, 'dg-note', 'start');
    }
    const xs = Object.values(pos).map((p) => p.x), ys = Object.values(pos).map((p) => p.y);
    return svg(Math.max(...xs) + pad + 20, Math.max(...ys) + pad, b);
    function label(x, y, w) {
      const ww = tw(w, 13) + 10;
      return `<rect x="${x - ww / 2}" y="${y - 9}" width="${ww}" height="18" rx="4" class="dg-wbg"/>` + text(x, y, w, 'dg-w');
    }
  }

  // ---------- matrix ----------
  function matrix(s) {
    const rows = s.rows || [], cols = s.cols || [];
    const cw = Math.max(34, ...cols.map((c) => tw(c) + 14), ...s.cells.flat().map((v) => tw(v) + 14));
    const ch = 30, hw = Math.max(30, ...rows.map((r) => tw(r) + 14));
    const hl = new Set((s.hl || []).map(([r, c]) => r + ',' + c));
    let b = '';
    cols.forEach((c, j) => { b += text(hw + j * cw + cw / 2, 14, c, 'dg-hdr'); });
    rows.forEach((r, i) => {
      b += text(hw - 8, 28 + i * ch + ch / 2, r, 'dg-hdr', 'end');
      (s.cells[i] || []).forEach((v, j) => {
        b += rect(hw + j * cw, 28 + i * ch, cw, ch, hl.has(i + ',' + j) ? 'dg-box hl' : 'dg-box');
        if (v != null) b += text(hw + j * cw + cw / 2, 28 + i * ch + ch / 2, v);
      });
    });
    return svg(hw + cols.length * cw + 10, 28 + rows.length * ch + 8, b);
  }

  // ---------- hash table ----------
  function hash(s) {
    const slots = s.slots || [];
    const ch = 30, iw = 34;
    const kw = Math.max(54, ...slots.map((v) => tw(v) + 18));
    const extra = s.extra;
    const ew = extra ? Math.max(54, tw(extra.title, 13) + 16, ...extra.vals.map((v) => tw(v) + 18)) : 0;
    const top = 26, x0 = 12;
    const chains = s.chains || {};
    const cnw = Math.max(40, ...Object.values(chains).flat().map((v) => tw(v) + 14)) + 20;
    let maxChain = 0;
    let b = text(x0 + iw / 2, 12, 'index', 'dg-hdr') + text(x0 + iw + kw / 2, 12, 'key', 'dg-hdr');
    if (extra) b += text(x0 + iw + kw + ew / 2, 12, extra.title, 'dg-hdr');
    slots.forEach((v, i) => {
      const y = top + i * ch;
      b += rect(x0, y, iw, ch, 'dg-box dim') + text(x0 + iw / 2, y + ch / 2, i, 'dg-idx');
      b += rect(x0 + iw, y, kw, ch, has(s.hl, i) ? 'dg-box hl' : 'dg-box');
      if (v != null && v !== '') b += text(x0 + iw + kw / 2, y + ch / 2, v);
      if (extra) { b += rect(x0 + iw + kw, y, ew, ch, 'dg-box'); if (extra.vals[i] != null) b += text(x0 + iw + kw + ew / 2, y + ch / 2, extra.vals[i]); }
      const chain = chains[i];
      if (chain && chain.length) {
        maxChain = Math.max(maxChain, chain.length);
        let px = x0 + iw + kw + ew;
        chain.forEach((cv) => {
          const nx = px + 22;
          b += line(px - (px === x0 + iw + kw + ew ? 8 : 0), y + ch / 2, nx, y + ch / 2);
          b += rect(nx, y + 3, cnw - 20, ch - 6, 'dg-box') + text(nx + (cnw - 20) / 2, y + ch / 2, cv);
          px = nx + cnw - 20;
        });
        b += text(px + 14, y + ch / 2, '╳', 'dg-null');
      }
    });
    const right = x0 + iw + kw + ew;
    (s.links || []).forEach(([f, t], k) => {
      const y1 = top + f * ch + ch / 2, y2 = top + t * ch + ch / 2;
      const bulge = right + 18 + (k % 3) * 12 + Math.min(40, Math.abs(t - f) * 4);
      b += `<path d="M${right},${y1} C${bulge},${y1} ${bulge},${y2} ${right + 2},${y2}" class="dg-l dg-curve hl" marker-end="MARKH"/>`;
    });
    const w = right + Math.max(maxChain * cnw + 30, (s.links || []).length ? 80 : 10);
    return svg(w, top + slots.length * ch + 8, b);
  }

  // ---------- K-map ----------
  // { n:2|3|4, cells:[v x 2^n] ('1','0','X','') | ones:[m], dcs:[m] (rest 0), vars?:['A','B','C','D'],
  //   groups?:[{cells:[m], label}], idx?:true, title? }
  const GRAYS = { 1: ['0', '1'], 2: ['00', '01', '11', '10'] };
  function kmap(s) {
    const n = s.n || 4;
    const vars = s.vars || ['A', 'B', 'C', 'D'].slice(0, n);
    const rb = n === 4 ? 2 : 1, cb = n - rb;
    const rowsG = GRAYS[rb], colsG = GRAYS[cb];
    const size = 1 << n;
    const cells = s.cells ? s.cells.map(String) : Array.from({ length: size }, (_, m) => (s.ones || []).includes(m) ? '1' : (s.dcs || []).includes(m) ? 'X' : '0');
    const C = 48, x0 = 64, y0 = 44;
    const posOf = (m) => ({ r: rowsG.indexOf((m >> cb).toString(2).padStart(rb, '0')), c: colsG.indexOf((m & ((1 << cb) - 1)).toString(2).padStart(cb, '0')) });
    let b = '';
    b += `<line x1="${x0 - 34}" y1="${y0 - 34}" x2="${x0}" y2="${y0}" class="dg-l" />`;
    b += text(x0 - 14, y0 - 30, vars.slice(rb).join(''), 'dg-hdr', 'start');
    b += text(x0 - 26, y0 - 8, vars.slice(0, rb).join(''), 'dg-hdr');
    colsG.forEach((g, j) => { b += text(x0 + j * C + C / 2, y0 - 12, g, 'dg-hdr'); });
    rowsG.forEach((g, i) => { b += text(x0 - 14, y0 + i * C + C / 2, g, 'dg-hdr', 'end'); });
    for (let m = 0; m < size; m++) {
      const { r, c } = posOf(m);
      const v = cells[m];
      b += rect(x0 + c * C, y0 + r * C, C, C, v === '1' ? 'dg-box km1' : v === 'X' || v === 'x' ? 'dg-box kmx' : 'dg-box');
      if (s.idx !== false) b += text(x0 + c * C + 9, y0 + r * C + 10, m, 'dg-idx');
      if (v !== '') b += text(x0 + c * C + C / 2, y0 + r * C + C / 2 + 3, v.toUpperCase(), v === '1' ? 'dg-t' : 'dg-t dim');
    }
    const H = rowsG.length, W = colsG.length;
    const runs = (idxs) => { const s2 = [...new Set(idxs)].sort((a, b2) => a - b2); const out = []; for (const i of s2) { const last = out[out.length - 1]; if (last && i === last[1] + 1) last[1] = i; else out.push([i, i]); } return out; };
    (s.groups || []).forEach((g, gi) => {
      const ps = g.cells.map(posOf);
      const inset = 4 + (gi % 3) * 3;
      for (const [r1, r2] of runs(ps.map((p) => p.r))) for (const [c1, c2] of runs(ps.map((p) => p.c))) {
        const openL = c1 === 0 && ps.some((p) => p.c === W - 1) && W > 1 && runs(ps.map((p) => p.c)).length > 1;
        const openR = c2 === W - 1 && ps.some((p) => p.c === 0) && runs(ps.map((p) => p.c)).length > 1;
        const openT = r1 === 0 && ps.some((p) => p.r === H - 1) && runs(ps.map((p) => p.r)).length > 1;
        const openB = r2 === H - 1 && ps.some((p) => p.r === 0) && runs(ps.map((p) => p.r)).length > 1;
        const x = x0 + c1 * C + (openL ? -6 : inset), y = y0 + r1 * C + (openT ? -6 : inset);
        const w = (c2 - c1 + 1) * C - (openL ? -6 : inset) - (openR ? -6 : inset);
        const h = (r2 - r1 + 1) * C - (openT ? -6 : inset) - (openB ? -6 : inset);
        b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" class="km-g km-g${gi % 6}"/>`;
      }
    });
    let h = y0 + H * C + 10;
    const lw = Math.max(0, ...(s.groups || []).map((g) => tw(g.label || '', 13) + 30));
    (s.groups || []).forEach((g, gi) => {
      if (!g.label) return;
      b += `<rect x="${x0}" y="${h + 4}" width="14" height="14" rx="4" class="km-g km-g${gi % 6} km-sw"/>` + text(x0 + 22, h + 11, g.label, 'dg-lg', 'start');
      h += 22;
    });
    return svg(Math.max(x0 + W * C + 14, x0 + lw + 10), h + 6, b);
  }

  // ---------- bit fields ----------
  // { fields:[{bits:'0101'} | {w:8, text:'Exponent'}, label?, note?, c?:0|1|2|3}], index?:true, total? }
  function bits(s) {
    const CW = 19, CH = 30, x0 = 8;
    const hasLabel = s.fields.some((f) => f.label), hasNote = s.fields.some((f) => f.note);
    const y0 = (hasLabel ? 20 : 4) + (s.index ? 14 : 0);
    let x = x0, b = '', pos = s.fields.reduce((t, f) => t + (f.bits ? f.bits.length : f.w), 0) - 1;
    s.fields.forEach((f) => {
      const n = f.bits ? f.bits.length : f.w;
      const w = f.bits ? n * CW : Math.max(n * 9, tw(f.text, 13) + 24);
      const cls = `dg-box bf bf${f.c ?? 0}`;
      if (f.bits) {
        [...f.bits].forEach((bit, k) => { b += rect(x + k * CW, y0, CW, CH, cls) + text(x + k * CW + CW / 2, y0 + CH / 2, bit, 'dg-t dg-bit'); });
      } else {
        b += rect(x, y0, w, CH, cls) + text(x + w / 2, y0 + CH / 2, f.text, 'dg-t dg-bit');
      }
      if (f.label) b += text(x + w / 2, y0 - (s.index ? 22 : 9), f.label, 'dg-hdr');
      if (s.index) {
        b += text(x + (f.bits ? CW / 2 : 8), y0 - 7, pos, 'dg-idx', f.bits ? 'middle' : 'start');
        if (n > 1) b += text(x + w - (f.bits ? CW / 2 : 8), y0 - 7, pos - n + 1, 'dg-idx', f.bits ? 'middle' : 'end');
      }
      if (f.note) b += text(x + w / 2, y0 + CH + 12, f.note, 'dg-idx');
      pos -= n;
      x += w + (s.gap ?? 6);
    });
    return svg(x + 4, y0 + CH + (hasNote ? 24 : 8), b);
  }

  // ---------- block diagram / flowchart ----------
  // { w, h, nodes:[{id,x,y,w,h,text,sub?,shape:'rect'|'round'|'diamond'|'text'|'circle'|'or'|'and', hl?}],
  //   edges:[{from:'id.s'|[x,y], to:'id.n'|[x,y], via?:[[x,y]], label?, lx?, ly?, arrow?:true, hl?}] }
  function anchor(nodes, ref) {
    if (Array.isArray(ref)) return { x: ref[0], y: ref[1], side: null };
    const [id, side0 = 'c'] = String(ref).split('.');
    const nd = nodes[id];
    if (!nd) throw new Error('blocks: unknown node ' + id);
    const m = side0.match(/^([nsewc])(-?\d+)?$/);
    const side = m ? m[1] : 'c', off = m && m[2] ? +m[2] : 0;
    const cx = nd.x + nd.w / 2, cy = nd.y + nd.h / 2;
    if (side === 'n') return { x: cx + off, y: nd.y, side };
    if (side === 's') return { x: cx + off, y: nd.y + nd.h, side };
    if (side === 'e') return { x: nd.x + nd.w, y: cy + off, side };
    if (side === 'w') return { x: nd.x, y: cy + off, side };
    return { x: cx, y: cy, side: null };
  }
  function blocks(s) {
    const nodes = {};
    for (const nd of s.nodes) nodes[nd.id] = nd;
    let b = '';
    for (const e of s.edges || []) {
      const A = anchor(nodes, e.from), B = anchor(nodes, e.to);
      let pts = [[A.x, A.y], ...(e.via || [])];
      if (!e.via) {
        const vert = (sd) => sd === 'n' || sd === 's';
        if (A.x !== B.x && A.y !== B.y) {
          if (vert(A.side) && vert(B.side)) { const my = (A.y + B.y) / 2; pts.push([A.x, my], [B.x, my]); }
          else if (!vert(A.side) && A.side && !vert(B.side) && B.side) { const mx = (A.x + B.x) / 2; pts.push([mx, A.y], [mx, B.y]); }
          else if (vert(A.side)) pts.push([A.x, B.y]);
          else pts.push([B.x, A.y]);
        }
      }
      pts.push([B.x, B.y]);
      const cls = e.hl ? 'dg-l hl' : 'dg-l';
      b += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" class="${cls} dg-curve"${e.arrow === false ? '' : ` marker-end="${e.hl ? 'MARKH' : 'MARK'}"`}/>`;
      if (e.dot) b += `<circle cx="${A.x}" cy="${A.y}" r="3" class="dg-dot"/>`;
      if (e.label != null) {
        let lx = e.lx, ly = e.ly;
        if (lx == null) {
          let best = 0;
          for (let k = 1; k < pts.length; k++) {
            const L2 = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
            if (L2 > best) { best = L2; lx = (pts[k][0] + pts[k - 1][0]) / 2; ly = (pts[k][1] + pts[k - 1][1]) / 2; }
          }
          const horiz = pts.length > 1 && Math.abs(pts[1][1] - pts[0][1]) < 1 && pts.length === 2;
          if (horiz) ly -= 9; else lx += 6;
        }
        b += text(lx, ly, e.label, 'dg-el', e.lx == null && !(pts.length === 2 && pts[0][1] === pts[1][1]) ? 'start' : 'middle');
      }
    }
    for (const nd of s.nodes) {
      const { x, y, w, h } = nd;
      const cls = 'dg-box' + (nd.hl ? ' hl' : '') + (nd.dim ? ' dim' : '');
      const sh = nd.shape || 'rect';
      if (sh === 'round') b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" class="${cls}"/>`;
      else if (sh === 'diamond') b += `<polygon points="${x + w / 2},${y} ${x + w},${y + h / 2} ${x + w / 2},${y + h} ${x},${y + h / 2}" class="${cls}"/>`;
      else if (sh === 'circle') b += `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${Math.min(w, h) / 2}" class="${cls}"/>`;
      else if (sh === 'and' || sh === 'or' || sh === 'xor' || sh === 'not' || sh === 'nand' || sh === 'nor' || sh === 'xnor') b += gateShape(sh, x, y, w, h, nd.hl);
      else if (sh !== 'text') b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" class="${cls}"/>`;
      const lines = String(nd.text ?? '').split('\n');
      const subs = nd.sub ? String(nd.sub).split('\n') : [];
      const tot = lines.length + subs.length;
      const lh = 16;
      const ty = y + h / 2 - ((tot - 1) * lh) / 2;
      const tx = sh === 'text' && nd.align === 'start' ? x : x + w / 2;
      const anc = sh === 'text' && nd.align === 'start' ? 'start' : 'middle';
      lines.forEach((ln, k) => { if (ln) b += text(tx, ty + k * lh, ln, sh === 'text' ? 'dg-t dg-lbl' : 'dg-t dg-bt', anc); });
      subs.forEach((ln, k) => { b += text(tx, ty + (lines.length + k) * lh, ln, 'dg-idx', anc); });
    }
    return svg(s.w, s.h, b);
  }

  // ---------- IC chip ----------
  // { title, sub?, left:[{pin, ext?, hl?}], right:[...], bottom:[...], top:[...], w? }
  function chip(s) {
    const P = 26, stub = 40;
    const L = s.left || [], R = s.right || [], T = s.top || [], Bm = s.bottom || [];
    const extW = (arr) => Math.max(0, ...arr.map((p) => tw(p.ext ?? '', 13)));
    const lw = extW(L) + stub + 12, rw = extW(R) + stub + 12;
    const bw = Math.max(s.w || 0, 170, (Math.max(T.length, Bm.length) + 1) * 46);
    const bh = Math.max(110, (Math.max(L.length, R.length) + 1) * P);
    const top = T.length ? 54 : 12;
    const x0 = lw;
    let b = `<rect x="${x0}" y="${top}" width="${bw}" height="${bh}" rx="8" class="dg-box chip"/>`;
    b += text(x0 + bw / 2, top + bh / 2 - (s.sub ? 9 : 0), s.title, 'dg-t');
    if (s.sub) b += text(x0 + bw / 2, top + bh / 2 + 10, s.sub, 'dg-idx');
    const side = (arr, n, fn) => arr.forEach((p, k) => fn(p, (k + 1) * (n / (arr.length + 1))));
    side(L, bh, (p, dy) => {
      const y = top + dy;
      b += line(x0 - stub, y, x0, y, p.hl ? 'dg-l hl' : 'dg-l', !!p.in) + text(x0 + 6, y, p.pin, 'dg-pin', 'start');
      if (p.ext != null) b += text(x0 - stub - 6, y, p.ext, 'dg-ext', 'end');
    });
    side(R, bh, (p, dy) => {
      const y = top + dy;
      b += line(x0 + bw, y, x0 + bw + stub, y, p.hl ? 'dg-l hl' : 'dg-l', p.out !== false) + text(x0 + bw - 6, y, p.pin, 'dg-pin', 'end');
      if (p.ext != null) b += text(x0 + bw + stub + 6, y, p.ext, 'dg-ext', 'start');
    });
    side(Bm, bw, (p, dx) => {
      const x = x0 + dx;
      b += line(x, top + bh + 34, x, top + bh, 'dg-l') + text(x, top + bh - 10, p.pin, 'dg-pin');
      if (p.ext != null) b += text(x, top + bh + 46, p.ext, 'dg-ext');
    });
    side(T, bw, (p, dx) => {
      const x = x0 + dx;
      b += line(x, top - 34, x, top, 'dg-l') + text(x, top + 12, p.pin, 'dg-pin');
      if (p.ext != null) b += text(x, top - 44, p.ext, 'dg-ext');
    });
    return svg(x0 + bw + rw, top + bh + (Bm.length ? 58 : 12), b);
  }

  // ---------- gate-level circuit ----------
  // { gates:[{id, type:'and'|'or'|'xor'|'xnor'|'nand'|'nor'|'not', in:['A', "B'", 'g1'], out?:'label'}] }
  // An input that names another gate's id is wired from that gate; anything else is a labelled input line.
  function gateShape(type, x, y, w, h, hl) {
    const cls = 'dg-gate' + (hl ? ' hl' : '');
    const bub = /^n|xnor/.test(type) && type !== 'not' ? 8 : 0;
    const bw = w - bub - (type === 'not' ? 8 : 0);
    let p = '';
    const base = type.replace(/^n(?!ot)/, '').replace('xnor', 'xor');
    if (base === 'and') p = `<path d="M${x},${y} L${x + bw - h / 2},${y} A${h / 2},${h / 2} 0 0 1 ${x + bw - h / 2},${y + h} L${x},${y + h} Z" class="${cls}"/>`;
    else if (base === 'or' || base === 'xor') {
      const ox = base === 'xor' ? 7 : 0;
      p = `<path d="M${x + ox},${y} Q${x + ox + bw * 0.62},${y} ${x + bw},${y + h / 2} Q${x + ox + bw * 0.62},${y + h} ${x + ox},${y + h} Q${x + ox + bw * 0.28},${y + h / 2} ${x + ox},${y} Z" class="${cls}"/>`;
      if (base === 'xor') p += `<path d="M${x},${y} Q${x + bw * 0.28},${y + h / 2} ${x},${y + h}" class="dg-l dg-curve"/>`;
    } else if (type === 'not') p = `<path d="M${x},${y} L${x + bw},${y + h / 2} L${x},${y + h} Z" class="${cls}"/>`;
    if (bub || type === 'not') p += `<circle cx="${x + bw + 4}" cy="${y + h / 2}" r="4" class="${cls}"/>`;
    return p;
  }
  function circuit(s) {
    const gates = s.gates;
    const byId = Object.fromEntries(gates.map((g) => [g.id, g]));
    const lvl = {};
    const level = (g) => lvl[g.id] ?? (lvl[g.id] = g.col ?? Math.max(0, ...g.in.filter((i) => byId[i]).map((i) => level(byId[i]) + 1)));
    gates.forEach(level);
    const maxL = Math.max(...gates.map((g) => lvl[g.id]));
    const inW = Math.max(20, ...gates.flatMap((g) => g.in.filter((i) => !byId[i]).map((i) => tw(i, 13)))) + 12;
    const GW = 56, colGap = s.colGap ?? 92;
    const colX = (l) => inW + 34 + l * (GW + colGap);
    const size = (g) => (g.type === 'not' ? { w: 42, h: 28 } : { w: GW, h: Math.max(40, g.in.length * 20) });
    const used = new Set(gates.flatMap((g) => g.in.filter((i) => byId[i])));
    const occ = Array.from({ length: maxL + 1 }, () => []); // per column: [y1, y2]
    const free = (l, y1, y2) => occ[l].every(([a, b2]) => y2 + 10 <= a || y1 >= b2 + 10);
    const pos = {};
    const order = gates.slice().sort((a, b2) => lvl[a.id] - lvl[b2.id]);
    for (const g of order) {
      const l = lvl[g.id], { w, h } = size(g);
      const src = g.in.filter((i) => byId[i] && pos[i]).map((i) => pos[i]);
      let y = g.y != null ? g.y : src.length ? src.reduce((t, p) => t + p.y + p.h / 2, 0) / src.length - h / 2 : 12;
      y = Math.max(12, y);
      const lab = g.in.some((i) => !byId[i]);
      const cols = lab ? [...Array(l + 1).keys()] : [l]; // labelled inputs run in from the left edge
      if (g.y == null) while (!cols.every((c) => free(c, y, y + h))) y += 4;
      pos[g.id] = { x: colX(l), y, w, h };
      cols.forEach((c) => occ[c].push([y, y + h]));
      if (!used.has(g.id)) for (let k = l + 1; k <= maxL; k++) occ[k].push([y + h / 2 - 8, y + h / 2 + 8]);
    }
    let b = '', maxY = 0, wireK = 0;
    const endX = colX(maxL) + GW + 30;
    for (const g of gates) {
      const P = pos[g.id], n = g.in.length;
      g.in.forEach((inp, k) => {
        const t = (k + 1) / (n + 1), yy = P.y + P.h * t;
        const curve = 2 * t * (1 - t) * 0.28 * P.w;
        const back = /or$/.test(g.type) && !/xor|xnor/.test(g.type) ? curve : /xor|xnor/.test(g.type) ? 7 + curve : 0;
        const ex = P.x + back;
        if (byId[inp]) {
          const S = pos[inp], sx = S.x + S.w, sy = S.y + S.h / 2;
          const mx = Math.min(P.x - 12, sx + 16 + (wireK++ % 6) * 9);
          b += `<polyline points="${sx},${sy} ${mx},${sy} ${mx},${yy} ${ex},${yy}" class="dg-l dg-curve"/>`;
        } else {
          b += `<line x1="${inW}" y1="${yy}" x2="${ex}" y2="${yy}" class="dg-l"/>` + text(inW - 5, yy, inp, 'dg-sig', 'end');
        }
      });
      b += gateShape(g.type, P.x, P.y, P.w, P.h, g.hl);
      const ox = P.x + P.w, oy = P.y + P.h / 2;
      if (!used.has(g.id)) {
        b += line(ox, oy, endX, oy, 'dg-l', false);
        if (g.out) b += text(endX + 6, oy, g.out, 'dg-sig dg-out', 'start');
      } else if (g.out) b += text(ox + 3, oy - 9, g.out, 'dg-idx', 'start');
      maxY = Math.max(maxY, P.y + P.h);
    }
    // junction dots where one gate output fans out to several inputs
    for (const g of gates) {
      const fan = gates.filter((x) => x.in.includes(g.id)).length;
      if (fan > 1) { const P = pos[g.id]; b += `<circle cx="${P.x + P.w + 8}" cy="${P.y + P.h / 2}" r="2.8" class="dg-dot"/>`; }
    }
    const outLabelW = Math.max(0, ...gates.filter((g) => !used.has(g.id) && g.out).map((g) => tw(g.out, 13)));
    return svg(endX + 14 + outLabelW, maxY + 14, b);
  }

  // ---------- 2D plot (coordinate plane / pixel grid) ----------
  // { type:'plot', x:[xmin,xmax], y:[ymin,ymax], w?:480 (px width; height follows the aspect), grid?:1 (grid step, 0 = none), labelStep?:n, axes?:true, equal?:true,
  //   items:[ {k:'pix', cells:[[x,y]], hl?}        filled pixel squares centred on integer (x,y)
  //           {k:'pt', p:[x,y], label?, hl?, lp?:'n|s|e|w|ne|nw|se|sw'}
  //           {k:'line', a:[x,y], b:[x,y], label?, hl?, dash?, arrow?}
  //           {k:'poly', pts:[[x,y]], hl?, dim?, closed?:true, label?}
  //           {k:'rect', a:[x1,y1], b:[x2,y2], hl?, dash?, label?}       (e.g. a clip window / viewport)
  //           {k:'curve', pts:[[x,y]], hl?}                              (sampled polyline, no vertex dots)
  //           {k:'circle', c:[x,y], r, dash?, hl?}
  //           {k:'text', p:[x,y], s, lp?} }
  function plot(s) {
    const [x0, x1] = s.x || [0, 10], [y0, y1] = s.y || [0, 10];
    const W = s.w || 480, pad = 28;
    const sx = (W - 2 * pad) / (x1 - x0);
    const sy = s.equal === false && s.h ? (s.h - 2 * pad) / (y1 - y0) : sx;
    const H = Math.round((y1 - y0) * sy + 2 * pad);
    const X = (x) => +(pad + (x - x0) * sx).toFixed(2), Y = (y) => +(H - pad - (y - y0) * sy).toFixed(2);
    const gs = s.grid === undefined ? 1 : s.grid, ls = s.labelStep || (x1 - x0 > 14 ? 5 : 1);
    let b = '';
    const off = { n: [0, -11], s: [0, 12], e: [9, 0], w: [-9, 0], ne: [8, -9], nw: [-8, -9], se: [8, 10], sw: [-8, 10] };
    const lab = (x, y, t, lp, cls) => { const o = off[lp || 'ne'] || off.ne; const a = lp === 'e' || lp === 'ne' || lp === 'se' ? 'start' : lp === 'w' || lp === 'nw' || lp === 'sw' ? 'end' : 'middle'; return text(X(x) + o[0], Y(y) + o[1], t, cls || 'dg-note', a); };
    if (gs) {
      for (let x = Math.ceil(x0 / gs) * gs; x <= x1 + 1e-9; x += gs) b += `<line x1="${X(x)}" y1="${Y(y0)}" x2="${X(x)}" y2="${Y(y1)}" class="dg-grid"/>`;
      for (let y = Math.ceil(y0 / gs) * gs; y <= y1 + 1e-9; y += gs) b += `<line x1="${X(x0)}" y1="${Y(y)}" x2="${X(x1)}" y2="${Y(y)}" class="dg-grid"/>`;
    }
    const step = s.labelStep || gs;
    if (step && s.axes !== false) {
      for (let x = Math.ceil(x0 / ls) * ls; x <= x1 + 1e-9; x += ls) b += text(X(x), Y(y0) + 13, x, 'dg-idx');
      for (let y = Math.ceil(y0 / ls) * ls; y <= y1 + 1e-9; y += ls) b += text(X(x0) - 10, Y(y), y, 'dg-idx', 'end');
    }
    if (s.axes !== false) {
      if (y0 <= 0 && y1 >= 0) b += `<line x1="${X(x0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(0)}" class="dg-axis"/>`;
      if (x0 <= 0 && x1 >= 0) b += `<line x1="${X(0)}" y1="${Y(y0)}" x2="${X(0)}" y2="${Y(y1)}" class="dg-axis"/>`;
    }
    for (const it of s.items || []) {
      const cls = (base) => base + (it.hl ? ' hl' : '') + (it.dim ? ' dim' : '') + (it.dash ? ' dg-dash' : '');
      if (it.k === 'pix') for (const [x, y] of it.cells) b += `<rect x="${X(x - 0.5)}" y="${Y(y + 0.5)}" width="${sx.toFixed(2)}" height="${sy.toFixed(2)}" class="${it.hl ? 'dg-pix hl' : 'dg-pix'}"/>`;
      else if (it.k === 'line') b += `<line x1="${X(it.a[0])}" y1="${Y(it.a[1])}" x2="${X(it.b[0])}" y2="${Y(it.b[1])}" class="${cls('dg-l')}"${it.arrow ? ` marker-end="${it.hl ? 'MARKH' : 'MARK'}"` : ''}/>` + (it.label ? lab((it.a[0] + it.b[0]) / 2, (it.a[1] + it.b[1]) / 2, it.label, it.lp || 'n') : '');
      else if (it.k === 'poly') {
        const pts = it.pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
        b += `<${it.closed === false ? 'polyline' : 'polygon'} points="${pts}" class="${cls('dg-poly')}"/>`;
        if (it.dots !== false) for (const [x, y] of it.pts) b += `<circle cx="${X(x)}" cy="${Y(y)}" r="3" class="dg-dot"/>`;
        if (it.label) { const c = it.pts.reduce((a, p) => [a[0] + p[0] / it.pts.length, a[1] + p[1] / it.pts.length], [0, 0]); b += lab(c[0], c[1], it.label, 'n'); }
      } else if (it.k === 'rect') {
        b += `<rect x="${X(Math.min(it.a[0], it.b[0]))}" y="${Y(Math.max(it.a[1], it.b[1]))}" width="${Math.abs(it.b[0] - it.a[0]) * sx}" height="${Math.abs(it.b[1] - it.a[1]) * sy}" class="${cls('dg-win')}"/>`;
        if (it.label) b += lab(Math.min(it.a[0], it.b[0]), Math.max(it.a[1], it.b[1]), it.label, 'ne');
      } else if (it.k === 'curve') b += `<polyline points="${it.pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" class="${cls('dg-curve2')}"/>`;
      else if (it.k === 'circle') b += `<ellipse cx="${X(it.c[0])}" cy="${Y(it.c[1])}" rx="${it.r * sx}" ry="${it.r * sy}" class="${cls('dg-circ')}"/>`;
      else if (it.k === 'pt') { b += `<circle cx="${X(it.p[0])}" cy="${Y(it.p[1])}" r="4" class="${it.hl ? 'dg-dot hl' : 'dg-dot'}"/>`; if (it.label) b += lab(it.p[0], it.p[1], it.label, it.lp); }
      else if (it.k === 'text') b += lab(it.p[0], it.p[1], it.s, it.lp || 'n', 'dg-t');
    }
    return svg(W, H, b);
  }


  // ---------- timing / waveform diagram ----------
  // { signals:[{ name, wave:'0011p' | [0,1,'x',...], hl? }], step?:36, ticks?:[labels above each step], notes?:[{at:stepIndex, text, sig?:i}] }
  // wave chars: '0' low, '1' high, 'x' unknown/don't-care (shaded), 'p' clock pulse (high then low in one step), 'n' (low then high). A repeated char keeps the level.
  function timing(s) {
    const step = s.step || 36, RH = 40, pad = 8;
    const sigs = s.signals || [];
    const waves = sigs.map((g) => (Array.isArray(g.wave) ? g.wave.map(String) : [...String(g.wave)]));
    const n = Math.max(...waves.map((w) => w.length));
    const nameW = Math.max(...sigs.map((g) => tw(g.name, 13))) + 18;
    const top = s.ticks ? 22 : 8;
    const x0 = nameW + 6;
    let b = '';
    if (s.ticks) s.ticks.forEach((t, i) => { b += text(x0 + i * step + step / 2, 10, t, 'dg-idx'); });
    for (let i = 0; i <= n; i++) b += `<line x1="${x0 + i * step}" y1="${top - 2}" x2="${x0 + i * step}" y2="${top + sigs.length * RH}" class="dg-l dg-dash tm-grid"/>`;
    sigs.forEach((g, r) => {
      const yt = top + r * RH + 8, yb = top + r * RH + RH - 8;
      b += text(nameW - 4, (yt + yb) / 2, g.name, 'dg-t dg-name', 'end');
      const w = waves[r];
      const cls = g.hl ? 'dg-l hl' : 'dg-l';
      let level = null, d = '';
      const lv = (c) => (c === '1' ? yt : yb);
      w.forEach((c, i) => {
        const xa = x0 + i * step, xb = xa + step;
        if (c === 'x') { b += `<rect x="${xa}" y="${yt}" width="${step}" height="${yb - yt}" class="dg-box dim"/>`; level = null; return; }
        if (c === 'p' || c === 'n') {
          const first = c === 'p' ? yt : yb, second = c === 'p' ? yb : yt, mid = xa + step / 2;
          d += (level == null ? `M${xa},${first}` : `L${xa},${level} L${xa},${first}`) + ` L${mid},${first} L${mid},${second} L${xb},${second}`;
          level = second;
          return;
        }
        const y = lv(c === '1' ? '1' : c === '0' ? '0' : String(c) === '1' ? '1' : '0');
        d += level == null ? `M${xa},${y} L${xb},${y}` : (level === y ? `L${xb},${y}` : `L${xa},${level} L${xa},${y} L${xb},${y}`);
        level = y;
      });
      if (d) b += `<path d="${d}" class="${cls} dg-curve"/>`;
    });
    (s.notes || []).forEach((nt) => { b += text(x0 + nt.at * step + step / 2, top + sigs.length * RH + 12, nt.text, 'dg-note'); });
    return svg(x0 + n * step + pad, top + sigs.length * RH + ((s.notes || []).length ? 24 : 6), b);
  }

  // ---------- finite-state-machine diagram ----------
  // { w, h, r?:26, start?:'S0', states:[{id,x,y,text?,sub?,hl?,final?}], edges:[{from,to,label,bend?:px,loop?:'n'|'s'|'e'|'w',hl?}] }
  // sub = Moore output shown under the name; label = "input/output" for Mealy. An edge whose reverse also exists is bent automatically.
  function fsm(s) {
    const R = s.r || 26;
    const st = {};
    s.states.forEach((q) => { st[q.id] = q; });
    let b = '';
    const has = (a, c) => (s.edges || []).some((e) => e.from === a && e.to === c);
    for (const e of s.edges || []) {
      const A = st[e.from], B = st[e.to];
      if (!A || !B) throw new Error('fsm: unknown state in edge ' + e.from + '->' + e.to);
      const cls = e.hl ? 'dg-l hl dg-curve' : 'dg-l dg-curve';
      const mk = e.hl ? 'MARKH' : 'MARK';
      if (e.from === e.to) {
        const dir = e.loop || 'n';
        const v = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[dir];
        const px = -v[1], py = v[0]; // perpendicular
        const cx = A.x, cy = A.y;
        const p1 = [cx + v[0] * R * 0.9 - px * R * 0.55, cy + v[1] * R * 0.9 - py * R * 0.55];
        const p2 = [cx + v[0] * R * 0.9 + px * R * 0.55, cy + v[1] * R * 0.9 + py * R * 0.55];
        const c1 = [cx + v[0] * R * 2.6 - px * R * 1.3, cy + v[1] * R * 2.6 - py * R * 1.3], c2 = [cx + v[0] * R * 2.6 + px * R * 1.3, cy + v[1] * R * 2.6 + py * R * 1.3];
        b += `<path d="M${p1[0]},${p1[1]} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}" class="${cls}" marker-end="${mk}"/>`;
        if (e.label != null) b += text(cx + v[0] * R * 2.35, cy + v[1] * R * 2.35, e.label, 'dg-el');
        continue;
      }
      const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      let bend = e.bend != null ? e.bend : has(e.to, e.from) ? 26 : 0;
      const nx = -uy, ny = ux; // left-hand normal
      const mx = (A.x + B.x) / 2 + nx * bend * 1.6, my = (A.y + B.y) / 2 + ny * bend * 1.6;
      const sa = bend ? Math.atan2(my - A.y, mx - A.x) : Math.atan2(dy, dx), sb = bend ? Math.atan2(my - B.y, mx - B.x) : Math.atan2(-dy, -dx);
      const x1 = A.x + Math.cos(sa) * R, y1 = A.y + Math.sin(sa) * R, x2 = B.x + Math.cos(sb) * (R + 3), y2 = B.y + Math.sin(sb) * (R + 3);
      b += bend ? `<path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" class="${cls}" marker-end="${mk}"/>` : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" marker-end="${mk}"/>`;
      if (e.label != null) {
        const lx = bend ? 0.25 * x1 + 0.5 * mx + 0.25 * x2 : (x1 + x2) / 2, ly = bend ? 0.25 * y1 + 0.5 * my + 0.25 * y2 : (y1 + y2) / 2;
        const off = bend ? 0 : 11;
        b += text(lx + nx * off * (bend ? 0 : 1), ly + ny * off * (bend ? 0 : 1) - (bend ? 0 : 0), e.label, 'dg-el');
      }
    }
    if (s.start && st[s.start]) { const q = st[s.start]; b += line(q.x - R - 34, q.y, q.x - R - 1, q.y, 'dg-l hl'); }
    for (const q of s.states) {
      b += `<circle cx="${q.x}" cy="${q.y}" r="${R}" class="dg-node${q.hl ? ' hl' : ''}"/>`;
      if (q.final) b += `<circle cx="${q.x}" cy="${q.y}" r="${R - 4}" class="dg-node${q.hl ? ' hl' : ''}"/>`;
      if (q.sub != null) { b += text(q.x, q.y - 7, q.text ?? q.id, 'dg-t'); b += text(q.x, q.y + 10, q.sub, 'dg-idx'); }
      else b += text(q.x, q.y, q.text ?? q.id, 'dg-t');
    }
    return svg(s.w, s.h, b);
  }


  // =====================================================================================
  // Marketing figures (DM Cram): funnel, hub, steps, bars, timeline, cycle
  // =====================================================================================
  // wrap a label into lines of at most `max` characters (explicit \n always breaks)
  function wrap(str, max) {
    const out = [];
    for (const para of String(str ?? '').split('\n')) {
      let cur = '';
      for (const w of para.split(/\s+/).filter(Boolean)) {
        if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
      }
      out.push(cur);
    }
    return out;
  }
  const tlines = (x, y, lines, cls, anchor = 'middle', lh = 16) => lines.map((ln, k) => text(x, y + (k - (lines.length - 1) / 2) * lh, ln, cls, anchor)).join('');
  const FILL = ['bf0', 'bf1', 'bf2', 'bf3'];

  // funnel  { stages:[{t, l?, r?, v?}], left?:'B2C', right?:'B2B', hl?:[i] }
  //   stacked trapezoids, widest at the top; optional notes on the left/right of each stage and a value (shown under the name)
  function funnel(s) {
    const st = s.stages || [];
    const n = st.length, hasL = st.some((x) => x.l) || s.left, hasR = st.some((x) => x.r) || s.right;
    const sideW = 210, top = (s.left || s.right) ? 30 : 6, rowH = 50, fw = 300;
    const x0 = hasL ? sideW + 14 : 6, cx = x0 + fw / 2;
    let b = '';
    if (s.left) b += text(x0 - 14 - sideW / 2, 14, s.left, 'dg-hdr');
    if (s.right) b += text(x0 + fw + 14 + sideW / 2, 14, s.right, 'dg-hdr');
    st.forEach((g, i) => {
      const y = top + i * rowH;
      const w1 = fw - (i * (fw - 170)) / n, w2 = fw - ((i + 1) * (fw - 170)) / n;
      const cls = 'dg-box ' + (has(s.hl, i) ? 'hl' : FILL[i % 3]);
      b += `<polygon points="${cx - w1 / 2},${y} ${cx + w1 / 2},${y} ${cx + w2 / 2},${y + rowH - 4} ${cx - w2 / 2},${y + rowH - 4}" class="${cls}"/>`;
      if (g.v != null) { b += text(cx, y + rowH / 2 - 9, g.t, 'dg-t dg-bt'); b += text(cx, y + rowH / 2 + 9, g.v, 'dg-idx'); }
      else b += text(cx, y + rowH / 2 - 2, g.t, 'dg-t dg-bt');
      if (g.l) b += tlines(x0 - 14, y + rowH / 2 - 2, wrap(g.l, 30), 'dg-el', 'end', 13);
      if (g.r) b += tlines(x0 + fw + 14, y + rowH / 2 - 2, wrap(g.r, 30), 'dg-el', 'start', 13);
    });
    return svg(x0 + fw + (hasR ? sideW + 14 : 6), top + n * rowH + 4, b);
  }

  // hub  { center:'Digital\nMarketing', items:['SEO', ...], hl?:[i], sub?:['note per item'] }   radial mind map
  function hub(s) {
    const items = s.items || [], n = items.length;
    const R = n > 8 ? 235 : n > 6 ? 190 : 165, bw = 132, bh = 46;
    const W = 2 * R + bw + 30, H = 2 * R + bh + 30, cx = W / 2, cy = H / 2;
    let b = '';
    items.forEach((it, i) => {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
      const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      b += `<line x1="${cx + 64 * Math.cos(a)}" y1="${cy + 64 * Math.sin(a)}" x2="${x}" y2="${y}" class="dg-l"/>`;
    });
    b += `<circle cx="${cx}" cy="${cy}" r="62" class="dg-node hl"/>` + tlines(cx, cy, wrap(s.center || '', 12), 'dg-t', 'middle', 17);
    items.forEach((it, i) => {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
      const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const sub = s.sub && s.sub[i];
      const lines = wrap(it, 17), sl = sub ? wrap(sub, 22) : [];
      const h = Math.max(bh, (lines.length + sl.length) * 15 + 14);
      b += `<rect x="${x - bw / 2}" y="${y - h / 2}" width="${bw}" height="${h}" rx="9" class="dg-box ${has(s.hl, i) ? 'hl' : FILL[i % 3]}"/>`;
      const all = lines.length + sl.length;
      lines.forEach((ln, k) => { b += text(x, y + (k - (all - 1) / 2) * 15, ln, 'dg-t dg-bt'); });
      sl.forEach((ln, k) => { b += text(x, y + (lines.length + k - (all - 1) / 2) * 15, ln, 'dg-idx'); });
    });
    return svg(W, H, b);
  }

  // steps  { items:[{t, sub?}] | ['text'], perRow?:4, hl?:[i] }   numbered process boxes joined by arrows, wrapping into rows (snake order)
  function steps(s) {
    const items = (s.items || []).map((x) => (typeof x === 'string' ? { t: x } : x));
    const per = s.perRow || Math.min(items.length, 4);
    const bw = 170, gap = 34;
    const subL = items.map((it) => (it.sub ? wrap(it.sub, 24) : []));
    const tL = items.map((it) => wrap(it.t, 20));
    const bh = Math.max(56, ...items.map((_, i) => (tL[i].length + subL[i].length) * 15 + 30));
    const rows = Math.ceil(items.length / per), rowGap = 34;
    const W = per * bw + (per - 1) * gap + 12, H = rows * bh + (rows - 1) * rowGap + 12;
    const pos = items.map((_, i) => { const r = Math.floor(i / per), c = i % per; const cc = r % 2 ? per - 1 - c : c; return { x: 6 + cc * (bw + gap), y: 6 + r * (bh + rowGap) }; });
    let b = '';
    pos.forEach((p, i) => {
      if (!i) return;
      const q = pos[i - 1];
      if (q.y === p.y) b += q.x < p.x ? line(q.x + bw, q.y + bh / 2, p.x - 2, p.y + bh / 2) : line(q.x, q.y + bh / 2, p.x + bw + 2, p.y + bh / 2);
      else b += line(q.x + bw / 2, q.y + bh, p.x + bw / 2, p.y - 2);
    });
    items.forEach((it, i) => {
      const { x, y } = pos[i];
      b += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="9" class="dg-box ${has(s.hl, i) ? 'hl' : FILL[i % 3]}"/>`;
      b += text(x + 14, y + 13, String(i + 1).padStart(2, '0'), 'dg-idx', 'middle');
      const all = tL[i].length + subL[i].length, cy = y + bh / 2 + 5;
      tL[i].forEach((ln, k) => { b += text(x + bw / 2, cy + (k - (all - 1) / 2) * 15, ln, 'dg-t dg-bt'); });
      subL[i].forEach((ln, k) => { b += text(x + bw / 2, cy + (tL[i].length + k - (all - 1) / 2) * 15, ln, 'dg-idx'); });
    });
    return svg(W, H, b);
  }

  // bars  { items:[[label, value]], unit?:'%', max?:n, hl?:[i] }   horizontal bar chart
  function bars(s) {
    const items = s.items || [];
    const lw = Math.max(60, ...items.map(([l]) => tw(l, 13) + 12));
    const bwMax = 300, rh = 30;
    const max = s.max || Math.max(...items.map(([, v]) => +v), 1);
    let b = '';
    items.forEach(([l, v], i) => {
      const y = 6 + i * rh, w = Math.max(2, (bwMax * +v) / max);
      b += text(lw - 8, y + rh / 2 - 2, l, 'dg-lbl', 'end');
      b += `<rect x="${lw}" y="${y + 4}" width="${w}" height="${rh - 12}" rx="3" class="dg-box ${has(s.hl, i) ? 'hl' : FILL[i % 3]}"/>`;
      b += text(lw + w + 6, y + rh / 2 - 2, `${v}${s.unit || ''}`, 'dg-note', 'start');
    });
    return svg(lw + bwMax + 70, items.length * rh + 12, b);
  }

  // timeline  { items:[{when, t, sub?}], hl?:[i] }   vertical timeline: date on the left, event on the right
  function timeline(s) {
    const items = s.items || [];
    const ww = Math.max(70, ...items.map((x) => tw(x.when, 12) + 16));
    const lx = ww + 14;
    let y = 10, b = '';
    const rows = items.map((it) => { const tl = wrap(it.t, 44), sl = it.sub ? wrap(it.sub, 56) : []; const h = Math.max(40, (tl.length + sl.length) * 16 + 14); return { it, tl, sl, h }; });
    const total = rows.reduce((a, r) => a + r.h, 0);
    b += `<line x1="${lx}" y1="${y}" x2="${lx}" y2="${y + total - 10}" class="dg-l"/>`;
    rows.forEach((r, i) => {
      const cy = y + 12;
      b += `<circle cx="${lx}" cy="${cy}" r="7" class="dg-node${has(s.hl, i) ? ' hl' : ''}"/>`;
      b += text(lx - 14, cy, r.it.when, 'dg-note', 'end');
      r.tl.forEach((ln, k) => { b += text(lx + 18, cy + k * 16, ln, 'dg-t dg-bt', 'start'); });
      r.sl.forEach((ln, k) => { b += text(lx + 18, cy + (r.tl.length + k) * 16, ln, 'dg-idx', 'start'); });
      y += r.h;
    });
    const maxText = Math.max(...rows.map((r) => Math.max(...r.tl.map((t) => tw(t, 13.5)), ...r.sl.map((t) => tw(t, 11.5)), 0)));
    return svg(lx + 24 + maxText + 10, y + 4, b);
  }

  // cycle  { items:['Initial consideration', ...], center?:'Loyalty loop', hl?:[i] }   boxes on a circle joined by clockwise arrows
  function cycle(s) {
    const items = s.items || [], n = items.length;
    const R = n > 5 ? 150 : 125, bw = 136, bh = 50;
    const W = 2 * R + bw + 20, H = 2 * R + bh + 20, cx = W / 2, cy = H / 2;
    const P = items.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a), a]; });
    let b = '';
    for (let i = 0; i < n; i++) {
      const a1 = P[i][2] + 0.42, a2 = P[(i + 1) % n][2] - 0.42 + (i === n - 1 ? 2 * Math.PI : 0);
      const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1), x2 = cx + R * Math.cos(a2), y2 = cy + R * Math.sin(a2);
      const large = a2 - a1 > Math.PI ? 1 : 0;
      b += `<path d="M${x1},${y1} A${R},${R} 0 ${large} 1 ${x2},${y2}" class="dg-l" marker-end="MARK"/>`;
    }
    if (s.center) b += tlines(cx, cy, wrap(s.center, 14), 'dg-lbl', 'middle', 16);
    items.forEach((it, i) => {
      const [x, y] = P[i];
      const lines = wrap(it, 15);
      const h = Math.max(bh, lines.length * 15 + 16);
      b += `<rect x="${x - bw / 2}" y="${y - h / 2}" width="${bw}" height="${h}" rx="10" class="dg-box ${has(s.hl, i) ? 'hl' : FILL[i % 3]}"/>`;
      b += tlines(x, y, lines, 'dg-t dg-bt', 'middle', 15);
    });
    return svg(W, H, b);
  }

  const RENDER = { array, list, stack, tree, graph, matrix, hash, kmap, bits, blocks, chip, circuit, plot, timing, fsm, funnel, hub, steps, bars, timeline, cycle };

  function render(spec) {
    if (!spec) return '';
    if (spec.type === 'row') {
      const parts = spec.items.map((it) => `<figure class="dg-item">${render1(it)}${it.caption ? `<figcaption>${esc(it.caption)}</figcaption>` : ''}</figure>`);
      return `<div class="dg-row">${parts.join(`<span class="dg-arrow">${esc(spec.arrow || '→')}</span>`)}</div>`;
    }
    return render1(spec);
  }
  function render1(spec) {
    if (spec.type === 'row') return render(spec);
    const f = RENDER[spec.type];
    if (!f) throw new Error('Unknown diagram type: ' + spec.type);
    return f(spec);
  }
  function figure(spec) {
    const cap = spec.type !== 'row' ? spec.caption : spec.caption;
    return `<figure class="dg">${render(spec)}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
  }

  const api = { render, figure, types: Object.keys(RENDER).concat('row') };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CRAM_DRAW = api;
})(typeof window !== 'undefined' ? window : globalThis);
