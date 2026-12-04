---
name: roma
description: Reglas de trabajo para el juego "Roma Imperial" (este repo). Úsala SIEMPRE al empezar cualquier tarea en este proyecto, tras un /clear, o cuando el usuario escriba "Menu". Ahorra tokens: lee primero BITACORA.md y solo la sección de código necesaria.
---

# Roma Imperial — forma de trabajar

## 1. Al empezar (o tras /clear)
1. Lee `BITACORA.md` (raíz del repo). Es la memoria del proyecto: mapa de secciones, estado y últimos cambios.
2. NO leas archivos completos. Localiza con `Grep` (ancla de la tabla de secciones) y lee solo ese rango con `Read offset/limit`.
3. No repitas exploraciones ya resumidas en la bitácora.

## 2. Comando "Menu"
Si el usuario escribe **Menu** (o "menú"): muestra la sección `## MENÚ` de `BITACORA.md` tal cual, en una tabla corta (edificio → acciones). No leas código para esto.

## 3. Trabajo por secciones
- El usuario trabaja una sección cada vez (Coliseo, Foro, Circo, etc.). Toca solo los archivos/funciones de esa sección según la tabla de la bitácora.
- Ediciones: `Edit` o reemplazos exactos con python (assert de que el texto aparece 1 vez). Nunca reescribas un archivo entero si basta un cambio.
- No añadas jugabilidad que el usuario no haya pedido.
- Sin textos educativos largos ni formalidades en el juego: el usuario quiere acción directa y realista.

## 4. Probar barato
- Un único script Playwright con `devices['iPhone 13']` en el scratchpad; teletransporta (`player.x/y`) en vez de caminar; 1–2 capturas como máximo; mira `pageerror`.
- No pegues salidas largas; filtra con grep.

## 5. Al terminar cada edición (obligatorio)
1. Añade 1–3 líneas a `## REGISTRO` de `BITACORA.md` (fecha, qué cambió, archivos).
2. Si cambian funciones/anclas o acciones de edificios, actualiza `## SECCIONES` y `## MENÚ`.
3. Publica el artefacto (publish_files, slug en la bitácora) y haz commit + push a la rama de trabajo.
4. Responde en español, breve, sin repetir frases.
