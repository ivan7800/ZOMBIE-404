# Gameplay Reborn · registro de entrega

## Base de producción
El despliegue de Pages y main coincidían en d000016 al iniciar la revisión. El build local reprodujo el JS index-CKDsaNft.js. La caché publicada era zombie404-eb1f6dcf840c1b20. Los lanzadores incluían un dist más antiguo que el publicado. No había AGENTS.md en el repositorio. La especificación de sesión y los workflows de build y despliegue son la referencia.

## GR00 · Incidencias reproducidas
La cámara exterior se centraba en coordenadas enteras en cada draw. El sprite redondeaba por separado y el bucle de Phaser usaba un temporizador forzado. El stick izquierdo entregaba solo direcciones discretas. El HUD mostraba el destino y distancia, pero no indicaba por dónde salir de Can Lluc. En interiores el objetivo cambiaba a una instrucción genérica. Se capturó la escena de main en Chromium antes de modificar el código. La contribución perceptiva de cada factor y la comodidad final requieren una partida humana.

## Candidatas
PR 29 (eda2dcb) desciende directamente de main e incluye la integración de #28, sus fuentes de ojos y voces (#25 y #26) y audio (#24). Se conserva esa historia sin repetir fusiones. La verificación adicional corresponde al juego conjunto.

## Registro por fase

Los identificadores corresponden a los commits de la rama de la [PR 30](https://github.com/ivan7800/ZOMBIE-404/pull/30). M es f9e220d0b, G es ab69b6007 y E es d9e33a20e. RC identifica el commit de empaquetado y accesibilidad de la misma PR. El resultado de integración se consulta en la PR y el de publicación en el [historial de despliegues](https://github.com/ivan7800/ZOMBIE-404/deployments). Las capturas son de Chromium.

| Fase | Cambio y ubicación | Comprobación y límites | Commit |
|---|---|---|---|
| GR00 · Auditoría | Comparación de main y candidata en Can Lluc | Se reprodujo el redondeo separado del personaje y la cámara | M, G |
| GR01 · Movimiento | Integración temporal, stick radial y cámara en core/motion, GameScene | Trayectorias simuladas a 30/60/120/144 Hz y recorrido real de 60 s. Falta pantalla física de alta frecuencia | M, RC |
| GR02 · Guía | Rutas por celdas, minimapa, marca personal y retícula en core/guidance, GameScene y main | Recorrido con teclado hasta el transmisor y cambio de destino. Falta medir orientación de jugadores nuevos | G, RC |
| GR03 · Tutorial | Conversación opcional con Pau y lecciones en core/lessons | Entrada breve E, decisión y persistencia en Chrome. Falta observar una primera noche humana | G, E |
| GR04 · Combate | Preparación del golpe, trazas de disparo y vibración en GameScene y core/ballistics | Suite de colisiones, armas e impactos. Vibración física pendiente | E |
| GR05 · Encargos | Veinte expediciones en core/requests y cuaderno | Se ejercitaron las cuarenta decisiones finales, recargas y puntos de interacción. Falta jugar cada variante de principio a fin | E, RC |
| GR06 · Exploración | Pistas, hallazgos, visitas a interiores y rutas a cajas con combustible | Prueba de accesos y retorno desde ocho edificios. Pendiente evaluar repetición en sesiones largas | G, E |
| GR07 · Director | Intensidad, recuperación y escasez en core/pacing | Pruebas deterministas del director. Pendiente ajustar duración de descansos con jugadores | E |
| GR08 · Infectados | Reclutamiento local, ojos y voces en hordeCoordination y GameScene | Pruebas de coordinación, capturas nocturnas y reproducción Web Audio. Pendiente carga gráfica en equipo físico | eda2dcb, E |
| GR09 · Mundo | Avisos de radio, aves y tres encuentros de agua en core/fieldEvents | Pruebas de recogida, capacidad y ruido. Faltan variantes para todas las condiciones climáticas | E, RC |
| GR10 · Can Lluc | Rutinas diarias por persona y experiencia en tareas en core/people | Se comprueban registros y umbrales de rango. Las instalaciones aún no tienen ciclos de reparación o deterioro | G, E, RC |
| GR11 · Supervivencia | Comida y agua en el almacén, consumo diario, migración de guardados y efecto gradual de la sed en core/community | Tres personas empiezan con tres días de agua. Pruebas de días normales y sequía. Falta balancear en una campaña larga con jugadores | RC |
| GR12 · Vehículos | Bocina con ruido y búsqueda de una salida transitable | Pruebas de vehículo y colisión. Pendiente conducción prolongada con mando físico | E |
| GR13 · Arte | Integración de ojos, luz nocturna, vehículos y arquitectura HD | Láminas de 82 fotogramas y capturas del juego. Pendiente contraste en otras pantallas | eda2dcb, E |
| GR14 · Campaña | Prólogo y consecuencias narrativas en los epílogos | Cinco finales por automatización, cuatro con avance directo de estado. Falta jugar los cinco actos seguidos | G, E |
| GR15 · Interfaz | Mapa ampliable, filtros, marcas, acciones de mochila y objetivo en interiores | Chrome ejercita cuaderno y menús. Pendiente ergonomía en móvil real | G, RC |
| GR16 · Audio | Voces originales, buses de infectados e interfaz | 24 muestras exportadas y reproducción PCM comprobada. Pendiente escucha humana en estéreo | eda2dcb, RC |
| GR17 · Accesibilidad | Teclas reasignables, zona muerta, retícula, alto contraste y tamaño de texto | Entrada real de teclado y mando simulado. Falta prueba física y de lectura asistida | G, E, RC |
| GR18 · Rendimiento | Movimiento desacoplado de la frecuencia y recorrido instrumentado | Mediana 34,1 ms, P95 92,2 ms en SwiftShader. Pendiente perfilar hardware y escenas de horda | M, RC |
| GR19 · QA | Perfiles de prueba independientes para cada edificio en scripts/qa-browser.mjs | 252 pruebas unitarias, rutas de campaña, reanudación, PWA sin conexión y capturas. No cubre todas las interrupciones ni plataformas | E, RC |
| GR20 · Experiencia | Ayuda del diario y ruta inicial recorrida con teclado | Pendientes sesiones humanas de 5, 15, 30 y 60 min para medir comprensión, ritmo, interés y confort | G, E |
| GR21 · Candidata | Fuentes, dist, lanzadores, fuentes tipográficas y licencias en dist/licenses | Build web y pruebas de la rama. Windows, Linux Mint de escritorio, móvil y Steam Deck físicos pendientes | RC |
| GR22 · Publicación | PR, automatización de Pages y versión preliminar | El historial de Actions identifica el commit publicado. La aceptación jugable sigue abierta | RC |

## Evidencias y reproducción

[Can Lluc en main](gameplay-reborn/can-lluc-anterior.webp) · [Can Lluc con la ruta visible](gameplay-reborn/can-lluc-rc1.webp) · [Telemetría](gameplay-reborn/motion-chromium.json).

El recorrido instrumentado registró 1.469 fotogramas en 60,22 s en Chromium 158, a 960 × 650 con SwiftShader. Hubo 1.468 intervalos con desplazamiento y cero excepciones de página. El mayor paso de cámara fue de 13 píxeles. En otro recorrido con teclado se salió de Can Lluc, se recogió el transmisor y se comprobó el objetivo del taller. Las pruebas de interiores posteriores cargan partidas preparadas. La velocidad del reproductor automatizado no mide el tiempo que tardará un jugador nuevo.

Desde un clon con Node 22 o superior, ejecuta `npm ci`, `npm run check`, `npm run qa:art`, `npm run qa:voices` y `npm run qa:browser`. La última prueba requiere Chrome o `CHROME_BIN` apuntando a Chromium. El lanzador local utiliza el build incluido. Las licencias de Phaser, Barlow e IBM Plex acompañan a la distribución.

## Distribución y dependencia nativa opcional

La auditoría del árbol web devuelve cero vulnerabilidades. El empaquetador Electron se actualizó y se fijó tar 8.1.5 mediante override. La auditoría nativa ya no informa vulnerabilidades altas ni críticas. Quedan once avisos moderados en dependencias secundarias. npm run desktop:install pasa el umbral configurado y npm run desktop:dist -- --linux AppImage genera el instalador Linux de 145 MB. Pendiente comprobar la apertura en Linux físico y crear el instalador Windows en Windows.

Dos ejecuciones de git archive sobre el mismo commit produjeron archivos idénticos. En Chromium se arrancó el servidor del ZIP descomprimido y se verificaron alto contraste, interacción con Pau, inventario, aceptación de un encargo, marca personal a zoom 2×, cambio de objetivo y persistencia al recargar.

## Actualización de una instalación existente

Con una caché HTTP de diez minutos, la primera candidata podía guardar el HTML de la versión 0.19 junto a los recursos nuevos. La prueba de control encontró index-CKDsaNft.js en el HTML offline. Se cambió la instalación del service worker para volver a descargar los archivos de la versión entrante. En Chromium se inició una partida en la versión anterior, se actualizó el mismo origen, se desconectó la red y se reanudó el guardado con el HUD de Gameplay Reborn. El nuevo HTML cargó index-DknKMlM9.js. El identificador de la caché resultante es zombie404-bc047c5da3fa5484.

## Agua, escasez y rutinas (v0.20.0-rc.2)

La reserva de agua inicial es de seis unidades. Tres personas consumen dos unidades cada amanecer, igual que el consumo alimentario vigente. Una partida antigua que no tenga el campo agua recibe seis unidades al cargarla. Se puede recuperar agua en la cisterna y la fuente, cargarla en la mochila y depositarla en Can Lluc. La escasez reduce moral e interrumpe el trabajo diario. El daño por sed empieza tras dos amaneceres consecutivos sin agua. El registro diario asigna una rutina a una persona distinta y sus tareas conceden experiencia.

Pruebas nuevas en tests/community-water.test.mjs cubren migración, tres amaneceres cubiertos, escasez progresiva y recogida de agua. La CI completa debe validar la RC antes del despliegue.
