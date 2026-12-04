# BITÁCORA — Roma Imperial (113 d.C.)

Juego HTML5 canvas, vista cenital cartoon, móvil primero. Unidades: metros. Abrir `index.html`.
Artefacto: slug `37d72d46-befe-4aac-8410-309dd99bee23` · https://claude.ai/artifact/7twDcB8s8R37jTXf2s6zzn
Última versión publicada: `1796355308-68f4` (usar como base_version).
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
| Combates: datos, efectos, cámara | js/quest.js | `ST =`, `PAIRS`, `strike`, `appeal`, `ask`, `sweep`, `fightUpdate`, `camFocus` |
| Espectáculos: menú y unidades | js/quest.js | `organize`, `startShow`, `mkUnit`, `stepUnit`, `knock`, `checkEnd`, `resolve`, `huntEnd`, `dismount`, `carryOut`, `release` (abrazo del oso) |
| Dibujo gladiador / fieras | js/quest.js | `drawGladiator`, `head`, `weapon`, `shield`, `leg`, `drawBeast`, `drawBear` (npcs.js `drawNpc` lo llama si `n.glad`) |
| Ludus Magnus interior, reclutas, entrenamiento | js/ludus.js | `LC`, `ludusWalk`, `ludusGround`, `buildLudus`, `R` (roster), `newRecruit`, `train`, `lanistaMenu`, `centurionMenu`, `docMenu`, `ludusUpdate` |
| Sonido (Web Audio sintetizado) | js/sound.js + botón `#bsnd` | `SFX.clang/block/hit/whoosh/fall/roar/tuba/cheer/crowd` |
| Botones Salir / Ver combate | index.html `#cbar` + game.js `_cb` | `bexit`, `bwatch`, `Q.watch` |
| Diálogos / toast / objetivo | js/quest.js | `showLine`, `talkSeq`, `toast`, `setObj` |
| Bucle principal, entrada/salida de escenas, minimapa | js/game.js | `function frame`, `goScene`, `miniBase`, `camFocus` |
| UI (botones, diálogo, minimapa) | index.html | `#act`, `#dlg`, `#mini`, `#stick` |

Coordenadas clave: Coliseo mundo cx 626, cy 275 (entrada de honor y≈340). Interior: AC=(450,300), AOX 94, AOY 78, arena ARX 41.5 × ARY 24. Jugador inicia (214,238).

## MENÚ (edificios y acciones)
| Edificio | Acciones |
|---|---|
| Anfiteatro Flavio (Coliseo) | Opcional. Entrar por la entrada de honor (centro fachada sur). **Lanista** (sala oeste) o **Cuestor** (palco) → **Organizar espectáculo** (ahora solo): ⚔ esclavo contra esclavo (usa tus esclavos del Ludus; si pierden mueren) y 🦁 venatio (león/oso/toro/2 leones). Antes: duelo 1v1 (5 parejas o azar), catervarii 2v2/3v3, equites a caballo, venatio (león, oso, toro, 2 leones vs 3 cazadores). Se lucha hasta caer (sin rendiciones); **Ver combate** (cámara) y **Salir** del Coliseo cuando quieras (el combate sigue). |
| Foro Romano (Rostra, Curia, basílicas, templos) | Explorar (gente ambiental: oradores, senadores, cambistas, sacrificio en Saturno). |
| Templo de Vesta / Atrio de las Vestales | Explorar. |
| Capitolio (Júpiter, Tabulario) | Explorar. |
| Arco de Tito, Meta Sudans, Coloso | Explorar. |
| Ludus Magnus (puerta en mundo x768–778,y≈330; túnel al Coliseo por su lado oeste) | Entrar. **Lanista**: recibir esclavo (máx 6). **Centurión**: reclutar soldado, entrenar (palus, pesas, carrera, escudo). **Doctor**/Medicus. Hablar con un recluta: entrenarlo o ponerlo a descansar. Esclavo sube nivel con xp (atk/hp/vel/def). |
| Circo Máximo | Explorar (carreras de cuadrigas en bucle). |
| Palatino (palacios) | Explorar. |
| Foros imperiales (César, Augusto, Paz, Trajano, Columna, Mercados) | Explorar. |
| Subura, Termas de Trajano, Domus | Explorar. |
| Acueducto Claudio, Puerto del Tíber | Explorar (porteadores, barcas). |

## ESTADO ACTUAL
- Mapa completo con chunks (48 m) y grids espaciales; ~60 fps.
- Coliseo: interior separado (escena `INSIDE`), entradas realistas (honor sur, Triumphalis oeste, Libitinensis este).
- Coliseo ya no es misión: sin banner de objetivo ni marcadores "!".
- Combate: gladiadores dibujados de perfil con su equipo real (casco, manica, grebas, escudo y arma de su tipo), técnicas: golpe normal/fuerte, combos, esquiva (ligeros), golpe de escudo (pesados), choque de armas, derribo, red del retiario. Vida, aguante, bloqueo con escudo, críticos, red del retiario, sangre en la arena, gritos del público, árbitro que sigue la pelea, harenarii que se apartan y luego rastrillan la sangre. Sin rendiciones: se lucha hasta 0 de vida; el caído queda en la arena y lo retiran. Muerte: libitinarios retiran el cuerpo por el este. Empate a los 90 s. Al decidir, la arena queda libre al instante; la cámara sigue el desenlace unos segundos. Árbitro a ~6,5 m (stantes missi).

## REGISTRO
- 2026-12-04 · Eliminados gladiadores ambientales y pares/catervarii/equites. Nuevo js/ludus.js (Ludus Magnus enterable, reclutas, entrenamiento). quest.js: tipo `sla`, `rosterBack`; menú solo esclavo vs esclavo + venatio.
- 2026-12-04 · Entrada de honor en la fachada sur del Coliseo; interior con salas y puertas reales.
- 2026-12-04 · Combates rehechos: sin tutorial ni preguntas; elegir pareja y luchar (quest.js reescrito; npcs.js: beh 'fight', `pspd`, `lie`; scenes.js: `HAREN`; game.js: `camFocus`, `questGround`).
- 2026-12-04 · Creada skill `.claude/skills/roma` y esta bitácora.
- 2026-12-04 · Combates más vistosos (drawGladiator + técnicas), árbitro lejos, arena libre al instante, botones Salir/Ver combate, Coliseo opcional (sin misión).
- 2026-12-04 · Gladiadores con estilo chibi (cabeza grande, cara visible tras la rejilla); nuevos espectáculos: catervarii, equites (desmontan), venatio con fieras que suben del hipogeo. FIGHT ahora es {type,U[]}.
- 2026-12-04 · Bug: el asiento del palco estaba dentro de un sólido (no podías moverte); ahora (AC.x-2, AC.y+29.5). En grupo, el que se rinde se retira al muro. Más detalle: cámara lenta (F.slow), cansancio, heridas, desarmes, pañuelos (Q.wave); fieras: rugido, zarpazo, abrazo del oso (modes hug/held), lanzas clavadas (noSpear), tambaleo al morir (stagger), rastro de sangre.
- 2026-12-04 · Sonido sintetizado (sound.js, botón 🔊), combates hasta caer (eliminados appeal/ask/resolve), oso rehecho (drawBear: joroba, garras, se alza ~2,7 m).
- 2026-12-04 · Spawn del jugador movido frente a la entrada de honor del Coliseo (626,356). Idea pendiente: reclutar esclavos y entrenarlos en el Ludus Magnus (aún no construida).
