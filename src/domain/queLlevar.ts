import type { PasoCalculado } from '../types'

/** Pasos de tipo «llevar» (lista «Qué llevar»), en orden cronológico; las marcas son las del plan. */
export function pasosQueLlevar(plan: readonly PasoCalculado[]): PasoCalculado[] {
  return plan.filter((p) => p.tipo === 'llevar')
}

/** Cuántos de «Qué llevar» están listos, ej. `1 de 2 listos`. */
export function resumenQueLlevar(plan: readonly PasoCalculado[]): { listos: number; total: number; texto: string } {
  const lista = pasosQueLlevar(plan)
  const listos = lista.filter((p) => p.completado).length
  return { listos, total: lista.length, texto: `${listos} de ${lista.length} listos` }
}
