import { describe, expect, it } from 'vitest'
import { dividirEnFrases, horaHablada, prepararParaVoz } from '../../src/domain/speechText'
import { elegirVoz, puntuarVoz, type VozInfo } from '../../src/domain/voiceSelector'

describe('horaHablada', () => {
  it('dice las horas como se hablan en Chile', () => {
    expect(horaHablada(8, 30)).toBe('las ocho y media de la mañana')
    expect(horaHablada(6, 30)).toBe('las seis y media de la mañana')
    expect(horaHablada(1, 0)).toBe('la una de la madrugada')
    expect(horaHablada(13, 15)).toBe('la una y cuarto de la tarde')
    expect(horaHablada(22, 5)).toBe('las diez y cinco de la noche')
  })
  it('maneja medianoche y mediodía', () => {
    expect(horaHablada(0, 30)).toBe('las doce y media de la noche')
    expect(horaHablada(12, 0)).toBe('las doce del día')
  })
  it('lee los minutos en palabras', () => {
    expect(horaHablada(9, 45)).toBe('las nueve y cuarenta y cinco de la mañana')
    expect(horaHablada(15, 21)).toBe('las tres y veintiuno de la tarde')
  })
})

describe('prepararParaVoz', () => {
  it('convierte la hora sin repetir el artículo (CA1)', () => {
    expect(prepararParaVoz('Desde las 00:30 del 12 de enero')).toBe(
      'Desde las doce y media de la noche del 12 de enero',
    )
  })
  it('convierte la hora sin artículo (CA2)', () => {
    expect(prepararParaVoz('06:30 del 12 de enero')).toBe('las seis y media de la mañana del 12 de enero')
  })
  it('expande abreviaturas y símbolos', () => {
    expect(prepararParaVoz('Faltan 25 h 30 min')).toBe('Faltan 25 horas 30 minutos')
    expect(prepararParaVoz('Avance 28%')).toBe('Avance 28 por ciento')
    expect(prepararParaVoz('Norma N°231')).toBe('Norma número 231')
  })
  it('quita iconos y cambia separadores por pausas', () => {
    expect(prepararParaVoz('✔ Paso 2 · Llevar • cédula')).toBe('Paso 2. Llevar. cédula')
  })
  it('colapsa espacios y saltos de línea', () => {
    expect(prepararParaVoz('Hola\n\n  mundo')).toBe('Hola. mundo')
  })
})

describe('dividirEnFrases', () => {
  it('parte en frases cortas', () => {
    expect(dividirEnFrases('Última comida. Desde las ocho. ¿Dudas? Llama al centro.')).toEqual([
      'Última comida.',
      'Desde las ocho.',
      '¿Dudas?',
      'Llama al centro.',
    ])
  })
  it('parte frases muy largas en las comas', () => {
    const larga = `${'palabra '.repeat(15).trim()}, ${'otra '.repeat(15).trim()}, ${'final '.repeat(15).trim()}.`
    const partes = dividirEnFrases(larga, 100)
    expect(partes.length).toBeGreaterThan(1)
    for (const p of partes) expect(p.length).toBeLessThanOrEqual(110)
    expect(partes.join(' ').replace(/[,.]/g, '').replace(/\s+/g, ' ')).toBe(
      larga.replace(/[,.]/g, '').replace(/\s+/g, ' '),
    )
  })
  it('devuelve lista vacía con texto vacío', () => {
    expect(dividirEnFrases('   ')).toEqual([])
  })
})

const v = (name: string, lang: string, localService = true): VozInfo => ({ name, lang, localService })

describe('voiceSelector', () => {
  const sabina = v('Microsoft Sabina Online (Natural) - Spanish (Mexico)', 'es-MX', false)
  const catalina = v('Microsoft Catalina Online (Natural) - Spanish (Chile)', 'es-CL', false)
  const helena = v('Microsoft Helena Desktop - Spanish (Spain)', 'es-ES')
  const ingles = v('Microsoft Zira Online (Natural) - English (US)', 'en-US', false)

  it('descarta voces que no son españolas', () => {
    expect(puntuarVoz(ingles)).toBe(Number.NEGATIVE_INFINITY)
    expect(elegirVoz([ingles])).toBeUndefined()
  })
  it('prefiere voz natural latinoamericana a una básica de España', () => {
    expect(elegirVoz([helena, sabina])).toBe(sabina)
  })
  it('prefiere es-CL cuando también es natural', () => {
    expect(elegirVoz([helena, sabina, catalina, ingles])).toBe(catalina)
  })
  it('acepta códigos con guion bajo (Android)', () => {
    expect(puntuarVoz(v('Español de Chile', 'es_CL'))).toBeGreaterThan(puntuarVoz(v('Español de España', 'es_ES')))
  })
  it('respeta la voz elegida por la persona si existe', () => {
    expect(elegirVoz([helena, sabina], helena.name)).toBe(helena)
  })
  it('ignora la preferencia si esa voz ya no existe', () => {
    expect(elegirVoz([helena, sabina], 'Voz que desapareció')).toBe(sabina)
  })
  it('es estable: ante empate conserva el orden original', () => {
    const a = v('Voz A', 'es-MX')
    const b = v('Voz B', 'es-MX')
    expect(elegirVoz([a, b])).toBe(a)
  })
})
