import { describe, expect, it } from 'vitest'
import ejemplos from '../../src/data/ejemplos_aceptacion.json'
import { addHours, diffHours, formatDuracion, formatPaso, parseLocal, toIso } from '../../src/domain/dateCalculator'
import { buildPlan, nextPending, progress } from '../../src/domain/planEngine'
import { diffPlans } from '../../src/domain/diffEngine'
import { evaluarTriage, ordenarTriage } from '../../src/domain/triageEngine'
import { decodificarDireccion, parseCsvN231 } from '../../src/domain/n231Decoder'
import { buildSummary } from '../../src/domain/summaryBuilder'
import {
  buscarPaciente, cambioPara, establecimiento, getProcedimiento, listaEnfermera,
  pacientesDemo, procedimientos, tablasN231,
} from '../../src/data'

const plan = (pid: string, inicio: string, marcados: string[] = []) =>
  buildPlan(getProcedimiento(pid), inicio, marcados)

describe('dateCalculator', () => {
  it('suma horas fraccionarias, cruza medianoche y año', () => {
    expect(addHours('2027-01-12T08:30', -8)).toBe('2027-01-12T00:30')
    expect(addHours('2027-01-12T08:30', -11.5)).toBe('2027-01-11T21:00')
    expect(addHours('2027-01-01T00:30', -1)).toBe('2026-12-31T23:30')
    expect(addHours('2027-01-12T08:30', -168)).toBe('2027-01-05T08:30')
  })
  it('ida y vuelta parse/toIso y diferencias', () => {
    expect(toIso(parseLocal('2027-01-12T08:30'))).toBe('2027-01-12T08:30')
    expect(diffHours('2027-01-11T09:00', '2027-01-12T08:30')).toBe(23.5)
  })
  it('rechaza fechas inválidas', () => {
    expect(() => parseLocal('12-01-2027')).toThrow()
  })
  it('formato en español de Chile', () => {
    expect(formatPaso('2027-01-12T00:30', 'no hacer')).toBe('Desde las 00:30 del 12 de enero')
    expect(formatPaso('2027-01-12T06:30', 'hacer')).toBe('06:30 del 12 de enero')
    expect(formatPaso('2026-09-05T10:00', 'llevar')).toBe('10:00 del 5 de septiembre')
    expect(formatDuracion(25.5)).toBe('25 h 30 min')
    expect(formatDuracion(0.5)).toBe('30 min')
  })
})

describe('CA1 y CA2', () => {
  const p = plan('PROC-01', ejemplos.CA1.inicio)
  it('CA1: última comida 8 h antes', () => {
    const s4 = p.find((x) => x.id === 'S4')!
    expect(s4.fechaHoraIso).toBe(ejemplos.CA1.esperado)
    expect(s4.fechaHoraLegible).toBe('Desde las 00:30 del 12 de enero')
  })
  it('CA2: llegar 2 h antes', () => {
    const s5 = p.find((x) => x.id === 'S5')!
    expect(s5.fechaHoraIso).toBe(ejemplos.CA2.esperado)
    expect(s5.fechaHoraLegible).toContain('06:30')
  })
  it('ordena cronológicamente con desempate estable (S9 antes de S5; S5 antes de S6)', () => {
    expect(p.map((x) => x.id)).toEqual(['S1', 'S2', 'S3', 'S4', 'S9', 'S5', 'S6'])
    const iso = p.map((x) => x.fechaHoraIso)
    expect([...iso].sort()).toEqual(iso)
  })
})

describe('progreso y próximo paso (R2)', () => {
  it('2 de 7 pasos (28%)', () => {
    const p = plan('PROC-01', '2027-01-12T08:30', ['S1', 'S2'])
    expect(progress(p).texto).toBe('2 de 7 pasos (28%)')
    expect(nextPending(p)?.id).toBe('S3')
  })
  it('sin pendientes', () => {
    const p = plan('PROC-02', '2027-01-12T10:00', ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'])
    expect(nextPending(p)).toBeUndefined()
    expect(progress(p).porcentaje).toBe(100)
  })
})

describe('CA3 diffEngine', () => {
  const antes = plan('PROC-01', ejemplos.CA1.inicio)
  const despues = plan('PROC-01', ejemplos.CA3.cambio.nuevo_inicio)
  const d = diffPlans(antes, despues)
  it.each(Object.entries(ejemplos.CA3.esperado))('%s', (nombre, esp) => {
    const id = nombre.split(' ')[0]
    const s = d.find((x) => x.id === id)!
    expect(s.fechaHoraIso).toBe(esp.despues)
    expect(s.cambio).toBeDefined()
    expect(s.cambio!.anteriorLegible).toContain(esp.antes.slice(11, 16))
    expect(s.cambio!.nuevoLegible).toContain(esp.despues.slice(11, 16))
  })
  it('todos los pasos se desplazan 25,5 h', () => {
    expect(d.every((p) => p.cambio?.deltaHoras === 25.5)).toBe(true)
  })
  it('sin cambio de fecha no hay diff', () => {
    expect(diffPlans(antes, antes).some((p) => p.cambio)).toBe(false)
  })
  it('los cambios simulados de los datos existen para PAC-061 y PAC-062', () => {
    expect(cambioPara('PAC-061')?.nuevo_inicio).toBe(ejemplos.CA3.cambio.nuevo_inicio)
    expect(cambioPara('PAC-062')).toBeDefined()
  })
})

describe('CA7 triageEngine', () => {
  const evaluar = (ahora: string) =>
    listaEnfermera.pacientes.map((p) =>
      evaluarTriage({ ...p, plan: plan(p.procedimiento_id, p.inicio, p.pasos_marcados) }, ahora),
    )
  it('exactamente PAC-063, PAC-067, PAC-070 a las 09:00 del 11-01', () => {
    const r = evaluar(ejemplos.CA7.ahora)
    const ids = r.filter((x) => x.estado === 'necesita_ayuda').map((x) => x.paciente_id).sort()
    expect(ids).toEqual([...ejemplos.CA7.esperado_necesita_ayuda].sort())
    expect(r.find((x) => x.paciente_id === 'PAC-066')!.estado).toBe('al_dia')
    expect(r.find((x) => x.paciente_id === 'PAC-063')!.pasosCriticosFaltantes.map((p) => p.id)).toEqual(['S1'])
  })
  it('la hora de la lista coincide con la de los ejemplos', () => {
    expect(listaEnfermera.ahora).toBe(ejemplos.CA7.ahora)
  })
  it('ordena: ayuda primero por menor tiempo restante', () => {
    const o = ordenarTriage(evaluar(ejemplos.CA7.ahora))
    expect(o.slice(0, 3).map((x) => x.paciente_id)).toEqual(['PAC-067', 'PAC-070', 'PAC-063'])
  })
  it('bordes: exactamente 24 h y 0 h no cuentan; cirugía pasada tampoco', () => {
    const base = { paciente_id: 'X', procedimiento_id: 'PROC-01', inicio: '2027-01-12T08:30', plan: plan('PROC-01', '2027-01-12T08:30') }
    expect(evaluarTriage(base, '2027-01-11T08:30').estado).toBe('al_dia')
    expect(evaluarTriage(base, '2027-01-11T08:31').estado).toBe('necesita_ayuda')
    expect(evaluarTriage(base, '2027-01-12T08:30').estado).toBe('al_dia')
    expect(evaluarTriage(base, '2027-01-13T08:30').estado).toBe('al_dia')
  })
  it('sin críticos pendientes → al día', () => {
    const marcados = ['S1', 'S4', 'S5']
    const e = { paciente_id: 'X', procedimiento_id: 'PROC-01', inicio: '2027-01-12T08:30', plan: plan('PROC-01', '2027-01-12T08:30', marcados) }
    expect(evaluarTriage(e, '2027-01-11T09:00').estado).toBe('al_dia')
  })
})

describe('n231Decoder', () => {
  it('parsea CSV con BOM', () => {
    expect(parseCsvN231('\uFEFFCódigo;Valor\r\n2;Avenida\r\n')).toEqual({ 2: 'Avenida' })
  })
  it('decodifica códigos oficiales', () => {
    expect(tablasN231.comuna[13123]).toBe('Providencia')
    expect(tablasN231.region[13]).toBe('Metropolitana de Santiago')
    expect(tablasN231.especialidad[44]).toBe('Oftalmología')
    expect(tablasN231.tipoIdentificador[7]).toBe('Número de Historia Clínica')
  })
  it('dirección legible y respaldo de códigos', () => {
    const d = decodificarDireccion(establecimiento, tablasN231)
    expect(d.legible).toBe('Avenida Ficticia 1234, Providencia, Metropolitana de Santiago')
    expect(d.codigos.map((c) => c.codigo)).toEqual([2, 13123, 13])
  })
})

describe('summaryBuilder', () => {
  it('incluye próximo paso y pasos en texto plano', () => {
    const t = buildSummary({
      codigo: 'PAC-061', procedimiento: 'Cirugía de vesícula ambulatoria', inicioIso: '2027-01-12T08:30',
      plan: plan('PROC-01', '2027-01-12T08:30', ['S1']), centro: 'Centro', direccion: 'Dir',
    })
    expect(t).toContain('Avance: 1 de 7 pasos (14%)')
    expect(t).toContain('Desde las 00:30 del 12 de enero: Última comida (crítico)')
    expect(t).toContain('08:30 del 12 de enero de 2027')
  })
})

describe('integridad de datos', () => {
  const todos = [...pacientesDemo, ...listaEnfermera.pacientes]
  it('procedimientos y pasos marcados existen', () => {
    for (const p of todos) {
      const proc = getProcedimiento(p.procedimiento_id)
      const ids = proc.pasos.map((s) => s.paso_id)
      for (const m of p.pasos_marcados) expect(ids, `${p.paciente_id} ${m}`).toContain(m)
    }
  })
  it('todos los códigos N°231 usados se resuelven', () => {
    for (const pr of procedimientos) expect(tablasN231.especialidad[pr.especialidad_codigo]).toBeTruthy()
  })
  it('buscarPaciente: código, minúsculas, CIR y desconocido', () => {
    expect(buscarPaciente(' pac-063 ')?.paciente_id).toBe('PAC-063')
    expect(buscarPaciente('CIR-4821')?.paciente_id).toBe('PAC-061')
    expect(buscarPaciente('XXX')).toBeUndefined()
    expect(buscarPaciente('')).toBeUndefined()
  })
  it('la lista de enfermera no incluye a los demo (protege CA7)', () => {
    const demo = new Set(pacientesDemo.map((p) => p.paciente_id))
    expect(listaEnfermera.pacientes.some((p) => demo.has(p.paciente_id))).toBe(false)
  })
})

describe('summaryBuilder con enlace', () => {
  it('agrega el enlace a la vista simple', () => {
    const t = buildSummary({
      codigo: 'PAC-061', procedimiento: 'X', inicioIso: '2027-01-12T08:30',
      plan: plan('PROC-01', '2027-01-12T08:30'), centro: 'C', direccion: 'D',
      enlace: 'https://ejemplo.invalid/#/acompanante/PAC-061?m=S1',
    })
    expect(t).toContain('Vista simple: https://ejemplo.invalid/#/acompanante/PAC-061?m=S1')
  })
})
