/**
 * Prepara textos para la lectura en voz alta. Funciones puras (sin Vue ni DOM):
 * convierten horas y símbolos a palabras y parten el texto en frases cortas,
 * que las voces del navegador leen con mejor entonación.
 */

const UNIDADES = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
  'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
] as const
const DECENAS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta'] as const

/** 0–59 en palabras: 45 → 'cuarenta y cinco'. */
function numeroEnPalabras(n: number): string {
  if (n < 30) return UNIDADES[n]
  const d = Math.floor(n / 10)
  const u = n % 10
  return u === 0 ? DECENAS[d] : `${DECENAS[d]} y ${UNIDADES[u]}`
}

function momentoDelDia(h: number): string {
  if (h === 12) return 'del día'
  if (h === 0) return 'de la noche'
  if (h < 6) return 'de la madrugada'
  if (h < 12) return 'de la mañana'
  if (h < 20) return 'de la tarde'
  return 'de la noche'
}

/** 8:30 → 'las ocho y media de la mañana'. Incluye el artículo. */
export function horaHablada(h: number, m: number): string {
  const h12 = h % 12 || 12
  const articulo = h12 === 1 ? 'la' : 'las'
  const hora = h12 === 1 ? 'una' : numeroEnPalabras(h12)
  let minutos = ''
  if (m === 15) minutos = ' y cuarto'
  else if (m === 30) minutos = ' y media'
  else if (m > 0) minutos = ` y ${numeroEnPalabras(m)}`
  return `${articulo} ${hora}${minutos} ${momentoDelDia(h)}`
}

const RE_HORA = /(?:\b(?:las|la)\s+)?\b(\d{1,2}):(\d{2})\b/gi
const RE_PICTOGRAMAS = /[\p{Extended_Pictographic}\uFE0F\u2190-\u21FF\u25A0-\u25FF]/gu

/** Deja el texto listo para que una voz sintética lo lea de forma natural. */
export function prepararParaVoz(texto: string): string {
  return texto
    .replace(RE_PICTOGRAMAS, '')
    .replace(RE_HORA, (_m, h: string, mi: string) => horaHablada(Number(h), Number(mi)))
    .replace(/\b(\d+)\s*h\b/g, (_m, n: string) => `${n} ${n === '1' ? 'hora' : 'horas'}`)
    .replace(/\b(\d+)\s*min\b/g, (_m, n: string) => `${n} ${n === '1' ? 'minuto' : 'minutos'}`)
    .replace(/(\d+)\s*%/g, '$1 por ciento')
    .replace(/N°\s*/g, 'número ')
    .replace(/([.!?:;,]?)\s*\n+\s*/g, (_m, p: string) => (p ? `${p} ` : '. '))
    .replace(/\s*[·•]\s*/g, '. ')
    .replace(/\s+/g, ' ')
    .replace(/([.!?])(\s*\.)+/g, '$1')
    .trim()
}

function empaquetar(piezas: string[], max: number): string[] {
  const salida: string[] = []
  let actual = ''
  for (const p of piezas) {
    if (actual && actual.length + 1 + p.length > max) {
      salida.push(actual)
      actual = p
    } else {
      actual = actual ? `${actual} ${p}` : p
    }
  }
  if (actual) salida.push(actual)
  return salida
}

/**
 * Parte el texto en frases (una por turno de voz). Las frases más largas que `max`
 * se cortan en las comas y, si hace falta, entre palabras.
 */
export function dividirEnFrases(texto: string, max = 160): string[] {
  const frases = (texto.match(/[^.!?…]+(?:[.!?…]+|$)/g) ?? []).map((f) => f.trim()).filter(Boolean)
  return frases.flatMap((frase) => {
    if (frase.length <= max) return [frase]
    const trozos = (frase.match(/[^,;:]+(?:[,;:]+|$)/g) ?? [frase])
      .map((t) => t.trim())
      .filter(Boolean)
      .flatMap((t) => (t.length > max ? empaquetar(t.split(/\s+/), max) : [t]))
    return empaquetar(trozos, max)
  })
}
