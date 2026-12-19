# Guía de Diseño Visual y Accesibilidad (Adultos Mayores)

Este documento define la paleta de colores, la tipografía y las reglas de estilo en **Tailwind CSS** para el proyecto **Prepara tu procedimiento (Guía del paciente y su familia)**.

El objetivo es garantizar una experiencia de **máxima legibilidad, bajo cansancio visual y confianza clínica**, cumpliendo estrictamente con:
- **WCAG 2.1 AA** (y AAA en textos principales).
- **R5 / CA4:** Funcional en `360 px` de ancho con texto ampliado al **200 %** sin texto cortado ni scroll horizontal.
- **R6 / CA5 / CA6:** Navegación por teclado con foco visible y **estados que nunca dependan solo del color** (siempre acompañar con ícono + etiqueta textual + borde).

---

## 1. Paleta de Colores (Alto contraste y sin deslumbramiento)

Evitar el uso de blanco puro (`#FFFFFF`) sobre negro puro (`#000000`) para prevenir el efecto de deslumbramiento (*halation*) en personas con cataratas o presbicia.

| Rol / Uso | Token / Color | Clase Tailwind | Contraste / Notas |
| :--- | :--- | :--- | :--- |
| **Fondo principal (App)** | `#F8FAFC` / `#F9FAFB` | `bg-slate-50` | Reduce fatiga visual frente al blanco puro. |
| **Superficie de tarjetas** | `#FFFFFF` | `bg-white` | Acompañar siempre con borde `border border-slate-300`. |
| **Borde estructural** | `#CBD5E1` | `border-slate-300` | Más visible que sombras sutiles en pantallas con bajo brillo. |
| **Texto principal** | `#0F172A` | `text-slate-900` | Contraste **> 15:1 (AAA)** sobre blanco. |
| **Texto secundario / fechas** | `#334155` | `text-slate-700` | Contraste **> 9:1 (AAA)**. **Evitar** `slate-400`/`gray-400` en textos informativos. |
| **Primario ("Tu próximo paso")** | `#0369A1` | `bg-sky-700 text-white` | Azul clínico profundo. Transmite calma y cumple AA/AAA. |
| **Éxito (Paso completado)** | `#15803D` / `#F0FDF4` | `text-green-700 bg-green-50 border-green-700` | Siempre acompañado de ícono check (✓) y texto *"Listo"*. |
| **Crítico (Ayuno / Suspender)** | `#B91C1C` / `#FEF2F2` | `text-red-700 bg-red-50 border-l-4 border-red-700` | Siempre con ícono de alerta (⚠) y badge textual **"CRÍTICO"**. |
| **Cambio de fecha (Antes → Ahora)** | `#B45309` / `#FFFBEB` | `text-amber-700 bg-amber-50 border-l-4 border-amber-700` | Mostrar valor anterior tachado + etiqueta *"Antes:"* y *"Ahora:"*. |
| **Anillo de foco (Teclado - CA5)** | `#1D4ED8` | `focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-blue-700` | Visible en **todos** los controles interactivos. |

---

## 2. Tipografía (Optimizada para baja visión)

### Fuentes recomendadas (Google Fonts)
1. **Principal: `Atkinson Hyperlegible`**
   - Diseñada específicamente por el Braille Institute para personas con baja visión.
   - Diferencia claramente caracteres ambiguos (`I`, `l`, `1` y `0`, `O`).
2. **Alternativa de respaldo:** `Inter` o `Plus Jakarta Sans`.

### Escala tipográfica (SIEMPRE en `rem` para el zoom al 200 %)

| Elemento | Tamaño | Peso | Interlineado | Clases Tailwind |
| :--- | :--- | :--- | :--- | :--- |
| **Texto base (`body`)** | `1.125rem` (`18px`) | Regular (`400`) | `1.6` | `text-[1.125rem] leading-relaxed` |
| **Horas y fechas clave (ej. `00:30`)** | `1.5rem` – `1.875rem` | Bold (`700`) | `1.2` | `text-2xl sm:text-3xl font-bold tabular-nums` |
| **Títulos de tarjeta** | `1.25rem` (`20px`) | SemiBold (`600`) | `1.3` | `text-xl font-semibold` |
| **Badges / Etiquetas** | `0.875rem` – `1rem` | SemiBold (`600`) | `1.2` | `text-sm font-semibold` |

> **Regla importante:** Usar `tabular-nums` (`font-variant-numeric: tabular-nums`) en **todas** las horas y fechas para que los números queden alineados y sean fáciles de escanear. Evitar mayúsculas sostenidas en oraciones largas.

---

## 3. Reglas de Layout y Tailwind para `360 px` al `200 %` (CA4)

1. **Cero alturas fijas:** Nunca usar `h-12`, `h-16` o `h-screen` en contenedores con texto. Usar siempre `min-h-12` (`48px` mínimo para áreas de toque cómodas en adultos mayores) y padding vertical (`py-3`).
2. **Envoltura flexible:** Todos los encabezados de tarjeta, botones y badges deben incluir `flex-wrap gap-2` para que, al ampliar la fuente al 200 %, bajen limpiamente de línea sin cortarse ni generar scroll horizontal.
3. **Flujo de una sola columna en móvil:** Evitar tablas rígidas o grillas de múltiples columnas en pantallas menores a `640 px`.
4. **Semántica y lectores de pantalla:**
   - Usar `<button>`, `<input type="checkbox">`, `<fieldset>`, `<legend>` y `<label>` nativos.
   - Anunciar cambios de fecha y progreso con `aria-live="polite"`.

---

## 4. Snippet base sugerido para `index.html` y CSS global

```html
<!-- Google Fonts: Atkinson Hyperlegible -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap"
  rel="stylesheet"
/>
```

```css
/* src/style.css */
@layer base {
  html {
    font-family: 'Atkinson Hyperlegible', system-ui, -apple-system, sans-serif;
    font-size: 16px; /* Base relativa para que rem escale correctamente con el zoom */
    background-color: #F8FAFC;
    color: #0F172A;
  }

  body {
    font-size: 1.125rem; /* 18px efectivos */
    line-height: 1.6;
  }

  :focus-visible {
    outline: 3px solid #1D4ED8;
    outline-offset: 2px;
  }
}
```