/* ============================================================
   v0.86.0 — dibuix directe del B-model: parcel·la, envolvent i espais amb dos clics (o contorn), sense
   passar per cares; targeta d'inici i model d'exemple.
   ============================================================ */
const AREA = {
  cell: { l: 'Espai', ico: 'cell', col: 0xC2189B, hint: 'Dos clics: rectangle · Maj+clic: contorn punt a punt · escriu «5;4» · Esc acaba.' },
  envadd: { l: 'Suma volum', ico: 'add', col: 0x9A8400, hint: 'Afegeix superfície a l’envolvent del nivell de treball. Dos clics o Maj+clic per al contorn · «10;8».' },
  envsub: { l: 'Resta volum', ico: 'subt', col: 0xB5533C, hint: 'Treu superfície de l’envolvent del nivell de treball. Dos clics o Maj+clic per al contorn · «3;2».' },
  site: { l: 'Parcel·la', ico: 'site', col: 0x0096A8, hint: 'Dibuixa la parcel·la: dos clics, Maj+clic per al contorn, o escriu «12;9».' },
};
/* punt sobre el pla de treball, amb enganxada a vèrtexs i costats d'espais, envolvent i parcel·la, eixos i quadrícula */
function areaPoint(mx, my, from) {
  const z = workZ(), r = mouseRay(mx, my), o = r.o || r.origin, d = r.d || r.direction, oz = o.z != null ? o.z : o[2], dz = d.z != null ? d.z : d[2]; if (Math.abs(dz) < 1e-6) return null; const t = (z - oz) / dz; if (t < 0 && CAM.proj === 'conic') return null;
  let p = [(o.x != null ? o.x : o[0]) + (d.x != null ? d.x : d[0]) * t, (o.y != null ? o.y : o[1]) + (d.y != null ? d.y : d[1]) * t, z]; const bm = S.model.bm, px = OPT.snapPx || 12, sd = q => { const s = toScreen([q[0], q[1], z]); return Math.hypot(s.x - mx, s.y - my); };
  const rings = []; for (const c of bm.cells) if (c.lv === S.level) rings.push(c.pts, ...(c.holes || [])); rings.push(...(BM.envOf(bm, S.level) || [])); if (bm.site.pts) rings.push(bm.site.pts); if (st.poly) rings.push(st.poly);
  let best = null, bd = px; for (const R of rings) for (const q of R) { const e = sd(q); if (e < bd) { bd = e; best = [q[0], q[1], z]; } } if (best) return { p: best, label: 'Vèrtex' };
  const G = S.model.grids.map(g => [g.a, g.b]); for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const u = [G[i][1][0] - G[i][0][0], G[i][1][1] - G[i][0][1]], v = [G[j][1][0] - G[j][0][0], G[j][1][1] - G[j][0][1]], c = u[0] * v[1] - u[1] * v[0]; if (Math.abs(c) < 1e-9) continue; const k = ((G[j][0][0] - G[i][0][0]) * v[1] - (G[j][0][1] - G[i][0][1]) * v[0]) / c, q = [G[i][0][0] + u[0] * k, G[i][0][1] + u[1] * k], e = sd(q); if (e < bd) { bd = e; best = [q[0], q[1], z]; } } if (best) return { p: best, label: 'Intersecció d’eixos' };
  const L = []; for (const R of rings) R.forEach((a, i) => L.push([a, R[(i + 1) % R.length], 'Costat'])); for (const [a, b] of G) L.push([a, b, 'Eix']); let lab = null; bd = px * 0.8;
  for (const [a, b, n] of L) { const vx = b[0] - a[0], vy = b[1] - a[1], q2 = vx * vx + vy * vy; if (q2 < 1e-9) continue; let k = ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / q2; if (n === 'Costat') k = Math.max(0, Math.min(1, k)); const q = [a[0] + vx * k, a[1] + vy * k], e = sd(q); if (e < bd) { bd = e; best = [q[0], q[1], z]; lab = n; } }
  if (best) { /* sobre un costat: arrodoneix la posició al llarg, si és ortogonal */ const s = OPT.snapStep || 0.5; if (OPT.snapGrid) for (const i of [0, 1]) { const q = best.slice(); q[i] = Math.round(q[i] / s) * s; if (Math.abs(q[i] - best[i]) > 1e-9 && L.some(([a, b, n]) => n === lab && Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) < 1e-6 * Math.hypot(b[0] - a[0], b[1] - a[1])) && sd(q) < px * 2) { best = q; break; } } return { p: best, label: lab }; }
  if (from) for (const i of [0, 1]) if (Math.abs(p[i] - from[i]) < 1e-9) p[i] = from[i];
  if (OPT.snapGrid) { const s = OPT.snapStep || 0.5, q = [Math.round(p[0] / s) * s, Math.round(p[1] / s) * s, z]; if (sd(q) < px * 1.5) return { p: q, label: 'Quadrícula' }; } return { p, label: '' };
}
function areaCommit(kind, pts) {
  const bm = bmEnsure(), A = Math.abs(BM.area(pts)); if (A < 0.05) return false;
  if (kind === 'site') { pushUndo('parcel·la'); bm.site.pts = BM.ccw(BM.cleanRing(pts)); bm.site.src = 'dibuix'; bm.site.front = bmLongestFront(bm.site.pts); bm.env = {}; refreshAll(); toast('Parcel·la de ' + bmArea(A) + '. Revisa els paràmetres a l’Estructurador i genera nivells i eixos.'); return true; }
  const l = bmActLv(); if (!l) { toast('Tria un nivell de planta (no la coberta) com a nivell de treball.'); return false; }
  if (kind === 'cell') { pushUndo('espai'); const c = BM.newCell(bm, { name: bmNextName(bm), lv: l.id, pts }); BM.cellAdd(bm, c, bmLv()); clearSel(); S.bmSel.add(c.id); refreshAll(); toast(c.name + ' · ' + bmArea(A) + ' a ' + l.name + '. Doble clic amb Selecciona per posar-hi nom i funció.'); return true; }
  pushUndo('envolvent'); const cur = BM.envOf(bm, l.id), mp = [BM.ccw(BM.cleanRing(pts))]; bm.envMan[l.id] = kind === 'envadd' ? BM.union(cur, mp) : BM.diff(cur, mp); refreshAll(); toast('Envolvent de ' + l.name + ': ' + bmArea(BM.mpArea(BM.envOf(bm, l.id)))); return true;
}
for (const [kind, D] of Object.entries(AREA)) {
  TOOLINFO[kind] = [D.l, '', D.hint];
  TOOLS[kind] = {
    rect(q) { const a = st.p1; return [[a[0], a[1]], [q[0], a[1]], [q[0], q[1]], [a[0], q[1]]]; },
    move(ev, mx, my) {
      const pk = areaPoint(mx, my, st.p1); clearPrev(); if (!pk) return; st.pk = pk; const z = workZ(), up = q => [q[0], q[1], z + 0.01];
      if (st.poly) { const q = st.poly.concat([pk.p]); prevLine(q.map(up), D.col, q.length > 2); const a = st.poly[st.poly.length - 1]; showTip(mx, my, pk, fmtM(Math.hypot(pk.p[0] - a[0], pk.p[1] - a[1])) + (q.length > 2 ? ' · ' + fmt(Math.abs(BM.area(q))) + ' m²' : '')); return; }
      if (!st.p1) { showTip(mx, my, pk, D.l); return; }
      const q = this.rect(pk.p), w = Math.abs(pk.p[0] - st.p1[0]), h = Math.abs(pk.p[1] - st.p1[1]); prevLine(q.map(up), D.col, true); showTip(mx, my, pk, fmt(w) + ' × ' + fmt(h) + ' · ' + fmt(w * h) + ' m²'); $('vcb').value = fmt(w) + ' ; ' + fmt(h);
    },
    down(ev, mx, my) {
      const pk = areaPoint(mx, my, st.p1); if (!pk) return; st.pk = pk; if (!st.p1) { st.p1 = pk.p; return; }
      if (st.poly || ev.shiftKey) { if (!st.poly) st.poly = [st.p1]; if (st.poly.length >= 3 && V.dist(pk.p, st.poly[0]) < 0.02) return this.end(st.poly); if (V.dist(pk.p, st.poly[st.poly.length - 1]) > 0.02) st.poly.push(pk.p); return; }
      if (Math.abs(pk.p[0] - st.p1[0]) < 0.02 || Math.abs(pk.p[1] - st.p1[1]) < 0.02) return; this.end(this.rect(pk.p));
    },
    end(pts) { cancelTool(); areaCommit(kind, pts.map(p => [p[0], p[1]])); if (kind === 'site') setTool('select'); },
    key(ev) { if (ev.key === 'Enter' && st.poly && st.poly.length >= 3) { this.end(st.poly); return true; } if (ev.key === 'Backspace' && st.poly) { st.poly.pop(); if (st.poly.length < 2) delete st.poly; return true; } return false; },
    vcb(txt) { const a = txt.split(/[;x×]/).map(parseNum); if (st.poly) { const p = polarTo(st.poly[st.poly.length - 1], st.pk, txt); if (p) st.poly.push(p); return; } if (!(a[0] > 0 && a[1] > 0)) { toast('Escriu «amplada;fondària», per exemple 5;4'); return; } if (!st.p1) { st.p1 = kind === 'site' ? [0, 0, workZ()] : null; if (!st.p1) { toast('Fes clic primer a la primera cantonada.'); return; } }
      const q = st.pk ? st.pk.p : [st.p1[0] + 1, st.p1[1] + 1], sx = q[0] < st.p1[0] ? -1 : 1, sy = q[1] < st.p1[1] ? -1 : 1; this.end(this.rect([st.p1[0] + sx * a[0], st.p1[1] + sy * a[1]])); },
    hintExtra: D.hint,
  };
}
Object.assign(FLOW_TOOLS, { str: [...FLOW_TOOLS.str, 'site'], env: [...FLOW_TOOLS.env, 'envadd', 'envsub'], sp: [...FLOW_TOOLS.sp, 'cell'] });
flowStripDefs = (f0 => function () {
  const D = f0(), A = k => ({ l: AREA[k].l, i: AREA[k].ico, f: () => setTool(k), on: () => S.tool === k }), rep = (l, ...n) => { const i = D.findIndex(d => d.l === l); if (i >= 0) D.splice(i, 1, ...n); };
  if (S.flow === 'str') rep('Parcel·la', A('site')); if (S.flow === 'env') { rep(TOOLINFO.rect[0], A('envadd'), A('envsub')); rep(TOOLINFO.poly[0]); } if (S.flow === 'sp') rep(TOOLINFO.rect[0], A('cell')); return D;
})(flowStripDefs);
flowCmdTree = (f0 => function () { const T = f0(), it = k => ({ l: k === 'cell' ? 'Espai nou' : k === 'site' ? 'Parcel·la nova' : AREA[k].l, f: () => setTool(k), ck: () => S.tool === k }); T.sp.unshift(it('cell')); T.env.unshift(it('envadd'), it('envsub')); T.str.splice(1, 0, it('site')); return T; })(flowCmdTree);

/* ---------- targeta d'inici ---------- */
let START_OFF = false;
function modelEmpty() { const m = S.model, b = m.bm; return !m.root.groups.size && !m.root.edges.size && !(b && (b.cells.length || b.site.pts)) && !m.grids.length && !(m.images || []).length && !S.undo.length; }
function startCard() {
  let c = $('startCard'); const show = !START_OFF && S.tool === 'select' && !tallerOpen() && modelEmpty(); if (!show) { if (c) c.remove(); return; } if (c) return;
  c = el('section', '', '<button class="sc-x" aria-label="Amaga aquesta targeta" title="Amaga">✕</button><h2>Per on vols començar?</h2>'); c.id = 'startCard'; c.setAttribute('aria-label', 'Inici');
  const B = [['cell', 'Pels espais', 'Dibuixa les habitacions; els murs i forjats en surten sols.', () => { setFlow('sp'); setTool('cell'); }], ['site', 'Per la parcel·la', 'Perímetre, normativa, nivells i eixos.', () => { setFlow('str'); setTool('site'); }], ['walls', 'Pels murs', 'Modela directament amb les eines BIM.', () => { setFlow('free'); setTool('wall'); }], ['types', 'Amb un exemple', 'Una casa de dues plantes per provar-ho.', sampleModel]];
  const g = el('div', 'sc-g'); for (const [i, t, d, f] of B) { const b = el('button', 'sc-b', svgI(FS_ICO[i]) + '<b>' + t + '</b><span>' + d + '</span>'); b.dataset.start = i; b.onclick = f; g.appendChild(b); } c.appendChild(g);
  const o = el('button', 'btn sm', 'Obre un fitxer…'); o.dataset.start = 'open'; o.onclick = () => openFile(); c.appendChild(o); c.querySelector('.sc-x').onclick = () => { START_OFF = true; startCard(); }; $('viewWrap').appendChild(c);
}
syncUI = (f0 => function () { f0(); startCard(); })(syncUI);
function sampleModel() {
  const bm = bmEnsure(), M = S.model; bm.site.pts = [[0, 0], [12, 0], [12, 16], [0, 16]]; bm.site.front = 0; Object.assign(bm.urb, { amr: 7, plantes: 2, ocup: 1, recF: 3, recP: 4, recL: 0 }); Object.assign(bm.str, { span: 5, h0: 3, h: 3 }); bmGenerateStructure(); S.undo = []; S.redo = []; S.undoL = [];
  const L = M.levels.slice().sort((a, b) => a.elev - b.elev), add = (l, name, x0, y0, x1, y1) => bm.cells.push(BM.newCell(bm, { name, lv: L[l].id, pts: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] }));
  add(0, 'Estar-menjador', 0, 3, 8, 8); add(0, 'Cuina', 8, 3, 12, 8); add(0, 'Rebedor i escala', 0, 8, 4, 12); add(0, 'Bany', 4, 8, 6.5, 12); add(0, 'Estudi', 6.5, 8, 12, 12);
  add(1, 'Dormitori 1', 0, 3, 5, 8); add(1, 'Dormitori 2', 5, 3, 9, 8); add(1, 'Bany', 9, 3, 12, 8); add(1, 'Distribuïdor', 0, 8, 6.5, 12); add(1, 'Dormitori 3', 6.5, 8, 12, 12);
  bm.gen.walls = true; bm.gen.slabs = true; S.level = L[0].id; refreshAll();
  const put = (t, l, x, y, o) => { const d = compDef(libId(libSpec(t, o))); for (const W of M.root.groups.values()) { const p = W.par; if (!p || p.type !== 'wall' || p.lv !== L[l].id) continue; const F = wframe(W), rx = x - p.a[0], ry = y - p.a[1], s = rx * F.d[0] + ry * F.d[1], n = rx * F.n[0] + ry * F.n[1]; if (s < 0 || s > F.L || Math.abs(n) > 0.35) continue; const P = compHostPos(d, [x, y], W); P.W = W; P.flip = false; if (P.fits && !compClash(W, P.s, d.size[0], P.sill, d.size[2])) compPut(d, P); return; } };
  put('entrada', 0, 0, 10); put('balco', 0, 3, 3, { w: 2.4 }); put('f2', 0, 6.4, 3); put('fcor', 0, 10, 3); put('f2', 0, 9, 12); put('f1', 0, 5.2, 12); put('batent', 0, 2, 8, { w: 0.9 }); put('batent', 0, 8, 6.5); put('batent', 0, 4, 9.2); put('batent', 0, 6.5, 11);
  put('f2', 1, 2.5, 3); put('f2', 1, 7, 3); put('f1', 1, 10.5, 3); put('f2', 1, 9, 12); put('f1', 1, 3, 12); put('batent', 1, 3.5, 8); put('batent', 1, 5.8, 8); put('batent', 1, 6.5, 9.5);
  clearSel(); S.undo = []; S.redo = []; S.undoL = []; S.fileName = 'exemple-casa.gbup.json'; S.dirty = false; if (FLOW.some(f => f.k === 'con')) setFlow('con'); refreshAll(); updUndoTitle(); updFileInfo(); fitView(); toast('Casa d’exemple: mou un espai o canvia l’alçada d’un nivell i mira com els murs s’hi adapten.');
}
