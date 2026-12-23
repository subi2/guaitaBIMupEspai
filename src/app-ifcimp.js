/* ============================================================
   guaitaBIMup v0.80 — importació IFC (Fitxer › Importa › IFC…)
   Motor: mòdul independent «guaitaBIMup-importaIFC.html» (BIMrocket, LGPL-3.0+; three.js, MIT), que es carrega
   només quan cal en un iframe ocult. Protocol postMessage v1:
     BIMup → mòdul: {t:'ifc-parse', buf, name}
     mòdul → BIMup: {t:'ready',proto,version} · {t:'progress',msg} · {t:'result',schema,products,meshes,elements,notes} · {t:'error',msg}
   Cada element IFC esdevé un grup de BIMup (malla, no paramètric) amb classe, nom, psets i etiqueta.
   ============================================================ */
const IFCIMP = { file: 'guaitaBIMup-importaIFC.html', blob: null, proto: 1, warnMB: 60 };
function ifcimpHex(c) { return String(c || '#CCCCCC').toUpperCase(); }
/* resultat del mòdul → grups del model actual (una sola entrada d'undo la fa qui crida) */
function ifcToModel(res, opt) {
  opt = opt || {}; const mats = S.model.materials, matOf = new Map(), tagOf = new Map(), out = [];
  const mid = col => { col = ifcimpHex(col); if (matOf.has(col)) return matOf.get(col); let k = mats.findIndex(m => String(m.color).toUpperCase() === col); if (k < 0) { mats.push({ name: 'IFC ' + col, color: col }); k = mats.length - 1; } matOf.set(col, k); return k; };
  const tag = (nm, color) => { if (!nm) return 0; if (tagOf.has(nm)) return tagOf.get(nm); let t = S.model.tags.find(x => x.name === nm); if (!t) { t = { id: Math.max(0, ...S.model.tags.map(x => x.id)) + 1, name: nm, color: color || '#8B939F', visible: true }; S.model.tags.push(t); } tagOf.set(nm, t.id); return t.id; };
  const known = new Map(IFC.map(r => [r[0], r])), baseCls = c => { if (!c) return null; const b = c.replace(/(StandardCase|ElementedCase)$/, ''); return known.has(c) ? c : known.has(b) ? b : null; };
  const used = new Map(), lvOf = opt.levels ? ifcLevels(res.storeys || []) : new Map(), cand = []; let nTri = 0, nCls = 0, skipped = 0;
  for (const e of res.elements) {
    const polys = [], seen = new Set();
    const cc = baseCls(e.cls), dc = cc && String(known.get(cc)[2]).toUpperCase(); /* el color per defecte de la classe no crea cap material */
    for (const m of e.meshes) { const p = m.pos, mi = ifcimpHex(m.color) === dc ? null : mid(m.color);
      for (let i = 0; i + 8 < p.length; i += 9) {
        const tri = [[p[i], p[i + 1], p[i + 2]], [p[i + 3], p[i + 4], p[i + 5]], [p[i + 6], p[i + 7], p[i + 8]]];
        if (V.len(V.cross(V.sub(tri[1], tri[0]), V.sub(tri[2], tri[0]))) < 1e-9) continue;
        const k = tri.map(q => q.map(x => Math.round(x * 1e4)).join(',')).sort().join('|'); if (seen.has(k)) continue; seen.add(k);
        polys.push(new BOOL.Poly(tri, mi)); } }
    if (!polys.length) { skipped++; continue; }
    const cls = baseCls(e.cls), tn = opt.tags === 'storey' ? (e.storey || 'Sense planta') : opt.tags === 'class' ? (e.cls || 'Sense classe') : null;
    let nm = e.n || e.cls || 'IFC'; const c = used.get(nm) || 0; used.set(nm, c + 1); if (c) nm += ' (' + (c + 1) + ')';
    const lv = lvOf.has(e.storey) ? lvOf.get(e.storey) : opt.level == null ? null : opt.level;
    const r = polysToGroup(polys, S.model.root, { ifc: null, level: lv, tag: tag(tn, cls ? known.get(cls)[2] : null) }, nm);
    r.g.ifc = cls; if (cls) nCls++;
    const ps = {}; for (const pn of Object.keys(e.props || {})) ps[pn] = Object.assign({}, e.props[pn]);
    ps['Importat IFC'] = Object.assign({ 'Classe original': e.cls || '', GlobalId: e.guid || '' }, e.storey ? { Planta: e.storey } : {}); r.g.psets = ps;
    S.model.root.groups.set(r.g.id, r.g); out.push(r.g); nTri += polys.length;
    if (opt.edit) { const par = ifcParOf(e, cls, lv == null ? S.level : lv); if (par) { { const f0 = r.g.faces.values().next().value; if (f0 && f0.mat != null) par.mat = f0.mat; } cand.push([r.g, par, ifcVol(e.meshes.map(m => m.pos))]); } } }
  const nPar = opt.edit ? ifcApplyPar(cand) : 0;
  { const byG = new Map(); for (const g of out) { const id = g.psets && g.psets['Importat IFC'].GlobalId; if (id) byG.set(id, g.id); } for (const g of out) if (g.par && g.par.openings) for (const o of g.par.openings) { if (o.by && byG.has(o.by)) o.fill = byG.get(o.by); delete o.by; } }
  if (!out.length) throw new Error('el fitxer no conté geometria visible');
  return { groups: out, tris: nTri, classified: nCls, skipped, editable: nPar };
}
/* ---------- v0.85 · malles IFC → murs, forjats i pilars paramètrics ---------- */
function ifcLevels(st) {
  const m = new Map(), M = S.model, buit = !M.root.groups.size && M.levels.length === 1 && !(M.bm && M.bm.cells.length); let first = true;
  for (const s of st) { const z = Math.round(s.elev * 1000) / 1000; let l = M.levels.find(x => Math.abs(x.elev - z) < 0.005); if (!l && buit && first) { l = M.levels[0]; l.elev = z; } if (!l) { l = { id: M.nid++, name: s.n, elev: z }; M.levels.push(l); } if (buit) l.name = s.n; first = false; m.set(s.n, l.id); }
  M.levels.sort((a, b) => a.elev - b.elev); return m;
}
function ifcVol(ps) { let v = 0; for (const p of ps) for (let i = 0; i + 8 < p.length; i += 9) v += p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7]) - p[i + 1] * (p[i + 3] * p[i + 8] - p[i + 5] * p[i + 6]) + p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6]); return Math.abs(v) / 6; }
/* prisma vertical? → {z0, z1, pts: punts únics de la planta, tris: cares superiors} */
function ifcPrism(ps, loose) { /* loose: el sòlid ja porta els buits fets; es miren només la base i el cim (el volum es comprova després) */
  let z0 = Infinity, z1 = -Infinity; for (const p of ps) for (let i = 2; i < p.length; i += 3) { if (p[i] < z0) z0 = p[i]; if (p[i] > z1) z1 = p[i]; } if (!(z1 - z0 > 1e-3)) return null;
  const top = [], m = new Map(), key = (x, y) => Math.round(x * 1000) + ',' + Math.round(y * 1000);
  for (const p of ps) for (let i = 0; i + 8 < p.length; i += 9) { let nt = 0; const q = []; for (let k = 0; k < 3; k++) { const x = p[i + 3 * k], y = p[i + 3 * k + 1], z = p[i + 3 * k + 2]; if (Math.abs(z - z1) < 2e-3) nt++; else if (Math.abs(z - z0) > 2e-3) { if (!loose) return null; nt = -9; break; } const kk = key(x, y); if (!m.has(kk)) m.set(kk, [x, y]); q.push(kk); } if (nt === 3) top.push(q); }
  return { z0, z1, pts: [...m.values()], top, at: m };
}
function ifcLoop(P) { const E = new Map(); for (const t of P.top) for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; if (a === b) continue; if (E.has(b + '|' + a)) E.delete(b + '|' + a); else E.set(a + '|' + b, [a, b]); }
  const nx = new Map(); for (const [a, b] of E.values()) { if (nx.has(a)) return null; nx.set(a, b); } if (nx.size < 3) return null; const s = nx.keys().next().value, o = []; let c = s; do { o.push(P.at.get(c)); c = nx.get(c); if (c == null || o.length > nx.size) return null; } while (c !== s); if (o.length !== nx.size) return null; /* més d'un contorn: té forats */
  return o.filter((q, i) => { const a = o[(i + o.length - 1) % o.length], b = o[(i + 1) % o.length]; return Math.abs((q[0] - a[0]) * (b[1] - q[1]) - (q[1] - a[1]) * (b[0] - q[0])) > 1e-6; }); }
function ifcParOf(e, cls, lv) {
  if (!['IfcWall', 'IfcSlab', 'IfcColumn'].includes(cls)) return null; const src = e.solid ? [e.solid] : e.meshes.map(m => m.pos); if (!src.length || (e.voids || []).some(v => !v.pos)) return null; const P = ifcPrism(src, (e.voids || []).length > 0); if (!P) return null;
  const loop = ifcLoop(P); if (!loop || loop.length < 3) return null; const E0 = levelElev(S.model, lv), r = x => +(+x).toFixed(4), H = P.z1 - P.z0, up = nextLevelAbove(S.model, E0), vert = up && Math.abs(up.elev - P.z1) < 2e-3 ? { hm: 'next', h: r(H) } : { hm: 'fix', h: r(H) }, zb = { hl: null, bo: r(P.z0 - E0), to: 0, lv };
  if (cls === 'IfcSlab') { if ((e.voids || []).length || H > 3) return null; return { type: 'slab', kind: 'floor', pts: loop.map(q => [r(q[0]), r(q[1])]), t: r(H), off: r(P.z1 - E0), face: 'top', lv }; }
  /* direcció principal: la del costat més llarg */
  let d = null, L = 0; loop.forEach((a, i) => { const b = loop[(i + 1) % loop.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > L) { L = l; d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; } }); const n = [-d[1], d[0]], s = q => q[0] * d[0] + q[1] * d[1], w = q => q[0] * n[0] + q[1] * n[1];
  if (cls === 'IfcColumn') {
    if ((e.voids || []).length) return null; if (loop.length === 4) { const S_ = loop.map(s), W_ = loop.map(w), a = Math.min(...S_), b = Math.max(...S_), c = Math.min(...W_), f = Math.max(...W_); const cs = (a + b) / 2, cw = (c + f) / 2; return { type: 'column', p: [r(cs * d[0] + cw * n[0]), r(cs * d[1] + cw * n[1])], w: r(b - a), d: r(f - c), shape: 'rect', rot: +(Math.atan2(d[1], d[0]) * 180 / Math.PI).toFixed(3), ...vert, ...zb }; }
    if (loop.length >= 12) { const c = [0, 1].map(k => (Math.min(...loop.map(q => q[k])) + Math.max(...loop.map(q => q[k]))) / 2), R = loop.map(q => Math.hypot(q[0] - c[0], q[1] - c[1])), R1 = Math.max(...R); if (R1 - Math.min(...R) < 0.02 * R1) return { type: 'column', p: c.map(r), w: r(2 * R1), d: r(2 * R1), shape: 'circ', rot: 0, ...vert, ...zb }; } return null; }
  const ws = loop.map(w), lo = Math.min(...ws), hi = Math.max(...ws), t = hi - lo; if (t < 0.02 || t > 3) return null; const A = loop.filter((q, i) => ws[i] - lo < 2e-3).map(s), B = loop.filter((q, i) => hi - ws[i] < 2e-3).map(s); if (A.length < 2 || B.length < 2) return null;
  const s0 = (Math.min(...A) + Math.min(...B)) / 2, s1 = (Math.max(...A) + Math.max(...B)) / 2, m = (lo + hi) / 2, pt = x => [r(x * d[0] + m * n[0]), r(x * d[1] + m * n[1])]; if (s1 - s0 < 0.02) return null; const op = [];
  for (const v of e.voids || []) { let a = Infinity, b = -Infinity, c = Infinity, f = -Infinity, g = Infinity, h = -Infinity; const p = v.pos; for (let i = 0; i < p.length; i += 3) { const q = [p[i], p[i + 1]], x = s(q), y = w(q), z = p[i + 2]; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); f = Math.max(f, y); g = Math.min(g, z); h = Math.max(h, z); }
    if (c > lo + 5e-3 || f < hi - 5e-3 || Math.abs(ifcVol([p]) - (b - a) * (f - c) * (h - g)) > 0.02 * (b - a) * (f - c) * (h - g)) return null; /* nínxol o buit no rectangular */ g = Math.max(g, P.z0); h = Math.min(h, P.z1); op.push({ s: r(a - s0), w: r(b - a), h: r(h - g), sill: r(g - P.z0), kind: '', by: v.by || '' }); }
  return { type: 'wall', a: pt(s0), b: pt(s1), t: r(t), just: 'c', ...vert, ...zb, openings: op };
}
/* aplica els paràmetres i en comprova el volum: si no coincideix amb l'IFC, l'element es queda com a malla */
function ifcApplyPar(cand) {
  const keep = new Map(); for (const [g, par] of cand) { keep.set(g, { verts: g.verts, edges: g.edges, faces: g.faces, level: g.level }); g.par = par; if (g.level == null) g.level = par.lv; } let live = cand;
  for (let k = 0; k < 4; k++) { regenPar(); const bad = live.filter(([g, , v]) => { const q = solidVolume(g); return !(Math.abs(Math.abs(q) - v) <= Math.max(0.002, v * 0.01)); }); if (!bad.length) break; for (const [g] of bad) { Object.assign(g, keep.get(g)); g.par = null; g.warn = null; } live = live.filter(x => !bad.includes(x)); }
  return live.length;
}
/* carrega el mòdul en un iframe ocult; fallback: l'usuari tria el fitxer del mòdul */
function ifcimpLoad(setMsg) {
  return new Promise((resolve, reject) => {
    const mk = src => { const f = el('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none'; f.setAttribute('aria-hidden', 'true'); f.src = src; document.body.appendChild(f); return f; };
    const attempt = (src, wait, onFail) => { const f = mk(src); let done = false;
      const h = ev => { if (ev.source !== f.contentWindow || !ev.data) return; if (ev.data.t === 'ready') { done = true; clearTimeout(tm); removeEventListener('message', h); if (ev.data.proto !== IFCIMP.proto) { f.remove(); reject(new Error('versió de protocol incompatible (' + ev.data.proto + ')')); } else resolve(f); } };
      addEventListener('message', h); const tm = setTimeout(() => { if (done) return; removeEventListener('message', h); f.remove(); onFail(); }, wait); };
    const ask = () => { setMsg('No trobo ' + IFCIMP.file + ' al costat de BIMup. Tria’l manualment.');
      const inp = el('input'); inp.type = 'file'; inp.accept = '.html'; inp.onchange = () => { const fl = inp.files[0]; if (!fl) return reject(new Error('importació cancel·lada'));
        if (IFCIMP.blob) URL.revokeObjectURL(IFCIMP.blob); IFCIMP.blob = URL.createObjectURL(fl); attempt(IFCIMP.blob, 15000, () => reject(new Error('el fitxer triat no és un mòdul importaIFC vàlid'))); }; inp.click(); };
    if (IFCIMP.blob) attempt(IFCIMP.blob, 15000, ask); else attempt(IFCIMP.file, 4000, ask);
  });
}
function ifcimpRun(frame, buf, name, onProg) {
  return new Promise((resolve, reject) => {
    const h = ev => { if (ev.source !== frame.contentWindow || !ev.data) return; const m = ev.data;
      if (m.t === 'progress') onProg(m.msg); else if (m.t === 'result') { removeEventListener('message', h); resolve(m); } else if (m.t === 'error') { removeEventListener('message', h); reject(new Error(m.msg)); } };
    addEventListener('message', h); frame.contentWindow.postMessage({ t: 'ifc-parse', buf, name }, '*', [buf]);
  });
}
function ifcImportDlg(file) {
  const mb = file.size / 1048576;
  $('dlgBox').innerHTML = '<h3>Importa IFC · ' + esc(file.name) + '</h3><div class="kv" style="margin-bottom:10px"><span>Mida</span><span>' + mb.toFixed(1) + ' MB</span><span>Etiquetes per</span><select id="iTag"><option value="class">Classe IFC</option><option value="storey">Planta</option><option value="none">Cap</option></select><span>Elements editables</span><label><input type="checkbox" id="iEd" checked> Murs, forjats i pilars com a elements de BIMup</label><span>Nivells</span><label><input type="checkbox" id="iLv" checked> Crea les plantes de l’IFC</label></div>' +
    '<p class="dim" style="font-size:12px">Els elements s’afegeixen al projecte actual amb classe IFC, nom i propietats. Els murs, forjats i pilars rectes es converteixen en editables només si el volum coincideix amb el de l’IFC; la resta entra com a malla. La geometria conserva les coordenades del fitxer (Z amunt).' + (mb > IFCIMP.warnMB ? ' <b>Fitxer gran: l’anàlisi pot trigar i consumir molta memòria.</b>' : '') + '</p>' +
    '<div id="iSt" class="dim" style="font-size:12px;min-height:16px;margin-bottom:8px"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="iX">Cancel·la</button><button class="btn acc" id="iGo">Importa</button></div>';
  $('dlg').classList.add('show'); let busy = false; const st = m => { const e = $('iSt'); if (e) e.textContent = m; };
  $('iX').onclick = () => { if (!busy) $('dlg').classList.remove('show'); };
  $('iGo').onclick = async () => {
    if (busy) return; busy = true; $('iGo').disabled = true; let frame = null;
    try {
      st('Llegint el fitxer…'); const buf = await file.arrayBuffer(); st('Carregant el mòdul d’importació…'); frame = await ifcimpLoad(st); st('Analitzant l’IFC…');
      const res = await ifcimpRun(frame, buf, file.name, st); frame.remove(); frame = null; st('Creant els objectes (' + res.elements.length + ')…'); await new Promise(r => setTimeout(r, 20));
      pushUndo('Importa IFC'); let r; try { r = ifcToModel(res, { tags: $('iTag').value, level: S.level, edit: $('iEd').checked, levels: $('iLv').checked }); } catch (e) { undo(); throw e; }
      clearSel(); r.groups.forEach(g => S.sel.groups.add(g.id)); refreshAll(); refreshSel(); markDirty(); fitView ? fitView() : 0;
      $('dlg').classList.remove('show');
      toast('Importat ' + file.name + ' (' + (res.schema || 'IFC') + '): ' + r.groups.length + ' elements, ' + r.editable + ' editables, ' + r.classified + ' amb classe BIM' + (r.skipped ? ', ' + r.skipped + ' sense geometria' : '') + (res.notes && res.notes.length ? '. ' + res.notes.join('; ') : '') + '.');
    } catch (e) { if (frame) frame.remove(); busy = false; $('iGo').disabled = false; st('No s’ha pogut importar: ' + e.message); }
  };
}
function ifcImportPick() { const f = el('input'); f.type = 'file'; f.accept = '.ifc'; f.onchange = () => { if (f.files[0]) ifcImportDlg(f.files[0]); }; f.click(); }
