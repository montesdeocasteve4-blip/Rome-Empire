# BITÁCORA — Roma Imperial (113 d.C.)

Juego HTML5 canvas, vista cenital cartoon, móvil primero. Unidades: metros. Abrir `index.html`.
Artefacto: slug `37d72d46-befe-4aac-8410-309dd99bee23` · https://claude.ai/artifact/7twDcB8s8R37jTXf2s6zzn
Última versión publicada: `1796348879-3ae8` (usar como base_version).
Rama: `ccr-c0326a7f-egurjg`. Publicar: index.html + js/*.js con publish_files.

## SECCIONES (dónde está cada cosa)
| Sección | Archivo | Anclas para Grep |
|---|---|---|
| Núcleo: canvas, cámara, texturas, joystick, teclas | js/core.js | `resize`, `const T`, `joy`, `onKey` |
| Primitivas y edificios genéricos | js/draw.js | `function temple`, `hall`, `basilica`, `insula`, `stall`, `domus`, `arch` |
| Personas / animales / carros (dibujo) | js/draw.js | `function person`, `animal`, `chariot` |
| Coliseo exterior (fachada) | js/draw.js + js/game.js | `colosseumGround`, `ENTRADA DE HONOR`, `const COL` |
| Circo Máximo | js/draw.js + world.js | `circusBuild`, `window.CIRCUS` |
| Mapa completo (todos los edificios) | js/world.js | `function buildWorld`, comentarios `// ----` |
| Puntos de interés / nombres de zonas | js/world.js | `poi(`, `ZONES`, `placeName` |
| Colisiones y suelo | js/world.js | `function hit`, `buildSolidGrid`, `drawGround` |
| NPCs: aspectos y comportamientos | js/npcs.js | `const L`, `stepNpc`, `moveTo`, `drawNpc`, `buildPeople` |
| Escenas, chunks, interior del Coliseo | js/scenes.js | `snapshot`, `useScene`, `drawChunks`, `colosseumInteriorGround`, `interiorHit`, `buildColosseumInterior` |
| Combates de gladiadores | js/quest.js | `ST =`, `organize`, `startFight`, `stepFighter`, `strike`, `appeal`, `endFight`, `questDraw` |
| Diálogos / toast / objetivo | js/quest.js | `showLine`, `talkSeq`, `toast`, `setObj` |
| Bucle principal, entrada/salida de escenas, minimapa | js/game.js | `function frame`, `goScene`, `miniBase`, `camFocus` |
| UI (botones, diálogo, minimapa) | index.html | `#act`, `#dlg`, `#mini`, `#stick` |

Coordenadas clave: Coliseo mundo cx 626, cy 275 (entrada de honor y≈340). Interior: AC=(450,300), AOX 94, AOY 78, arena ARX 41.5 × ARY 24. Jugador inicia (214,238).

## MENÚ (edificios y acciones)
| Edificio | Acciones |
|---|---|
| Anfiteatro Flavio (Coliseo) | Entrar por la entrada de honor (centro fachada sur). Dentro: hablar con el **Lanista** (sala oeste) o el **Cuestor** (pulvinar) → **Organizar combate** (5 parejas o al azar). Durante el combate: decidir **Missio / Iugula**. |
| Foro Romano (Rostra, Curia, basílicas, templos) | Explorar (gente ambiental: oradores, senadores, cambistas, sacrificio en Saturno). |
| Templo de Vesta / Atrio de las Vestales | Explorar. |
| Capitolio (Júpiter, Tabulario) | Explorar. |
| Arco de Tito, Meta Sudans, Coloso | Explorar. |
| Ludus Magnus | Explorar (entrenamiento de gladiadores). |
| Circo Máximo | Explorar (carreras de cuadrigas en bucle). |
| Palatino (palacios) | Explorar. |
| Foros imperiales (César, Augusto, Paz, Trajano, Columna, Mercados) | Explorar. |
| Subura, Termas de Trajano, Domus | Explorar. |
| Acueducto Claudio, Puerto del Tíber | Explorar (porteadores, barcas). |

## ESTADO ACTUAL
- Mapa completo con chunks (48 m) y grids espaciales; ~60 fps.
- Coliseo: interior separado (escena `INSIDE`), entradas realistas (honor sur, Triumphalis oeste, Libitinensis este).
- Combate: vida, aguante, bloqueo con escudo, críticos, red del retiario, sangre en la arena, gritos del público, árbitro que sigue la pelea, harenarii que se apartan y luego rastrillan la sangre. Al 20% de vida el caído pide clemencia → el jugador decide. Muerte: libitinarios retiran el cuerpo por el este. Empate a los 80 s (stantes missi).

## REGISTRO
- 2026-12-04 · Entrada de honor en la fachada sur del Coliseo; interior con salas y puertas reales.
- 2026-12-04 · Combates rehechos: sin tutorial ni preguntas; elegir pareja y luchar (quest.js reescrito; npcs.js: beh 'fight', `pspd`, `lie`; scenes.js: `HAREN`; game.js: `camFocus`, `questGround`).
- 2026-12-04 · Creada skill `.claude/skills/roma` y esta bitácora.
