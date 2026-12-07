# ZOMBIE-404 — TIERRA MUERTA: CINEMATIC DEFINITIVE EDITION

Estado: CI recuperado (2026-12-07); PR #21 integrado, despliegue pendiente. No es GOLD.

## Línea base y bloqueo

- main: 36e68f43175c34dc9d54b4b399280ad70ed2f3fe. Último build/deploy correcto: https://github.com/ivan7800/ZOMBIE-404/actions/runs/47896664003.
- PR #13: 2928c31aee5039562648c48ecd8580aa008244b8.
- PR #14: 134fdd3262923dd27b14b9c610a9ead122d52408, un commit sobre #13, sin divergencia.
- PR #15: d5edde5a0cae6530366f63fcf9e90d57320bf49b, dos commits sobre #14, sin divergencia.
- #13: startup_failure, 0 jobs; #14 sin ejecución en su SHA; #15: probe startup_failure, 0 jobs. No hay evidencia de un error del motor en esos arranques. Causa exacta de Actions sin confirmar.
- La prueba mínima no necesita checkout ni permisos. No cambiar el workflow de producción para saltar comprobaciones. No activar facturación.
- El entorno de esta revisión no pudo resolver github.com para clonar; las pruebas completas del juego están pendientes. La consulta HTTP independiente a Pages tampoco fue posible. AGENTS.md no existe en main según la API.

## Herramienta reproducible de recuperación

scripts/qa-recovery.mjs reproduce los pasos de instalación, auditoría de producción y web, auditoría nativa informativa, check (tests, campaña, build) y QA Chrome. Exige SHA exacto y checkout limpio, guarda logs e informe JSON en un directorio temporal e interrumpe los pasos bloqueantes ante fallo. No despliega ni modifica configuraciones de GitHub. Node 22+, Git y Chrome compatibles son necesarios; npm requiere conexión a su registro. Usa un clon desechable.

Ejemplo desde la raíz de la rama cinematic-00-recovery (PowerShell):

    node scripts/qa-recovery.mjs (git rev-parse HEAD)

En Linux:

    node scripts/qa-recovery.mjs "$(git rev-parse HEAD)"

Para validar el SHA original de #15, guardar el script fuera del clon y ejecutarlo desde un checkout limpio de ese SHA, pasándolo explícitamente.

Verificación de la herramienta: node --check y cinco escenarios con un repositorio de prueba y npm simulado (éxito, fallo bloqueante, fallo nativo informativo, SHA erróneo, árbol sucio). No equivale a ejecutar los tests reales. Windows físico pendiente. Los logs pueden contener detalles locales: revisar antes de compartir.

## Fases y puertas de aceptación

| Fase | Entrega | Estado |
| --- | --- | --- |
| 00 | Recovery: CI, candidatas y migraciones | Runner recuperado; main pasa CI y Pages |
| 01 | Art Engine: atlas, validación de recursos, pipeline | Integrado y validado en main; revisión visual manual pendiente |
| 02 | World Reborn: terreno, arquitectura, exteriores | I–IV integradas; arquitectura HD integrada, refinamiento de suelo en candidata |
| 03 | Interiors Reborn: identidad y recorridos | I–II publicadas; mobiliario HD y recorridos pendientes |
| 04 | Human & Infected: sprites, retratos, animaciones | 221 poses HD en candidata; nuevas direcciones/retratos pendientes |
| 05 | Cinematic Light: clima y luces | Pendiente |
| 06 | Can Lluc Reborn: comunidad y refugio | Pendiente |
| 07 | Combat & Vehicles | Pendiente |
| 08 | The Last Days: campaña y finales | Pendiente |
| 09 | Audio Reborn | Pendiente |
| 10 | Premium UI | Pendiente |
| 11 | Optimization y accesibilidad | Pendiente |
| 12 | Release Candidate, QA 1–4 | Pendiente |
| 13 | GOLD, distribución y publicación | Pendiente |

El arte actual se genera mediante Canvas en src/art/pixelWorld.ts (celdas de 64) y src/art/actorAtlas.ts (24×32, 13 poses). Phaser se conserva. La fase 01 deberá evaluar recursos originales con atlas y anclas consistentes, filtro NEAREST y capturas reales; no sustituir el arte jugable por material promocional. El paso a nuevos recursos requiere pruebas y revisión visual, no solo filtros.

No se fusiona #15 ni la rama de recuperación hasta verificar los controles completos y revisar resultados. No se declaran FPS, calidad 9.5, compatibilidad física ni publicación sin pruebas. Los cinco finales existentes, guardados v2, PWA y controles son requisitos de no regresión.

## ART ENGINE 01 — contrato de atlas

Rama cinematic-01-art-engine, aislada de main y basada en recovery. Los dos atlas procedimentales usan una implementación común que valida nombres, dimensiones y límite de 4096, separa celdas con un píxel transparente por lado, aplica recorte y elimina el atlas incompleto ante fallo. Conserva los nombres de fotogramas, tamaños lógicos 64×64 y 24×32, orden de poses, filtro NEAREST y offsets internos utilizados por el suelo. No cambia la jugabilidad ni los guardados. Cinco pruebas unitarias del módulo ejecutadas con Node 22 y un adaptador de texturas simulado; integración Phaser, compilación y capturas reales pendientes por bloqueo de CI y falta de acceso de red del entorno local. No se afirma una mejora gráfica visible ni se declara cerrada la fase 00.

## WORLD REBORN I — superficies del valle

Rama cinematic-02-world-reborn. Se integra terrainArt.mjs en el atlas real pixelWorld.ts para cinco superficies exteriores con seis variantes cada una: 30 dibujos deterministas de asfalto, hierba, bosque, arcén y borde del valle. Grietas ramificadas, charcos con reflejos estáticos, grava, barro, musgo, hojarasca y ramas. Se conservan el recorte exacto de 32×16, nombres de fotograma, marcadores de carretera, arte interior y geometría. Seis pruebas unitarias de Node 22 aprobadas localmente (máscara, determinismo, variedad, colores, pintado, entradas inválidas). No son una prueba del build Phaser ni de la experiencia visual completa. CI sigue en startup_failure, sin nuevos runs; no se fusiona ni publica. Pendiente arquitectura exterior y vegetación.

## WORLD REBORN II — Architecture

18 edificios existentes con seis perfiles de materiales (piedra, chapa, madera, azulejo, hormigón y revoco). Nuevas juntas, vetas, oxidación, humedad, tejas y cubiertas mediante píxeles deterministas proyectados dentro de las caras originales. Las ventanas, puertas, accesorios y señales se mantienen por encima de las texturas de fachada. No cambian las dimensiones, anclas, mapas, colisiones ni guardados. Seis pruebas unitarias del nuevo módulo ejecutadas con Node 22: perfiles, límites, unicidad, determinismo, cubiertas, transferencia y entradas inválidas. Integración completa con Phaser y capturas de partida pendientes; CI aún bloqueado. No se publica ni se declara acabada la renovación exterior.

## WORLD REBORN III — Living Dead World

10 sprites ambientales reemplazados en el atlas real: encina, roble otoñal, pino, cuatro matorrales, farola, barricada y escombros. Cuatro estados de los campamentos existentes de Elisenda y Miquel reciben objetos narrativos diferenciados sin ocultar al NPC ni añadir interacciones. Se mantienen los identificadores, dimensiones de 64 px, anclas y posiciones del mundo. Seis pruebas unitarias ejecutadas con Node 22 sobre comandos de dibujo, determinismo, variedad, límites y validación de entradas. No se ha ejecutado Phaser ni validado visualmente en Chrome. Los vehículos, señales nuevas y expansión de atrezo quedan pendientes; main se conserva sin cambios. CI sigue bloqueado y no se declara completa la fase.

## Recuperación confirmada y validación de Forgotten Roads IV

- El PR #16 fue fusionado externamente en main (cd862f4d3288925d2cbead55082bece11b513e20). Run 47907576187: build, Chrome offline y deploy exitosos. Incluye la cadena #13–15 y arte hasta Living Dead World III. Run previo 47907546560 (6e109d26): 172 tests, cinco rutas y build correctos, Chrome falló por timeout 'pause infected fixture' después de la donación a Elisenda. Probe 47907546644 exitoso. No se conoce la causa exacta del startup_failure original. No se declara resuelto definitivamente el fallo intermitente.
- Se replica Forgotten Roads IV desde cc4d6bfa en una rama nueva basada en la main publicada. 30 fotogramas de vehículos y suministros; se conservan nombres, estados y anclas. Los seis tests específicos deben pasar en CI. Se refuerza el helper Escape con foco y dos frames, y se exige cierre del diálogo antes de pausar; se mantiene entrada de teclado genuina y todas las aserciones. No se fusiona hasta comprobar los resultados de esta candidata. Sin cambios de facturación. Interiors Reborn se difiere hasta validar esta línea base.

## INTERIORS REBORN I — objetos y memoria

Base b75a7828, PR #17 fusionado tras run 47908955649 exitoso: 178 pruebas, cinco rutas, build y Chrome offline. El deploy de main 47909864871 está todavía en curso al preparar esta candidata. 44 dibujos nuevos de mobiliario para las 15 localizaciones (45 slots existentes, uno conserva el vehículo del taller). Camas hospitalarias, sofás, televisor CRT, mesas, armarios, estanterías, maquinaria, consolas, radios, equipaje y objetos litúrgicos. Sin alterar mapas, posiciones, colisiones, anclas ni nombres de frames. Comprobaciones en el aislado JavaScript: 44 dibujos únicos, determinismo, límites de celda, entradas inválidas y correspondencia con los 15 identificadores de atlas. Se añaden seis tests Node para CI; no se afirma que se hayan ejecutado en Node ni en Phaser aún. No hay cambio de resolución nativa ni de recorridos. No fusionar hasta CI completo y despliegue estable de la base.

### Corrección de QA de Interiors Reborn I

Run 47910771379: 183/184 tests aprobados. Falló el mínimo de diez comandos de cuatro dibujos (sofá, dos maletas y centrifugadora). Se incorporan costuras, apoyos, cierres y controles; se mantiene intacto el test original. Verificados en aislado JS los 44 dibujos, determinismo, límites y mínimo exigido. Node y Chrome pendientes del siguiente CI. El deploy de Forgotten Roads 47909864871 terminó correctamente. Se pospone Silent Rooms hasta validar esta corrección.

## INTERIORS REBORN II — Silent Rooms

PR #18 fusionado en 0c7409d tras run 47911094912 exitoso (184 tests, cinco rutas, build y Chrome offline). El deploy de ese commit está en curso al crear la candidata. Se reemplazan 90 suelos y 60 paredes de las 15 localizaciones: madera, baldosas, terracota, piedra, hormigón, terrazo, tierra y goma; paredes de revoco, azulejo, piedra, hormigón y metal. Humedad, desgaste, grietas y aceite en taller. Se mantienen los nombres de fotograma, el recorte 32×16 y la máscara geométrica de las paredes de altura 4/17; las líneas decorativas se dibujan dentro de la máscara en vez de sobresalir. Comprobados en aislado JS 150 dibujos distintos, máscaras, determinismo, transferencia de píxeles y entradas inválidas. Seis tests Node añadidos para CI; no se han ejecutado aún en Node ni en Phaser. No se modifican mapas, objetos, luces ni colisiones. La revisión visual y mayor resolución quedan pendientes. No fusionar hasta CI completo y despliegue de base correcto.

### Silent Rooms — recuperación del arranque Chrome

Run 47913084149: 190/190 tests, cinco rutas y build correctos. Chrome falló antes de navegar al juego en fetch /json/list (TimeoutError, qa-browser.mjs:76). El despliegue de Interiors I (47912359391) pasó. Se incorpora espera acotada de DevTools (60 s, reintentos de consulta de hasta 5 s, solo puerto local y target de página), detección de proceso terminado y cola de stderr limitada. No se toca ninguna aserción de juego. Cinco escenarios simulados comprobados en aislado JS; cinco tests Node añadidos para CI. El problema observado es de arranque, no una prueba visual de los recursos. Se mantiene la candidata sin fusionar hasta CI completo.

## HIGH DEFINITION I — mixed-density engine and native floor props

Base bffa089c: PR #19 validated run 47913528396 (195 tests, five routes, build, Chrome offline) and merged. Main deploy 47914923494 in progress at preparation. New 520×260 atlas, eight individually redrawn 128×128 frames for the existing detail IDs; 64px world and ground compositing unchanged. Native one-pixel lines, contours and material-specific detail; no image enlargement. Sprite route keeps 192 logical screen pixels per cell (128×1.5 vs 64×3), origin and positions preserved. Dynamic art switches texture only when necessary. Legacy detail frames retained for compatibility. Eight native grids checked in JS isolate for deterministic distinct pixels, nonuniform 2×2 blocks, footprint, painter transfer and routing. Six Node regressions added, actual CI/Chrome and visual inspection pending. Architecture, furniture, vehicles, ground and actors not yet migrated. No merge before validation and base deploy.

## HIGH DEFINITION II — The Forgotten Valley

PR #20 merged at 6f57e17c after run 47915494355: 201/201 tests, five routes, build, Chrome offline. 18 native 128px building drawings routed to mixed atlas (26 frames, 1040×520), with original landmark IDs, logical widths/heights, normalized origins and existing collision/map geometry. Material-specific masonry, cladding, roofs, weathering and distinctive site signs. Old sprites retained as fallback data. Tests of all 18 native grids in JS isolate: exact transfer, deterministic unique drawings, footprint, palette, native fine pixels, routing. Six new Node regressions; prior building fallback expectation updated to unknown building because known buildings now route HD. No removed assertion of legacy fallback. Full CI and manual visual acceptance pending; do not merge until base deployment and candidate CI pass. No change to ground, actors, vehicles or gameplay.

## OMEGA — ejecución integrada: revisión visual y actores HD

PR #21 superó run 47916869773 (207 tests, cinco rutas, Chrome/PWA). Artefacto 16104221953: 33 capturas; inspección visual de 18 imágenes de Can Lluc, taller, ocho exteriores y ocho interiores. Edificios legibles y perspectiva conservada, pero ruido excesivo del suelo, interiores escasos y actores pequeños. No es aceptación artística GOLD. Run base 47916496879 intento 2 exitoso. PR #21 fusionado en d59ff3cd. Candidata: 221 frames nativos 48×64, 17 identidades y 13 IDs conservados, escala 1 frente a 2 anterior. Dos vistas y reflejo lateral conservados; no se afirma ocho direcciones ni retratos. Menor contraste de alta frecuencia del terreno: media de diferencias de luminancia entre vecinos de 30 tiles 13.57 → 9.01, medido sobre grids, no FPS ni calidad subjetiva. Regresiones aisladas de actor: 221 poses, límites, determinismo, transferencia, detalle nativo y variedad; seis tests Node preparados. No se modifican mapas, lógica, guardado ni controles. Full CI y revisión visual en el nuevo SHA pendientes.

## NIGHTMARE — HD Vehicles candidate

12 native 128px frames: eight headings, four wrecks. Previous 40-frame attempt failed wheel boundary (y111); corrected axle elevation and verified every opaque pixel within x12..116 and y0..110, native detail, uniqueness, deterministic art and exact painter. World atlas expands to 82 frames, 1040×1430, 5,948,800 raw RGBA bytes; not total GPU memory. Preserve heading IDs, logical scale and placements, including roadside wreck overrides. QA art contact sheet added. Five Node tests. Vegetation, field vehicles and supplies HD are still pending. Full CI and visual acceptance pending. Not GOLD.

## Nightmare recovery checkpoint

Main 2b546e3 integrates validated PR23 (212 unit tests on its original base, browser and art sheets passed). Combined deployment 47923298303 pending at Chrome after unit/campaign/build success. Audio PR24 first run failed in headless campaign setup because roads was undefined; 9101d62 initializes actual generateWorld().roads and blocked, no assertions removed. Merge current main into audio candidate retaining HD actor import and all current art. Combined CI and listening acceptance pending. Not GOLD.

## NIGHTMARE INFECTION — VOICES OF THE DEAD candidate

Depends on Audio Reborn PR24, base 3836d56 (explicit mix return fixes TS2739). Six original synthesized vocal families and 24 deterministic PCM variants at 22050 Hz: moan, growl, breath, crawl, shriek, zero. Rough glottal source, noise and dynamic formant resonances; not human recordings. Near living awake enemies emit at most one ambient voice per 1.35 simulation seconds, individual cooldowns, screecher alert uses dedicated shriek; distance and approximate wall occlusion filter sound, stereo positioning, four simultaneous voice cap, lazy bounded buffer cache and stop on pause. Uses existing effects mix; independent voice slider, reverb, door/window and death reactions remain pending. No changes to AI stimulus, difficulty, saves or enemy spawning. Isolated JS generated all 24 PCM samples and checked finite/deterministic unique data, peak and RMS, fade endpoints, role mapping and spatial controls. Four Node tests added; full CI, browser playback and listening review pending. Not GOLD.

Voice acceptance follow-up: 63cedd4 guarantees exact zero PCM endpoints. QA browser instrumented only via CDP init script to observe actual non-silent 22050 Hz source starts after click/resume and ended sources on pause, cap checked; dedicated isolated encounter does not replace existing campaign or browser assertions. npm run qa:voices exports the actual 24 waveform variants before in-game mix to WAV plus cues JSON. CI and listening review pending. Retargeted PR26 to main for combined validation; depends on PR24, no merge until reconciled.

## NIGHTMARE INFECTION — RED EYES candidate

Base 2b546e3 (HD interior merge). Adds 134 native alternative eye cells across ten infected identities, 355 total actor atlas frames (650×1848, 4804800 raw RGBA bytes; not total GPU memory). Preserves 221 original frames, silhouette, geometry, saved roles, pose and flip. Eye intensity based on LOS, range, indoor/outdoor darkness, weather, lighting level and gentle threshold modulation disabled by reduced motion. Dormant sleeper and rear upright poses have no eye variants; crawler is a side-view sprite. No overlay above geometry and no change to AI. This is pixel illumination, not an emissive shader or a new direction set. Isolated JS checked every grid, mask, palette change, exact painter and light conditions. Five new Node tests; combined CI and in-game visual acceptance pending. Audio PR24 independently reconciled in a964320. Not GOLD.

RED EYES first CI run 47923973711 passed 223/223 unit tests, five campaign routes, production build and Chrome offline. Manual review of four captured scenes (storm, fog, infected encounter and Patient Zero) showed correct rendering but the photographed infected were turned away. This is not sufficient evidence for frontal eye appearance. Add a dedicated nighttime front-facing fixture 11b-red-eyes-night and 30 actual native front-frame eye comparisons. No previous test removed. New CI and visual acceptance pending.

## NIGHTMARE — integrated acceptance candidate

Current main d000016 (PR27 validated 223 tests and Chrome, art sheet and four gameplay captures visually inspected, deployment 47926234584 pending at creation). Combine exact Audio Reborn + Voices PR26 ecc3c4b and Red Eyes PR25 753c3ce without rewriting history or replacing the validated vehicle changes. Retain all unit tests, audio mix persistence, dedicated night eye capture and real PCM lifecycle QA in a shared controlled encounter; preserve actual 82-frame world atlas budget. Audio PR24 independently passed 224 tests and Chrome, red eyes initial run independently passed 223 and Chrome; human listening and front-view review not yet accepted. Combined CI and deployment required before merge. No GOLD designation.

## NIGHTMARE — Nocturnal Hunt candidate (phases 05/07/08)

Base integrated candidate 59cef64; not main until predecessor and combined validation pass. Bright eye cores and saturated red rims remain within existing opaque native eye pixels, same 355-frame atlas, same LOS/dormancy/orientation gates. Night-only display grading lifts ambient shadows by up to .095 and limits edge vignette to .105; street/landmark lamps vary smoothly with solar phase, player fill remains bounded. No extra full-screen flashes. This is pixel contrast and tone grading, not true HDR emissive bloom. Direct visual witnesses (except existing specialized runner/screecher alerts) may recruit up to 3 idle awake nearby infected via LOS, immutable last-seen position, 3.4s memory, per-witness 6s cooldown and global 1.2s successful-signal gate. Recipients cannot relay without their own sight. Spatial index replaces exhaustive local separation lookup. No new spawns, saved schema or direct changes to damage, speed or AI vision. Isolated checks: 442 eye frame comparisons, bounded grade across 1441 times, 500 spatial queries against exhaustive reference, direct/blocked/active recipient recruitment. Modeled core brightness contrast increased; actual screenshot acceptance pending. Four Node regression tests. Full campaign/Chrome/CI pending. Not GOLD.

Nocturnal Hunt run 47927867625: 242/242 unit tests and existing AI/campaign stage passed; build stopped at TS2345 because inferred JS alert phase widened to string. Preserve the literal phase at the typed integration boundary; add actual GameScene witness/recruitment/last-seen/expiry scenario. No tests removed. New CI pending.
