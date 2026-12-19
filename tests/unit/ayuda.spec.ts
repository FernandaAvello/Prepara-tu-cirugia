import { describe, expect, it } from 'vitest'
import { ayuda } from '../../src/data'

describe('ayuda.json', () => {
  it('trae preguntas, glosario y consejos con ids y términos únicos', () => {
    expect(ayuda.preguntas.length).toBeGreaterThanOrEqual(5)
    expect(new Set(ayuda.preguntas.map((q) => q.id)).size).toBe(ayuda.preguntas.length)
    expect(new Set(ayuda.glosario.map((t) => t.termino)).size).toBe(ayuda.glosario.length)
    expect(ayuda.consejos_acompanante.length).toBeGreaterThan(0)
  })
  it('lleva el aviso de datos ficticios (R8)', () => {
    expect(ayuda.aviso).toContain('no son indicaciones médicas reales')
  })
  it('usa frases cortas (R4): ninguna respuesta pasa de 45 palabras por frase', () => {
    const textos = [...ayuda.preguntas.map((q) => q.respuesta), ...ayuda.glosario.map((t) => t.significado), ...ayuda.consejos_acompanante]
    for (const t of textos) {
      for (const frase of t.split(/[.?!]\s/)) expect(frase.split(/\s+/).length, frase).toBeLessThanOrEqual(45)
    }
  })
})
