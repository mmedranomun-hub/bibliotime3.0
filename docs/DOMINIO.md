# bibliomapa.es: vigilancia, tráfico y rentabilidad

Dominio comprado por Marcos (octubre 2026). Lo lee la tarea «Bibliomapa · vigía del dominio» dos veces al día.
Objetivos 7 y 8 de `docs/OBJETIVOS.md`.

## 1. Comprobaciones de cada vuelta (desde fuera, como un visitante)
Desde la nube el `curl` a webs externas suele estar bloqueado: usa WebFetch (y WebSearch para Google).
1. `https://bibliomapa.es` y `https://www.bibliomapa.es` responden (si www no redirige a la raíz, apúntalo).
2. Título, cabecera («Bibliotecas de España») y metas: deben coincidir con `index.html` de `origin/main`.
3. `https://bibliomapa.es/robots.txt` y `/sitemap.xml` existen y apuntan a bibliomapa.es; una ficha y una página de
   ciudad de `bibliotecas/` cargan (si 404: esas páginas solo existen en la rama del bucle y no están publicadas).
4. Google: `site:bibliomapa.es` (cuántas páginas salen) y 3 búsquedas objetivo, p. ej. «bibliotecas abiertas Pamplona»,
   «biblioteca abierta domingo Madrid», «salas de estudio 24 horas Valencia»: ¿aparece bibliomapa.es? ¿en qué puesto?
5. Desfase: `git log --oneline origin/main..<rama del bucle> | wc -l` y fecha del commit más antiguo sin publicar.
6. Velocidad de la web publicada: si hay herramienta, PageSpeed Insights de la portada (móvil).
Si algo de 1-3 falla, es lo primero del informe y se avisa a Marcos al momento.

**Cómo leer la web (revisión del optimizador 23-12-2026).** Del 22-12 18:22 al 23-12 19:22 hubo 3 vueltas seguidas sin dato:
el `curl` da 403 del proxy (bibliomapa.es no está en los dominios permitidos de las tareas) y el lector web pedía un
permiso que nadie contesta. Pásale al lector web las URL **literales**, una a una: `https://bibliomapa.es/`,
`https://www.bibliomapa.es/`, `https://bibliomapa.es/robots.txt`, `https://bibliomapa.es/sitemap.xml`,
`https://bibliomapa.es/bibliotecas/examenes/madrid/`, `https://bibliomapa.es/bibliotecas/universidades/universidad-de-sevilla/`.
Si la primera vuelve con un bloqueo de permiso, no intentes las demás: no es un fallo de la web.

**Si no puedes leer la web, la vuelta no se pierde:** (a) pasa a BACKLOG «## Siguientes» las «Tareas para el bucle» del
`docs/seo/*.md` más reciente que falten (marcando con su commit las que ya estén hechas en la rama); (b) del 2 al 9-1-2027,
busca con WebSearch la nota de la Comunidad de Madrid sobre la ampliación de horarios por exámenes y déjala con fuente y
fecha en su tarea «Dominio ·»; (c) si falta el informe `docs/seo/` del lunes, apúntalo **una vez** como petición a Marcos.

**No repetir.** Si todo sigue igual que en tu vuelta anterior (mismo bloqueo, mismo PR abierto, sin cifras nuevas), no
reescribas el informe: una sola línea «sin cambios desde <fecha hora> (motivo) · N commits sin publicar» en la sección de
hoy y otra corta en el registro; en `OBJETIVOS.md` sustituye tu entrada anterior de «Hoy» (no acumules). Avisa a Marcos
solo si hay algo nuevo o han pasado 48 h desde el mismo aviso; mientras haya un PR hacia main abierto, el aviso empieza por
«Fusiona el PR #N antes del 30-12 (Google debe ver los títulos y las aperturas de enero antes del 7-1)» y el resto de
peticiones van debajo en una sola línea.

## 2. Tráfico (lo que se puede medir y lo que no)
- **Estado (22-12-2026):** Vercel Web Analytics encendida (15-11) y Search Console verificada; los informes semanales con
  cifras reales llegan a `docs/trafico/` y `docs/seo/`. Falta enviar `sitemap.xml` en GSC y Bing (acción de Marcos).
  Línea base: 141-278 visitantes/semana (nov-dic), GSC 28 días 365 clics · 69.600 impr. · CTR 0,5 % · pos. 10,2.
- (Histórico) Antes del 15-11 no había analítica; lo de abajo fue la recomendación que se siguió.
- Recomendado, en este orden (todo sin cookies → sin banner de consentimiento, compatible con la política de privacidad
  actual si se añade una línea):
  1. **Vercel Web Analytics** (si la web está en Vercel): se activa en el panel del proyecto; luego el bucle añade
     `<script defer src="/_vercel/insights/script.js"></script>`. Gratis en el plan básico con límite de eventos.
  2. **Google Search Console**: verificar el dominio por DNS y enviar `sitemap.xml` (paso a paso en `docs/SEO.md`, «Verificar bibliomapa.es en Google Search Console»). Da clics e impresiones de Google
     por búsqueda y por página: es la métrica clave del SEO.
  3. Alternativas si no es Vercel: GoatCounter, Plausible o Umami (sin cookies).
- El bucle puede preparar el código y el texto de privacidad, pero **activar cuentas lo hace Marcos**.
- Cuando haya datos: visitas/semana, % móvil, páginas de entrada (¿las de ciudad funcionan?), retención (vuelven al
  día siguiente), y la estrella polar (minutos de estudio por usuario activo).

## 3. Rentabilidad: opciones y umbrales (para decidir con datos, no antes)
| Opción | Cuándo tiene sentido | Riesgo |
|---|---|---|
| Anuncios (AdSense u otra red) | Solo en las páginas de ciudad y fichas (tráfico de Google), nunca dentro del modo estudio. Con pocos miles de visitas al mes da muy poco dinero | Banner de cookies, peor velocidad y SEO, choca con «app para concentrarse» |
| Afiliación (libros de oposiciones, MIR, material) | Con usuarios que estudian oposiciones/MIR: enlaces útiles en una sección propia | Poco ingreso hasta tener volumen; hay que declararlo |
| Patrocinio local (academias, residencias, cafeterías de estudio) | En una ciudad con usuarios reales (Pamplona primero) | Requiere vender a mano |
| Premium (bosques/especies, estadísticas avanzadas, salas privadas) | Con usuarios que vuelven cada día | Pocos pagan; hay que mantener lo gratis útil |
| Universidades / colegios mayores (licencia o versión propia) | Con datos de uso que enseñar | Ciclos de venta largos |
| Vender la web | Se vende por ingresos o tráfico demostrables; sin ellos vale poco más que el dominio y el código | Pierdes el proyecto |

Lectura con datos (22-12-2026): ~650 visitantes/mes → los anuncios no compensan todavía; la palanca es el CTR de
Google (0,5 %) y el pico de exámenes de enero. Escalera de monetización acordada: `docs/CRECIMIENTO.md` §6.
**Investigación de negocio (lunes 28-12-2026).**
- *AdSense en webs educativas:* RPM medio 10-30 $ por 1.000 páginas vistas y CPC 1-4 $, según un blog de proveedor SEO
  (Ranktracker, 24-1-2025); son cifras genéricas/EE. UU., **sin dato para España** (suele ser menor). Con ~1.000-2.000
  páginas vistas/mes (dic. 2026) serían como mucho 10-60 $/mes. Fuente: https://www.ranktracker.com/es/blog/how-much-do-educational-websites-earn-with-adsense/
  y https://www.ranktracker.com/es/blog/adsense-revenue-by-niche-how-much-can-you-earn/
- *Cómo monetiza Forest:* gratis con anuncios fuera de las sesiones; suscripción Plus 5,99 $/mes o 35,99 $/año (EE. UU.,
  desde dic. 2025; el Pro de pago único ya no se vende); cristales 0,99-21,99 $; árboles reales solo en Plus.
  Fuente: https://makeheadway.com/blog/forest-app-review/ (reseña de un competidor, act. 1-12-2026). AppGoblin estima
  50 M descargas Android y «100 K $+/mes», 46 % compras · 54 % anuncios (estimación, no dato oficial):
  https://appgoblin.info/apps/cc.forestapp
- *Conclusión:* freemium con suscripción y cosméticos, anuncios nunca dentro del estudio. Siguiente lunes: qué piden las
  universidades / colegios mayores para licenciar una app de estudio, o Studyverse.

## 4. Informe del vigía
`docs/informes/dominio-AAAA-MM-DD.md` (uno por día; la vuelta de la tarde añade al de la mañana): estado de las
comprobaciones, desfase main/rama, presencia en Google, tráfico si lo hay, 1-3 recomendaciones concretas y qué
necesita de Marcos. Línea en el registro de `docs/BUCLE.md`.
