# Prepara tu Cirugía — guía para cirugía ambulatoria

PWA en Vue 3 + TypeScript + Tailwind para que una persona mayor (o su acompañante) sepa **qué hacer, a qué hora y qué le falta** antes de una cirugía ambulatoria. Funciona en 360 px, con texto al 200 %, solo con teclado y sin conexión.

> **Todos los datos son 100 % ficticios.** Las instrucciones son ejemplos del desafío y no son indicaciones médicas reales. Los datos se leen solo de JSON locales (`src/data/`); no hay backend ni autenticación.

## Cómo probarlo

**Versión en línea:** https://fernandaavello.github.io/Prepara-tu-cirugia/ (se publica sola desde `main` con GitHub Pages; tras abrirla una vez con internet, también funciona sin conexión).

Para ejecutarla en tu equipo:

```bash
npm install
npm run dev          # desarrollo
npm test             # Vitest (lógica pura)
npm run test:e2e     # Playwright + axe (construye y sirve el build con service worker)
npm run build && npm run preview
```
Requiere Node 20+ y `npx playwright install chromium` la primera vez. `npm run shots` regenera las capturas de `docs/capturas/`.

Ruta rápida: en **Inicio**, tocar «PAC-061» (CA1–CA3), luego **Enfermera** → «Probar caso CA7».

## Despliegue
La versión en línea se publica en **GitHub Pages** con un flujo de GitHub Actions (`.github/workflows/deploy.yml`): en cada push a `main` instala, corre `npm test`, hace el build y publica `dist/`. Si una prueba falla, no se despliega. Como el sitio vive en `/<repositorio>/`, el flujo define `BASE_PATH` y `vite.config.ts` lo usa como `base`; sin esa variable (desarrollo y pruebas) la base es la raíz. El router usa *hash*, así que recargar una ruta no necesita configuración del servidor.

## Historias de usuario → dónde se cumplen

| Historia | Dónde | Prueba |
|---|---|---|
| Paciente: ingresar el código y ver mi plan con fechas y horas | **Inicio**: campo grande «Escribe el código de tu cirugía» (acepta `PAC-061` o `CIR-4821`). «Mi plan» sin código pide el código ahí mismo | `historias.spec.ts`, CA1, CA2 |
| Paciente: ver ahora mismo lo siguiente | Tarjeta azul «Tu próximo paso» arriba de todo, con hora, avance y botón **Escuchar este paso** | R2 en `patient.spec.ts` |
| Paciente: marcar lo que ya hice | Botón grande **«Ya lo cumplí»** en cada paso (pasa a «Completado» en verde) y también en «Tu próximo paso» | `historias.spec.ts`, CA5 |
| Acompañante: compartir o ver una vista simple | **Copiar resumen**, **Compartir…** (si el dispositivo lo permite) y **Vista simple para acompañante** (`#/acompanante/PAC-061?m=S1,S2&i=…`): letra grande, solo lectura, con las marcas y la fecha del enlace | `historias.spec.ts` |
| Paciente: llevarme el plan | Tarjeta **Llévate tu plan**: **Descargar mi plan en PDF** (la cirugía, el centro médico y la lista de pasos, *Pendientes* y *Listos*) | `preferencias.spec.ts`, `hojaPlan.spec.ts` |
| Paciente o acompañante: resolver dudas | Página **Preguntas y palabras** (`#/ayuda`): preguntas frecuentes y glosario de términos de salud (R4), más «Cómo puedes ayudar» en la vista de acompañante. Textos en `src/data/ayuda.json` | `faseD.spec.ts` |
| Paciente: ver qué instrucciones cambiaron | Aviso «La fecha de tu cirugía cambió» con la lista «Qué instrucciones cambiaron» y Antes/Nuevo en cada paso | CA3, `historias.spec.ts` |
| Enfermera: quién tiene pasos críticos sin marcar a menos de 24 h | **Enfermera**: «3 pacientes necesitan ayuda», pasos críticos faltantes y «Llamar acompañante» (simulado) | CA7 |

## Navegación
Siempre hay una salida: la marca «Prepara tu Cirugía» (arriba) y la pestaña **Inicio** llevan al inicio; el plan tiene «Cambiar de paciente o código»; y la app recuerda al último paciente («Continuar con…»). Barra inferior: **Inicio · Mi plan · Centro · Enfermera** (4 pestañas con icono y texto; «Centro» abre la vista Establecimiento).

## Problema de usuario priorizado

Quien se opera suele recibir una hoja con horas dispersas. Lo que más daño hace es **no saber cuándo dejar de comer o de tomar un medicamento**, y no darse cuenta si algo cambió. Por eso la pantalla principal muestra arriba el **próximo paso con fecha y hora exactas** y el avance (`2 de 7 pasos (28%)`); si la fecha de la cirugía cambia, todo se recalcula y cada hora muestra **Antes** y **Nuevo**. Para el equipo clínico, la vista Enfermera detecta a quien está a menos de 24 h y aún no marca un paso crítico.

## Decisiones de diseño

- **Dominio puro** (`src/domain/`, sin Vue): fechas, plan, diferencias, triage, decodificador N°231, texto de resumen y contenido del PDF (`hojaPlan.ts`). Se prueban con Vitest usando `ejemplos_aceptacion.json` como fuente de verdad.
- **Fechas sin zona horaria**: se parsean a mano y se calculan en minutos sobre `Date.UTC`, sin `new Date(texto)`, para evitar saltos por zona horaria. Los desfases fraccionarios (-11,5 h) son exactos.
- **Tipos fieles al JSON** (`paso_id`, `"no hacer"` con espacio, `pasos_marcados`…), sin renombrar los archivos fuente.
- **Orden cronológico real**: el JSON no viene ordenado por hora y hay empates; se ordena por fecha calculada con desempate estable.
- **Un cambio de fecha mueve todos los pasos** por igual, así que todos muestran Antes/Nuevo; el banner resume el desplazamiento y el motivo. Además se puede probar una fecha libre (solo PAC-061 y PAC-062 traen cambio en los datos).
- **Triage literal según la regla**: `0 < horas < 24` y algún paso crítico sin marcar, aunque ese paso aún no venza. En la tarjeta se informa si ya venció.
- **La lista de Enfermera no incluye a los 3 pacientes demo**, para que el caso CA7 dé exactamente PAC-063, PAC-067 y PAC-070.
- **Norma Técnica N°231**: los CSV oficiales se leen tal cual (`?raw`) y se usan para la dirección, la especialidad y el rótulo «Número de Historia Clínica». Los códigos quedan en un `<details>` «Detalles técnicos».
- **Pensado para personas mayores**: botones de al menos 48 px (se comprueba en un test), letra base de 16 px con **selector de tamaño (A− / A+ hasta 150 %)** que se recuerda, botón de **alto contraste**, instrucciones explícitas («toca Ya lo cumplí»), texto en frases cortas y color con significado (azul = hacer o llevar, rojo = evitar y paso crítico, verde = hecho, ámbar = cambió) **siempre acompañado de icono y texto**.
- **Lectura en voz alta sin ajustes**: «Escuchar este paso» usa la voz del dispositivo, pero **elige sola la mejor voz en español** (`src/domain/voiceSelector.ts`: prefiere es-CL, luego es-419/es-MX/es-US y luego es-ES, y dentro de cada grupo las voces «Natural», «Online», «Neural» o «Premium» sobre las básicas). Antes de leer, el texto se prepara (`src/domain/speechText.ts`): las horas pasan a palabras («00:30» → «las doce y media de la noche»), se expanden `h`, `min`, `%` y `N°`, y se lee **frase por frase**, lo que mejora el ritmo y evita el corte de Chrome en textos largos. La velocidad es pausada y fija. Un panel de voz con selector y velocidad se probó y se quitó: era un control más que distraía y la voz elegida automáticamente basta. Solo suena un texto a la vez y la lectura se corta al cambiar de vista o al ocultar la pestaña.
- **Alto contraste**: botón en la cabecera (`aria-pressed`, se recuerda). Parte activado si el sistema pide más contraste (`prefers-contrast: more`) y la persona puede apagarlo. Cambia las variables de color del tema, así que ninguna utilidad queda a medias; los estados siguen sin depender solo del color.
- **PDF en vez de imprimir**: el botón «Imprimir» no hacía nada en varios celulares, porque el navegador móvil no siempre abre el diálogo de impresión. Ahora **«Descargar mi plan en PDF»** genera el archivo en el dispositivo (sin servidor y sin conexión) con jsPDF, que se carga solo al pedirlo para no pesar en la primera visita. El PDF lleva la **cirugía** (procedimiento, código y fecha), el **centro médico** (nombre, dirección y dónde llegar) y la **lista de pasos** en **Pendientes (n)** y **Listos (n)**, con casilla vacía o marcada, hora exacta, texto de advertencia en los pasos críticos y, si la fecha cambió, Antes y Nuevo. Es blanco y negro, con letra grande, e incluye al pie de cada página el aviso de datos ficticios. El contenido se arma en una función pura (`src/domain/hojaPlan.ts`) y el dibujo va aparte (`src/lib/pdfPlan.ts`).
- **Pocas cajas**: el recuadro se reserva para lo que importa: el próximo paso, el aviso de cambio de fecha, las alertas y los controles. Los pasos son tarjetas con fondo suave y borde de 1 px (azul, rojo o verde claro) y el tipo de paso siempre se dice con icono y texto; «Llévate tu plan» y «Para tu acompañante» llevan un borde fino; el resto (datos del paciente, centro, ayuda) es texto separado por espacio.
- **Etiquetas sin ruido**: en vez de poner chips para todo, cada dato se dice una vez, con la señal más fuerte, y solo si se sale de lo normal. El tipo del dato (`hacer` / `no hacer` / `llevar`) es una categoría interna y **se traduce** a lenguaje del paciente en el encabezado (`Paso 4 de 7 · Qué evitar`; ver `src/domain/tipoPaso.ts`) junto al icono de color; **Crítico** es un aviso rojo que explica por qué importa; **Completado** lo dice el botón verde; **Fecha cambiada** es el título del bloque Antes / Nuevo. «Pendiente» no se etiqueta (es el estado normal y el botón «Ya lo cumplí» ya lo dice). Los chips quedan solo donde son el estado principal: **Necesita ayuda / Al día** en Enfermera.
- **Accesibilidad**: elementos nativos, foco `:focus-visible` de 3 px, enlace «Saltar al contenido», foco al título al cambiar de vista, `aria-live` al marcar pasos/copiar/cambiar fecha, estados siempre con icono + texto + borde, `scroll-padding` para que la barra inferior no tape el foco.

### Alternativas descartadas
| Opción | Por qué no |
|---|---|
| Flutter / React Native | Instalación y revisión más pesadas; una PWA se abre con un enlace y cumple offline. |
| Pinia | Un composable reactivo con `localStorage` basta; menos dependencias. |
| Bottom sheet / modal para simular y copiar | Riesgo de trampas de foco; `<details>` nativo es accesible por defecto. |
| History mode del router | Exige configurar el servidor; hash history funciona offline y en cualquier hosting estático. |
| Tailwind v3 | La guía usa `outline-3`, que solo existe en v4. |
| Voz neuronal en la nube | Rompe R8 (sin backend), la privacidad y el modo sin conexión. |
| Audios neuronales pregrabados o un modelo de voz en el navegador (WASM) | Dan una voz más pareja, pero suman decenas de MB a la PWA, las horas dinámicas no se pueden pregrabar y no existe una voz es-CL. Se prefirió elegir la mejor voz instalada. |
| Notificaciones y recordatorios en el calendario (`.ics`) | Sin servidor las notificaciones solo avisan con la app abierta, y los recordatorios del calendario crean alarmas en el teléfono de la persona sin que lo haya pedido ni autorizado. No es un requisito del problema, así que se quitaron las dos opciones; el PDF queda como forma de llevarse el plan. |
| Lista «Qué llevar» aparte | Repetía los pasos de tipo «llevar» que ya están en el plan, con las mismas marcas: era un segundo control para lo mismo. Se quitó. |
| Botón «Imprimir» con hoja de impresión propia | Dependía de `window.print()`, que en el celular no siempre hace nada. Se reemplazó por un PDF que se descarga igual en celular y computador. |

## Resultados de pruebas (ejecuciones reales)

| Prueba | Resultado |
|---|---|
| `vue-tsc` (TypeScript estricto) | sin errores |
| Vitest | **101 / 101** (CA1, CA2, CA3, CA7, bordes de 24 h y 0 h, **cambio de hora de Chile con reloj fijo y 5 zonas horarias del equipo**, N°231, integridad de datos, **contraste de la paleta**, texto para voz y elección de voz, y contenido del PDF) |
| Playwright (Chromium) | **85 / 85** (CA1–CA7, las 6 historias, guía de diseño, letra al 150 % y 200 %, botones ≥ 48 px, sin conexión (también voz, alto contraste y PDF), lectura en voz alta con `speechSynthesis` simulado, alto contraste, descarga del PDF, ayuda y vista de acompañante. Los 7 generadores de capturas de `npm run shots` se omiten en la ejecución normal |
| axe (`wcag2a/2aa/21a/21aa/best-practice`) | **0 violaciones** en las 4 vistas, con cambio de fecha, paneles abiertos y **con alto contraste activado** |
| Lighthouse 13.9 (móvil, build servido, tras el último rediseño) | Accesibilidad **100**, Buenas prácticas **100** y Rendimiento **99–100** en las 4 vistas; SEO 91 (solo falta `robots.txt`, que no aplica a una demo) |

| Criterio | Cómo se verifica |
|---|---|
| CA1, CA2 | `Desde las 00:30 del 12 de enero` y `06:30` en PAC-061 |
| CA3 | cambio a 13-01-2027 10:00 → 02:00 y 08:00 con «Antes:» / «Nuevo:» |
| CA4 | 360×800 con `html{font-size:200%}` en las 4 vistas: `scrollWidth <= innerWidth` y ningún elemento fuera de pantalla |
| CA5 | `Tab` recorre, `Space` marca, `Enter` envía; el foco tiene contorno visible y no queda bajo la barra |
| CA6 | axe en cada vista y estado |
| CA7 | 09:00 del 11-01-2027 → exactamente PAC-063, PAC-067, PAC-070; PAC-066 «Al día» |
| Offline | tras la primera carga, con la red cortada, la app recarga y navega |

### Límites conocidos
- El 200 % se simula con `font-size: 200 %` en la raíz (todo está en `rem`), no con el zoom real de cada dispositivo.
- Con texto al 200 % en 360 px el texto es muy grande (36 px) y las palabras largas («medicamento») pueden partirse en dos líneas dentro de las tarjetas; nada se corta ni obliga a desplazarse de lado.
- La lectura en voz alta depende de las voces que tenga el dispositivo: si no hay ninguna en español, el botón no aparece, y la calidad cambia según el equipo (en Edge y Chrome suelen existir voces «Natural» u «Online» mucho mejores que las básicas). Las pruebas usan una voz simulada; el sonido real se revisó a mano.
- El PDF se genera con fuentes estándar y no es un PDF etiquetado: sirve para guardar y mostrar, pero la versión accesible para lector de pantalla sigue siendo la pantalla de «Mi plan». Las pruebas leen el contenido del archivo descargado; no se probó en cada visor de PDF.
- El enlace de la vista simple lleva las marcas y la fecha en la URL (no hay backend para sincronizar), así que muestra una «foto» del plan al momento de compartir.
- En la lista de Enfermera no hay nombres de paciente ni de acompañante en los datos, por lo que el buscador usa código y procedimiento, y «Llamar acompañante» es solo una simulación.

## Guía de diseño visual (adoptada con ajustes)
Se adoptó `docs/gu_a_de_dise_o_y_accesibilidad_color_y_tipograf_a.md`: fuente **Inter** (la alternativa que propone la guía; se descartó Atkinson Hyperlegible porque su cero con barra desconcertaba), fondo `slate-50`, primario **sky-700** sólido, texto base de 18 px, horas en negrita de 24 px o más con cifras tabulares y estados con color + icono + texto. Ajustes sobre la guía, y por qué:

| Tema | Decisión |
|---|---|
| Fuente | **Alojada en el proyecto** (`@fontsource`) y precacheada, no por Google Fonts: funciona sin conexión y no envía datos a terceros. Solo pesos 400 y 700 y solo el subconjunto latino (tildes y ñ). Inter sí tiene cifras tabulares, comprobado midiendo «1111» y «0000». Test: no hay solicitudes externas y carga sin red |
| Tamaño base | `html { font-size: 100% }`, no 16 px: respeta la letra que la persona configuró en su navegador. Cuerpo a 1,125 rem |
| Espaciado | En **px**, no `rem`: con texto al 200 % solo crece la letra; si los márgenes también se duplican, en 360 px la columna de texto queda de ~40 px y se parten las palabras |
| Foco | **Dos tonos**: anillo blanco + contorno azul `#1d4ed8`. Con solo azul, el foco no se ve sobre un relleno `sky-700` (contraste 1,13:1) |
| Bordes | Tarjetas con borde fino y suave (decorativo; el contenido ya se separa por espacio y títulos). **Campos, casillas y botones ≥ 3:1** (WCAG 1.4.11) |
| Texto mínimo | 16 px, también en badges y avisos (la guía permitía 14 px) |
| Colores | Sólidos, sin degradados, para poder medir el contraste. Textos de estado en tonos 800/900 (todos ≥ 4,5:1, probado en `contraste.spec.ts`) |
| Vocabulario | Se mantienen **Antes / Nuevo** y **Completado** del SPEC y CA3 (la guía decía «Ahora» y «Listo») |
| Alto contraste | Botón propio que oscurece el tema, activado por defecto con `prefers-contrast: more`, más soporte de `forced-colors`, en lugar de «evitar blanco puro», que solo aplica a modo oscuro |
| Barra inferior | Con letra ampliada (> 17 px por rem) pasa a **2 columnas** para que ninguna etiqueta se parta; se comprueba en normal, A+ al 150 % y 200 % |

## Capturas
Todas las capturas están en `docs/capturas/` y se generan con `npm run shots`.

### Móvil (360 px)
| Inicio | Mi plan | Vista para acompañante | Centro | Enfermera | Preguntas y palabras |
|---|---|---|---|---|---|
| <img src="docs/capturas/movil-360-inicio.png" alt="Inicio en móvil" width="180"> | <img src="docs/capturas/movil-360-plan.png" alt="Mi plan en móvil" width="180"> | <img src="docs/capturas/movil-360-acompanante.png" alt="Vista para acompañante en móvil" width="180"> | <img src="docs/capturas/movil-360-centro.png" alt="Centro en móvil" width="180"> | <img src="docs/capturas/movil-360-enfermera.png" alt="Enfermera en móvil" width="180"> | <img src="docs/capturas/movil-360-ayuda.png" alt="Preguntas y palabras en móvil" width="180"> |

### Móvil con texto al 200 %
| Inicio | Mi plan | Vista para acompañante | Centro | Enfermera | Preguntas y palabras |
|---|---|---|---|---|---|
| <img src="docs/capturas/movil-360-zoom200-inicio.png" alt="Inicio en móvil con texto al 200 %" width="180"> | <img src="docs/capturas/movil-360-zoom200-plan.png" alt="Mi plan en móvil con texto al 200 %" width="180"> | <img src="docs/capturas/movil-360-zoom200-acompanante.png" alt="Vista para acompañante en móvil con texto al 200 %" width="180"> | <img src="docs/capturas/movil-360-zoom200-centro.png" alt="Centro en móvil con texto al 200 %" width="180"> | <img src="docs/capturas/movil-360-zoom200-enfermera.png" alt="Enfermera en móvil con texto al 200 %" width="180"> | <img src="docs/capturas/movil-360-zoom200-ayuda.png" alt="Preguntas y palabras en móvil con texto al 200 %" width="180"> |

### Plan con cambio de fecha (Antes / Nuevo)
<img src="docs/capturas/movil-360-plan-cambio.png" alt="Plan con aviso de cambio de fecha y valores Antes y Nuevo" width="180">

### Escritorio
<img src="docs/capturas/escritorio-inicio.png" alt="Inicio en escritorio" width="400">
<img src="docs/capturas/escritorio-plan.png" alt="Mi plan en escritorio" width="400">
<img src="docs/capturas/escritorio-acompanante.png" alt="Vista para acompañante en escritorio" width="400">
<img src="docs/capturas/escritorio-centro.png" alt="Centro en escritorio" width="400">
<img src="docs/capturas/escritorio-enfermera.png" alt="Enfermera en escritorio" width="400">
<img src="docs/capturas/escritorio-ayuda.png" alt="Preguntas y palabras en escritorio" width="400">

## Proceso
El trabajo se hizo por fases, con un commit verificado por cada una (tipos, dominio y pruebas en verde antes de pasar a la interfaz):

| Fase | Qué se hizo | Cómo se comprobó |
|---|---|---|
| 1. Lógica pura | Tipos fieles a los JSON y funciones puras en `src/domain/`: fechas, comparación Antes/Nuevo, triage de 24 h y decodificador N°231 | Vitest con `ejemplos_aceptacion.json` (CA1, CA2, CA3, CA7) |
| 2. Base visual y PWA | Tailwind con foco visible, service worker, estructura de la app y estado guardado en el dispositivo | Carga sin conexión |
| 3. Vistas | Inicio, Mi plan, Centro y Enfermera | Revisión manual a 360 px |
| 4. QA y accesibilidad | CA1–CA7 como pruebas de Playwright, axe en cada vista y corrección de hallazgos | Playwright + axe |
| 5. Mejoras | Lectura en voz alta, alto contraste y PDF, rediseño visual, vista de acompañante y página de preguntas y glosario | Una prueba por función |
| 6. Calidad | Cambio de hora de Chile con reloj fijo y varias zonas del equipo, prueba sin conexión de lo nuevo, revisión de privacidad y Lighthouse | Vitest, Playwright y Lighthouse |
| 7. Entrega | README, capturas, revisión final y publicación en GitHub Pages | `npm test`, `npm run test:e2e`, `npm run build` y flujo de despliegue |

Algunas cosas se probaron y se descartaron (el panel de ajustes de voz, las notificaciones locales y una lista «Qué llevar» aparte); los motivos están en «Decisiones de diseño» y «Alternativas descartadas». Las pruebas no se debilitaron para hacerlas pasar: cuando una falló, se corrigió la app.

## Tiempo invertido
El desarrollo completo tomó **6 horas**, repartidas en tres etapas:

| Etapa | Duración | Actividades |
|---|---|---|
| Investigación y diseño | 1 h | Comprensión de los requerimientos y revisión de la documentación entregada. Definición del problema y lluvia de ideas sobre el diseño. Elección de las tecnologías. Investigación de criterios de accesibilidad para personas mayores. |
| Desarrollo | 4 h | Revisión del plan de implementación propuesto por Claude Code y ajuste de las instrucciones. Implementación por fases. Refinamiento del diseño, pruebas y corrección de hallazgos. |
| Documentación y entrega | 1 h | Redacción del README, revisión de lo producido y publicación del proyecto. |

La distribución refleja el enfoque de trabajo: una etapa inicial de investigación, para decidir con fundamento qué construir y con qué, y una de desarrollo guiada por especificaciones y pruebas. Cada fase se verificó con pruebas automatizadas antes de pasar a la siguiente.

## Uso de IA
Se trabajó con **Spec-Driven Development** y Claude Code: primero se leyeron las especificaciones y los datos reales, se escribió un plan y se implementó en el orden tipos → dominio + pruebas → UI → Playwright/axe → PWA → documentación. La IA escribió el código; los criterios de aceptación, las capturas y los resultados de este documento provienen de ejecuciones reales.
