import { describe, expect, it } from 'vitest'
import { construirIcs, type EventoIcs } from '../../src/domain/icsBuilder'

const opts = { nombreCalendario: 'Plan de cirugía (datos ficticios)', uidBase: 'PAC-061', generadoEn: '2026-12-19T12:00' }

const evento = (parcial: Partial<EventoIcs> = {}): EventoIcs => ({
  id: 'S4',
  titulo: 'Última comida',
  descripcion: 'No comas después de esta hora.',
  inicioIso: '2027-01-12T00:30',
  ...parcial,
})

const lineas = (ics: string) => ics.split('\r\n')

describe('construirIcs', () => {
  it('es un calendario válido: delimitado, con CRLF y sin saltos sueltos', () => {
    const ics = construirIcs([evento()], opts)
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/)
  })

  it('usa hora «flotante» (sin zona): 00:30 sigue siendo 00:30 en cualquier equipo (CA1)', () => {
    const ics = construirIcs([evento()], opts)
    expect(ics).toContain('DTSTART:20270112T003000\r\n')
    expect(ics).toContain('DTEND:20270112T010000\r\n')
    expect(ics).not.toMatch(/DTSTART[^\r]*Z/)
  })

  it('cruza la medianoche al sumar la duración', () => {
    const ics = construirIcs([evento({ inicioIso: '2027-01-11T23:45' })], opts)
    expect(ics).toContain('DTEND:20270112T001500\r\n')
  })

  it('respeta una duración distinta', () => {
    const ics = construirIcs([evento({ duracionMin: 90 })], opts)
    expect(ics).toContain('DTEND:20270112T020000\r\n')
  })

  it('DTSTAMP viene del parámetro, no del reloj del equipo', () => {
    expect(construirIcs([evento()], opts)).toContain('DTSTAMP:20261219T120000Z\r\n')
  })

  it('un evento por paso, con UID único y estable', () => {
    const ics = construirIcs([evento(), evento({ id: 'S5', titulo: 'Llegar al centro', inicioIso: '2027-01-12T06:30' })], opts)
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(ics).toContain('UID:PAC-061-S4@prepara-tu-cirugia\r\n')
    expect(ics).toContain('UID:PAC-061-S5@prepara-tu-cirugia\r\n')
    expect(construirIcs([evento()], opts)).toBe(construirIcs([evento()], opts))
  })

  it('cada evento lleva una alarma (por defecto 30 min antes) para avisar con la app cerrada', () => {
    expect(construirIcs([evento()], opts)).toContain('BEGIN:VALARM\r\nACTION:DISPLAY')
    expect(construirIcs([evento()], opts)).toContain('TRIGGER:-PT30M\r\n')
    expect(construirIcs([evento()], { ...opts, avisoMin: 60 })).toContain('TRIGGER:-PT60M\r\n')
  })

  it('escapa coma, punto y coma, barra invertida y saltos de línea', () => {
    const ics = construirIcs([evento({ titulo: 'A, B; C\\D', descripcion: 'Línea 1\nLínea 2' })], opts)
    expect(ics).toContain('SUMMARY:A\\, B\\; C\\\\D\r\n')
    expect(ics).toContain('Línea 1\\nLínea 2')
  })

  it('pliega las líneas largas a 75 bytes sin partir letras con tilde', () => {
    const larga = 'Después de esta hora no comas ni tomes líquidos, salvo agua en poca cantidad. '.repeat(4)
    const ics = construirIcs([evento({ descripcion: larga })], opts)
    const encoder = new TextEncoder()
    for (const l of lineas(ics)) expect(encoder.encode(l).length, l).toBeLessThanOrEqual(75)
    // Al desplegar (quitar CRLF + espacio) el texto original queda intacto.
    const desplegado = ics.replace(/\r\n /g, '')
    expect(desplegado).toContain(larga.trim().replace(/,/g, '\\,'))
  })

  it('incluye el aviso de datos ficticios en la descripción', () => {
    expect(construirIcs([evento()], opts)).toContain('datos ficticios')
  })

  it('sin eventos devuelve igualmente un calendario válido y vacío', () => {
    const ics = construirIcs([], opts)
    expect(ics).not.toContain('BEGIN:VEVENT')
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })

  it('rechaza fechas inválidas en vez de generar un archivo roto', () => {
    expect(() => construirIcs([evento({ inicioIso: '12-01-2027 08:30' })], opts)).toThrow()
  })
})
