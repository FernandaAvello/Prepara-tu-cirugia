import type { PasoCalculado } from '../types'
import { diffHours } from './dateCalculator'

/**
 * Compara el plan original con el nuevo (misma lista de pasos) y agrega `cambio`
 * a los pasos cuya fecha/hora cambió (R3 / CA3). Mantiene el orden del plan nuevo.
 */
export function diffPlans(
  original: readonly PasoCalculado[],
  nuevo: readonly PasoCalculado[],
): PasoCalculado[] {
  const previo = new Map(original.map((p) => [p.id, p]))
  return nuevo.map((p) => {
    const ant = previo.get(p.id)
    if (!ant || ant.fechaHoraIso === p.fechaHoraIso) return { ...p }
    return {
      ...p,
      cambio: {
        anteriorLegible: ant.fechaHoraLegible,
        nuevoLegible: p.fechaHoraLegible,
        deltaHoras: diffHours(ant.fechaHoraIso, p.fechaHoraIso),
      },
    }
  })
}
