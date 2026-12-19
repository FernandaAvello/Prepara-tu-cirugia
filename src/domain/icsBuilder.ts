/**
 * Genera un archivo de calendario (.ics, RFC 5545) con los pasos del plan.
 * Función pura: no usa el reloj ni la zona horaria del equipo.
 *
 * Las horas son «flotantes» (sin zona): 00:30 se muestra como 00:30 en el calendario de la
 * persona, igual que en la guía. Coincide con cómo el dominio trata las fechas (ver dateCalculator).
 */
import { addHours, parseLocal } from './dateCalculator'

export interface EventoIcs {
  id: string
  titulo: string
  descripcion: string
  /** 'YYYY-MM-DDTHH:mm' en hora local ingenua. */
  inicioIso: string
  /** Por defecto 30 minutos. */
  duracionMin?: number
}

export interface OpcionesIcs {
  nombreCalendario: string
  /** Prefijo de los UID (por ejemplo, el código del paciente). */
  uidBase: string
  /** Momento de generación, 'YYYY-MM-DDTHH:mm' (se escribe como UTC en DTSTAMP). */
  generadoEn: string
  /** Minutos antes del evento en que el calendario avisa. Por defecto 30. */
  avisoMin?: number
}

const AVISO = 'Ejemplo con datos ficticios, no es una indicación médica real.'
const MAX_BYTES = 75
const encoder = new TextEncoder()

/** 'YYYY-MM-DDTHH:mm' → 'YYYYMMDDTHHmm00'. Falla si la fecha es inválida. */
function formatoIcs(iso: string): string {
  parseLocal(iso)
  return `${iso.slice(0, 4)}${iso.slice(5, 7)}${iso.slice(8, 10)}T${iso.slice(11, 13)}${iso.slice(14, 16)}00`
}

function escapar(texto: string): string {
  return texto.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

/** Corta a 75 bytes por línea (RFC 5545 §3.1) sin partir un carácter en dos. */
function plegar(linea: string): string[] {
  const partes: string[] = []
  let actual = ''
  let bytes = 0
  for (const c of linea) {
    const b = encoder.encode(c).length
    // Las líneas de continuación empiezan con un espacio, que también cuenta.
    const tope = partes.length === 0 ? MAX_BYTES : MAX_BYTES - 1
    if (bytes + b > tope) {
      partes.push(actual)
      actual = ''
      bytes = 0
    }
    actual += c
    bytes += b
  }
  partes.push(actual)
  return partes.map((p, i) => (i === 0 ? p : ` ${p}`))
}

export function construirIcs(eventos: readonly EventoIcs[], opciones: OpcionesIcs): string {
  const aviso = opciones.avisoMin ?? 30
  const lineas: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Prepara tu Cirugia//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapar(opciones.nombreCalendario)}`,
  ]
  const sello = `${formatoIcs(opciones.generadoEn)}Z`

  for (const e of eventos) {
    const fin = addHours(e.inicioIso, (e.duracionMin ?? 30) / 60)
    const descripcion = `${e.descripcion}\n\n${AVISO}`
    lineas.push(
      'BEGIN:VEVENT',
      `UID:${opciones.uidBase}-${e.id}@prepara-tu-cirugia`,
      `DTSTAMP:${sello}`,
      `DTSTART:${formatoIcs(e.inicioIso)}`,
      `DTEND:${formatoIcs(fin)}`,
      `SUMMARY:${escapar(e.titulo)}`,
      `DESCRIPTION:${escapar(descripcion)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapar(e.titulo)}`,
      `TRIGGER:-PT${aviso}M`,
      'END:VALARM',
      'END:VEVENT',
    )
  }
  lineas.push('END:VCALENDAR')
  return lineas.flatMap(plegar).join('\r\n') + '\r\n'
}
