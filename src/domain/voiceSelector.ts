/**
 * Elige la mejor voz en español entre las que ofrece el dispositivo.
 * Función pura: recibe datos simples, no depende de speechSynthesis.
 */
export interface VozInfo {
  name: string
  lang: string
  localService: boolean
}

function puntajeIdioma(lang: string): number {
  const l = lang.toLowerCase().replace('_', '-')
  if (l !== 'es' && !l.startsWith('es-')) return Number.NEGATIVE_INFINITY
  if (l === 'es-cl') return 100
  if (l === 'es-419' || l === 'es-mx' || l === 'es-us') return 80
  if (l === 'es-es') return 50
  if (l === 'es') return 45
  return 70 // otros países de Latinoamérica
}

/** Mayor puntaje = mejor voz. Las que no son españolas quedan en -∞. */
export function puntuarVoz(voz: VozInfo): number {
  const idioma = puntajeIdioma(voz.lang)
  if (idioma === Number.NEGATIVE_INFINITY) return idioma
  let puntos = idioma
  if (/natural|neural|online/i.test(voz.name)) puntos += 60
  if (/premium|enhanced|mejorada/i.test(voz.name)) puntos += 40
  if (/google/i.test(voz.name)) puntos += 30
  if (/desktop/i.test(voz.name)) puntos -= 20
  return puntos
}

export function esVozEspanola(voz: VozInfo): boolean {
  return puntuarVoz(voz) !== Number.NEGATIVE_INFINITY
}

/**
 * Devuelve la voz preferida por la persona si todavía existe; si no, la mejor puntuada.
 * Ante un empate conserva el orden original del dispositivo.
 */
export function elegirVoz<T extends VozInfo>(voces: readonly T[], preferida?: string): T | undefined {
  const espanolas = voces.filter(esVozEspanola)
  const elegida = preferida ? espanolas.find((v) => v.name === preferida) : undefined
  if (elegida) return elegida
  let mejor: T | undefined
  for (const v of espanolas) if (!mejor || puntuarVoz(v) > puntuarVoz(mejor)) mejor = v
  return mejor
}
