# Informe de verificación

## THE VALLEY I

Ampliación de 26×26 a 34×34. Cuatro regresiones verifican rutas a todos los sitios, migración de guardados, saqueo opcional y coordenadas ampliadas. La geometría, los objetivos y el formato v2 originales permanecen. La prueba de vehículo comprueba el cruce del límite anterior y el choque en el límite nuevo. Chrome comprueba entrada y salida de los tres edificios mediante posiciones de prueba, sin sustituir el recorrido manual completo de la zona añadida.

## Forgotten Places

Cuatro nuevas regresiones sobre decoración, rótulos y efectos. Chrome comprueba cuaderno, medidores, mapa y renderizado de los siete interiores mediante guardados de prueba aislados. Capturas archivadas en CI; no sustituyen una revisión artística manual.

## Cinematic Darkness

Seis regresiones sobre clima, límites, iluminación interior, sombras y presupuesto. Chrome comprueba cambios de iluminación en pausa, persistencia de clima visual y capturas nocturna/niebla mediante guardados de prueba. No se afirma medición de FPS o inspección artística manual.

## VISUAL OVERHAUL I · Tierra Muerta Reborn

Cuatro pruebas de selección de poses y decoración determinista. La prueba Chrome captura menú, Can Lluc y un taller cargado desde un guardado de prueba después de comprobar el recorrido normal y la recuperación offline. El workflow conserva las capturas como artefacto. La prueba de captura no certifica por sí sola el acabado artístico ni la tasa de FPS.

## FOUNDATION III · mandos y ranuras

Siete nuevas regresiones verifican zona muerta, flancos, desconexión, navegación, aislamiento y recuperación de ranuras. La prueba Chrome simula un mando estándar a través de Gamepad API para continuar, mover y pausar, y comprueba la selección de ranuras. No equivale a conectar un mando físico. Los guardados v1/v2 siguen recuperables desde la ranura 1. No se declaran resueltas las alertas de escritorio.

## FOUNDATION II · aislamiento web y validación Chrome

La instalación raíz usa únicamente el árbol web. Electron y electron-builder conservan su lockfile en `desktop-tools/`; sus comandos se bloquean ante alertas altas o críticas. La auditoría web completa es bloqueante a ese mismo nivel. Se separa Phaser en un chunk propio sin afirmar mejoras de FPS. La prueba Chrome ejecuta el build real bajo `/ZOMBIE-404/`, arranca una partida, pausa, recupera el guardado y comprueba la recarga sin servidor. Los resultados se verifican en CI; no sustituye una campaña manual ni valida instaladores o móvil físico.

## FOUNDATION · candidata

Se añaden cuatro regresiones de recuperación de guardados, incluida la muerte permanente. `npm run check` incluye ahora las cinco rutas de `qa:campaign`, sin renderizado real. GitHub Actions valida también los pull requests y comprueba las dependencias de producción (altas y críticas); la auditoría completa informa sobre herramientas de desarrollo sin bloquear automáticamente. Los resultados de la nueva candidata deben comprobarse en su ejecución de CI. No se declaran resueltas las vulnerabilidades ni la validación física.

## Revisión de la candidata sobre 0.19.0

La recompensa del transmisor deja espacio para un bidón si el personaje aún no lleva uno. La barra de cuaderno, linterna y pausa tiene una fila propia debajo de los controles táctiles.

| Comprobación | Resultado |
| --- | --- |
| Pruebas y compilación | 82/82. Incluye una regresión que comprueba el transmisor y el bidón en los tres niveles de dificultad. |
| Campaña automatizada | `node scripts/qa-campaign.mjs` recorre los cinco actos por las rutas del mapa. La ruta de rescate ejecuta movimiento, IA y combate de la escena, con 17 bajas. Las otras cuatro rutas verifican interacciones y desenlaces con bajas preparadas donde corresponde. |
| Guardados | El recorrido anterior guarda y recupera cada decisión pendiente, la posición interior y el resultado de los cinco finales con el formato v2. |
| Navegador | En Chrome se jugó la versión publicada desde la masía hasta el taller y se recuperó el progreso tras recargar. Chromium local rechazó la creación de sockets y la compilación candidata no se pudo abrir en el navegador remoto. |
| Móvil | Se revisaron las reglas de ambas orientaciones y se corrigió el solapamiento de las dos barras. DevTools estaba deshabilitado. Falta probar los controles con entrada táctil. |
| Escritorio | Lanzador Linux probado hasta servir HTML, JS y archivos de la PWA y cerrar el servidor. Electron no abrió por falta de servidor X en el entorno. El lanzador Windows queda pendiente de ejecución. |

Antes de publicar, jugar la candidata en navegador hasta el desenlace para valorar ritmo y legibilidad. Comprobar movimiento, disparo, linterna, cuaderno y pausa en móvil vertical y horizontal. En Windows, ejecutar el lanzador, guardar y volver a abrir para verificar Continuar. Si se distribuye Electron, probar también su ventana gráfica.

## Revalidación de 0.18.0

| Comprobación | Resultado |
| --- | --- |
| Pruebas Node | **77/77 aprobadas**, incluidas oleadas, guardado durante un asedio, apoyo de decisiones, presión cuando el jugador está lejos de Can Lluc y recompensas de munición/curación |
| TypeScript y producción | `npm run build` completado; Vite genera la PWA y el service worker |
| Guardados | Se mantiene el formato v2; los datos de oleadas se conservan como atributos opcionales de enemigos y sobreviven a la normalización del guardado |
| Interfaz móvil | CSS adaptable implementado para orientación vertical y horizontal, áreas táctiles de 44 px o más y márgenes seguros |
| Navegador / móvil físico | No validado: Chromium headless no pudo iniciar por la restricción de socket del entorno. Hace falta comprobar interacción y lectura en un dispositivo real |
| Campaña completa | Las ramas relevantes tienen cobertura de lógica. No se certifica mediante recorrido manual completo el ritmo de los cinco actos |

El bundle JavaScript sigue por encima de 500 kB sin comprimir (aviso de Vite); queda pendiente perfilar en hardware de referencia y dividir el bundle.

Las pruebas automatizadas comprueban la creación y persistencia de oleadas, el efecto de barricadas, la recompensa única por victoria, la penalización cuando el jugador está fuera de la masía, el apoyo de decisiones previas y los hitos de reabastecimiento por bajas.

## Revalidación de 0.14.0

| Comprobación | Resultado |
| --- | --- |
| TypeScript y producción | `npm run build` completado: TypeScript, Vite y generación del service worker |
| Pruebas Node | **71/71 aprobadas** (`npm test`) |
| Navegador / móviles | No recorrido manualmente; Chromium headless no pudo iniciar por la restricción de socket del entorno y el navegador remoto no alcanza el servidor local |
| Guardados v2 | Se conserva el esquema; se añaden estados normalizados y migración de desbloqueo por acto completado |
| Finales | Cinco resultados previstos según alianzas, decisiones y supervivientes vivos; pendientes de validar en el juego completo |

El bundle JavaScript es **1,57 MB sin comprimir / 369,1 kB gzip**; Vite mantiene su aviso de chunk superior a 500 kB. Las rutas de HTML, JavaScript, CSS, manifiesto y service worker respondieron HTTP 200 en la prueba local. No se certifica el equilibrio narrativo sin jugar la campaña completa.

## Revalidación de 0.12.0 (histórica)

| Comprobación | Resultado observado |
| --- | --- |
| Pruebas Node | **65/65 aprobadas**, incluidas cuatro pruebas del Acto II |
| TypeScript y producción | `npm run build` completó `tsc --noEmit`, Vite y generación del service worker offline |
| Guardados existentes | La carga normaliza el campo opcional de campaña; una partida v2 con Acto I terminado abre el Acto II sin cambiar la clave o el esquema |
| Decisiones del Acto II | Ambas ramas se guardan; invitar a Núria incorpora a la superviviente, la alternativa conserva la comunidad actual |
| Chrome / móvil / hardware | No ejecutado en esta revalidación |

El bundle JavaScript de producción queda en **1,55 MB sin comprimir / 365,9 kB gzip**. Vite conserva el aviso de chunk superior a 500 kB; no impide la compilación, pero la división de código queda como mejora de rendimiento.

La cobertura del acto nuevo verifica la lógica y la persistencia. No equivale a un recorrido manual de campaña dentro del navegador.

## Línea base histórica · 0.11.0

## Resultado reproducible

| Comprobación | Resultado observado |
| --- | --- |
| ZIP de origen | Integridad comprobada con `unzip -t` |
| Línea base | 48/48 pruebas de Node. La compilación fallaba con tres errores de TypeScript en `GameScene.ts` |
| Lógica de la entrega | 61/61 pruebas de Node, incluidas las 48 existentes |
| Producción | Instalación limpia con `npm ci`, pruebas y build completados. El build limpio coincide con `dist/`. Vite indica que el JS principal supera 500 kB sin compresión. El JS ronda 365 kB con gzip |
| Servidor incluido | HTML y manifiesto idénticos a los archivos del build. Service worker servido con MIME JavaScript |
| Alojamiento estático | Arranque en Chrome bajo un subdirectorio con rutas relativas |
| Offline | Tras detener el servidor, Chrome recargó la PWA y Continuar recuperó la partida dentro del taller |
| Escritorio | Electron 35.7.5 se instaló. El lanzamiento no pudo inicializar la plataforma gráfica por falta de DISPLAY/X11 y acceso al bus. No se verificaron paquetes nativos |

## Recorridos ejecutados en Chrome

1. **Expedición y recuperación.** Masía → selección de Laia → retirada de una venda → recarga → gasolinera → taller → disparo, saqueo de dos bidones y salida → uso de un bidón en la radio → retorno a la masía → depósito de dos suministros → huerto nivel 1 → guardado → recarga → comprobación del huerto, el depósito y el objetivo activo.
2. **Final de capítulo.** Continuación hasta el refugio forestal, decisión de emitir y comprobación del desenlace en el diario de la compilación final tras recargar. El desenlace de cortar la señal se ejecutó en pruebas de lógica.
3. **Supervivencia y vehículo.** Nueva partida libre, carga de un cartucho en el maletero, entrada al coche, desplazamiento y giro, consumo de combustible, daño por colisión, descenso y viaje a pie al taller. Se guardó en el interior.
4. **Controles y preferencias.** Menú, selección de modo y dificultad, teclas de movimiento y acción, cuaderno, compra de mejora, pausa y persistencia de silencio verificados durante las sesiones.

La comprobación de escritorio web usó Chrome con el renderizador Canvas en un viewport de 1363 × 936. Las capturas proceden de esas sesiones. Se verificó respuesta de juego durante las expediciones y después de recargar. No se realizó una prueba prolongada con perfilador, una medición de FPS, una sesión en WebGL ni una prueba física en iOS o Android.

## Estado histórico de los sistemas en 0.12.0

### Estado de sistemas · 0.12.0

| Estado | Funcionalidades |
| --- | --- |
| **Implementado y verificado por pruebas** | Actos I y II, cuatro interiores, ramas y guardado del contacto, combate, mochila, expediciones, comunidad, vehículo, PWA y recuperación de guardados v2 |
| **Implementado, pendiente de validación física** | Controles táctiles, empaquetado nativo, sonido en altavoces, partida prolongada en Pesadilla |
| **Parcialmente implementado** | Valle compacto, comunidad con relaciones básicas, asedios resueltos sin escena táctica, arte estilizado y procedimental |
| **No implementado** | Actos III a V, instalación de investigación, desafíos separados, relaciones complejas, daño por zonas del cuerpo y otros vehículos |

La tabla siguiente conserva el registro de aceptación de 0.11.0.

| Estado | Funcionalidades |
| --- | --- |
| **Implementado y verificado** | Bucle de expedición, tres interiores, combate, mochila y saqueo parcial, depósitos, cambio de personaje, guardados y migración, campaña del acto I, modo libre, vehículo y PWA offline. La resolución de asedios y el desenlace alternativo tienen pruebas automatizadas |
| **Implementado, pendiente de validación** | Controles táctiles en dispositivos físicos, empaquetado nativo, prueba de sonido por escucha en hardware real, partida prolongada de dificultad Pesadilla |
| **Parcialmente implementado** | El mapa es un valle compacto con distritos y tres interiores. Los asedios aplican pérdidas persistentes según las defensas, sin combate de defensa en una escena propia. La comunidad tiene moral, especializaciones y reclutamiento básico. El arte y las animaciones son estilizados y procedimentales |
| **No implementado** | Actos II a V, instalación de investigación jugable, desafíos independientes, relaciones complejas entre personajes, daño por partes del cuerpo y vehículos adicionales |

Las pruebas de lógica incluyen navegación alrededor de obstáculos, prohibición de mordidas a través de paredes, munición por superviviente, migración, recuperación del guardado anterior, evacuación, muerte permanente, gastos de instalación, combustible, colisión y conservación de carga. El objetivo de calidad 9/10 queda sin evaluar externamente.

## THE VALLEY II

Cuatro regresiones de accesibilidad de nuevos puntos, patrullas, recompensa única y migración. Chrome amplía el recorrido de entradas y salidas con posiciones de prueba. Pendiente recorrido manual completo y evaluación del equilibrio.

## No Man's Land

Cinco regresiones verifican acceso, migración, enemigos, transacciones sin pérdida y persistencia. Chrome añade entrada/salida de fábrica y refugio y una donación a Elisenda desde el diálogo real con guardado de prueba. El equilibrio manual y FPS quedan pendientes.

## INFECTED I

Seis regresiones: perfiles, despertar, persistencia, patrullas, alertas y límites rectangulares. Chrome añade una escena de prueba con dormido y reptante, captura y comprobación del estado tras guardar. No sustituye una prueba manual de dificultad ni de rendimiento.

## INFECTED II

Seis regresiones sobre búsqueda limitada, sigilo, separación, rastreador y asedio. Prueba de GameScene sin renderer verifica persecución, última posición conocida, olvido y avance hacia Can Lluc. Chrome comprueba indicador de ruido y estado guardado de infectados. Pendiente equilibrio manual.

## INFECTED III

Cinco regresiones sobre roles, migración, preparación, daño, interrupción y recompensa única. Simulación GameScene prueba esquiva, contraataque y golpe; Chrome prueba HUD y guardado del encuentro de fábrica. No se afirma equilibrio manual ni se añaden jefes obligatorios al final.

## SURVIVORS I

Seis regresiones: migración, restricciones de tareas, producción limitada, escasez, duelo y defensa. Chrome prueba asignación desde el cuaderno y persistencia. Pendiente equilibrio manual de varios días y revisión de interfaz.

## SURVIVORS II

Seis regresiones: límites diarios, conflicto, disciplina, acogida, objetivos personales y estrés. Chrome amplía la prueba del cuaderno con conversación persistente. Pendiente ejecución completa de CI y prueba manual prolongada.
