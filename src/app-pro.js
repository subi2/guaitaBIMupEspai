/* ============================================================
   v0.81.0 — edició professional: porta-retalls (també entre finestres),
   duplicar, entrada «longitud;angle», edició de diversos elements alhora,
   material dels elements paramètrics i amidaments.
   ============================================================ */
/* ---------- entrada polar: «5» o «5;45» (graus des de l'eix X) ---------- */
function polarTo(from, pk, txt) {
  const a = String(txt).split(/[;<]/), L = parseNum(a[0]); if (L == null || !(L > 0) || !from) return null;
  if (a.length > 1 && a[1].trim()) { const g = parseFloat(a[1].replace(',', '.')); if (!isFinite(g)) return null; const r = g * Math.PI / 180; return [from[0] + Math.cos(r) * L, from[1] + Math.sin(r) * L, from[2]]; }
  if (!pk) return null; const d = V.norm(V.sub(pk.p, from)); return V.len(d) < 0.5 ? null : V.add(from, V.mul(d, L));
}
const angTxt = (a, b) => { const g = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; return fmt(((g % 360) + 360) % 360).replace(/[.,]?0+$/, '') + '°'; };
TOOLS.wall.move = function (ev, mx, my) {
  const pk = pick(mx, my, { from: st.from, lock: LOCK }); st.pk = pk; clearPrev(); $('vcbLabel').textContent = st.from ? 'Longitud' : 'Gruix';
  if (!st.from) { showTip(mx, my, pk, 'gruix ' + fmt(OPT.wallT)); $('vcb').value = fmt(OPT.wallT); return; }
  const L = V.dist(st.from, pk.p), W = { par: { a: st.from, b: pk.p, t: OPT.wallT, just: OPT.wallJust } }, F = wframe(W);
  prevLine([st.from, pk.p], pk.axis != null ? AX_COL[pk.axis] : 0x1B1D21);
  if (F) { const P = (e, o) => [e[0] + F.n[0] * o, e[1] + F.n[1] * o, st.from[2]]; prevLine([P(st.from, F.lo), P(pk.p, F.lo), P(pk.p, F.hi), P(st.from, F.hi)], 0x86B300, true); }
  showTip(mx, my, pk, fmtM(L) + ' · ' + angTxt(st.from, pk.p)); $('vcb').value = fmt(L);
};
TOOLS.wall.vcb = function (txt) {
  const g = /^\s*(?:g\s*([\d.,]+\s*(?:mm|cm|m)?)|([\d.,]+\s*(?:mm|cm|m)?)\s*g)\s*$/i.exec(txt);
  if (g || !st.from) { const v = parseNum(g ? (g[1] || g[2]).replace(/\s/g, '') : txt); if (v == null || v <= 0.02 || v > 3) { toast('El gruix ha de ser entre 0,02 i 3 m.'); return; } OPT.wallT = v; saveOpts(); toast('Gruix del mur ' + fmt(v) + ' m'); return; }
  const p = polarTo(st.from, st.pk, txt); if (!p) { toast('Mou el cursor cap a la direcció del mur i escriu la longitud, o «longitud;angle».'); return; } this.seg(p);
};
TOOLS.wall.hintExtra = 'Clic a l’inici i al final · escriu la longitud o «longitud;angle» · «0,15g» canvia el gruix.';
TOOLS.line.vcb = function (txt) { const p = polarTo(st.from, st.pk, txt); if (p) this.seg(p); };
{ const v0 = TOOLS.slab.vcb; TOOLS.slab.vcb = function (txt) { /* amb el primer punt posat, «amplada;fondària» fa el rectangle */
    const a = txt.split(/[;x×]/).map(parseNum); if (!(st.p1 && !st.poly && a.length === 2)) return v0.call(this, txt);
    if (!(a[0] > 0 && a[1] > 0)) return; const q = st.pk ? st.pk.p : [st.p1[0] + 1, st.p1[1] + 1], s = i => q[i] < st.p1[i] ? -1 : 1, p1 = st.p1;
    makeSlab(p1, [p1[0] + s(0) * a[0], p1[1] + s(1) * a[1], p1[2]]); cancelTool(); };
  const m0 = TOOLS.slab.move; TOOLS.slab.move = function (ev, mx, my) { m0.call(this, ev, mx, my); if (!st.pk) st.pk = pick(mx, my); else st.pk = pick(mx, my); }; }

/* ---------- porta-retalls ---------- */
const CLIP_KEY = 'guaitabimup.clip'; let CLIP = null;
function clipBuild() {
  const { c, off } = ctxInfo(); if (!selCount()) return null;
  const groups = [...S.sel.groups].map(id => c.groups.get(id)).filter(Boolean), o = { f: 'guaitabimup-clip', v: 1, groups: groups.map(g => K.containerToJSON(g)), verts: [], edges: [], faces: [], levels: S.model.levels.map(l => ({ id: l.id, elev: l.elev, name: l.name })), mats: S.model.materials.map(m => ({ name: m.name, color: m.color })), tags: S.model.tags.map(t => ({ id: t.id, name: t.name, color: t.color })), comps: [] };
  const vm = new Map(), vi = id => { if (!vm.has(id)) { vm.set(id, o.verts.length); o.verts.push(K.P(c, id).slice()); } return vm.get(id); }, es = new Set(S.sel.edges);
  for (const id of S.sel.faces) { const f = c.faces.get(id); if (!f) continue; for (const l of [f.loop, ...f.holes]) for (let i = 0; i < l.length; i++) { const e = K.edgeBetween(c, l[i], l[(i + 1) % l.length]); if (e) es.add(e.id); } o.faces.push({ l: f.loop.map(vi), h: f.holes.map(h => h.map(vi)), n: f.n.slice(), m: f.mat }); }
  for (const id of es) { const e = c.edges.get(id); if (e) o.edges.push([vi(e.a), vi(e.b)]); }
  const cids = new Set(); (function w(l) { for (const g of l) { if (g.par && g.par.type === 'comp') cids.add(g.par.cid); w(g.groups || []); } })(o.groups);
  o.comps = compDefs().filter(d => cids.has(d.id)).map(d => JSON.parse(JSON.stringify(d)));
  /* punt base: l'eix o la posició del primer element paramètric; si no n'hi ha, la cantonada mínima */
  const bb = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }; for (const g of groups) K.bbox(g, g.t, bb); for (const p of o.verts) for (let i = 0; i < 3; i++) { bb.min[i] = Math.min(bb.min[i], p[i]); bb.max[i] = Math.max(bb.max[i], p[i]); }
  if (!isFinite(bb.min[0])) return null; const pg = groups.find(g => g.par && !(g.par.type === 'comp' && g.par.host != null)), q = pg && (pg.par.a || pg.par.p || (pg.par.pts && pg.par.pts[0]));
  o.base = [q ? q[0] : bb.min[0], q ? q[1] : bb.min[1], pg ? levelElev(S.model, pg.par.lv) - off[2] : bb.min[2]]; o.par = !!pg; o.n = groups.length + o.faces.length + (o.faces.length ? 0 : o.edges.length);
  /* una porta o finestra copiada sense el mur queda lliure on era */
  const ids = new Set(groups.map(g => g.id)); for (const g of o.groups) if (g.par && g.par.host != null && !ids.has(g.par.host)) { delete g.par.host; delete g.par.s; delete g.par.sill; delete g.par.flip; }
  return o;
}
function clipCopy(quiet) {
  const o = clipBuild(); if (!o) { if (!quiet) toast('Selecciona primer què vols copiar.'); return false; }
  CLIP = o; try { localStorage.setItem(CLIP_KEY, JSON.stringify(o)); } catch (e) { /* massa gran: només en aquesta finestra */ }
  if (!quiet) toast(o.n === 1 ? 'Copiat 1 element' : 'Copiats ' + o.n + ' elements'); return true;
}
function clipCut() { if (clipCopy(true)) { const n = CLIP.n; doDelete(); toast(n === 1 ? 'Retallat 1 element' : 'Retallats ' + n + ' elements'); } else toast('Selecciona primer què vols retallar.'); }
function clipGet() { try { const o = JSON.parse(localStorage.getItem(CLIP_KEY)); if (o && o.f === 'guaitabimup-clip') CLIP = o; } catch (e) { /* */ } return CLIP; }
/* insereix el contingut desplaçat d; retorna els grups nous */
function clipInsert(o, d) {
  const M = S.model, { c } = ctxInfo(), mm = new Map(), tm = new Map(), cm = new Map(), lm = new Map();
  const mat = i => { if (i == null || !o.mats[i]) return null; if (!mm.has(i)) { const s = o.mats[i]; let k = M.materials.findIndex(x => x.name === s.name && x.color === s.color); if (k < 0) { M.materials.push({ ...s }); k = M.materials.length - 1; } mm.set(i, k); } return mm.get(i); };
  const tag = i => { if (!i) return 0; if (!tm.has(i)) { const s = o.tags.find(t => t.id === i); let t = s && M.tags.find(x => x.name === s.name); if (s && !t) { t = { ...s, id: Math.max(0, ...M.tags.map(x => x.id)) + 1, visible: true }; M.tags.push(t); } tm.set(i, t ? t.id : 0); } return tm.get(i); };
  for (const def of o.comps) { const same = compDefs().find(x => x.name === def.name && x.kind === def.kind && x.v.length === def.v.length && x.size.join() === def.size.join()); if (same) cm.set(def.id, same.id); else { const n = JSON.parse(JSON.stringify(def)); n.id = M.nid++; n.f.forEach(f => { f.m = mat(f.m); }); compDefs().push(n); cm.set(def.id, n.id); } }
  const lev = id => { if (!lm.has(id)) { const s = o.levels.find(l => l.id === id), z = s ? s.elev : 0; const L = M.levels.slice().sort((a, b) => Math.abs(a.elev - z) - Math.abs(b.elev - z))[0]; lm.set(id, { id: L ? L.id : null, dz: L ? z - L.elev : 0 }); } return lm.get(id); };
  const fix = g => { for (const f of g.faces.values()) { f.mat = mat(f.mat); f.tag = tag(f.tag); } g.tag = tag(g.tag); if (g.level != null) g.level = lev(g.level).id;
    if (g.par) { const p = g.par; delete p.bmk; delete p._bm; delete p.jo; if (p.mat != null) p.mat = mat(p.mat); if (p.cid != null) p.cid = cm.get(p.cid); if (p.hl != null) p.hl = lev(p.hl).id; if (p.lv != null) { const L = lev(p.lv); p.lv = L.id; if (Math.abs(L.dz) > 1e-9) { const k = offKey(p); p[k] = +((p[k] || 0) + L.dz).toFixed(6); } } }
    for (const s of g.groups.values()) fix(s); };
  const idm = new Map(), out = [];
  for (const j of o.groups) { const g = K.containerFromJSON(M, j, true); fix(g); g.t = V.add(g.t, d); c.groups.set(g.id, g); idm.set(j.id, g.id); out.push(g); }
  for (const g of out) if (g.par && g.par.host != null) { g.par.host = idm.get(g.par.host); g.t = [0, 0, 0]; } /* la segueix el mur */
  for (const g of out) if (g.par && g.par.hr != null) g.par.hr = idm.get(g.par.hr) || (c.groups.has(g.par.hr) ? g.par.hr : null);
  const ids = o.verts.map(p => K.addVertexRaw(M, c, V.add(p, d)).id), E = new Set(), F = new Set();
  for (const [a, b] of o.edges) { const e = K.addEdgeRaw(M, c, ids[a], ids[b]); if (e) E.add(e.id); }
  for (const f of o.faces) { const x = K.addFaceRaw(M, c, f.l.map(i => ids[i]), f.h.map(h => h.map(i => ids[i])), mat(f.m), f.n.slice()); if (x) F.add(x.id); }
  clearSel(); out.forEach(g => S.sel.groups.add(g.id)); S.sel.faces = F; S.sel.edges = E; return out;
}
function clipPaste(o) { o = o || clipGet(); if (!o) { toast('El porta-retalls és buit.'); return; } S._paste = o; setTool('paste'); }
/* mateixa posició en planta, al nivell de treball (com «Alineat al nivell» de Revit) */
function clipPasteHere() { const o = clipGet(); if (!o) { toast('El porta-retalls és buit.'); return; } const { off } = ctxInfo(), dz = o.par ? workZ() - off[2] - o.base[2] : 0; pushUndo('enganxar'); clipInsert(o, [0, 0, dz]); refreshAll(); toast('Enganxat al mateix lloc' + (dz ? ', a ' + (S.model.levels.find(l => l.id === S.level) || {}).name : '') + '.'); }
function clipDup() { const o = clipBuild(); if (!o) { toast('Selecciona primer què vols duplicar.'); return; } clipPaste(o); }
TOOLS.paste = {
  onSet() { const o = S._paste; if (!o) return; const p = [], add = (g, t) => { const T = V.add(t, g.t || [0, 0, 0]), m = new Map(g.verts.map(v => [v[0], v])); for (const e of g.edges) { if (e[3]) continue; const a = m.get(e[1]), b = m.get(e[2]); if (a && b && p.length < 36000) p.push(a[1] + T[0], a[2] + T[1], a[3] + T[2], b[1] + T[0], b[2] + T[1], b[3] + T[2]); } for (const s of g.groups || []) add(s, T); };
    for (const g of o.groups) add(g, [0, 0, 0]); for (const [a, b] of o.edges) p.push(...o.verts[a], ...o.verts[b]); S._pasteP = new Float32Array(p); },
  delta(pk) { const o = S._paste, { off } = ctxInfo(), z = o.par ? workZ() : pk.p[2]; return [pk.p[0] - off[0] - o.base[0], pk.p[1] - off[1] - o.base[1], z - off[2] - o.base[2]]; },
  move(ev, mx, my) { const o = S._paste; if (!o) return; const pk = pick(mx, my); st.pk = pk; clearPrev(); const d = this.delta(pk), { off } = ctxInfo(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(S._pasteP, 3));
    const l = new THREE.LineSegments(g, matSelE); l.position.set(d[0] + off[0], d[1] + off[1], d[2] + off[2]); l.renderOrder = 9; gPrev.add(l); showTip(mx, my, pk, 'Clic per enganxar'); },
  down(ev, mx, my) { const o = S._paste; if (!o) return; const d = this.delta(pick(mx, my)), more = ev.shiftKey; pushUndo('enganxar'); clipInsert(o, d); if (!more) setTool('select'); refreshAll(); },
  hintExtra: 'Clic per situar la còpia · Maj+clic: en posa més · Esc cancel·la.',
};

/* ---------- amidaments ---------- */
function qtyOf(g) {
  const p = g.par, q = {}; const v = solidVolume(g); if (isFinite(v) && v > 1e-9) q.vol = Math.abs(v);
  if (!p) return q;
  if (p.type === 'wall') { const F = wframe(g); if (F) q.len = F.L; if (q.vol) q.area = q.vol / p.t; } else if (p.type === 'slab') { if (q.vol) q.area = q.vol / p.t; } else if (p.type === 'strip') { const F = wframe(g); if (F) q.len = F.L; }
  return q;
}
function qtySum(gs) { const s = { len: 0, area: 0, vol: 0 }; for (const g of gs) { const q = qtyOf(g); for (const k in q) s[k] += q[k]; } return s; }
function qtyRows(s) { const r = []; if (s.len) r.push(['Longitud', fmtM(s.len)]); if (s.area) r.push(['Superfície neta', fmt(s.area) + ' m²']); if (s.vol) r.push(['Volum', fmt(s.vol) + ' m³']); return r; }
function qtyBlock(b, gs) {
  const box = el('div'); box.id = 'qtyBox'; b.appendChild(box);
  const show = () => { const by = new Map(); for (const g of gs) { const k = g.par ? g.par.type : ''; if (!by.has(k)) by.set(k, []); by.get(k).push(g); } let h = ''; /* cada tipus per separat: no es barregen m² de mur i de forjat */
    for (const [k, l] of by) { const r = qtyRows(qtySum(l)); if (r.length) h += '<div class="row hd">Amidament' + (by.size > 1 ? ' · ' + l.length + ' ' + (k ? PAR_NAMES[k][l.length === 1 ? 0 : 1] : 'grups') : '') + '</div>' + kv(r); } box.innerHTML = h; };
  if (gs.length <= 60) show(); else { const x = el('button', 'btn sm', 'Calcula l’amidament de ' + gs.length + ' elements'); x.onclick = show; box.appendChild(x); }
}
/* material de l'element paramètric: es conserva en regenerar-lo */
function matSelect(gs, onDone) {
  const cur = new Set(gs.map(g => g.par.mat == null ? '' : String(g.par.mat))), one = cur.size === 1 ? [...cur][0] : null;
  const s = el('select', '', (one == null ? '<option value="*" selected>Diversos</option>' : '') + '<option value=""' + (one === '' ? ' selected' : '') + '>Per defecte</option>' + S.model.materials.map((m, i) => '<option value="' + i + '"' + (one === String(i) ? ' selected' : '') + '>' + esc(m.name) + '</option>').join(''));
  s.dataset.par = 'mat'; s.onchange = () => { if (s.value === '*') return; pushUndo('material'); for (const g of gs) setParMat(g, s.value === '' ? null : +s.value); refreshAll(); }; return s;
}
function setParMat(g, m) { if (m == null) delete g.par.mat; else g.par.mat = m; for (const f of g.faces.values()) f.mat = m; }
paintGroup = (p0 => function (g, mat) { if (g.par && g.par.type !== 'comp') setParMat(g, mat); else p0(g, mat); })(paintGroup);

/* ---------- edició de diversos elements ---------- */
const PAR_NAMES = { wall: ['mur', 'murs'], slab: ['forjat', 'forjats'], column: ['pilar', 'pilars'], pad: ['sabata aïllada', 'sabates aïllades'], strip: ['sabata correguda', 'sabates corregudes'], roof: ['coberta', 'cobertes'], stair: ['escala', 'escales'], comp: ['component', 'components'] };
const HM_OPTS = [['next', 'Fins al nivell de sobre'], ['lvl', 'Fins a un nivell'], ['fix', 'Alçada fixa']];
const MULTI = {
  wall: [['t', 'Gruix (m)', 0.03, 3], ['just', 'Justificació', [['c', 'Centre'], ['l', 'Esquerra'], ['r', 'Dreta']]], ['hm', 'Alçada', HM_OPTS], ['h', 'Alçada fixa (m)', 0.1, 100], ['bo', 'Desfasament de base (m)', -100, 100], ['to', 'Desfasament superior (m)', -100, 100]],
  slab: [['t', 'Gruix (m)', 0.03, 3], ['off', 'Desfasament (m)', -100, 100]],
  column: [['w', 'Amplada (m)', 0.05, 10], ['d', 'Fondària (m)', 0.05, 10], ['rot', 'Rotació (°)', -360, 360], ['hm', 'Alçada', HM_OPTS], ['h', 'Alçada fixa (m)', 0.1, 100], ['bo', 'Desfasament de base (m)', -100, 100], ['to', 'Desfasament superior (m)', -100, 100]],
  pad: [['w', 'Amplada (m)', 0.1, 20], ['d', 'Fondària (m)', 0.1, 20], ['t', 'Cantell (m)', 0.05, 5], ['off', 'Desfasament (m)', -100, 100]], strip: [['t', 'Amplada (m)', 0.1, 20], ['d', 'Cantell (m)', 0.05, 5], ['off', 'Desfasament (m)', -100, 100]], roof: [], stair: [], comp: [],
};
function multiPanel(b, gs) {
  const by = new Map(); for (const g of gs) { const k = g.par ? g.par.type : 'esbos'; if (!by.has(k)) by.set(k, []); by.get(k).push(g); }
  const hd = el('div', 'mp-hd', '<strong>' + gs.length + ' elements seleccionats</strong>'); b.appendChild(hd);
  if (by.size > 1) { const ch = el('div', 'mp-ch'); for (const [k, l] of by) { const x = el('button', 'btn sm', l.length + ' ' + (k === 'esbos' ? 'grups' : PAR_NAMES[k][l.length === 1 ? 0 : 1])); x.dataset.mpk = k; x.title = 'Deixa seleccionats només aquests'; x.onclick = () => { S.sel.groups = new Set(l.map(g => g.id)); refreshSel(); }; ch.appendChild(x); } b.appendChild(ch); }
  const row = (lab, n) => { const r = el('div', 'kv'); r.style.margin = '3px 0'; r.appendChild(el('span', '', esc(lab))); const w = el('span'); w.appendChild(n); r.appendChild(w); b.appendChild(r); };
  const comm = f => { const s = new Set(gs.map(f).map(v => v == null ? '' : String(v))); return s.size === 1 ? [...s][0] : null; };
  const sel = (lab, key, cur, opts, fn) => { const s = el('select', '', (cur == null ? '<option value="*" selected>Diversos</option>' : '') + opts.map(([v, l]) => '<option value="' + esc(v) + '"' + (cur === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>').join('')); s.dataset.mp = key; s.onchange = () => { if (s.value === '*') return; pushUndo('propietats'); fn(s.value); refreshAll(); }; row(lab, s); };
  sel('Classe IFC', 'ifc', comm(g => g.ifc), [['', '— Esbós (sense classe) —']].concat(IFC.map(r => [r[0], r[1] + ' · ' + r[0]])), v => setIfc(gs, v || null));
  sel('Nivell', 'level', comm(g => g.level), [['', '—']].concat(S.model.levels.map(l => [String(l.id), l.name])), v => { for (const g of gs) { g.level = v ? +v : null; if (g.par && v) g.par.lv = +v; } });
  sel('Etiqueta', 'tag', comm(g => g.tag || 0), S.model.tags.map(t => [String(t.id), t.name]), v => { for (const g of gs) g.tag = +v; });
  const pars = gs.filter(g => g.par && g.par.type !== 'comp'); if (pars.length === gs.length) row('Material', matSelect(gs));
  if (by.size === 1 && gs[0].par) { const ty = gs[0].par.type; if (MULTI[ty].length) b.appendChild(el('div', 'row hd', 'Paràmetres comuns'));
    if (ty === 'comp') libEdit(b, gs, row);
    for (const [k, lab, a, mx] of MULTI[ty]) { const cur = comm(g => g.par[k] == null ? (Array.isArray(a) ? a[0][0] : 0) : g.par[k]);
      if (Array.isArray(a)) { sel(lab, k, cur, a, v => { for (const g of gs) g.par[k] = v; }); continue; }
      const i = el('input'); i.type = 'number'; i.step = 0.01; i.style.width = '86px'; i.dataset.mp = k; if (cur == null) i.placeholder = 'Diversos'; else i.value = +(+cur).toFixed(4);
      i.onchange = () => { const v = parseFloat(i.value); if (!isFinite(v)) return; pushUndo('propietats'); for (const g of gs) g.par[k] = Math.min(mx, Math.max(a, v)); refreshAll(); }; row(lab, i); } }
  qtyBlock(b, gs);
}
