/**
 * Fechas "ingenuas" (sin zona horaria): se trabaja en minutos desde epoch UTC
 * para evitar saltos por zona horaria o cambio de hora. Nunca se usa new Date(string).
 */
import type { TipoPaso } from '../types'

export const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
] as const

const RE_ISO = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?$/

/** 'YYYY-MM-DDTHH:mm' → minutos desde epoch (interpretado como hora local ingenua). */
export function parseLocal(iso: string): number {
  const m = RE_ISO.exec(iso)
  if (!m) throw new Error(`Fecha inválida: "${iso}"`)
  const [y, mo, d, h, mi] = m.slice(1).map(Number)
  return Date.UTC(y, mo - 1, d, h, mi) / 60000
}

const dos = (n: number) => String(n).padStart(2, '0')

/** minutos desde epoch → 'YYYY-MM-DDTHH:mm' */
export function toIso(minutos: number): string {
  const d = new Date(minutos * 60000)
  return `${d.getUTCFullYear()}-${dos(d.getUTCMonth() + 1)}-${dos(d.getUTCDate())}T${dos(d.getUTCHours())}:${dos(d.getUTCMinutes())}`
}

/** Suma horas (admite fracciones, ej. -11.5) a un ISO local. */
export function addHours(iso: string, horas: number): string {
  return toIso(parseLocal(iso) + Math.round(horas * 60))
}

/** Diferencia b - a en horas (fraccionaria). */
export function diffHours(aIso: string, bIso: string): number {
  return (parseLocal(bIso) - parseLocal(aIso)) / 60
}

export function formatHora(iso: string): string {
  return iso.slice(11, 16)
}

/** '12 de enero' */
export function formatDia(iso: string): string {
  const d = Number(iso.slice(8, 10))
  const m = Number(iso.slice(5, 7))
  return `${d} de ${MESES[m - 1]}`
}

/** '12 de enero de 2027' */
export function formatDiaCompleto(iso: string): string {
  return `${formatDia(iso)} de ${iso.slice(0, 4)}`
}

/** '08:30 del 12 de enero' */
export function formatHoraDia(iso: string): string {
  return `${formatHora(iso)} del ${formatDia(iso)}`
}

/**
 * Texto legible de un paso. "no hacer" marca inicio de restricción:
 * 'Desde las 00:30 del 12 de enero' (CA1). El resto: '06:30 del 12 de enero' (CA2).
 */
export function formatPaso(iso: string, tipo: TipoPaso): string {
  const base = formatHoraDia(iso)
  return tipo === 'no hacer' ? `Desde las ${base}` : base
}

/** Duración en texto claro: 25.5 → '25 h 30 min'. */
export function formatDuracion(horas: number): string {
  const total = Math.round(Math.abs(horas) * 60)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h} h ${m} min`
}

/** Valor para <input type="datetime-local"> (mismo formato que el ISO ingenuo). */
export function aInputLocal(iso: string): string {
  return iso.slice(0, 16)
}
