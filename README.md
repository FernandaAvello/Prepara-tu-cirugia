# Prepara tu procedimiento — guía para cirugía ambulatoria

PWA en Vue 3 + TypeScript + Tailwind para que una persona mayor (o su acompañante) sepa **qué hacer, a qué hora y qué le falta** antes de una cirugía ambulatoria. Funciona en 360 px, con texto al 200 %, solo con teclado y sin conexión.

> **Todos los datos son 100 % ficticios.** Las instrucciones son ejemplos del desafío y no son indicaciones médicas reales. Los datos se leen solo de JSON locales (`src/data/`); no hay backend ni autenticación.

## Cómo probarlo

```bash
npm install
npm run dev          # desarrollo
npm test             # Vitest (lógica pura)
npm run test:e2e     # Playwright + axe (construye y sirve el build con service worker)
npm run build && npm run preview
```
Requiere Node 20+ y `npx playwright install chromium` la primera vez. `npm run shots` regenera las capturas de `docs/capturas/`.

Ruta rápida: en **Inicio**, tocar «PAC-061» (CA1–CA3), luego **Enfermera** → «Probar caso CA7».

## Problema de usuario priorizado

Quien se opera suele recibir una hoja con horas dispersas. Lo que más daño hace es **no saber cuándo dejar de comer o de tomar un medicamento**, y no darse cuenta si algo cambió. Por eso la pantalla principal muestra arriba el **próximo paso con fecha y hora exactas** y el avance (`2 de 7 pasos (28%)`); si la fecha de la cirugía cambia, todo se recalcula y cada hora muestra **Antes** y **Nuevo**. Para el equipo clínico, la vista Enfermera detecta a quien está a menos de 24 h y aún no marca un paso crítico.

## Decisiones de diseño

- **Dominio puro** (`src/domain/`, sin Vue): fechas, plan, diferencias, triage, decodificador N°231 y texto de resumen. Se prueban con Vitest usando `ejemplos_aceptacion.json` como fuente de verdad.
- **Fechas sin zona horaria**: se parsean a mano y se calculan en minutos sobre `Date.UTC`, sin `new Date(texto)`, para evitar saltos por zona horaria. Los desfases fraccionarios (-11,5 h) son exactos.
- **Tipos fieles al JSON** (`paso_id`, `"no hacer"` con espacio, `pasos_marcados`…), sin renombrar los archivos fuente.
- **Orden cronológico real**: el JSON no viene ordenado por hora y hay empates; se ordena por fecha calculada con desempate estable.
- **Un cambio de fecha mueve todos los pasos** por igual, así que todos muestran Antes/Nuevo; el banner resume el desplazamiento y el motivo. Además se puede probar una fecha libre (solo PAC-061 y PAC-062 traen cambio en los datos).
- **Triage literal según la regla**: `0 < horas < 24` y algún paso crítico sin marcar, aunque ese paso aún no venza. En la tarjeta se informa si ya venció.
- **La lista de Enfermera no incluye a los 3 pacientes demo**, para que el caso CA7 dé exactamente PAC-063, PAC-067 y PAC-070.
- **Norma Técnica N°231**: los CSV oficiales se leen tal cual (`?raw`) y se usan para la dirección, la especialidad y el rótulo «Número de Historia Clínica». Los códigos quedan en un `<details>` «Detalles técnicos».
- **Accesibilidad**: elementos nativos, foco `:focus-visible` de 3 px, enlace «Saltar al contenido», foco al título al cambiar de vista, `aria-live` al marcar pasos/copiar/cambiar fecha, estados siempre con icono + texto + borde, `scroll-padding` para que la barra inferior no tape el foco.

### Alternativas descartadas
| Opción | Por qué no |
|---|---|
| Flutter / React Native | Instalación y revisión más pesadas; una PWA se abre con un enlace y cumple offline. |
| Pinia | Un composable reactivo con `localStorage` basta; menos dependencias. |
| Bottom sheet / modal para simular y copiar | Riesgo de trampas de foco; `<details>` nativo es accesible por defecto. |
| History mode del router | Exige configurar el servidor; hash history funciona offline y en cualquier hosting estático. |
| Tailwind v3 | La guía usa `outline-3`, que solo existe en v4. |

## Resultados de pruebas (ejecuciones reales)

| Prueba | Resultado |
|---|---|
| `vue-tsc` (TypeScript estricto) | sin errores |
| Vitest | **27 / 27** (CA1, CA2, CA3, CA7, bordes de 24 h y 0 h, N°231, integridad de datos) |
| Playwright (Chromium) | **27 / 27** |
| axe (`wcag2a/2aa/21a/21aa/best-practice`) | **0 violaciones** en las 4 vistas, con cambio de fecha y paneles abiertos |

| Criterio | Cómo se verifica |
|---|---|
| CA1, CA2 | `Desde las 00:30 del 12 de enero` y `06:30` en PAC-061 |
| CA3 | cambio a 13-01-2027 10:00 → 02:00 y 08:00 con «Antes:» / «Nuevo:» |
| CA4 | 360×800 con `html{font-size:200%}` en las 4 vistas: `scrollWidth <= innerWidth` y ningún elemento fuera de pantalla |
| CA5 | `Tab` recorre, `Space` marca, `Enter` envía; el foco tiene contorno visible y no queda bajo la barra |
| CA6 | axe en cada vista y estado |
| CA7 | 09:00 del 11-01-2027 → exactamente PAC-063, PAC-067, PAC-070; PAC-066 «Al día» |
| Offline | tras la primera carga, con la red cortada, la app recarga y navega |

No se ejecutó Lighthouse; axe es la verificación automática de accesibilidad usada.

### Límites conocidos
- El 200 % se simula con `font-size: 200 %` en la raíz (todo está en `rem`), no con el zoom real de cada dispositivo.
- Con texto al 200 % las etiquetas de la barra inferior («Establecimiento») pueden partirse dentro de la palabra para no desbordar; nada se corta ni obliga a desplazarse de lado.
- En la lista de Enfermera no hay nombres de paciente ni de acompañante en los datos, por lo que el buscador usa código y procedimiento, y «Llamar acompañante» es solo una simulación.

## Capturas
En `docs/capturas/`: móvil 360 px, móvil 360 px con texto al 200 % y escritorio, de cada vista, más el plan con cambio de fecha.

## Uso de IA
Se trabajó con **Spec-Driven Development** y Claude Code: primero se leyeron las especificaciones y los datos reales, se escribió un plan y se implementó en el orden tipos → dominio + pruebas → UI → Playwright/axe → PWA → documentación. La IA escribió el código; los criterios de aceptación, las capturas y los resultados de este documento provienen de ejecuciones reales.

**Tiempo invertido:** pendiente de completar por la autora.
