/* ============================================================
   v0.82.0 — biblioteca de portes i finestres paramètriques
   Cada model es dibuixa sol a partir de {type, w, h, hand}; la definició només entra al model quan
   es col·loca. Inclou símbol d'obertura en planta, previsualització sobre el mur i mides editables.
   ============================================================ */
const LIB = {
  batent: { kind: 'door', n: 'Porta batent', w: 0.8, h: 2.1, hand: 1 }, doble: { kind: 'door', n: 'Porta de dos fulls', w: 1.6, h: 2.1 }, vidriera: { kind: 'door', n: 'Porta vidriera', w: 0.9, h: 2.1, hand: 1 },
  corred: { kind: 'door', n: 'Porta corredissa', w: 0.9, h: 2.1 }, entrada: { kind: 'door', n: 'Porta d’entrada', w: 0.9, h: 2.1, hand: 1 }, garatge: { kind: 'door', n: 'Porta de garatge', w: 2.6, h: 2.2 },
  f1: { kind: 'window', n: 'Finestra d’un full', w: 0.7, h: 1.2, hand: 1 }, f2: { kind: 'window', n: 'Finestra de dos fulls', w: 1.2, h: 1.2 }, fcor: { kind: 'window', n: 'Finestra corredissa', w: 1.8, h: 1.2 },
  fixa: { kind: 'window', n: 'Vidre fix', w: 1.5, h: 1.2 }, tira: { kind: 'window', n: 'Finestra apaïsada', w: 2.4, h: 0.6, sill: 1.5 }, balco: { kind: 'window', n: 'Balconera', w: 1.6, h: 2.1, sill: 0 },
};
const libName = s => LIB[s.type].n + ' ' + Math.round(s.w * 100) + '×' + Math.round(s.h * 100) + (s.hand === 'd' ? ' (dreta)' : '');
const libSpec = (type, o) => { const L = LIB[type], s = { type, w: (o && o.w) || L.w, h: (o && o.h) || L.h }; if (L.hand) s.hand = (o && o.hand) || 'e'; return s; };
function libMat(name, color, add) { const M = S.model.materials; let i = M.findIndex(m => m.name === name); if (i < 0) { if (!add) return null; M.push({ name, color }); i = M.length - 1; } return i; }
function libBuild(s, add) {
  const L = LIB[s.type], v = [], e = [], f = [], r = x => +x.toFixed(5), W = s.w, H = s.h, door = L.kind === 'door';
  const wood = libMat('Fusta', '#C89B62', add), white = libMat('Blanc', '#F4F4F0', add), glass = libMat('Vidre', '#AFC6DA', add), dark = libMat('Gris fosc', '#5C6470', add);
  const box = (x0, x1, y0, y1, z0, z1, m) => { if (x1 - x0 < 1e-4 || z1 - z0 < 1e-4) return; if (s.hand === 'd') [x0, x1] = [W - x1, W - x0]; const b = v.length;
    for (const z of [z0, z1]) v.push([r(x0), r(y0), r(z)], [r(x1), r(y0), r(z)], [r(x1), r(y1), r(z)], [r(x0), r(y1), r(z)]);
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) e.push([b + i, b + j]);
    for (const [l, n] of [[[0, 3, 2, 1], [0, 0, -1]], [[4, 5, 6, 7], [0, 0, 1]], [[0, 1, 5, 4], [0, -1, 0]], [[1, 2, 6, 5], [1, 0, 0]], [[2, 3, 7, 6], [0, 1, 0]], [[3, 0, 4, 7], [-1, 0, 0]]]) f.push({ l: l.map(i => b + i), h: [], m, n }); };
  const D = 0.07, J = door ? 0.05 : 0.055, fm = door && s.type !== 'garatge' ? wood : white, low = door || L.sill === 0 ? 0 : J;
  box(0, J, -D / 2, D / 2, 0, H, fm); box(W - J, W, -D / 2, D / 2, 0, H, fm); box(J, W - J, -D / 2, D / 2, H - J, H, fm); if (!door) box(J, W - J, -D / 2, D / 2, 0, low || 0.03, fm);
  const z0 = door ? 0.005 : (low || 0.03), z1 = H - J, x0 = J, x1 = W - J, mid = W / 2;
  const slab = (a, b, y) => box(a, b, y - 0.02, y + 0.02, z0, z1, wood), sash = (a, b, y, st, sb) => { box(a, a + st, y - 0.022, y + 0.022, z0, z1, fm); box(b - st, b, y - 0.022, y + 0.022, z0, z1, fm); box(a + st, b - st, y - 0.022, y + 0.022, z0, z0 + sb, fm); box(a + st, b - st, y - 0.022, y + 0.022, z1 - st, z1, fm); box(a + st, b - st, y - 0.006, y + 0.006, z0 + sb, z1 - st, glass); };
  const knob = (x, y) => { box(x - 0.06, x + 0.06, y + 0.02, y + 0.05, 1.0, 1.02, dark); box(x - 0.06, x + 0.06, y - 0.05, y - 0.02, 1.0, 1.02, dark); }, g = 0.003;
  switch (s.type) {
    case 'batent': slab(x0 + g, x1 - g, 0); knob(x1 - 0.1, 0); break;
    case 'entrada': slab(x0 + g, x1 - g, 0); knob(x1 - 0.1, 0); for (const z of [0.25, 0.85, 1.45]) if (z + 0.45 < z1) box(x0 + 0.12, x1 - 0.12, 0.02, 0.032, z, z + 0.45, wood); break;
    case 'doble': slab(x0 + g, mid - g, 0); slab(mid + g, x1 - g, 0); knob(mid - 0.1, 0); knob(mid + 0.1, 0); break;
    case 'vidriera': sash(x0 + g, x1 - g, 0, 0.09, 0.2); knob(x1 - 0.08, 0.003); break;
    case 'corred': slab(x0, x1 - g, 0.045); box(x1 - 0.12, x1 - 0.09, 0.065, 0.075, 0.9, 1.1, dark); break;
    case 'garatge': { const n = Math.max(3, Math.round((z1 - z0) / 0.5)), h = (z1 - z0) / n; for (let i = 0; i < n; i++) box(x0 + g, x1 - g, -0.02, 0.02, z0 + i * h, z0 + (i + 1) * h - 0.008, white); break; }
    case 'f1': sash(x0, x1, 0, 0.06, 0.06); break;
    case 'f2': case 'balco': sash(x0, mid, 0, 0.06, s.type === 'balco' ? 0.12 : 0.06); sash(mid, x1, 0, 0.06, s.type === 'balco' ? 0.12 : 0.06); break;
    case 'fcor': sash(x0, mid + 0.03, -0.024, 0.05, 0.05); sash(mid - 0.03, x1, 0.024, 0.05, 0.05); break;
    case 'fixa': case 'tira': { const n = Math.max(1, Math.round((x1 - x0) / 1.6)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { box(x0 + i * w + (i ? 0.02 : 0), x0 + (i + 1) * w - (i < n - 1 ? 0.02 : 0), -0.006, 0.006, z0, z1, glass); if (i) box(x0 + i * w - 0.02, x0 + i * w + 0.02, -D / 2, D / 2, z0, z1, fm); } break; }
  }
  return { name: libName(s), kind: L.kind, ifc: null, ver: 1, frame: true, size: [r(W), D, r(H)], v, e, f, lib: s };
}
const LIB_TMP = new Map();
function libTmp(id) { if (!LIB_TMP.has(id)) { const [, type, w, h, hand] = id.split(':'); if (!LIB[type]) return null; const d = libBuild(libSpec(type, { w: +w, h: +h, hand }), false); d.id = id; LIB_TMP.set(id, d); } return LIB_TMP.get(id); }
const libId = s => ['lib', s.type, s.w, s.h, s.hand || ''].join(':');
compDef = (f0 => id => typeof id === 'string' && id.startsWith('lib:') ? libTmp(id) : f0(id))(compDef);
/* definició del model per a unes mides (la crea si no hi és). Es crida dins d'una operació amb undo */
function libReal(s) { const k = JSON.stringify(s); let d = compDefs().find(x => x.lib && JSON.stringify(x.lib) === k); if (!d) { d = libBuild(s, true); d.id = S.model.nid++; compDefs().push(d); } return d; }
/* treu les variants de biblioteca que ja no fa servir ningú */
function libPurge() { const M = S.model.meta; if (Array.isArray(M.comps)) M.comps = M.comps.filter(d => !d.lib || compCount(d.id)); }
function libSwap(gs, o) { pushUndo('mides'); for (const g of gs) { const d = compDef(g.par.cid); if (!d || !d.lib) continue; const s = libSpec(o.type || d.lib.type, { w: o.w || d.lib.w, h: o.h || d.lib.h, hand: o.hand || d.lib.hand }), n = libReal(s); if (n === d) continue;
    if (g.par.host != null) g.par.s += (d.size[0] - n.size[0]) / 2; if (o.type && LIB[o.type].sill != null) g.par.sill = LIB[o.type].sill; else if (o.type && LIB[d.lib.type].sill != null) g.par.sill = OPT.sillH; g.par.cid = n.id; if (g.name === d.name) g.name = n.name; } libPurge(); refreshAll(); }

/* ---------- posició sobre el mur, solapaments i previsualització ---------- */
function compHostPos(d, pt, W) {
  const F = wframe(W), z = parZ(S.model, W.par), H = z.top - z.base, w = d.size[0], a = W.par.a; let s = (pt[0] - a[0]) * F.d[0] + (pt[1] - a[1]) * F.d[1] - w / 2; const fits = w <= F.L + 1e-9 && d.size[2] <= H + 1e-9;
  s = Math.max(0, Math.min(F.L - w, s)); let sill = d.kind === 'door' ? 0 : d.lib && LIB[d.lib.type].sill != null ? LIB[d.lib.type].sill : OPT.sillH; if (sill + d.size[2] > H) sill = Math.max(0, H - d.size[2]);
  return { s: +s.toFixed(5), sill, F, base: z.base, fits };
}
function compClash(W, s, w, sill, h, skip) { const { c } = ctxInfo(), l = (W.par.openings || []).concat(compHoles(c, [...c.groups.values()].filter(g => g.par)).get(W.id) || []); return l.some(o => o.comp !== skip && o.s < s + w - 1e-4 && o.s + o.w > s + 1e-4 && o.sill < sill + h - 1e-4 && o.sill + o.h > sill + 1e-4); }
function compAim(d, mx, my) { const { c, off } = ctxInfo(), W = parAt(pickEntity(mx, my), c, 'wall'); if (!W || !wframe(W)) return null; const pk = pick(mx, my), q = V.sub(pk.p, off), P = compHostPos(d, q, W); P.W = W; P.off = off; P.clash = compClash(W, P.s, d.size[0], P.sill, d.size[2]);
  P.flip = (q[0] - W.par.a[0]) * P.F.n[0] + (q[1] - W.par.a[1]) * P.F.n[1] < (P.F.lo + P.F.hi) / 2; return P; }
function compPut(d, P) {
  if (!P.fits) { toast('«' + d.name + '» no hi cap: el mur fa ' + fmtM(P.F.L) + ' de llarg.'); return null; } if (compClash(P.W, P.s, d.size[0], P.sill, d.size[2])) { toast('Aquí ja hi ha una altra obertura.'); return null; }
  pushUndo(d.kind === 'door' ? 'porta' : 'finestra'); if (d.lib && typeof d.id === 'string') d = libReal(d.lib); const { c } = ctxInfo();
  const par = { type: 'comp', cid: d.id, host: P.W.id, s: P.s, sill: P.sill, flip: !!P.flip, cut: true, p: P.W.par.a.slice(), rot: 0, off: 0, lv: P.W.par.lv }, g = addPar(c, par, d.name, compIfc(d), par.lv); g.name = d.name; clearSel(); S.sel.groups.add(g.id); refreshAll(); return g;
}
{ const M0 = TOOLS.comp.move, D0 = TOOLS.comp.down;
  const move = function (ev, mx, my) {
    const d = compDef(S.compId); clearPrev(); if (!d || !compHostedKind(d)) return M0.call(this, ev, mx, my); const pk = pick(mx, my), P = compAim(d, mx, my); st.pk = pk; st.aim = P; $('vcbLabel').textContent = 'Distància';
    if (!P) { showTip(mx, my, pk, 'Assenyala un mur per posar «' + d.name + '»'); return; } const bad = P.clash || !P.fits, w = d.size[0], h = d.size[2], a = P.W.par.a, F = P.F, Q = (s, n, z) => [a[0] + F.d[0] * s + F.n[0] * n + P.off[0], a[1] + F.d[1] * s + F.n[1] * n + P.off[1], P.base + z + P.off[2]];
    for (const n of [F.lo, F.hi]) prevLine([Q(P.s, n, P.sill), Q(P.s + w, n, P.sill), Q(P.s + w, n, P.sill + h), Q(P.s, n, P.sill + h)], bad ? 0xE5484D : 0x86B300, true);
    const l = P.s, r = F.L - P.s - w, sd = P.flip ? F.lo : F.hi; if (l > 0.01) prevLine([Q(0, sd, P.sill), Q(P.s, sd, P.sill)], 0x00B8D4); if (r > 0.01) prevLine([Q(P.s + w, sd, P.sill), Q(F.L, sd, P.sill)], 0x00B8D4);
    if (d.kind === 'door' && d.lib) for (const g of libSwing(d.lib)) prevLine(g.map(q => { const X = P.flip ? w - q[0] : q[0], Y = P.flip ? -q[1] : q[1]; return Q(P.s + X, (F.lo + F.hi) / 2 + Y, 0.01); }), 0x86B300);
    $('vcb').value = fmt(Math.min(l, r)); showTip(mx, my, pk, !P.fits ? 'No hi cap' : P.clash ? 'Hi ha una altra obertura' : d.name + ' · ' + fmt(l) + ' | ' + fmt(r)); };
  const down = function (ev, mx, my) { const d = compDef(S.compId); if (!d || !compHostedKind(d)) return D0.call(this, ev, mx, my); const P = compAim(d, mx, my); if (!P) { toast('Les portes i finestres s’han de col·locar sobre un mur.'); return; } compPut(d, P); };
  /* distància escrita: des de l'extrem del mur més proper fins al brancal */
  const vcb = function (txt) { const d = compDef(S.compId), P = st.aim, v = parseNum(txt); if (!d || !P || v == null || v < 0) return; const w = d.size[0], right = P.F.L - P.s - w < P.s; if (v + w > P.F.L + 1e-6) { toast('No hi cap a aquesta distància.'); return; } P.s = +(right ? P.F.L - w - v : v).toFixed(5); compPut(d, P); };
  Object.assign(TOOLS.comp, { move, down, vcb });
  for (const [name, kind, key, def] of [['door', 'door', 'doors', 'batent'], ['win', 'window', 'wins', 'f2']]) TOOLS[name] = { ...TOOLS.comp, move, down, vcb, onSet() { const d = compDef(S.compId); if (!d || d.kind !== kind) { const f = compDefs().find(x => x.kind === kind && !x.lib); S.compId = f ? f.id : libId(libSpec(def)); } compReveal(key); }, hintExtra: 'Clic sobre un mur · la cara que assenyales és cap on obre · escriu la distància a l’extrem més proper.' };
}

/* ---------- símbol d'obertura en planta ---------- */
function libSwing(s) {
  const J = 0.05, arc = (hx, w, dir) => { const o = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; o.push([hx + dir * w * Math.cos(a), w * Math.sin(a)]); } return [[[hx, 0], [hx, w]], o]; };
  if (['batent', 'entrada', 'vidriera'].includes(s.type)) { const w = s.w - 2 * J; return s.hand === 'd' ? arc(s.w - J, w, -1) : arc(J, w, 1); }
  if (s.type === 'doble') { const w = s.w / 2 - J; return [...arc(J, w, 1), ...arc(s.w - J, w, -1)]; }
  return [];
}
function swingLines(lvId) {
  const out = [], l = S.model.levels.find(x => x.id === lvId); if (!l) return out; const top = l.elev + vrOf(l).cut;
  eachContainer(S.model.root, [0, 0, 0], (c, off) => { for (const g of c.groups.values()) { if (!g.par || g.par.type !== 'comp' || !tagVisible(g.tag) || (g.ifc && S.hiddenIfc.has(g.ifc))) continue; const d = compDef(g.par.cid); if (!d || !d.lib) continue; const sw = libSwing(d.lib); if (!sw.length) continue;
    const pl = compPlace(S.model, c, g); if (!pl) continue; const z = pl.T([0, 0, 0])[2]; if (z > top || z < l.elev - 0.6) continue; for (const q of sw) out.push(q.map(p => { const w = pl.T([p[0], p[1], 0.01]); return [w[0], w[1], w[2]]; })); } });
  return out;
}
const matSwing = new THREE.LineBasicMaterial({ color: 0x1B1D21, depthTest: false });
rebuildAnnot = (f0 => function () { f0(); if (!S.view || !String(S.view).startsWith('plan:')) return; for (const q of swingLines(+S.view.slice(5))) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(q.map(p => new THREE.Vector3(...p))), matSwing); l.renderOrder = 8; gAnnot.add(l); } })(rebuildAnnot);
/* plànols: símbols de porta i, si hi ha espais, nom i superfície */
function planExtras(key, pr) {
  const id = +key.split(':')[1], o = { lines: [], texts: [] }; if (!key.startsWith('plan:')) return o;
  for (const q of swingLines(id)) for (let i = 0; i + 1 < q.length; i++) { const a = pr(q[i]), b = pr(q[i + 1]); o.lines.push([a[0], a[1], b[0], b[1]]); }
  const bm = S.model.bm; if (bm && bm.cells && S.show.bmLabels !== false) for (const c of bm.cells) { if (c.lv !== id || !c.pts || c.pts.length < 3) continue; let A = 0, x = 0, y = 0; for (let i = 0; i < c.pts.length; i++) { const p = c.pts[i], q = c.pts[(i + 1) % c.pts.length], k = p[0] * q[1] - q[0] * p[1]; A += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; } if (Math.abs(A) < 1e-6) continue; const p = pr([x / (3 * A), y / (3 * A), 0]); o.texts.push([p[0], p[1], c.name, fmt(Math.abs(A / 2)) + ' m²']); }
  return o;
}

/* ---------- catàleg i panell ---------- */
function libCatalog(kind) {
  const own = compCatalogPanel(kind);
  return b => {
    const grid = el('div', 'lib-g'); b.appendChild(grid); const cur = compDef(S.compId), ty = cur && cur.kind === kind && cur.lib ? cur.lib.type : null;
    for (const [type, L] of Object.entries(LIB)) { if (L.kind !== kind) continue; const id = ty === type ? S.compId : libId(libSpec(type)), d = compDef(id), c = el('button', 'lib-c' + (ty === type ? ' on' : '')); c.dataset.lib = type; const im = el('img'); im.src = compThumb({ ...d, id: libId(d.lib) }); im.alt = ''; c.appendChild(im); c.appendChild(el('span', '', esc(L.n))); c.onclick = () => { S.compId = libId(libSpec(type)); setTool(kind === 'door' ? 'door' : 'win'); renderTray(); }; grid.appendChild(c); }
    if (ty) { const s = cur.lib, r = el('div', 'lib-m'), set = o => { S.compId = libId(libSpec(s.type, { ...s, ...o })); renderTray(); }; for (const [k, lab] of [['w', 'Amplada'], ['h', 'Alçada']]) { const l = el('label', '', lab + ' '), i = el('input'); i.type = 'number'; i.step = 0.05; i.min = 0.3; i.max = 8; i.value = s[k]; i.dataset.libdim = k; i.onchange = () => { const v = parseFloat(i.value); if (v >= 0.3 && v <= 8) set({ [k]: +v.toFixed(3) }); }; l.appendChild(i); r.appendChild(l); }
      if (s.hand) { const h = el('select', '', '<option value="e">Mà esquerra</option><option value="d">Mà dreta</option>'); h.value = s.hand; h.dataset.libdim = 'hand'; h.onchange = () => set({ hand: h.value }); r.appendChild(h); } b.appendChild(r); }
    if (compDefs().some(d => d.kind === kind && !d.lib)) { b.appendChild(el('div', 'row hd', 'Del model')); const keep = compDefs, all = keep(); compDefs = () => all.filter(d => !d.lib); try { own(b); } finally { compDefs = keep; } }
    else b.appendChild(el('div', 'empty', 'Per afegir-ne de pròpies: panell «Components», Importa SKP o Del grup seleccionat.'));
  };
}
{ const p0 = panelDefs; panelDefs = function () { const o = p0(); o.doors = ['Portes', libCatalog('door')]; o.wins = ['Finestres', libCatalog('window')]; return o; }; }
compPanel = (f0 => function (b, g, h) {
  const d = compDef(g.par.cid); if (d && d.lib) libEdit(b, [g], h.row); f0(b, g, h);
})(compPanel);
function libEdit(b, gs, row) {
  const ds = gs.map(g => compDef(g.par.cid)); if (!ds.every(d => d && d.lib && d.kind === ds[0].kind)) return; const one = k => { const s = new Set(ds.map(d => String(d.lib[k] || ''))); return s.size === 1 ? [...s][0] : null; };
  const m = el('select', '', (one('type') == null ? '<option value="*">Diversos</option>' : '') + Object.entries(LIB).filter(([, L]) => L.kind === ds[0].kind).map(([k, L]) => '<option value="' + k + '">' + esc(L.n) + '</option>').join('')); m.value = one('type') || '*'; m.dataset.lib = 'type'; m.onchange = () => { if (m.value !== '*') libSwap(gs, { type: m.value }); }; row('Model', m);
  for (const [k, lab] of [['w', 'Amplada (m)'], ['h', 'Alçada (m)']]) { const i = el('input'); i.type = 'number'; i.step = 0.05; i.style.width = '86px'; const v = one(k); if (v == null) i.placeholder = 'Diversos'; else i.value = v; i.dataset.lib = k; i.onchange = () => { const x = parseFloat(i.value); if (x >= 0.3 && x <= 8) libSwap(gs, { [k]: +x.toFixed(3) }); }; row(lab, i); }
  if (ds.every(d => LIB[d.lib.type].hand)) { const h = el('select', '', (one('hand') == null ? '<option value="*">Diversos</option>' : '') + '<option value="e">Esquerra</option><option value="d">Dreta</option>'); h.value = one('hand') || '*'; h.dataset.lib = 'hand'; h.onchange = () => { if (h.value !== '*') libSwap(gs, { hand: h.value }); }; row('Mà', h); }
}
