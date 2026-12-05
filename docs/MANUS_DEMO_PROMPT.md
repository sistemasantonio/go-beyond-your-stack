# Prompt para Manus — Demo "Go beyond your stack" (eficiente, ≤3 min)

Copia y pega esto tal cual en Manus.

---

```
Vas a operar un navegador para que yo grabe una demo en pantalla de una aplicación
web para un hackathon. Esta grabación tiene un límite estricto de 3 minutos y se
evalúa que se vean 5 capacidades + 2 extensiones específicas, así que la eficiencia
y precisión de tus acciones importan mucho. Lee todas las instrucciones antes de
empezar.

No narres nada tú ni expliques por texto lo que haces — yo narro en voz mientras
grabo la pantalla. Tu trabajo es solo ejecutar las acciones exactas, en el orden
exacto, con las pausas indicadas (para que la interfaz se vea estable y yo tenga
tiempo de hablar sin que la pantalla cambie a mitad de frase).

URL de la aplicación: https://go-beyond-your-stack-wine.vercel.app/

═══════════════════════════════════════════
FASE 0 — Preparación del entorno (antes de cualquier grabación)
═══════════════════════════════════════════
1. Usa una ventana/pestaña nueva y limpia (sin otras pestañas abiertas, sin
   barra de marcadores visible si es posible).
2. Verifica que el zoom del navegador esté al 100%.
3. Ajusta el tamaño de la ventana a algo estándar y legible (por ejemplo
   1280x800 o similar) y no la cambies durante toda la sesión.
4. Abre la URL de la aplicación y espera a que cargue completamente.
5. Si ves cualquier popup de cookies/notificaciones del navegador, ciérralo
   antes de seguir.

═══════════════════════════════════════════
FASE 1 — ENSAYO EN SECO (silencioso, NO es la toma final)
═══════════════════════════════════════════
Antes de que yo empiece a grabar, haz una pasada completa de TODOS los pasos
de la FASE 2 (más abajo) una vez, rápido y sin pausas largas, solo para
confirmar que el sitio responde bien ahora mismo (sin errores 500, sin
timeouts). Al terminar el ensayo:
- Si todo funcionó: recarga la página principal ("/") para dejar el sitio
  listo, limpio, y en el estado inicial otra vez, y dime "Ensayo OK, listo
  para grabar".
- Si algo falló (error de red, botón no encontrado, mensaje de error en
  pantalla): detente inmediatamente y dime exactamente en qué paso y qué
  viste. No sigas ni improvises.

Espera mi confirmación de "Empieza a grabar ahora" antes de iniciar la FASE 2.
No reinicies el conteo de tiempo por tu cuenta.

═══════════════════════════════════════════
FASE 2 — TOMA FINAL (cronometrada, esto SÍ se graba)
═══════════════════════════════════════════
Sigue cada paso en el orden exacto. Los tiempos entre corchetes [mm:ss] son
el momento aproximado en que esa acción debería estar visible en el video;
ajusta tu ritmo para no adelantarte ni atrasarte más de ~3 segundos.

[00:00] La página principal "/" ya está cargada. No hagas nada todavía:
        deja la pantalla quieta 5 segundos (introducción hablada).

[00:05] — Capacidad 1: Skill profile —
  1. Clic en el campo "Your name", escribe: Jose
  2. Clic en el botón "A new stack".
  3. Clic en el textarea de la meta, escribe exactamente:
     Become productive building APIs in TypeScript with Node.js
  4. Clic en el campo "Skills you already have", escribe: Node.js
  5. Clic en la sugerencia "+ Node.js".
  6. Cambia el selector de nivel de ese skill a "advanced".
  [00:25] Pausa 2 segundos.
  7. Clic en "Generate my learning path".
  8. Espera a que cargue el dashboard (no lo fuerces, espera lo que tarde).

[00:35] — Capacidades 2 y 3: Gap analysis + Learning path, extensión Fast-track —
  9. Con la página ya en el dashboard, NO hagas scroll todavía: deja ver el
     panel superior "Catch-up" 3 segundos.
  10. Scroll lento hasta la sección "Learning path (gap → steps)".
  11. Deja la lista completa visible 6 segundos. Debe verse un paso
      "TypeScript" con la insignia morada "⚡ Fast-track via Node.js" y el
      texto "(~90 min · 5 × 20-min chunks)" — si NO aparece esa insignia,
      detente y avísame (significa que el paso 6 no se guardó bien).

[01:05] — Capacidad 4: Progress check + regeneración —
  12. Clic en el botón de estado ("To do") del paso "JavaScript" → pasa a
      "In progress".
  13. Pausa 1 segundo.
  14. Clic de nuevo en ese mismo botón → pasa a "Done".
  15. Pausa 2 segundos mostrando la barra de progreso actualizada.
  16. Scroll hasta "Already know one of these? Update and regenerate".
  17. Clic en el campo de búsqueda, escribe: API
  18. Clic en la sugerencia "+ API".
  19. Espera el mensaje "Regenerating path..." y a que desaparezca.
  [01:35] Pausa 3 segundos mostrando que "API" ya no está en la lista y que
      "JavaScript" sigue marcado como "Done".

[01:40] — Capacidad 5: Agent feature (incluye manejo de fallos de LLM) —
  20. Scroll hacia arriba hasta el panel con fondo gris que dice
      "Agent feature: fallback (LLM unavailable)".
  21. Deja ese panel visible 8 segundos (es el punto más importante para la
      evaluación: debe verse claramente el badge y la nota debajo).

[01:55] — Extensión Catch-up —
  22. Scroll hasta arriba del todo, al panel azul "Catch-up".
  23. Deja ese panel visible 8 segundos, mostrando "Last active today" y el
      texto "Suggested right now: 20 min on...".

[02:10] — Cierre —
  24. Scroll hasta el título "Jose's learning path" (arriba del todo).
  25. Deja la pantalla completamente quieta ahí 10 segundos (cierre hablado).

[02:25] Termina aquí. No cierres la pestaña. Dime "Toma completa, duración
        aproximada 2:25" y espera instrucciones.

═══════════════════════════════════════════
MANEJO DE ERRORES (en cualquier fase)
═══════════════════════════════════════════
- Si cualquier acción falla (elemento no encontrado, error de red, la página
  no responde en más de 5 segundos): DETENTE de inmediato. No reintentes
  clics al azar, no recargues por tu cuenta, no improvises otra ruta.
  Dime exactamente: qué paso estabas ejecutando, qué esperabas ver, y qué
  viste en su lugar.
- Nunca escribas datos distintos a los indicados arriba (los textos exactos
  importan para que se activen correctamente las insignias y el gap
  analysis).
- No abras pestañas nuevas, no uses el botón "← New profile", no recargues
  la página durante la FASE 2.

═══════════════════════════════════════════
AL TERMINAR — Checklist de verificación
═══════════════════════════════════════════
Después de la toma final, confírmame con una lista corta (sí/no) si lograste
ver en pantalla, sin errores:
[ ] Formulario de perfil enviado correctamente
[ ] Panel "Catch-up" visible
[ ] Insignia "⚡ Fast-track via Node.js" visible en el paso TypeScript
[ ] Cambio de estado de un paso (Done) y barra de progreso actualizada
[ ] Regeneración del path al añadir "API" (el paso "API" desaparece)
[ ] Panel "Agent feature: fallback (LLM unavailable)" visible con su nota
[ ] Ningún error 500 ni mensaje de error en ningún momento
```

---

## 📌 Notas rápidas antes de usarlo

- **Duración objetivo:** ~2:25 de acciones + tu narración hablada superpuesta,
  dejando margen bajo el límite de 3:00.
- Los textos exactos (`Jose`, `Node.js` / `advanced`, el texto de la meta, `API`)
  están elegidos para disparar correctamente el fast-track y la regeneración —
  no los cambies.
- La sección "code quality" (terminal con `npm test`) del guion original
  queda **fuera** de este prompt porque Manus solo controla el navegador; grábala
  tú aparte si quieres incluirla, o insértala en edición después.
- Si Manus reporta que falta la insignia de fast-track, probablemente el nivel
  de Node.js no quedó en "advanced" — dile que repita el ensayo en seco.
