import type { PasoCalculado } from '../types'
import { formatDiaCompleto, formatHora } from './dateCalculator'
import { nextPending, progress } from './planEngine'

export interface EntradaResumen {
  codigo: string
  procedimiento: string
  inicioIso: string
  plan: readonly PasoCalculado[]
  centro: string
  direccion: string
  acompanante?: string
  /** Enlace a la vista simple para el acompañante. */
  enlace?: string
}

/** Texto plano para compartir con el acompañante (por ejemplo, en WhatsApp). */
export function buildSummary(e: EntradaResumen): string {
  const sig = nextPending(e.plan)
  const lineas = [
    `Plan para la cirugía (datos ficticios, no son indicaciones médicas)`,
    `Código: ${e.codigo}`,
    `Procedimiento: ${e.procedimiento}`,
    `Cirugía: ${formatHora(e.inicioIso)} del ${formatDiaCompleto(e.inicioIso)}`,
    `Lugar: ${e.centro}, ${e.direccion}`,
  ]
  if (e.acompanante) lineas.push(`Acompañante: ${e.acompanante}`)
  lineas.push(`Avance: ${progress(e.plan).texto}`)
  if (sig) lineas.push(`Próximo paso: ${sig.titulo} — ${sig.fechaHoraLegible}`)
  if (e.enlace) lineas.push(`Vista simple: ${e.enlace}`)
  lineas.push('', 'Pasos:')
  for (const p of e.plan) {
    lineas.push(`${p.completado ? '[x]' : '[ ]'} ${p.fechaHoraLegible}: ${p.titulo}${p.critico ? ' (crítico)' : ''}`)
  }
  return lineas.join('\n')
}
