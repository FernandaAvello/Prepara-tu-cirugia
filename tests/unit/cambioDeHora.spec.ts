import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addHours, diffHours, formatPaso, parseLocal, toIso } from '../../src/domain/dateCalculator'
import { buildPlan } from '../../src/domain/planEngine'
import { evaluarTriage } from '../../src/domain/triageEngine'
import { getProcedimiento } from '../../src/data'

/**
 * Cambio de hora de Chile (continental): el reloj se adelanta el domingo 6 de septiembre
 * de 2026 (00:00 → 01:00) y se atrasa el domingo 4 de abril de 2027 (24:00 → 23:00).
 * La guía trabaja con hora de pared «ingenua»: «8 horas antes» son 8 horas en el reloj
 * del centro, sin importar la zona del equipo ni el día del cambio.
 */
const ZONAS = ['UTC', 'America/Santiago', 'Pacific/Auckland', 'America/Los_Angeles', 'Asia/Kolkata']
const RELOJ_FIJO = new Date(Date.UTC(2026, 8, 5, 12, 0)) // 5-sep-2026, víspera del cambio

let tzOriginal: string | undefined

beforeEach(() => {
  tzOriginal = process.env.TZ
  vi.useFakeTimers()
  vi.setSystemTime(RELOJ_FIJO)
})
afterEach(() => {
  vi.useRealTimers()
  if (tzOriginal === undefined) delete process.env.TZ
  else process.env.TZ = tzOriginal
})

describe.each(ZONAS)('con la zona del equipo en %s', (zona) => {
  beforeEach(() => {
    process.env.TZ = zona
  })

  it('cruza el adelanto de hora (6-sep-2026) sin saltar ni repetir horas', () => {
    expect(addHours('2026-09-06T08:30', -8)).toBe('2026-09-06T00:30')
    expect(addHours('2026-09-06T08:30', -9)).toBe('2026-09-05T23:30')
    expect(addHours('2026-09-06T08:30', -2)).toBe('2026-09-06T06:30')
    // 00:30 existe en el calendario ingenuo aunque en Chile ese día el reloj salte a las 01:00
    expect(addHours('2026-09-05T23:30', 1)).toBe('2026-09-06T00:30')
  })

  it('cruza el atraso de hora (4-abr-2027) sin saltar ni repetir horas', () => {
    expect(addHours('2027-04-04T08:30', -8)).toBe('2027-04-04T00:30')
    expect(addHours('2027-04-04T08:30', -9)).toBe('2027-04-03T23:30')
    expect(addHours('2027-04-03T23:30', 1)).toBe('2027-04-04T00:30')
    expect(addHours('2027-04-03T23:30', 2)).toBe('2027-04-04T01:30')
  })

  it('las diferencias en horas son exactas el día del cambio', () => {
    expect(diffHours('2026-09-05T20:00', '2026-09-06T08:30')).toBe(12.5)
    expect(diffHours('2027-04-03T20:00', '2027-04-04T08:30')).toBe(12.5)
  })

  it('ida y vuelta parse/toIso en horas que el reloj de Chile se salta o repite', () => {
    for (const iso of ['2026-09-06T00:30', '2026-09-06T01:00', '2027-04-03T23:30', '2027-04-04T00:30']) {
      expect(toIso(parseLocal(iso))).toBe(iso)
    }
  })

  it('el plan completo en un día de cambio de hora usa solo la suma ingenua de horas', () => {
    const plan = buildPlan(getProcedimiento('PROC-01'), '2026-09-06T08:30', [])
    expect(plan.length).toBeGreaterThan(0)
    for (const p of plan) {
      expect(p.fechaHoraIso).toBe(addHours('2026-09-06T08:30', p.desfaseHoras))
      expect(p.fechaHoraLegible).toBe(formatPaso(p.fechaHoraIso, p.tipo))
    }
  })

  it('la regla de 24 h no depende del reloj del equipo ni del cambio de hora', () => {
    const entrada = (inicio: string) => ({
      paciente_id: 'PAC-X',
      procedimiento_id: 'PROC-01',
      inicio,
      plan: buildPlan(getProcedimiento('PROC-01'), inicio, []).map((p) => ({ ...p, critico: true })),
    })
    // Víspera del atraso de hora: 23,5 h antes entra; 24 h exactas y 24,5 h no.
    expect(evaluarTriage(entrada('2027-04-04T08:30'), '2027-04-03T09:00').estado).toBe('necesita_ayuda')
    expect(evaluarTriage(entrada('2027-04-04T08:30'), '2027-04-03T08:30').estado).toBe('al_dia')
    expect(evaluarTriage(entrada('2027-04-04T08:30'), '2027-04-03T08:00').estado).toBe('al_dia')
    // Víspera del adelanto de hora.
    expect(evaluarTriage(entrada('2026-09-06T08:30'), '2026-09-05T09:00').estado).toBe('necesita_ayuda')
    expect(evaluarTriage(entrada('2026-09-06T08:30'), '2026-09-05T08:30').estado).toBe('al_dia')
  })
})
