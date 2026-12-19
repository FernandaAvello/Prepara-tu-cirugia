import type { PasoCalculado, Procedimiento, Progreso } from '../types'
import { addHours, formatPaso } from './dateCalculator'

/**
 * Calcula el plan ordenado cronológicamente (desempate estable por orden original).
 * R1: cada paso se define respecto de la hora de la cirugía.
 */
export function buildPlan(
  proc: Procedimiento,
  inicioIso: string,
  marcados: readonly string[],
): PasoCalculado[] {
  const set = new Set(marcados)
  return proc.pasos
    .map((p, idx) => {
      const iso = addHours(inicioIso, p.desfase_horas)
      const paso: PasoCalculado = {
        id: p.paso_id,
        titulo: p.titulo,
        textoSimple: p.texto_simple,
        tipo: p.tipo,
        desfaseHoras: p.desfase_horas,
        fechaHoraIso: iso,
        fechaHoraLegible: formatPaso(iso, p.tipo),
        completado: set.has(p.paso_id),
        critico: p.critico,
      }
      return { paso, idx }
    })
    .sort((a, b) =>
      a.paso.fechaHoraIso === b.paso.fechaHoraIso
        ? a.idx - b.idx
        : a.paso.fechaHoraIso < b.paso.fechaHoraIso ? -1 : 1,
    )
    .map((x) => x.paso)
}

/** Primer paso pendiente en orden cronológico (R2). */
export function nextPending(plan: readonly PasoCalculado[]): PasoCalculado | undefined {
  return plan.find((p) => !p.completado)
}

/** Ej.: '2 de 7 pasos (28%)'. */
export function progress(plan: readonly PasoCalculado[]): Progreso {
  const total = plan.length
  const hechos = plan.filter((p) => p.completado).length
  const porcentaje = total === 0 ? 0 : Math.floor((hechos / total) * 100)
  return { hechos, total, porcentaje, texto: `${hechos} de ${total} pasos (${porcentaje}%)` }
}
