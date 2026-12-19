import type { TipoPaso } from '../types'

/**
 * El `tipo` de procedimientos.json ("hacer" | "no hacer" | "llevar") es una categoría interna
 * del dato, no un texto para el paciente. Aquí se traduce a lenguaje claro (R4).
 */
const ETIQUETA: Record<TipoPaso, string> = {
  hacer: 'Qué hacer',
  'no hacer': 'Qué evitar',
  llevar: 'Qué llevar',
}

export function etiquetaTipo(tipo: TipoPaso): string {
  return ETIQUETA[tipo]
}
