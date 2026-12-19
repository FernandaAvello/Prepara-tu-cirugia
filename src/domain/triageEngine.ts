import type { PasoCalculado, ResultadoTriage } from '../types'
import { diffHours } from './dateCalculator'

export interface EntradaTriage {
  paciente_id: string
  procedimiento_id: string
  inicio: string
  plan: readonly PasoCalculado[]
}

/** R7: 0 < horas < 24 y al menos un paso crítico sin marcar. */
export function evaluarTriage(entrada: EntradaTriage, ahoraIso: string): ResultadoTriage {
  const horasRestantes = diffHours(ahoraIso, entrada.inicio)
  const faltantes = entrada.plan.filter((p) => p.critico && !p.completado)
  const necesita = horasRestantes > 0 && horasRestantes < 24 && faltantes.length > 0
  return {
    paciente_id: entrada.paciente_id,
    procedimiento_id: entrada.procedimiento_id,
    inicio: entrada.inicio,
    estado: necesita ? 'necesita_ayuda' : 'al_dia',
    horasRestantes,
    pasosCriticosFaltantes: faltantes,
  }
}

/**
 * Primero «necesita ayuda» (menor tiempo restante primero); luego el resto por
 * tiempo restante; cirugías ya realizadas al final.
 */
export function ordenarTriage(resultados: readonly ResultadoTriage[]): ResultadoTriage[] {
  const grupo = (r: ResultadoTriage) =>
    r.estado === 'necesita_ayuda' ? 0 : r.horasRestantes > 0 ? 1 : 2
  return [...resultados].sort((a, b) => {
    const g = grupo(a) - grupo(b)
    if (g !== 0) return g
    return grupo(a) === 2 ? b.horasRestantes - a.horasRestantes : a.horasRestantes - b.horasRestantes
  })
}
