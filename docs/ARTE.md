# Arte y créditos

La vista 2.5D combina sprites pixelados originales con escenarios procedimentales. Las referencias visuales son las masías de piedra, el asfalto gastado, los bosques mediterráneos y los polígonos del Vallès. La lluvia, las farolas y la variación día/noche modifican la atmósfera durante la expedición.

- `src/art/actorAtlas.ts` dibuja el atlas al arrancar con paletas individuales y de infectados. Usa animaciones de reposo y marcha con variantes frontal y trasera y reflejo lateral.
- El exterior tiene una gasolinera con marquesina, un taller con portón, comercios, un refugio con antena, vegetación y un coche dibujado según su dirección. Los interiores se distinguen mediante colores, mobiliario y contenedores.
- El audio se sintetiza con Web Audio. Incluye ambiente exterior e interior, pasos, impactos, mordidas, recarga, motor y alertas.
- Phaser 3.90.0 se redistribuye en el bundle bajo licencia MIT. Las familias Barlow Condensed e IBM Plex Mono se incluyen localmente bajo SIL Open Font License 1.1. Las licencias están en `public/licenses/` y en `dist/licenses/`.

El arte sigue siendo estilizado y de escala pequeña. Una dirección realista con animación más extensa y oclusión por geometría de edificios sigue pendiente.

## REBORN I · arte original integrado

Texturas de suelo con hojarasca, musgo, grietas y charcos; fachadas con ventanas, canalizaciones, detalles de gasolinera, masía y centro de investigación. Vegetación baja y mobiliario diferenciado. Los cuatro hallazgos del valle tienen sprites propios (ambulancia, furgón, caseta y generador), con estados de saqueo. Núria dispone de paleta y silueta individual. El atlas mantiene las posiciones de reposo y ataque y suma cuatro poses intermedias de marcha. Las colisiones, coordenadas, recursos y guardados siguen siendo los originales. Las capturas de Chrome se almacenan en los artefactos de CI. Esta es una primera pasada artística, no una certificación de calidad visual final.

## Cinematic Darkness · segunda pasada

Cuatro frentes meteorológicos deterministas (lluvia, temporal, niebla, claro) con interpolación, iluminación y ambiente sonoro. Niebla en capas suaves, sombras de contacto y proyección estilizada, haz con dispersión limitada por obstáculos y siete perfiles de interior. Efectos atmosféricos regulables, presupuesto de partículas, sin relámpagos ni destellos meteorológicos y respeto al movimiento reducido. La meteorología es audiovisual: no modifica IA, daño, velocidad ni formato de guardado.

## Forgotten Places

Ocho tipos de detalles de suelo originales (papeles, cristal, medicinas, botellas, cestas, herramientas, aceite y cables), cuatro por interior colocados fuera de colisiones, botín y corredor de salida. Siete rótulos catalanes de ambientación en HUD, con una nota ambiental por sala. Variantes de estanterías y mobiliario de evacuación. Cuaderno de expedición rediseñado con medidores nativos y agrupación de mochila/almacén. Efectos de explosión y disparo refinados con movimiento reducido respetado. No se añaden recursos recogibles ni cambian los mapas.

## THE VALLEY I

Hospital, estación y caseta del cementerio con fachadas, mobiliario, paletas, carteles y luz propios. Tres nuevos distritos al este y al sur, conectados por la carretera. La primera expansión conserva las ocho apariciones exteriores originales; el peligro adicional reside en los seis infectados interiores.

## THE VALLEY II

Fachadas, mobiliario, paletas y perfiles de luz de tres interiores; arte original de autobús, torre y alijo. La galería es un interior sin conexión de paso. Nuevos caminos secundarios en el extrarradio.

## THE VALLEY III

Fábrica y refugio con arte original, cartelería y perfiles de luz; dos campamentos de supervivientes con estados antes y después del encuentro. El refugio no se marca en el mapa a distancia.

## INFECTED I

Dos paletas y siluetas originales: dormido (pose tumbada y estado despierto), reptante (perfil bajo y brazos alternos). Mantiene sprites existentes y no añade destellos.

## INFECTED II

Rastreador con paleta y silueta propias, cadencia de búsqueda más lenta e indicador textual de ruido. El movimiento reducido fija la fase de animación.

## INFECTED III

Blindado con casco y protección; Paciente cero con silueta pesada y paleta propia. Aviso de ataque, área objetivo fija y poses de ataque, además de estado textual y vida en HUD. Sin destellos nuevos.

## Human & Infected HD — candidata

Atlas nativo 48×64 (221 frames). Mantiene las 13 poses, dos vistas con espejo, escala lógica 48×64, ancla y claves. Equipamiento, siluetas y detalle de un píxel por identidad. Validación de CI y revisión visual de la candidata pendientes.
