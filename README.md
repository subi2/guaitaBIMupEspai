<!-- SPDX-License-Identifier: AGPL-3.0-only · Copyright (c) 2026 subi2 i col·laboradors de guaitaBIMup -->

# guaitaBIMup Espai

> Evolució de **guaitaBIMup** des de la v0.67: manté el format `.gbup.json` i té repositori propi. La versió clàssica (v0.60) és a [guaitaBIMup](https://github.com/subi2/guaitaBIMup). / Evolution of **guaitaBIMup** since v0.67, now in its own repository; the classic version (v0.60) is at [guaitaBIMup](https://github.com/subi2/guaitaBIMup).

> **⚠️ Versió Alpha.** En desenvolupament: pot tenir errors i canviar sense avís. Fes còpies de seguretat dels models. / **⚠️ Alpha version.** Under development: may contain bugs and change without notice. Back up your models.

[Català](#català) · [English](#english)

---

## Català

Modelador 3D tipus SketchUp amb eines BIM. Un sol fitxer HTML, sense núvol ni CDN.

### Instal·la-la com a aplicació (PWA)

Obre `pagescat/index.html` des d'una adreça HTTPS (per exemple GitHub Pages) amb Chrome o Edge i tria «Instal·la». Obert directament des de `file://` funciona com una pàgina normal, però no com a PWA.

### Funcions

**Interfície de flux (v0.75–v0.80.1):** selector Estructura · Envolvent · Espais · Construcció | Elements · Taller, barra del pas, fil del B-model amb l’estat de cada pas, calaix d’ordres per pas (3 nivells), tira d’eines del pas, arbre del B-model opcional, menú radial contextual (Maj + clic dret, configurable), menús amb icones, panells flotants sobre el visor i tema clar o fosc. Les eines heretades queden a «Elements».

**Novetats v0.81–v0.87:** mides escrites en dibuixar murs, copiar i enganxar (també entre finestres), edició de diversos elements alhora, biblioteca de portes i finestres paramètriques amb símbol en planta, desar al mateix fitxer i recents, IFC amb elements editables, GlobalId estable, materials i amidaments, dibuix directe d'espais, envolvent i parcel·la, i façanes sense juntes.

**Projecte (B-model), la base del model:** l'edifici és una subdivisió de l'espai en espais funcionals i constructius. Tres entrades combinables sobre el mateix model: estructurador (parcel·la des d'una cara o del GML del Cadastre, paràmetres urbanístics, nivells i eixos), envolvent per nivell (reculades, AMR, àtic, afegeix/resta) i espais (encaix, divisió, unió, dobles alçades, adaptació a coberta). Programa de necessitats en CSV amb graf de relacions i esbós automàtic; murs, forjats i pilars derivats (amb la posició del mur respecte al límit triable per cara i fins a cobertes inclinades); espais seleccionables i editables amb agafadors al 3D; quadre de superfícies; avaluació contínua; `IfcSpace` i `IfcRelSpaceBoundary` a l'IFC.

Navegació configurable, dibuix amb snaps (final, punt mig, creuaments), eixos de pilars, murs, forjats, pilars, obertures amb forat real, escales rectes, en L i en U, components amb eixos, seccions BIM i estils de visualització. Exportació IFC i DXF.

### Fitxers

| Fitxer | Per a què |
|---|---|
| `pagescat/index.html` | L'aplicació (català) |
| `pagescat/HLP_guaitaBIMup-ajuda.html` | Ajuda d'ús (català) |
| `pagescat/guaitaBIMup-importaIFC.html` | Mòdul d'importació IFC; ha d'estar a la mateixa carpeta que l'aplicació |
| `pagescat/manifest.webmanifest`, `sw.js`, `icon-*.png` | Fitxers PWA; estan a la mateixa carpeta que l'aplicació |
| `LICENSE` | AGPL-3.0-only |
| `src/`, `build.js`, `dist/` | Codi font i generació de l'HTML |
| `src/bm-core.js` | Nucli del B-model (sense DOM) |

### Ús

Obre `pagescat/index.html` al navegador. Per generar-lo des del codi: `node build.js` (sortida a `out/`).

### Limitacions conegudes

- La interfície és només en català.
- Els snaps de centre, quadrant i tangent d'arcs depenen de les metadades dels arcs (pendent).

### Contribuir i llicència

Copyright (c) 2026 subi2 i col·laboradors de guaitaBIMup. Llicència AGPL-3.0-only, text complet a `LICENSE`. Els components de tercers i les seves llicències són a `dist/third-party-skp.txt` i `dist/third-party-clipper2.txt` (Clipper2, Boost Software License 1.0, © Angus Johnson 2010-2023). El mòdul opcional d'importació IFC (`pagescat/guaitaBIMup-importaIFC.html`, generat amb `node tools/ifc-import/build.js`) incorpora el carregador de BIMrocket (© 2021-2026 Ajuntament de Sant Feliu de Llobregat; doble llicència EUPL 1.1+ o LGPL-3.0+, s'utilitza sota LGPL-3.0-or-later; font a `tools/ifc-import/bundle.js`, textos de la llicència a `tools/ifc-import/licenses/`) i Three.js (MIT); és un fitxer separat perquè es pugui substituir. El model d'espais segueix la proposta del B-model de Kristian Agger (Escola d'Arquitectura d'Aarhus, CIB W78 1998 i 2002); el codi és original.

---

## English

Single-file 3D modeller with BIM tools, in the style of SketchUp. No cloud and no CDN. Since v0.61 the model is built on a space model (B-model): structure grid, envelope and spaces, a needs programme (CSV), derived walls/slabs/columns, continuous checks and `IfcSpace` export.

### Install as an app (PWA)

Open `pagescat/index.html` from an HTTPS address (for example GitHub Pages) in Chrome or Edge and choose «Install». Opened directly from `file://` it works as a normal page, but not as a PWA.

### Files

| File | Purpose |
|---|---|
| `pagescat/index.html` | The application (Catalan) |
| `pagescat/HLP_guaitaBIMup-ajuda.html` | User guide (Catalan) |
| `pagescat/manifest.webmanifest`, `sw.js`, `icon-*.png` | PWA files, kept next to the application |
| `LICENSE` | AGPL-3.0-only |

### Licence

Copyright (c) 2026 subi2 and contributors to guaitaBIMup. Licensed under AGPL-3.0-only; full text in `LICENSE`.

> English version of the interface and guide: pending (`pageseng/`).
