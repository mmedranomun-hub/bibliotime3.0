# Objetivos de Bibliomapa (los lee el bucle director)

El bucle director (`docs/BUCLE.md`) elige cada vez el trabajo que más acerca la app a estos objetivos.
Las cifras actuales salen de `python3 scripts/probar.py --guardar` (historial en `docs/METRICAS.md`).
Marcos puede reordenar o cambiar cualquier objetivo: el bucle obedece este archivo.

**Estrella polar** (cuando haya analítica sin cookies, tarea «Analítica» del backlog): minutos de estudio a la
semana por usuario activo, con árbol sano. Todo lo demás existe para mover esta cifra.

## Puerta de calidad (se comprueba SIEMPRE, antes y después de cada cambio)
| Métrica | Hoy (08-11-2026) | Exigencia |
|---|---|---|
| Pruebas de `scripts/probar.py` | todas en verde (30-12 17:44, con las pruebas nuevas del probador; 100/100 el 22-12) | todas en verde; si una falla, arreglarla es la prioridad 1 |
| Errores de JavaScript | 0 | 0 |

## Objetivos (en orden de prioridad; peso entre paréntesis)
| # | Objetivo | Métrica | Hoy | Meta | Fecha |
|---|---|---|---|---|---|
| 1 | **Útil en toda España** (×3): que cualquier estudiante encuentre su biblioteca con horario fiable | provincias con horario verificado | 51/51 ✅ | 51/51 (al menos la capital) | 30-11-2026 |
| | | bibliotecas con horario verificado | 1013 ✅ (22-12 11:54; 437 abren el sábado) | 300 | 31-12-2026 |
| 2 | **Temporada de exámenes** (×3): aperturas extraordinarias y salas 24 h (UNAV 1-dic, UPNA 15-dic) | ciudades con calendario de exámenes cargado (solo fuente oficial) | 14 (22-12: + Málaga, Santiago, Lugo, US y UAM; 38 entradas vigentes). UB y UV sin aperturas 2026-27; 3 🔴 de exámenes y festivos abiertos (BACKLOG, bloque «🔴 Exámenes») | Pamplona, Madrid, Barcelona, Valencia, Sevilla | 30-11-2026 |
| 3 | **Hábito y dopamina sana** (×2): volver cada día a estudiar | tareas «Dopamina ·» hechas · pruebas de recompensas en verde | 77 tandas (última 22-12: insignia «🧊 3/3 · racha protegida») | 1 mejora por día | continuo |
| 4 | **SEO bibliomapa.es** (×2): salir arriba en «bibliotecas abiertas en <ciudad>» | páginas generadas · páginas con horario verificado | 1522 páginas, sitemap 1532 URL (22-12: títulos con la consulta exacta de Search Console) | +1 página por biblioteca con horario | continuo |
| 5 | **Rápida en móvil** (×1) | carga con CPU 4× (ms) · app.js gzip (KB) | 1115 ms ✅ (22-12, primera cifra con markercluster) · 93,8 KB ✅ | ≤ 1500 · ≤ 95 | 30-11-2026 |
| 6 | **Lista para Google Play** (×1) | bloqueantes del backlog resueltos | ver «Pendiente del usuario» (01-11: atajos de la app instalada hechos) | 0 que dependan del código | 17-11-2026 |
| 7 | **Que llegue a la gente** (×3, pedido por Marcos el 10-11-2026): lo que hace el bucle no sirve si bibliomapa.es no lo sirve | commits de la rama del bucle que aún no están en `main` (lo que ve la web) · ¿bibliomapa.es responde y coincide con main? | 31-12 08:22: 50 commits sin publicar, el más antiguo del 22-12 (~9 días: meta incumplida); PR #21 abierto y limpio, sin fusionar pasada la fecha pedida (30-12); web sin leer por permiso (última lectura 27-12, igual a main) | 0 pendientes de más de 7 días; la web siempre igual que main | continuo |
| 8 | **Tráfico y rentabilidad** (×2, pedido el 10-11-2026): saber cuánta gente entra y cómo sacarle rendimiento | analítica instalada · visitas/semana · páginas indexadas en Google · ingresos | analítica ✅ y GSC ✅; 141 visitantes/sem (8-14 dic), CTR 0,5 %, 1.120 indexadas; sitemap sin enviar; 0 €; sin cifras nuevas desde el 15-12 (31-12) | analítica sin cookies + Search Console + 1.ª decisión de monetización tomada por Marcos | 30-11-2026 |

## Cómo elige el director
1. Si la puerta de calidad falla → arreglar eso y nada más.
1b. Hasta el 31-1-2027 (temporada de exámenes), antes que nada los trozos del bloque «🔴 Exámenes» de `## Siguientes`
   en BACKLOG.md, en su orden: un «Abierta» falso manda a alguien a una puerta cerrada y es peor que un «Cerrada» falso
   (optimizador, 30-12).
1c. Las celdas «Hoy» de las tablas de arriba tienen como mucho 200 caracteres: la cifra de hoy y la fecha. El historial
   va a `docs/METRICAS.md` (optimizador, 30-12: llegaban a 6.600 caracteres que todas las tareas leían en cada vuelta).
2. Para cada objetivo: hueco = (meta − hoy) / meta × peso × urgencia (urgencia = 2 si faltan ≤ 21 días para su fecha).
3. Toma los 2-3 objetivos con más hueco **que no choquen entre sí** (archivos distintos) y lanza un agente por cada uno.
4. Nunca dos ejecuciones seguidas solo de «dopamina»: alterna producto (3) con crecimiento (1, 2, 4).
4b. Nada de micro-retoques repetidos: si las 3 últimas líneas del registro de un objetivo son ajustes de menos de 20
   líneas sobre lo mismo (p. ej. el brillo del cofre, el mismo `BreadcrumbList`), ese objetivo descansa y se elige otro.
   Prioriza también las tareas «Usuario ·» que deja el bucle de pruebas como usuario (son fallos vistos de verdad).
5. Si un objetivo no tiene tareas en el backlog, el agente crea 1-3 tareas concretas con «Objetivo N ·» y hace la primera.

## Lo que el bucle NO hace nunca
- Inventar datos (horarios, aforos, cifras de usuarios), fusionar en `main`, tocar Supabase en producción,
  publicar en Google Play o en redes, gastar dinero, ni borrar tareas programadas.

## Prioridades de crecimiento (Marcos, 15-11-2026) — mandan sobre los pesos de arriba en los Objetivos 4 y 8
- **Al empezar cada vuelta**: `git fetch origin && git merge --no-edit origin/main`. En main están la estrategia
  (`docs/CRECIMIENTO.md`), los informes semanales con datos reales de Search Console y visitas (`docs/seo/`,
  `docs/trafico/`) y lo que ya está publicado (la rutina local de Marcos publica cada día lo de esta rama).
- **Objetivo 4 (SEO + GEO)** pasa de pulir JSON-LD (regla 4b: descansa) a **contenido que gane búsquedas**, en el orden
  de `docs/CRECIMIENTO.md` §2-§3: primero «época de exámenes enero 2027» y «24 horas» por ciudad (15 ciudades),
  luego festivos de diciembre, guías «dónde estudiar en <ciudad>» y opositores. Siempre con fuente y fecha.
- **GEO** (§4): página `/datos/` con metodología y CSV abierto de las verificadas, frases citables con fecha.
- **Enlaces** (§5): `docs/ENLACES.md` con destinos y textos listos (Marcos los envía) y widget «¿Está abierta?».
- **Objetivo 8**: analítica ✅, Search Console ✅ e IndexNow ✅ desde el 15-11. Cada lunes llega `docs/seo/<fecha>.md`
  con «Tareas para el bucle»: pásalas a BACKLOG y priorízalas por encima de las tareas sin datos.
- **Dinero** (§6): solo preparar lo que Marcos haya decidido en `docs/CRECIMIENTO.md`; nada de anuncios ni afiliados
  sin su decisión escrita allí.
