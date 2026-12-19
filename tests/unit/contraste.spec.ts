import { describe, expect, it } from 'vitest'

/** Contraste WCAG 2.x entre dos colores #rrggbb. */
function luz(hex: string): number {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
function ratio(a: string, b: string): number {
  const [x, y] = [luz(a), luz(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

// Colores de Tailwind v4 usados en la interfaz (paleta de docs/guía de diseño).
const C = {
  white: '#ffffff', slate50: '#f8fafc', slate500: '#64748b', slate600: '#475569', slate700: '#334155', slate900: '#0f172a',
  sky700: '#0369a1', sky800: '#075985', sky900: '#0c4a6e', sky100: '#e0f2fe',
  green50: '#f0fdf4', green700: '#15803d', green900: '#14532d',
  red50: '#fef2f2', red700: '#b91c1c', red800: '#991b1b',
  amber50: '#fffbeb', amber900: '#78350f', amber700: '#b45309',
  orange50: '#fff7ed', orange900: '#7c2d12', teal50: '#f0fdfa', teal700: '#0f766e', teal900: '#134e4a',
  focus: '#1d4ed8',
}

const TEXTO: [string, string, string][] = [
  ['texto principal / fondo', C.slate900, C.slate50],
  ['texto secundario / fondo', C.slate700, C.slate50],
  ['blanco / primario sky-700', C.white, C.sky700],
  ['sky-100 / primario (etiqueta del hero)', C.sky100, C.sky700],
  ['sky-900 / blanco (botón secundario)', C.sky900, C.white],
  ['sky-900 / sky-100 (hora de cada paso)', C.sky900, C.sky100],
  ['blanco / teal-700 (botones del acompañante)', C.white, C.teal700],
  ['blanco / green-700 (paso hecho)', C.white, C.green700],
  ['green-900 / green-50 (Completado)', C.green900, C.green50],
  ['red-800 / red-50 (Crítico, Necesita ayuda)', C.red800, C.red50],
  ['amber-900 / amber-50 (Fecha cambiada)', C.amber900, C.amber50],
  ['orange-900 / orange-50 (No hacer)', C.orange900, C.orange50],
  ['teal-900 / teal-50 (Llevar)', C.teal900, C.teal50],
]

describe('contraste de la paleta', () => {
  it.each(TEXTO)('texto ≥ 4,5:1 — %s', (_n, a, b) => {
    expect(ratio(a, b)).toBeGreaterThanOrEqual(4.5)
  })
  it('texto principal y secundario cumplen AAA (7:1)', () => {
    expect(ratio(C.slate900, C.slate50)).toBeGreaterThanOrEqual(7)
    expect(ratio(C.slate700, C.slate50)).toBeGreaterThanOrEqual(7)
  })
  it('controles: borde de campos y casillas ≥ 3:1 sobre blanco (WCAG 1.4.11)', () => {
    expect(ratio(C.slate500, C.white)).toBeGreaterThanOrEqual(3)
    expect(ratio(C.slate600, C.white)).toBeGreaterThanOrEqual(3)
    expect(ratio(C.sky700, C.white)).toBeGreaterThanOrEqual(3)
  })
  it('foco de dos tonos: azul sobre blanco y anillo blanco sobre rellenos de color', () => {
    expect(ratio(C.focus, C.white)).toBeGreaterThanOrEqual(3)
    expect(ratio(C.white, C.sky700)).toBeGreaterThanOrEqual(3)
    expect(ratio(C.white, C.teal700)).toBeGreaterThanOrEqual(3)
    expect(ratio(C.white, C.green700)).toBeGreaterThanOrEqual(3)
  })
})
