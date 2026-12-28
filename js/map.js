/* =====================================================================
   Dependency map drawing, shared by the planner (js/app.js) and the
   standalone page (dependency-map/). Returns SVG/HTML strings, no DOM.
   ===================================================================== */
(function () {
  const J = window.JEE, P = window.Planner;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SHORT = {
    p_rot: 'Rotational Motion', p_solids: 'Mech. Properties of Solids', p_fluids: 'Mech. Properties of Fluids',
    p_thermal: 'Thermal Properties', c_mole: 'Mole Concept', c_period: 'Periodicity', c_bond: 'Chemical Bonding',
    c_goc: 'GOC', c_purif: 'Purification & Characterisation', c_equil: 'Equilibrium', c_pblk: 'p-Block (13–14)',
    m_conic: 'Conic Sections', m_3d: 'Intro to 3D Geometry', m_prob: 'Probability (XI)', m_sets: 'Sets, Relations & Functions',
    epc: 'Electrostatic Potential', ald: 'Aldehydes, Ketones & Acids', prob12: 'Probability (XII)', pract: 'Practical Chemistry',
    dual: 'Dual Nature', halo: 'Haloalkanes & Haloarenes', alc: 'Alcohols, Phenols, Ethers', cd: 'Continuity & Differentiability',
  };
  const nm = (id) => SHORT[id] || (P.CH[id] || P.C12[id]).name;

  // Everything the selected chapter needs, and everything that needs it.
  function related(chs, sel) {
    const hl = new Set([sel]);
    const up = (id) => P.CH[id].pre.forEach((p) => { hl.add(p); up(p); });
    const down = (id) => { P.CH[id].unlocks.forEach((u) => { hl.add(u); down(u); }); P.CH[id].c12.forEach((x) => hl.add(x.id)); };
    if (P.CH[sel]) { up(sel); down(sel); }
    else chs.forEach((c) => { if (c.c12.some((x) => x.id === sel)) { hl.add(c.id); up(c.id); } });
    return hl;
  }

  // Splits a name over at most two lines of n characters.
  function wrap(name, n, lines) {
    const cut = (t) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);
    if (lines === 1 || name.length <= n) return [cut(name)];
    const words = name.split(' ');
    let a = words.shift();
    while (words.length && (a + ' ' + words[0]).length <= n) a += ' ' + words.shift();
    return words.length ? [cut(a), cut(words.join(' '))] : [cut(a)];
  }

  function svg({ subj, sel, width, stripe }) {
    const chs = J.CHAPTERS.filter((c) => c.subj === subj);
    const depth = {};
    const dep = (id) => depth[id] != null ? depth[id] : (depth[id] = P.CH[id].pre.length ? 1 + Math.max(...P.CH[id].pre.map(dep)) : 0);
    chs.forEach((c) => dep(c.id));
    const maxD = Math.max(...Object.values(depth));
    const levels = Array.from({ length: maxD + 2 }, () => []);
    P.orderIds(chs.map((c) => c.id)).forEach((id) => levels[depth[id]].push(id));
    levels[maxD + 1] = J.CLASS12.filter((x) => chs.some((c) => c.c12.some((d) => d.id === x.id))).map((x) => x.id);

    // Phones get two narrower, taller boxes per row so nothing scrolls sideways.
    const small = width < 446;
    const GX = small ? 10 : 14, PAD = small ? 12 : 20, GY = 22, LVL = 40;
    const W = small ? Math.floor((width - 2 * PAD - GX) / 2) : 196, H = small ? 62 : 46;
    const maxChars = small ? Math.floor((W - 20) / 6.4) : 27;
    const perRow = Math.max(2, Math.floor((width - 2 * PAD + GX) / (W + GX)));
    const pos = {}, labels = [];
    let y = 34;
    levels.forEach((lvl, li) => {
      if (li > 0) {
        const parents = (id) => li <= maxD ? P.CH[id].pre : chs.filter((c) => c.c12.some((d) => d.id === id)).map((c) => c.id);
        const bc = (id) => { const xs = parents(id).filter((p) => pos[p]).map((p) => pos[p].x); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0; };
        lvl.sort((a, b) => bc(a) - bc(b));
      }
      const isC12 = li === levels.length - 1;
      if (isC12) { y += 18; labels.push(`<line x1="${PAD}" x2="${width - PAD}" y1="${y - 26}" y2="${y - 26}" stroke="var(--line)" stroke-dasharray="3 5"/>`); }
      labels.push(`<text class="col-label" x="${PAD}" y="${y - 10}">${isC12 ? (small ? 'Class 12 chapters' : 'Class 12 chapters that depend on these') : li === 0 ? 'Class 11 · start here' : 'Class 11 · step ' + (li + 1)}</text>`);
      for (let r = 0; r < lvl.length; r += perRow) {
        const row = lvl.slice(r, r + perRow);
        const x0 = Math.max(PAD, (width - (row.length * (W + GX) - GX)) / 2);
        row.forEach((id, i) => (pos[id] = { x: x0 + i * (W + GX), y }));
        y += H + GY;
      }
      y += LVL - GY;
    });

    const hl = sel ? related(chs, sel) : null;
    const edges = [];
    chs.forEach((c) => { c.pre.forEach((p) => edges.push({ a: p, b: c.id, core: true })); c.c12.forEach((x) => edges.push({ a: c.id, b: x.id, core: x.core })); });
    const path = (a, b) => { const A = pos[a], B = pos[b]; const x1 = A.x + W / 2, y1 = A.y + H, x2 = B.x + W / 2, y2 = B.y, my = (y1 + y2) / 2; return `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`; };
    const nodes = Object.keys(pos).map((id) => {
      const isC11 = !!P.CH[id], p = pos[id];
      const sub = isC11 ? `${P.CH[id].tier}${small ? '' : ' weightage'} · ${P.CH[id].w.avg}%` : `Class 12 · ${P.C12[id].avg}%${P.C12[id].shared ? ' (unit)' : ''}`;
      const lines = wrap(nm(id), maxChars, small ? 2 : 1);
      const full = (P.CH[id] || P.C12[id]).name;
      return `<g class="node ${hl && !hl.has(id) ? 'dim' : ''} ${sel === id ? 'sel' : ''}" data-act="mapsel" data-id="${id}" transform="translate(${p.x},${p.y})" tabindex="0" role="button" aria-pressed="${sel === id}" aria-label="${esc(full)}, Class ${isC11 ? 11 : 12}">
        <rect width="${W}" height="${H}" rx="10" ${isC11 ? '' : 'style="fill:var(--surface-2)"'}/>
        <rect x="0" y="8" width="4" height="${H - 16}" rx="2" style="fill:${isC11 ? stripe(id) : 'var(--ink)'};stroke:none"/>
        ${lines.map((l, i) => `<text x="14" y="${19 + i * 15}" font-weight="600">${esc(l)}</text>`).join('')}<text x="14" y="${H - 11}" class="sub">${sub}</text></g>`;
    }).join('');
    const edgeSvg = edges.map((e) => `<path class="edge ${e.core ? 'core' : 'supp'} ${hl ? (hl.has(e.a) && hl.has(e.b) ? 'hl' : 'dim') : ''}" d="${path(e.a, e.b)}"/>`).join('');
    return `<svg width="${width}" height="${y}" viewBox="0 0 ${width} ${y}">${labels.join('')}${edgeSvg}${nodes}</svg>`;
  }

  function info(subj, sel) {
    if (!sel) return null;
    if (P.CH[sel]) return { title: esc(P.CH[sel].name), body: P.priorityReasons(P.CH[sel]).map(esc).join(' · ') };
    const needs = J.CHAPTERS.filter((c) => c.subj === subj).map((c) => [c, c.c12.find((x) => x.id === sel)]).filter((x) => x[1]);
    return { title: `${esc(P.C12[sel].name)} (Class 12)`, body: 'Needs: ' + needs.map(([c, d]) => `<b>${esc(nm(c.id))}</b> (${d.core ? 'core' : 'helps'}): ${esc(d.why)}`).join(' · ') };
  }

  window.DepMap = { nm, svg, info };
})();
