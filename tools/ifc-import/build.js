// Construeix guaitaBIMup-importaIFC.html a partir del bundle de BIMrocket + three.js + companion.js
const fs = require('fs'), path = require('path'), r = f => fs.readFileSync(f, 'utf8');
const root = path.join(__dirname, '..', '..'), VER = r(path.join(root, 'src/app-core.js')).match(/const VERSION = '([^']+)'/)[1];
const safe = s => s.replace(/<\/script/gi, '<\\/script');
const html = `<!DOCTYPE html>
<!--
SPDX-License-Identifier: AGPL-3.0-only (adaptador) — guaitaBIMup importaIFC v${VER}, © SBS BiM Consulting, Jordi Subirós.
Carregador IFC: BIMrocket (https://github.com/bimrocket/bimrocket), © 2021-2026 Ajuntament de Sant Feliu de Llobregat,
  llicenciat sota doble llicència «EUPL 1.1+ o LGPL 3.0+»; aquí s'utilitza sota LGPL-3.0-or-later. El bloc <script id="bimrocket">
  és substituïble per qualsevol versió modificada, tal com exigeix la LGPL.
Three.js r160 (MIT) © 2010-2023 three.js authors.
-->
<html lang="ca"><head><meta charset="utf-8"><title>guaitaBIMup · importaIFC v${VER}</title>
<style>body{font:14px system-ui,sans-serif;margin:24px;color:#333}code{background:#eee;padding:1px 4px}</style></head>
<body><h3>guaitaBIMup · importaIFC v${VER}</h3>
<p>Mòdul d'importació IFC de guaitaBIMup Espai. Obre'l des de <b>Fitxer › Importa › IFC…</b>; no s'utilitza directament.</p>
<p id="log"></p>
<script id="three">/* three.js r160 — MIT License — Copyright © 2010-2023 three.js authors */
${safe(r(path.join(root, 'dist/three.bundle.js')))}
</script>
<script id="bimrocket">/* BIMrocket IFC loader — EUPL-1.1+ o LGPL-3.0+ (s'usa sota LGPL-3.0-or-later) — © 2021-2026 Ajuntament de Sant Feliu de Llobregat */
${safe(r(path.join(__dirname, 'bundle.js')))}
</script>
<script id="adapter">
${r(path.join(__dirname, 'companion.js')).replace('__VER__', VER)}
</script></body></html>`;
const out = path.join(root, 'out', 'guaitaBIMup-importaIFC.html');
fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(2) + ' MB');
