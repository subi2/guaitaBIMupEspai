/* ============================================================
   v0.84.0 — desar al mateix fitxer, fitxers recents i autodesat fiable
   Amb la File System Access API (Chrome, Edge) Ctrl+S escriu al fitxer obert, sense diàleg.
   On no existeix (Safari, Firefox, visors incrustats) es manté la descàrrega de sempre.
   ============================================================ */
const FS_OK = () => typeof window.showSaveFilePicker === 'function' && window.isSecureContext;
const FS_TYPES = [{ description: 'Model guaitaBIMup', accept: { 'application/json': ['.json'] } }];
/* ---------- magatzem local (IndexedDB) ---------- */
const IDB = { db: null, open() { return this.db || (this.db = new Promise((ok, ko) => { const r = indexedDB.open('guaitabimup', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); })); },
  async do(mode, fn) { const d = await this.open(); return new Promise((ok, ko) => { const t = d.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => ko(t.error); }); },
  get(k) { return this.do('readonly', s => s.get(k)); }, set(k, v) { return this.do('readwrite', s => s.put(v, k)); }, del(k) { return this.do('readwrite', s => s.delete(k)); } };
/* ---------- recents ---------- */
let RECENT = [];
async function recentLoad() { try { RECENT = (await IDB.get('recent')) || []; } catch (e) { RECENT = []; } buildMenus(); }
async function recentAdd(h) { const out = []; for (const r of RECENT) { let same = false; try { same = await r.h.isSameEntry(h); } catch (e) { /* */ } if (!same) out.push(r); } RECENT = [{ name: h.name, t: Date.now(), h }, ...out].slice(0, 8); try { await IDB.set('recent', RECENT); } catch (e) { /* */ } buildMenus(); }
async function recentOpen(r) { try { if ((await r.h.queryPermission({ mode: 'read' })) !== 'granted' && (await r.h.requestPermission({ mode: 'read' })) !== 'granted') return; await fsOpen(r.h); } catch (e) { toast('No s’ha pogut obrir «' + r.name + '». Potser s’ha mogut o esborrat.'); RECENT = RECENT.filter(x => x !== r); IDB.set('recent', RECENT).catch(() => { }); buildMenus(); } }
/* ---------- obrir ---------- */
function modelLoad(js, name) {
  const m = K.fromJSON(JSON.parse(js)); if ($('pubWin')) pubClose(); cancelTool(); S.model = m; S.ctx = []; clearSel(); S.undo = []; S.redo = []; S.undoL = []; S.level = m.levels.length ? m.levels[0].id : null; S.tabs = []; S.view = null; S.cam3d = null; S.fileName = name; S.dirty = false; S.fileHandle = null; S.fileT = null; S.viewClips = []; applyClips(); adoptStyle(); refreshAll(); fitView(); updFileInfo(); updUndoTitle();
}
function guardDirty(what, go) {
  if (!S.dirty) { go(); return; }
  $('dlgBox').innerHTML = '<h3>Hi ha canvis sense desar</h3><p>«' + esc(S.fileName) + '» té canvis sense desar. Què vols fer abans d’' + esc(what) + '?</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="gdX">Cancel·la</button><button class="btn" id="gdNo">Descarta els canvis</button><button class="btn acc" id="gdOk">Desa i continua</button></div>'; $('dlg').classList.add('show');
  $('gdX').onclick = () => $('dlg').classList.remove('show'); $('gdNo').onclick = () => { $('dlg').classList.remove('show'); go(); }; $('gdOk').onclick = async () => { $('dlg').classList.remove('show'); if (await saveFile()) go(); };
}
async function fsOpen(h) {
  const f = await h.getFile(); if (/\.skp$/i.test(f.name)) { skpOpen(f, false); return; } if (/\.ifc$/i.test(f.name)) { ifcImportDlg(f); return; }
  let js; try { js = await f.text(); JSON.parse(js); } catch (e) { toast('No s’ha pogut obrir: el fitxer no és un model de guaitaBIMup.'); return; }
  guardDirty('obrir-ne un altre', () => { try { modelLoad(js, f.name); S.fileHandle = h; S.fileT = f.lastModified; recentAdd(h); toast('Obert ' + f.name); } catch (e) { toast('No s’ha pogut obrir: ' + e.message); } });
}
openFile = async function () {
  if (!FS_OK()) { $('fileInput').click(); return; }
  try { const [h] = await showOpenFilePicker({ id: 'gbup', types: [{ description: 'Models (guaitaBIMup, SketchUp, IFC)', accept: { 'application/json': ['.json'], 'application/octet-stream': ['.skp', '.ifc'] } }] }); await fsOpen(h); } catch (e) { if (e.name !== 'AbortError') $('fileInput').click(); }
};
$('fileInput').accept = '.json,.skp,.ifc,application/json';
$('fileInput').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (/\.skp$/i.test(f.name)) { skpOpen(f, false); return; } if (/\.ifc$/i.test(f.name)) { ifcImportDlg(f); return; } f.text().then(js => guardDirty('obrir-ne un altre', () => { try { modelLoad(js, f.name); toast('Obert ' + f.name); } catch (err) { toast('No s’ha pogut obrir: ' + err.message); } })); };
/* ---------- desar ---------- */
function savedMark(name) { S.fileName = name; S.dirty = false; S.savedAt = Date.now(); updFileInfo(); }
async function fsWrite(h) { const w = await h.createWritable(); await w.write(jsonText()); await w.close(); const f = await h.getFile(); S.fileHandle = h; S.fileT = f.lastModified; savedMark(f.name); recentAdd(h); toast('Desat ' + f.name); return true; }
const askOver = name => new Promise(ok => { $('dlgBox').innerHTML = '<h3>El fitxer ha canviat</h3><p>«' + esc(name) + '» s’ha modificat des de fora (una altra finestra, un altre ordinador o la sincronització) després que l’obrissis. Si el deses aquí, aquells canvis es perdran.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="aoX">Cancel·la</button><button class="btn" id="aoY">Sobreescriu</button><button class="btn acc" id="aoN">Desa com a còpia…</button></div>'; $('dlg').classList.add('show'); const f = v => () => { $('dlg').classList.remove('show'); ok(v); }; $('aoX').onclick = f(null); $('aoY').onclick = f('over'); $('aoN').onclick = f('as'); });
let SAVING = false;
saveFile = async function (as) {
  if (SAVING) return false; if (!FS_OK()) return new Promise(ok => { outDlg('Desa el model (JSON guaitaBIMup)', baseName() + '.gbup.json', jsonText, 'application/json', n => { savedMark(n); toast('Desat ' + n); ok(true); }); const x = $('oX').onclick; $('oX').onclick = () => { x(); ok(false); }; });
  SAVING = true;
  try {
    let h = as === true ? null : S.fileHandle;
    if (h) {
      if ((await h.queryPermission({ mode: 'readwrite' })) !== 'granted' && (await h.requestPermission({ mode: 'readwrite' })) !== 'granted') { toast('Sense permís per escriure al fitxer. Fes servir «Desa com a…».'); return false; }
      let f = null; try { f = await h.getFile(); } catch (e) { h = null; } /* mogut o esborrat: es demana on desar */
      if (f && S.fileT && f.lastModified > S.fileT + 1) { const a = await askOver(f.name); if (!a) return false; if (a === 'as') h = null; }
    }
    if (!h) h = await showSaveFilePicker({ id: 'gbup', suggestedName: baseName() + '.gbup.json', types: FS_TYPES });
    return await fsWrite(h);
  } catch (e) {
    if (e.name === 'AbortError') return false;
    if (e.name === 'SecurityError' || e.name === 'NotAllowedError') { SAVING = false; outDlg('Desa el model (JSON guaitaBIMup)', baseName() + '.gbup.json', jsonText, 'application/json', n => { savedMark(n); toast('Desat ' + n); }); return false; }
    toast('No s’ha pogut desar: ' + e.message + '. El model continua obert.'); return false;
  } finally { SAVING = false; }
};
newDoc = function (ok) { const go = () => { if ($('pubWin')) pubClose(); cancelTool(); S.model = newModel(); S.ctx = []; clearSel(); S.undo = []; S.redo = []; S.undoL = []; S.level = S.model.levels[0].id; S.tabs = []; S.view = null; S.cam3d = null; S.fileName = 'sense-títol.gbup.json'; S.fileHandle = null; S.fileT = null; S.dirty = false; S.viewClips = []; applyClips(); adoptStyle(); refreshAll(); updUndoTitle(); }; if (ok === true) go(); else guardDirty('començar-ne un de nou', go); };
updFileInfo = (f0 => function () { f0(); const s = $('fileState'), b = $('btnSave'), t = S.savedAt && !S.dirty ? 'desat a les ' + new Date(S.savedAt).toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' }) : ''; if (!S.dirty) s.textContent = t; b.classList.toggle('dirty', !!S.dirty); b.title = S.fileName + (S.dirty ? ' · canvis sense desar' : t ? ' · ' + t : '') + ' (Ctrl+S)'; })(updFileInfo);
/* menú: Obre recent */
menuDefs = (f0 => function () { const D = f0(), F = D[0][1], i = F.findIndex(x => x.l === 'Obre…'); if (RECENT.length) F.splice(i + 1, 0, { l: 'Obre recent', sub: RECENT.map(r => ({ l: r.name + '  ·  ' + new Date(r.t).toLocaleDateString('ca-ES', { day: 'numeric', month: 'short' }), f: () => recentOpen(r) })) }); return D; })(menuDefs);
/* ---------- autodesat: si no hi cap a localStorage passa a IndexedDB ---------- */
sessSave = function (snap) {
  const k = SESS_P + SID, meta = { t: Date.now(), n: sessWeight(S.model) };
  try { localStorage.setItem(k, snap); sessTouch({ ...meta, idb: 0 }); return; } catch (e) { /* ple */ }
  try { localStorage.removeItem(k); } catch (e) { /* */ }
  IDB.set(k, snap).then(() => sessTouch({ ...meta, idb: 1 })).catch(() => { if (!S._asWarn) { S._asWarn = true; toast('L’autodesat no té prou espai en aquest navegador. Desa el fitxer sovint.'); } });
};
sessDrop = (f0 => function (id) { const r = sessIx()[id]; f0(id); if (r && r.idb) IDB.del(SESS_P + id).catch(() => { }); })(sessDrop);
sessPurge = function () { const o = sessIx(), lim = Date.now() - SESS_DAYS * 864e5; for (const [id, r] of Object.entries(o)) if (((r.t || r.alive || 0) < lim || !(r.idb || localStorage.getItem(SESS_P + id))) && id !== SID) sessDrop(id); };
sessOrphans = function () { const o = sessIx(), now = Date.now(); return Object.entries(o).filter(([id, r]) => id !== SID && r.t && now - (r.alive || 0) > 12000 && (r.idb || localStorage.getItem(SESS_P + id))).sort((a, b) => b[1].t - a[1].t); };
async function sessGet(id) { const r = sessIx()[id]; return r && r.idb ? IDB.get(SESS_P + id) : localStorage.getItem(SESS_P + id); }
setTimeout(() => { recentLoad(); /* recàrrega d'una sessió massa gran per a localStorage */ const r = sessIx()[SID]; if (r && r.idb && !/[?&]nou/.test(location.search) && !sessWeight(S.model)) sessGet(SID).then(js => { if (js && !sessWeight(S.model)) { sessLoad(js, r.name); S.dirty = true; updFileInfo(); fitView(); toast('S’ha recuperat la sessió.'); } }).catch(() => { }); }, 0);
/* arrossegar un IFC o un model sobre la finestra */
window.addEventListener('drop', e => { const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (!f || !/\.(ifc|json)$/i.test(f.name)) return; e.preventDefault(); e.stopImmediatePropagation(); if (/\.ifc$/i.test(f.name)) { ifcImportDlg(f); return; }
  const it = e.dataTransfer.items && e.dataTransfer.items[0], hp = it && it.getAsFileSystemHandle ? it.getAsFileSystemHandle() : Promise.resolve(null); hp.then(h => h && h.kind === 'file' ? fsOpen(h) : $('fileInput').onchange({ target: { files: [f], value: '' } })).catch(() => $('fileInput').onchange({ target: { files: [f], value: '' } })); }, true);
