// SPDX-License-Identifier: AGPL-3.0-only
// guaitaBIMup · importaIFC — adaptador entre BIMup i el carregador IFC de BIMrocket (postMessage).
(function () {
  'use strict';
  const PROTO = 1, VERSION = '__VER__';
  const REPR_RE = /^IFC(MAPPEDITEM|REPRESENTATIONMAP|.*REPRESENTATION|.*SOLID|.*BREP|BOOLEAN.*|PLANE|.*FACESET|.*SHELL|GEOMETRICSET|BLOCK|CSG.*|POLYLINE|.*CURVE|CIRCLE|SURFACE.*|AXIS\d.*|CARTESIAN.*|PROFILEDEF|.*PROFILEDEF)$/;
  const SPATIAL = /^IFC(PROJECT|SITE|BUILDING|BUILDINGSTOREY|SPACE|OPENINGELEMENT)$/;
  const $ = id => document.getElementById(id), log = m => { const e = $('log'); if (e) e.textContent = m; };
  const post = (m, tr) => { try { parent.postMessage(m, '*', tr || []); } catch (e) { } };
  function psets(ud) {
    const out = {};
    for (const k of Object.keys(ud)) {
      const m = /^IFC_Pset_(.+)$/.exec(k); if (!m || !ud[k] || typeof ud[k] !== 'object') continue;
      const o = {}; for (const p of Object.keys(ud[k])) { if (/_metadata$/.test(p)) continue; const v = ud[k][p]; if (v == null || typeof v === 'object') continue; o[p] = v; }
      if (Object.keys(o).length) out[m[1]] = o;
    }
    return out;
  }
  /* v0.85 · dades per refer elements editables: sòlid sense buits, forma de cada buit i cotes de les plantes */
  function flat(o, transfer) {
    const g = o.geometry, P = g.attributes.position, ix = g.index, M = o.matrixWorld.elements, n = ix ? ix.count : P.count, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const k = ix ? ix.getX(i) : i, x = P.getX(k), y = P.getY(k), z = P.getZ(k); pos[3 * i] = M[0] * x + M[4] * y + M[8] * z + M[12]; pos[3 * i + 1] = M[1] * x + M[5] * y + M[9] * z + M[13]; pos[3 * i + 2] = M[2] * x + M[6] * y + M[10] * z + M[14]; }
    transfer.push(pos.buffer); return pos;
  }
  const clsOf = o => o.userData && o.userData.IFC && o.userData.IFC.ifcClassName ? String(o.userData.IFC.ifcClassName) : '';
  function meshIn(o, skip) { let r = null; (function w(x) { if (r || (x !== o && skip(x))) return; if (x.isMesh && x.geometry && x.geometry.attributes.position) { r = x; return; } for (const c of x.children) w(c); })(o); return r; }
  function solidData(o, el, transfer) {
    let uv = null; const op = []; (function w(x) { for (const c of x.children) { const k = clsOf(c).toUpperCase(); if (k === 'IFCOPENINGELEMENT') op.push(c); else if (c.name === 'Unvoided') uv = uv || c; else if (!k || REPR_RE.test(k)) w(c); } })(o);
    if (uv) { const m = meshIn(uv, () => false); if (m) el.solid = flat(m, transfer); }
    el.voids = []; for (const v of op) { const m = meshIn(v, x => { const k = clsOf(x).toUpperCase(); return !!k && !REPR_RE.test(k); }); let fill = '', by = ''; v.traverse(x => { const k = clsOf(x); if (!fill && x !== v && k && !REPR_RE.test(k.toUpperCase())) { fill = k.replace(/StandardCase$/, ''); by = x.userData.IFC.GlobalId || ''; } }); el.voids.push({ pos: m ? flat(m, transfer) : null, fill, by }); }
  }
  function parse(buf, name) {
    const text = new TextDecoder('utf-8').decode(new Uint8Array(buf));
    const loader = new BIMrocketIFC.IFCSTEPLoader(), real = console, nop = () => { };
    let model; globalThis.console = Object.assign({}, real, { info: nop, log: nop, warn: nop });
    try { model = loader.parse(text); } finally { globalThis.console = real; }
    model.updateMatrixWorld(true);
    const typesNode = model.getObjectByName(BIMrocketIFC.IFC.TypesName), els = [], transfer = [], notes = [];
    let nMesh = 0, nSolt = 0; const storeys = [];
    const walk = (o, cur, storey) => {
      if (o === typesNode || o.visible === false) return;
      const ud = o.userData || {}, vis = ud.visibility; if (vis && (vis.hidden || vis.ghost)) return;
      const ifc = ud.IFC, cls = ifc && ifc.ifcClassName ? String(ifc.ifcClassName) : null, up = cls ? cls.toUpperCase() : '';
      if (cls && /^IFCBUILDINGSTOREY$/.test(up)) { storey = o.name || storey; storeys.push({ n: storey, elev: o.matrixWorld.elements[14] }); }
      if (cls && !REPR_RE.test(up) && !SPATIAL.test(up)) {
        cur = { n: o.name || ifc.Name || cls, cls, guid: ifc.GlobalId || '', storey: storey || '', props: psets(ud), meshes: [] }; els.push(cur); if (/^IFC(WALL|SLAB|COLUMN)/.test(up)) solidData(o, cur, transfer);
      }
      if (o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.position) {
        if (!cur) { cur = { n: 'Geometria solta', cls: '', guid: '', storey: storey || '', props: {}, meshes: [] }; els.push(cur); nSolt++; }
        const g = o.geometry, P = g.attributes.position, ix = g.index, M = o.matrixWorld.elements, n = ix ? ix.count : P.count, pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          const k = ix ? ix.getX(i) : i, x = P.getX(k), y = P.getY(k), z = P.getZ(k);
          pos[3 * i] = M[0] * x + M[4] * y + M[8] * z + M[12]; pos[3 * i + 1] = M[1] * x + M[5] * y + M[9] * z + M[13]; pos[3 * i + 2] = M[2] * x + M[6] * y + M[10] * z + M[14];
        }
        const mt = o.material && o.material.color ? o.material : null;
        cur.meshes.push({ pos, color: mt ? '#' + [mt.color.r, mt.color.g, mt.color.b].map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase() /* el carregador hi deixa el valor del fitxer tal qual */ : '#CCCCCC', op: mt && mt.opacity != null ? mt.opacity : 1 }); transfer.push(pos.buffer); nMesh++;
      }
      for (const c of o.children) walk(c, cur, storey);
    };
    walk(model, null, '');
    const out = els.filter(e => e.meshes.length);
    if (nSolt) notes.push(nSolt + ' grup(s) de geometria sense classe IFC');
    const sc = loader.ifcFile && loader.ifcFile.header && loader.ifcFile.header.schemas;
    return { msg: { t: 'result', proto: PROTO, name, schema: sc && sc[0] || '', products: loader.ifcFile && loader.ifcFile.products ? loader.ifcFile.products.length : 0, meshes: nMesh, elements: out, storeys, notes }, transfer };
  }
  addEventListener('message', ev => {
    const m = ev.data; if (!m || m.t !== 'ifc-parse') return;
    try { post({ t: 'progress', msg: 'Analitzant ' + (m.name || 'IFC') + '…' }); log('Analitzant…');
      setTimeout(() => { try { const r = parse(m.buf, m.name); log('Fet: ' + r.msg.elements.length + ' elements'); post(r.msg, r.transfer); } catch (e) { log('Error: ' + e.message); post({ t: 'error', msg: String(e && e.message || e) }); } }, 30);
    } catch (e) { post({ t: 'error', msg: String(e.message || e) }); }
  });
  document.addEventListener('DOMContentLoaded', () => { log('Llest (protocol ' + PROTO + ', v' + VERSION + ')'); post({ t: 'ready', proto: PROTO, version: VERSION }); });
  if (document.readyState !== 'loading') { log('Llest (protocol ' + PROTO + ', v' + VERSION + ')'); post({ t: 'ready', proto: PROTO, version: VERSION }); }
})();
