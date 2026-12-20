import { describe, expect, it } from 'vitest'
import { getProcedimiento } from '../../src/data'
import { armarHojaPlan } from '../../src/domain/hojaPlan'
import { diffPlans } from '../../src/domain/diffEngine'
import { buildPlan } from '../../src/domain/planEngine'

const proc = getProcedimiento('PROC-01')
const base = {
  codigo: 'PAC-061',
  procedimiento: proc.nombre,
  centro: 'Centro Médico Ficticio',
  direccion: 'Avenida Ficticia 1234',
  recepcion: 'Piso 1, mesón de admisión',
  aviso: 'Datos ficticios.',
}

describe('armarHojaPlan', () => {
  it('incluye la cirugía, el centro y la lista de pasos', () => {
    const h = armarHojaPlan({ ...base, plan: buildPlan(proc, '2027-01-12T08:30', ['S1']), inicio: '2027-01-12T08:30' })
    expect(h.cirugia.cuando).toBe('08:30 del 12 de enero de 2027')
    expect(h.cirugia.procedimiento).toBe(proc.nombre)
    expect(h.centro).toEqual({ nombre: base.centro, direccion: base.direccion, recepcion: base.recepcion })
    expect(h.pendientes.encabezado).toBe('Pendientes (6)')
    expect(h.listos.encabezado).toBe('Listos (1)')
    expect(h.listos.items.map((i) => i.id)).toEqual(['S1'])
    expect(h.nombreArchivo).toBe('plan-cirugia-PAC-061.pdf')
  })
  it('conserva las horas exactas (CA1 y CA2)', () => {
    const h = armarHojaPlan({ ...base, plan: buildPlan(proc, '2027-01-12T08:30', []), inicio: '2027-01-12T08:30' })
    const hora = (id: string) => h.pendientes.items.find((i) => i.id === id)?.hora
    expect(hora('S4')).toBe('Desde las 00:30 del 12 de enero')
    expect(hora('S5')).toContain('06:30')
  })
  it('con cambio de fecha trae Antes y Nuevo (CA3) y el aviso del cambio', () => {
    const plan = diffPlans(buildPlan(proc, '2027-01-12T08:30', []), buildPlan(proc, '2027-01-13T10:00', []))
    const h = armarHojaPlan({ ...base, plan, inicio: '2027-01-13T10:00', inicioOriginal: '2027-01-12T08:30' })
    expect(h.cirugia.cambio).toContain('Antes era el 08:30 del 12 de enero de 2027')
    const s4 = h.pendientes.items.find((i) => i.id === 'S4')!
    expect(s4.antes).toBe('Desde las 00:30 del 12 de enero')
    expect(s4.nuevo).toBe('Desde las 02:00 del 13 de enero')
  })
  it('sin cambio no hay aviso de cambio', () => {
    const h = armarHojaPlan({ ...base, plan: buildPlan(proc, '2027-01-12T08:30', []), inicio: '2027-01-12T08:30' })
    expect(h.cirugia.cambio).toBeUndefined()
    expect(h.pendientes.items.every((i) => i.antes === undefined)).toBe(true)
  })
})
