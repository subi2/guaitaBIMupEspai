/* =====================================================================
   guaitaBIMup Espai v0.75 — interfície de flux del B-model i temes
   Selector de flux (Estructura · Envolvent · Espais · Construcció | Elements · Taller),
   barra contextual, fil del B-model i tema clar / fosc.
   ===================================================================== */
const FLOW = [
  { k: 'str', l: 'Estructura', hint: 'Parcel·la, normativa, nivells i eixos: la retícula que regula el projecte.', sec: ['str'] },
  { k: 'env', l: 'Envolvent', hint: 'Volum edificable per nivell: suma i resta cares, reculades i àtic.', sec: ['env'] },
  { k: 'sp', l: 'Espais', hint: 'Els espais del programa omplen l’envolvent; l’espai nou retalla els que trepitja.', sec: ['sp', 'prog', 'area'] },
  { k: 'con', l: 'Construcció', hint: 'Murs, forjats, pilars i cobertes que surten dels espais: tria on va el gruix de cada cara.', sec: ['con', 'eval'] },
  { k: 'free', l: 'Elements', hint: 'Les eines de modelat i BIM de sempre, per als elements singulars que el B-model no genera.', side: 1 },
  { k: 'tal', l: 'Taller', hint: 'Dades, vistes i plànols del model.', side: 1, act: 1 }
];
const FLOW_KEY = 'guaitabimup.flow';
S.flow = (() => { try { const v = localStorage.getItem(FLOW_KEY); return FLOW.some(f => f.k === v && !f.act) ? v : 'str'; } catch (e) { return 'str'; } })();
const flowDef = k => FLOW.find(f => f.k === k) || FLOW[0];

/* ---------- tema ---------- */
function themeResolved() { const t = OPT.theme || 'auto'; if (t !== 'auto') return t; try { return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; } catch (e) { return 'dark'; } }
function applyTheme() { document.documentElement.dataset.theme = themeResolved(); const b = $('themeBtn'); if (b) { const l = themeResolved() === 'light'; b.title = l ? 'Tema clar (clic: fosc)' : 'Tema fosc (clic: clar)'; b.setAttribute('aria-label', b.title); b.innerHTML = l ? FICO.sun : FICO.moon; } }
function toggleTheme() { OPT.theme = themeResolved() === 'light' ? 'dark' : 'light'; saveOpts(); if ($('pubWin')) pubDraw(); }
try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if ((OPT.theme || 'auto') === 'auto') applyTheme(); }); } catch (e) { /* */ }

/* ---------- icones de la capçalera (traç 1,6 sobre 24 × 24) ---------- */
const svgI = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
const FICO = {
  sun: svgI('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'),
  moon: svgI('M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z'),
  gear: svgI('M10.27 4.80L10.61 2.10 L13.39 2.10 L13.73 4.80A7.4 7.4 0 0 1 15.87 5.69L18.02 4.01 L19.99 5.98 L18.31 8.13A7.4 7.4 0 0 1 19.20 10.27L21.90 10.61 L21.90 13.39 L19.20 13.73A7.4 7.4 0 0 1 18.31 15.87L19.99 18.02 L18.02 19.99 L15.87 18.31A7.4 7.4 0 0 1 13.73 19.20L13.39 21.90 L10.61 21.90 L10.27 19.20A7.4 7.4 0 0 1 8.13 18.31L5.98 19.99 L4.01 18.02 L5.69 15.87A7.4 7.4 0 0 1 4.80 13.73L2.10 13.39 L2.10 10.61 L4.80 10.27A7.4 7.4 0 0 1 5.69 8.13L4.01 5.98 L5.98 4.01 L8.13 5.69A7.4 7.4 0 0 1 10.27 4.80 zM12 9.2a2.8 2.8 0 1 0 0.01 0z')
};
const MENU_ICO = {
  'Fitxer': 'M4 7h6l2 2h8v10H4z',
  'Edita': 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  'Visualitza': 'M2 12s4-7 10-7 10 7-4 7-10 7-10-7zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
  'Dibuixa': 'M4 20L20 4M4 20h5M4 20v-5',
  'Modifica': 'M12 20V8M7 13l5-5 5 5M5 4h14',
  'Mesura': 'M3 16l13-13 5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2',
  'Projecte': 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  'BIM': 'M4 6h16v12H4zM4 12h16M10 6v6M14 12v6',
  'Finestra': 'M3 5h18v14H3zM3 9h18M9 9v10',
  'Ajuda': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4M12 17h.01'
};
function menuIcon(name) { const d = MENU_ICO[name]; return d ? svgI(d) : esc(name); }

/* ---------- selector de flux ---------- */
function buildFlowSel() {
  const box = $('flowSel'); if (!box) return; box.innerHTML = '';
  FLOW.forEach((f, i) => {
    if (f.side && !FLOW[i - 1].side) box.appendChild(el('span', 'fsep'));
    const b = el('button', 'fs-' + f.k + (f.side ? ' side' : ''), (f.side ? '' : '<i></i>') + esc(f.l));
    b.dataset.flow = f.k; b.setAttribute('role', 'tab'); b.onclick = () => setFlow(f.k); box.appendChild(b);
  });
}
/* v0.80.1 · el Taller és un mode: mentre és obert, el seu botó és l'actiu; triar-ne un altre el tanca */
const tallerOpen = () => !!$('pubWin');
/* eines que sobreviuen al canvi de pas: les del pas i les neutres (selecció, navegació, mesura) */
const FLOW_NEUTRAL = ['select', 'orbit', 'pan', 'zoom', 'zoomwin', 'campos', 'camorb', 'camvp', 'camlook', 'tape', 'dim', 'protr', 'text', 'section'];
const FLOW_TOOLS = { str: ['level', 'grid', 'refplane'], env: ['rect', 'poly', 'line'], sp: ['rect', 'poly', 'line'], con: [] };
const flowToolOk = (k, t) => !FLOW_TOOLS[k] || FLOW_NEUTRAL.includes(t) || FLOW_TOOLS[k].includes(t);
function flowMarkSel() {
  const k = tallerOpen() ? 'tal' : flowDef(S.flow).k;
  document.querySelectorAll('#flowSel button').forEach(b => { const on = b.dataset.flow === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
}
function flowSelKey(e) { /* fletxes, Inici i Fi entre modes */
  const bs = [...$('flowSel').querySelectorAll('button')], i = bs.indexOf(document.activeElement), n = bs.length; if (i < 0) return;
  const j = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key]; if (j == null) return;
  e.preventDefault(); e.stopPropagation(); bs[j].focus(); setFlow(bs[j].dataset.flow);
}
function setFlow(k) {
  const f = flowDef(k);
  if (f.k === 'tal') { if (tallerOpen()) return; if (RD.open) radialClose(); GV.sp = 'dades'; pubOpen(); return; }
  if (tallerOpen()) pubClose(true);
  if (S.flow !== f.k && !flowToolOk(f.k, S.tool)) setTool('select');
  if (typeof radialClose === 'function' && RD.open) radialClose();
  if (S.flow !== f.k || FD.tab) FD.path = []; FD.tab = null;
  S.flow = f.k; try { localStorage.setItem(FLOW_KEY, f.k); } catch (e) { /* */ }
  if (f.sec) { /* el panell Projecte mostra el pas actiu */
    const col = tabColOf('prj'); if (LAY.act[col] !== 'prj') { LAY.act[col] = 'prj'; laySave(); }
    if (LAY.panels.bm && LAY.panels.bm.hidden) { LAY.panels.bm.hidden = false; laySave(); }
    renderTray();
    const s = document.querySelector('.bmsec[data-step="' + f.sec[0] + '"]'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  bmRender(); flowSync(); resize(); trayLayout();
}
/* les seccions del panell Projecte es marquen amb el pas actiu */
function flowMarkSecs(root) {
  const f = flowDef(S.flow); (root || document).querySelectorAll('.bmsec[data-step]').forEach(s => s.classList.toggle('focus', !!(f.sec && f.sec.includes(s.dataset.step))));
  if (root && root.querySelector('.bmsec') && !root.querySelector('.bm-scope')) { /* commutador: només el pas actiu / tots els passos */
    const t = el('div', 'bm-scope', '<span>' + (isStep(S.flow) && !S.bmAll ? 'Pas: ' + esc(f.l) : 'Tots els passos') + '</span>');
    const b = el('button', 'btn sm', isStep(S.flow) && !S.bmAll ? 'Mostra-ho tot' : 'Només el pas actiu'); b.id = 'bmScope';
    b.onclick = () => flowBmAll(!(S.bmAll)); if (!isStep(S.flow)) b.style.display = 'none'; t.appendChild(b); root.insertBefore(t, root.firstChild);
  }
}

/* ---------- fil del B-model ---------- */
function flowThreadData() {
  const bm = S.model && S.model.bm; if (!bm) return null;
  const L = bmLv(), ev = bmEvaluate(), lvl = codes => { const xs = ev.filter(x => codes ? codes.includes(x.code) : true); return xs.some(x => x.lvl === 'err') ? 'err' : xs.some(x => x.lvl === 'warn') ? 'warn' : 'ok'; };
  const envCodes = ['edif', 'ocup', 'amr'], nl = S.model.levels.filter(l => l.bm).length, ng = S.model.grids.filter(g => g.bm).length;
  let tot = 0; for (const l of BM.floorLevels(L)) tot += BM.mpArea(BM.envOf(bm, l.id));
  const spEv = ev.filter(x => !envCodes.includes(x.code)), nw = spEv.filter(x => x.lvl === 'warn' || x.lvl === 'err').length;
  const gen = bmGenGroups().length;
  return [
    { k: 'str', meta: nl ? nl + ' niv. · ' + ng + ' eixos' : (bm.site.pts ? 'parcel·la' : 'buit'), st: nl ? 'ok' : bm.site.pts ? 'warn' : 'none' },
    { k: 'env', meta: tot ? bmF(tot) + ' m²' : 'buit', st: tot ? lvl(envCodes) : 'none' },
    { k: 'sp', meta: bm.cells.length ? bm.cells.length + ' espais' + (nw ? ' · ' + nw + ' avisos' : '') : 'buit', st: bm.cells.length ? (spEv.some(x => x.lvl === 'err') ? 'err' : nw ? 'warn' : 'ok') : 'none' },
    { k: 'con', meta: gen ? gen + ' elements' : 'buit', st: gen ? 'ok' : 'none' }
  ];
}
function flowThread(TD) {
  const box = $('bmThread'); if (!box) return; const D = TD !== undefined ? TD : flowThreadData();
  box.style.display = D && S.show.bm !== false ? '' : 'none'; if (!D) return;
  box.innerHTML = D.map(d => '<button data-flow="' + d.k + '" class="ft-' + d.k + (d.k === S.flow ? ' on' : '') + '" title="Ves al pas ' + esc(flowDef(d.k).l) + '"><i></i>' + esc(flowDef(d.k).l) + '<em class="st-' + d.st + '">' + esc(d.meta) + '</em></button>').join('');
  box.querySelectorAll('button').forEach(b => b.onclick = () => setFlow(b.dataset.flow));
}

/* ---------- sincronització ---------- */
function flowSync() {
  const f = flowDef(S.flow);
  document.body.dataset.flow = f.k; document.body.classList.toggle('bm-all', !!S.bmAll);
  flowMarkSel();
  const t = $('flowTitle'), h = $('flowHint'); if (t) t.textContent = f.l; if (h) h.textContent = f.hint;
  const sec0 = document.querySelector('.bmsec'); if (sec0) { sec0.parentElement.querySelectorAll('.bm-scope').forEach(x => x.remove()); flowMarkSecs(sec0.parentElement); } else flowMarkSecs();
  const TD = flowThreadData(); flowThread(TD); flowDrawer(); flowStrip(); flowTree(TD);
}
function flowInit() {
  buildFlowSel(); $('flowSel').onkeydown = flowSelKey; applyTheme();
  $('themeBtn').onclick = toggleTheme;
  $('optBtn').innerHTML = FICO.gear + '<span>Opcions</span>'; $('optBtn').onclick = optsDlg;
  $('treeBtn').innerHTML = svgI('M5 4h5v4H5zM7.5 8v4H14M14 10h5v4h-5zM7.5 12v6H14M14 16h5v4h-5z') + '<span>Arbre del B-model</span>'; $('treeBtn').onclick = flowTreeToggle;
  flowSync();
}

/* =====================================================================
   v0.76 — calaix E2 (ordres per pas), tira d'eines del pas, arbre del B-model,
   panell Projecte limitat al pas i destacat de capes al visor
   ===================================================================== */
const FD = { open: false, path: [], tree: false, tab: null, focus: 0 };
try { FD.tree = localStorage.getItem('guaitabimup.tree') === '1'; S.bmAll = localStorage.getItem('guaitabimup.bmAll') === '1'; } catch (e) { /* */ }
const isStep = k => ['str', 'env', 'sp', 'con'].includes(k);
const findL = (items, l) => (items || []).find(x => x.l === l) || null;
const toolIt = n => ({ l: TOOLINFO[n][0], sc: keyOfTool(n), t: n, f: () => setTool(n), ck: () => S.tool === n });
/* arbre d'ordres de cada calaix (fins a 3 nivells), construït a partir dels menús existents */
function flowCmdTree() {
  const P = bmMenu(), M = menuDefs(), sub = l => (findL(P, l) || {}).sub || [], menu = l => ((M.find(m => m[0] === l) || [])[1]) || [];
  const clean = xs => xs.filter(x => !x.sep).map(x => x.sub ? { ...x, sub: clean(x.sub) } : x);
  return {
    str: clean([findL(P, 'Estructurador…'), findL(P, 'Parcel·la'), findL(P, 'Importa paràmetres urbanístics (JSON)…'), findL(P, 'Genera nivells i eixos'), { l: 'Referències', sub: ['level', 'grid', 'refplane'].map(toolIt) }].filter(Boolean)),
    env: clean([{ l: 'Dibuixa una cara', sub: ['rect', 'poly', 'line'].map(toolIt) }].concat(sub('Envolvent'))),
    sp: clean([{ l: 'Dibuixa', sub: ['rect', 'poly', 'line'].map(toolIt) }].concat(sub('Espais'), [{ l: 'Programa', sub: sub('Programa') }, findL(P, 'Quadre de superfícies…')].filter(Boolean))),
    con: clean(sub('Construcció').concat([{ l: 'Avaluació', sub: sub('Avaluació') }])),
    free: clean([{ l: 'Selecció', sub: ['select', 'eraser', 'paint'].map(toolIt) }, { l: 'Dibuixa', sub: menu('Dibuixa') }, { l: 'Modifica', sub: menu('Modifica') }, { l: 'Mesura', sub: menu('Mesura') }, { l: 'BIM', sub: menu('BIM') }]),
    tal: clean([{ l: 'Taller i plànols…', f: () => setFlow('tal') }, { l: 'Exporta IFC…', f: () => exportDlg('ifc') }, findL(P, 'Quadre de superfícies…'), { l: 'Panells', sub: Object.entries(panelDefs()).map(([k, d]) => ({ l: d[0], f: () => togglePanel(k), ck: () => !(LAY.panels[k] && LAY.panels[k].hidden) })) }].filter(Boolean))
  };
}
const FD_ARR = { dn: 'M6 9l6 6 6-6', up: 'M6 15l6-6 6 6', dbl: 'M6 7l5 5-5 5M13 7l5 5-5 5', back: 'M18 7l-5 5 5 5M11 7l-5 5 5 5', sep: 'M9 5l7 7-7 7', dot: 'M12 12h.01' };
const fdSvg = (d, w, sw) => '<svg viewBox="0 0 24 24" width="' + w + '" height="' + w + '" aria-hidden="true" style="stroke-width:' + sw + '"><path d="' + d + '"/></svg>';
function flowDrawer() {
  const box = $('flowDrawer'); if (!box) return; const T = flowCmdTree(), ti = FLOW.findIndex(f => f.k === (FD.tab || S.flow)), tab = FLOW[ti];
  let lvl = T[tab.k], names = [tab.l]; const okPath = [];
  for (const i of FD.path) { const it = lvl[i]; if (!it || !it.sub) break; okPath.push(i); names.push(it.l); lvl = it.sub; }
  FD.path = okPath;
  const tabB = (f, dir) => '<button class="fd-tab" data-tab="' + f.k + '" aria-expanded="false">' + fdSvg(FD_ARR[dir], 12, 2.4) + '<span><i class="ft-' + f.k + '"></i>' + esc(f.l) + '</span>' + fdSvg(FD_ARR[dir], 12, 2.4) + '</button>';
  let h = '';
  if (FD.open) h += FLOW.slice(0, ti).map(f => tabB(f, 'dn')).join('');
  h += '<button class="fd-head" id="fdHead" aria-expanded="' + FD.open + '" title="' + (FD.open ? 'Plega el calaix' : 'Desplega el calaix') + '">' + fdSvg(FD.open ? FD_ARR.up : FD_ARR.dn, 12, 2.4) + '<span class="fd-crumb"><span><i class="ft-' + tab.k + '"></i>' + names.map((n, i) => (i ? fdSvg(FD_ARR.sep, 11, 2.4) : '') + '<b>' + esc(n) + '</b>').join('') + '</span></span>' + fdSvg(FD.open ? FD_ARR.up : FD_ARR.dn, 12, 2.4) + '</button>';
  if (FD.open) {
    h += '<div class="fd-body" role="region" aria-label="' + esc(names.join(' › ')) + '">';
    if (FD.path.length) h += '<button class="fd-row fd-back" data-back="1">' + fdSvg(FD_ARR.back, 16, 2.2) + '<span>Torna a ' + esc(names[names.length - 2]) + '</span></button>';
    lvl.forEach((it, i) => { const ck = !!(it.ck && it.ck()), on = ck && !!it.t, dis = !it.f && !it.sub;
      h += '<button class="fd-row' + (on ? ' on' : '') + '" data-i="' + i + '"' + (dis ? ' aria-disabled="true"' : '') + (ck && !it.t ? ' aria-pressed="true"' : '') + ' title="' + esc(it.l) + '">' + (it.t ? ico(it.t) : fdSvg(it.sub ? 'M4 6h16M4 12h16M4 18h10' : FD_ARR.dot, 18, 2.4)) + '<span>' + esc(it.l) + '</span>' + (it.sub ? fdSvg(FD_ARR.dbl, 16, 2.2) : ck && !it.t ? fdSvg('M5 12l5 5L20 7', 15, 2.4) : '<em>' + esc(it.sc || '') + '</em>') + (on ? '<u></u>' : '') + '</button>'; });
    h += '</div>' + FLOW.slice(ti + 1).map(f => tabB(f, 'up')).join('');
  }
  const hadFocus = box.contains(document.activeElement), headFocus = document.activeElement && document.activeElement.id === 'fdHead';
  box.innerHTML = h; box.classList.toggle('open', FD.open); box.onkeydown = drawerKey;
  if (hadFocus) { const rows = box.querySelectorAll('.fd-row'); const t = headFocus || !rows.length ? $('fdHead') : rows[Math.min(FD.focus || 0, rows.length - 1)]; if (t) t.focus(); }
  $('fdHead').onclick = () => { FD.open = !FD.open; flowDrawer(); };
  box.querySelectorAll('.fd-tab').forEach(b => b.onclick = () => { FD.path = []; const k = b.dataset.tab; if (k === 'tal') { FD.tab = 'tal'; flowDrawer(); return; } setFlow(k); });
  box.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { FD.path.pop(); flowDrawer(); });
  box.querySelectorAll('.fd-row').forEach((b, n) => b.addEventListener('click', () => { FD.focus = n; }, true));
  box.querySelectorAll('.fd-row[data-i]').forEach(b => b.onclick = () => { const it = lvl[+b.dataset.i]; if (!it) return;
    if (it.sub) { FD.path.push(+b.dataset.i); FD.focus = 0; flowDrawer(); return; }
    if (!it.f) { toast(it.l + ': no disponible en aquesta vista'); return; }
    it.f(); setTimeout(flowDrawer, 0); });
}

/* ---------- tira d'eines del pas ---------- */
const FS_ICO = {
  struct: 'M4 6l8-3 8 3v12l-8 3-8-3zM4 6l8 3 8-3M12 9v12', gen: 'M12 3v6M12 15v6M3 12h6M15 12h6', site: 'M5 19l3-14 11 3-3 11z',
  add: 'M12 5v14M5 12h14', subt: 'M5 12h14', up: 'M12 19V5M6 11l6-6 6 6', cell: 'M4 4h16v16H4zM8 8h.01', split: 'M4 4h16v16H4zM12 4v16', join: 'M4 4h7v16H4zM13 4h7v16h-7',
  dbl: 'M6 20V4h12v16M6 12h12', walls: 'M4 6h16v12H4zM4 12h16', prog: 'M5 6h14M5 12h14M5 18h9', slab: 'M3 9h18v3H3zM3 15h18v3H3z', col: 'M8 4v16M16 4v16',
  thick: 'M9 4v16M15 4v16M9 12h6', roof: 'M3 13l9-8 9 8M6 11v8h12v-8', types: 'M4 5h16v4H4zM4 11h16v4H4zM4 17h10', free: 'M4 20L20 4M14 4h6v6'
};
function flowStripDefs() {
  const bm = S.model && S.model.bm, gen = k => !!(bm && bm.gen[k]);
  const A = (l, i, f, on) => ({ l, i, f, on }), Tl = n => ({ l: TOOLINFO[n][0], t: n, f: () => setTool(n), on: () => S.tool === n });
  return {
    str: [Tl('select'), A('Estructurador', 'struct', bmStructDlg), A('Parcel·la', 'site', bmSiteFromSel), A('Genera', 'gen', bmGenerateStructure), Tl('level'), Tl('grid')],
    env: [Tl('select'), Tl('rect'), Tl('poly'), A('+ cara', 'add', () => bmEnvOp('add')), A('− cara', 'subt', () => bmEnvOp('sub')), A('Copia amunt', 'up', bmEnvCopyUp)],
    sp: [Tl('select'), Tl('rect'), Tl('line'), A('Cara→espai', 'cell', () => bmCellFromSel()), A('Divideix', 'split', bmCellsSplitSel), A('Uneix', 'join', bmCellsMerge), A('Doble h.', 'dbl', bmCellDouble), A('Murs…', 'walls', () => bmCellWallsDlg()), A('Programa', 'prog', bmProgDlg)],
    con: [Tl('select'), A('Murs', 'walls', () => bmGenToggle('walls'), () => gen('walls')), A('Forjats', 'slab', () => bmGenToggle('slabs'), () => gen('slabs')), A('Pilars', 'col', () => bmGenToggle('cols'), () => gen('cols')), A('Tipus…', 'types', bmTypesDlg), A('Posició…', 'thick', bmFacePlaceDlg), A('Coberta…', 'roof', bmRoofFromCells)]
  }[S.flow] || [];
}
function flowStrip() {
  const box = $('flowStrip'); if (!box) return; const D = flowStripDefs();
  box.style.display = D.length ? '' : 'none'; if (!D.length) return;
  box.innerHTML = D.map((d, i) => '<button class="fsb' + (d.on && d.on() ? ' on' : '') + '" data-i="' + i + '" title="' + esc(d.l) + (d.t && keyOfTool(d.t) ? ' (' + keyOfTool(d.t) + ')' : '') + '">' + (d.t ? ico(d.t) : svgI(FS_ICO[d.i])) + '<span>' + esc(d.l) + '</span></button>').join('')
    + '<span class="fs-sep"></span><button class="fsb free" id="fsFree" title="Eines de modelat i BIM per als elements singulars">' + svgI(FS_ICO.free) + '<span>Elements</span></button>';
  box.querySelectorAll('.fsb[data-i]').forEach(b => b.onclick = () => { D[+b.dataset.i].f(); setTimeout(flowStrip, 0); });
  $('fsFree').onclick = () => setFlow('free');
}

/* ---------- arbre del B-model (opcional) ---------- */
function flowTreeToggle() { FD.tree = !FD.tree; try { localStorage.setItem('guaitabimup.tree', FD.tree ? '1' : '0'); } catch (e) { /* */ } flowTree(); }
function flowTree(TD) {
  const box = $('bmTree'), tb = $('treeBtn'); if (tb) { tb.setAttribute('aria-pressed', FD.tree ? 'true' : 'false'); tb.classList.toggle('on', FD.tree); }
  if (!box) return; const bm = S.model && S.model.bm; box.style.display = FD.tree && bm ? '' : 'none'; if (!FD.tree || !bm) return;
  const L = bmLv(), F = BM.floorLevels(L).slice().reverse(), D = (TD !== undefined ? TD : flowThreadData()) || [], meta = k => (D.find(d => d.k === k) || {}).meta || '';
  let singular = 0; for (const g of S.model.root.groups.values()) if (!(g.par && g.par.bmk)) singular++;
  const row = (cls, d, name, m, attrs) => '<button class="bt-row ' + cls + '" style="padding-left:' + (8 + d * 14) + 'px" ' + attrs + '><i></i><span>' + esc(name) + '</span><em>' + esc(m) + '</em></button>';
  let h = '<h4>Arquitectura del projecte</h4>';
  h += row('ft-str' + (S.flow === 'str' ? ' on' : ''), 0, 'Estructura', meta('str'), 'data-flow="str"');
  h += row('ft-env' + (S.flow === 'env' ? ' on' : ''), 0, 'Envolvent', meta('env'), 'data-flow="env"');
  h += row('ft-sp' + (S.flow === 'sp' ? ' on' : ''), 0, 'Espais', meta('sp'), 'data-flow="sp"');
  for (const l of F) { const cs = bm.cells.filter(c => c.lv === l.id); if (!cs.length) continue;
    h += row('ft-sp lv' + (l.id === S.level ? ' cur' : ''), 1, l.name, cs.length + '', 'data-lv="' + l.id + '"');
    cs.forEach(c => { h += row('ft-sp cel' + (S.bmSel.has(c.id) ? ' on' : ''), 2, c.name, bmF(Math.abs(BM.mpArea(BM.cellMP(c)))), 'data-cell="' + c.id + '"'); }); }
  h += row('ft-con' + (S.flow === 'con' ? ' on' : ''), 0, 'Construcció', meta('con'), 'data-flow="con"');
  h += row('ft-free' + (S.flow === 'free' ? ' on' : ''), 0, 'Elements', singular + '', 'data-flow="free"');
  box.innerHTML = h;
  box.querySelectorAll('[data-flow]').forEach(b => b.onclick = () => setFlow(b.dataset.flow));
  box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { setFlow('sp'); setLevel(+b.dataset.lv); });
  box.querySelectorAll('[data-cell]').forEach(b => b.onclick = e => { const id = +b.dataset.cell; if (S.flow !== 'sp') setFlow('sp'); if (e.ctrlKey || e.metaKey || e.shiftKey) { S.bmSel.has(id) ? S.bmSel.delete(id) : S.bmSel.add(id); } else bmEvalPick([id]); bmRender(); renderTray(); flowTree(); });
}

/* ---------- panell Projecte: només el pas actiu (o tots) ---------- */
function flowBmAll(v) { S.bmAll = v; try { localStorage.setItem('guaitabimup.bmAll', v ? '1' : '0'); } catch (e) { /* */ } document.body.classList.toggle('bm-all', v); renderTray(); }

/* =====================================================================
   v0.77 — menú radial contextual i teclat al calaix
   ===================================================================== */
const RAD_KEYS = { shiftr: 'Maj + clic dret', ctrlr: 'Ctrl + clic dret', altl: 'Alt + clic' };
const RD = { open: false, cx: 0, cy: 0, path: [], focus: [0, 0] };
/* la combinació configurada a Opcions obre el radial en lloc del menú contextual o de l'òrbita */
function radialWants(ev, btn) {
  if (!OPT.radial) return false; const k = OPT.radialKey || 'shiftr';
  return (k === 'shiftr' && btn === 2 && ev.shiftKey) || (k === 'ctrlr' && btn === 2 && ev.ctrlKey) || (k === 'altl' && btn === 0 && ev.altKey);
}
/* com a màxim 8 ordres per anell: la resta s'agrupa a «Més…» */
function radLimit(items) { const xs = items.filter(x => x && (x.f || x.sub)); return xs.length <= 8 ? xs : xs.slice(0, 7).concat([{ l: 'Més…', sub: radLimit(xs.slice(7)) }]); }
/* els interruptors de visualització («Mostra…») queden al calaix; el radial porta ordres */
const radCmds = xs => xs.filter(x => x && !/^Mostra /.test(x.l)).map(x => x.sub ? { ...x, sub: radLimit(radCmds(x.sub)) } : x);
function radialItems() { const T = flowCmdTree(); return radLimit(radCmds(T[S.flow] || T.free)); }
const RAD_SHORT = { 'Converteix la cara seleccionada en espai': 'Cara → espai', 'Divideix espais amb les línies seleccionades': 'Divideix', 'Uneix els espais seleccionats': 'Uneix', 'Doble alçada (activa/desactiva)': 'Doble alçada', 'Edita l’espai seleccionat…': 'Edita…', 'Murs de l’espai (posició del gruix)…': 'Murs…', 'Esborra els espais seleccionats': 'Esborra',
  'Afegeix la cara seleccionada (nivell de treball)': '+ cara', 'Resta la cara seleccionada (nivell de treball)': '− cara', 'Substitueix per la cara seleccionada': 'Substitueix', 'Buida el nivell de treball': 'Buida', 'Torna a l’envolvent automàtica': 'Automàtica', 'Copia als nivells superiors': 'Copia amunt', 'Importa volumetria (JSON / GeoJSON)…': 'Importa…',
  'Genera murs': 'Murs', 'Genera forjats': 'Forjats', 'Genera pilars als eixos': 'Pilars', 'Coberta sobre els espais seleccionats…': 'Coberta…', 'Tipus constructius per defecte…': 'Tipus…', 'Posició del mur respecte a l’espai…': 'Posició…', 'Gruix de la cara (murs seleccionats)…': 'Gruix…', 'Deixa oberta la cara (murs seleccionats)': 'Cara oberta', 'Voladís de la coberta seleccionada…': 'Voladís…', 'Murs fins a la coberta inclinada': 'Murs a coberta', 'Esborra les excepcions de cara': 'Sense excepcions',
  'Estructurador…': 'Estructurador', 'Importa paràmetres urbanístics (JSON)…': 'NN.UU. (JSON)…', 'Genera nivells i eixos': 'Genera', 'Des de la cara seleccionada': 'Des de cara', 'Importa GML del Cadastre…': 'GML Cadastre…', 'Quadre de superfícies…': 'Superfícies…', 'Importa programa de necessitats (CSV)…': 'Importa CSV…', 'Programa i graf de relacions…': 'Graf…',
  'Genera esbós d’espais (tots els nivells)': 'Esbós (tots)', 'Genera esbós al nivell de treball': 'Esbós (nivell)', 'Vincula espais pel nom': 'Pel nom', 'Ajusta els espais seleccionats als eixos': 'Ajusta selecció', 'Ajusta tots els espais als eixos': 'Ajusta tots', 'Mostra l’avaluació': 'Avaluació', 'Dibuixa una cara': 'Dibuixa', 'Taller i plànols…': 'Taller…' };
const radLabel = l => RAD_SHORT[l] || (l.length > 18 ? l.slice(0, 17).trim() + '…' : l);
/* el radi creix si l'anell és ple, perquè les píndoles no es trepitgin */
function radRadii(n1) { const r1 = n1 > 6 ? 135 : n1 > 4 ? 115 : 100; return [r1, r1 + 105, r1 + 195]; }
let RAD_R = [100, 200, 285]; const RAD_STEP = [0, 0.58, 0.34];
function radialOpen(mx, my) {
  RAD_R = radRadii(radialItems().length); const w = view.clientWidth, h = view.clientHeight, R = Math.min(RAD_R[2] + 50, w / 2 - 10, h / 2 - 10);
  Object.assign(RD, { open: true, cx: Math.min(Math.max(mx, R), w - R), cy: Math.min(Math.max(my, R), h - R), path: [], focus: [0, 0] });
  closeCtx(); radialRender(true);
}
document.addEventListener('pointerdown', e => { if (RD.open && !e.target.closest('#radial')) radialClose(); }, true);
window.addEventListener('resize', () => { if (RD.open) radialClose(); });
function radialClose() { RD.open = false; const b = $('radial'); if (b) { b.innerHTML = ''; b.style.display = 'none'; } try { canvas.focus(); } catch (e) { /* */ } }
function radialRings() { /* anells visibles: [{items, angles, parentAngle, names}] */
  const out = []; let list = radialItems(), pa = null, names = [flowDef(S.flow).l];
  for (let d = 0; d < 3 && list; d++) {
    const m = list.length, angs = list.map((_, j) => d === 0 ? -Math.PI / 2 + j * 2 * Math.PI / m : pa + (j - (m - 1) / 2) * RAD_STEP[d]);
    out.push({ items: list, angs, pa, names: names.slice() });
    if (d >= RD.path.length) break; const k = RD.path[d], it = list[k]; if (!it || !it.sub) break; pa = angs[k]; names.push(it.l); list = it.sub;
  }
  return out;
}
function radialRender(focusFirst) {
  const box = $('radial'); if (!box) return; if (!RD.open) { box.style.display = 'none'; return; }
  const rings = radialRings(), cx = RD.cx, cy = RD.cy, W = view.clientWidth, H = view.clientHeight; RD.rings = rings; let h = '';
  rings.forEach((rg, d) => { h += '<span class="rd-guide" style="left:' + (cx - RAD_R[d]) + 'px;top:' + (cy - RAD_R[d]) + 'px;width:' + 2 * RAD_R[d] + 'px;height:' + 2 * RAD_R[d] + 'px"></span>'; });
  rings.forEach((rg, d) => rg.items.forEach((it, j) => { const a = rg.angs[j], x = Math.min(Math.max(cx + Math.cos(a) * RAD_R[d], 82), W - 82), y = Math.min(Math.max(cy + Math.sin(a) * RAD_R[d], 24), H - 24); /* la píndola no surt del visor */
    const px = d === 0 ? cx : cx + Math.cos(rg.pa) * RAD_R[d - 1], py = d === 0 ? cy : cy + Math.sin(rg.pa) * RAD_R[d - 1], dx = x - px, dy = y - py, len = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
    h += '<span class="rd-ray" style="left:' + (px + Math.cos(an) * 24) + 'px;top:' + (py + Math.sin(an) * 24) + 'px;width:' + Math.max(0, len - 48) + 'px;transform:rotate(' + an + 'rad)"></span>';
    const sel = RD.path[d] === j, deep = it.sub && d === 2;
    h += '<button class="rd-it' + (sel ? ' sel' : '') + '" role="menuitem" data-d="' + d + '" data-j="' + j + '"' + (it.sub ? ' aria-haspopup="true" aria-expanded="' + sel + '"' : '') + (deep ? ' aria-disabled="true"' : '') + ' style="left:' + x + 'px;top:' + y + 'px" title="' + esc(it.l) + '">' + (it.t ? ico(it.t) : '') + '<span>' + esc(radLabel(it.l)) + '</span>' + (it.sub ? fdSvg(FD_ARR.sep, 12, 2.4) : '') + (sel ? '<u></u>' : '') + '</button>';
  }));
  h += '<button class="rd-c" id="rdC" aria-label="Tanca el menú radial" style="left:' + cx + 'px;top:' + cy + 'px">' + svgI('M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2v5M12 17v5M2 12h5M17 12h5') + '</button>';
  box.innerHTML = h; box.style.display = '';
  box.onpointerdown = e => { if (e.target === box) { e.preventDefault(); radialClose(); } };
  box.oncontextmenu = e => e.preventDefault();
  $('rdC').onclick = radialClose;
  box.querySelectorAll('.rd-it').forEach(b => b.onclick = () => radialPick(+b.dataset.d, +b.dataset.j));
  box.onkeydown = radialKey;
  const f = box.querySelector('.rd-it[data-d="' + RD.focus[0] + '"][data-j="' + RD.focus[1] + '"]') || (focusFirst && box.querySelector('.rd-it'));
  if (f) f.focus();
}
function radialPick(d, j) {
  const rg = (RD.rings || radialRings())[d]; if (!rg) return; const it = rg.items[j]; if (!it) return;
  if (it.sub) { if (d >= 2) { toast('«' + it.l + '»: obre-ho al calaix d’ordres'); return; }
    if (RD.path[d] === j && RD.path.length === d + 1) RD.path = RD.path.slice(0, d); else RD.path = RD.path.slice(0, d).concat([j]);
    RD.focus = RD.path.length > d ? [d + 1, 0] : [d, j]; radialRender(); return; }
  radialClose(); it.f(); toast('Ordre: ' + rg.names.concat([it.l]).join(' › ')); setTimeout(flowSync, 0);
}
function radialKey(e) {
  const k = e.key, a = document.activeElement, d = a && a.dataset && a.dataset.d != null ? +a.dataset.d : 0, j = a && a.dataset && a.dataset.j != null ? +a.dataset.j : 0, rg = radialRings()[d];
  e.stopPropagation();
  if (k === 'Escape') { e.preventDefault(); if (RD.path.length) { const p = RD.path.length - 1; RD.focus = [p, RD.path[p]]; RD.path = RD.path.slice(0, p); radialRender(); } else radialClose(); return; }
  if (!rg) return; const n = rg.items.length;
  if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); RD.focus = [d, (j + 1) % n]; radialRender(); }
  else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); RD.focus = [d, (j - 1 + n) % n]; radialRender(); }
  else if (k === 'Enter' || k === ' ') { e.preventDefault(); radialPick(d, j); }
}

/* ---------- teclat al calaix d'ordres ---------- */
function drawerKey(e) {
  const rows = [...$('flowDrawer').querySelectorAll('.fd-row')], a = document.activeElement, i = rows.indexOf(a), k = e.key;
  if (i < 0) { if (k !== 'Tab') e.stopPropagation(); if (k === 'Escape' && FD.open) { FD.open = false; flowDrawer(); $('fdHead').focus(); } return; }
  e.stopPropagation(); const go = n => { FD.focus = Math.max(0, Math.min(rows.length - 1, n)); rows[FD.focus].focus(); };
  if (k === 'ArrowDown') { e.preventDefault(); go(i + 1); }
  else if (k === 'ArrowUp') { e.preventDefault(); go(i - 1); }
  else if (k === 'Home') { e.preventDefault(); go(0); }
  else if (k === 'End') { e.preventDefault(); go(rows.length - 1); }
  else if (k === 'ArrowRight' || k === 'Enter') { if (k === 'ArrowRight' && !a.querySelector('svg:last-of-type path[d="' + FD_ARR.dbl + '"]')) return; e.preventDefault(); FD.focus = 0; a.click(); }
  else if (k === 'ArrowLeft' || k === 'Backspace') { e.preventDefault(); if (FD.path.length) { FD.path.pop(); FD.focus = 0; flowDrawer(); } }
  else if (k === 'Escape') { e.preventDefault(); FD.open = false; flowDrawer(); $('fdHead').focus(); }
}

/* =====================================================================
   v0.78 — les safates de la dreta són finestres flotants sobre el visor
   ===================================================================== */
function trayLayout() {
  const main = $('main'), vw = $('viewWrap'); if (!main || !vw) return;
  const mr = main.getBoundingClientRect(), base = Math.max(0, mr.right - vw.getBoundingClientRect().right) + 10;
  let r = base, used = 0; const T = ['tray3', 'tray2', 'tray'].map($).filter(t => t && t.childElementCount && getComputedStyle(t).display !== 'none');
  for (const t of T) { t.style.right = r + 'px'; r += t.offsetWidth + 8; used++; }
  const v = used ? r - (mr.right - vw.getBoundingClientRect().right) : 0, old = vw.style.getPropertyValue('--trayR');
  vw.style.setProperty('--trayR', v + 'px'); if (old !== v + 'px') { TRAY_SHIFT = v; updCam(); }
}
var TRAY_SHIFT = 0; /* var: updCam pot cridar abans que s'avaluï aquest fitxer */
function trayShift() { const o = $('camOv'); if (o && getComputedStyle(o).display !== 'none') return 0; return Math.min(TRAY_SHIFT || 0, (view.clientWidth || 1) * 0.6); }
window.addEventListener('resize', () => trayLayout());
