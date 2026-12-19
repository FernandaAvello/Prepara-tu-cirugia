import { describe, expect, it } from 'vitest'
import { etiquetaTipo } from '../../src/domain/tipoPaso'
import { procedimientos } from '../../src/data'

describe('etiquetaTipo', () => {
  it('traduce las categorías del dato a lenguaje del paciente', () => {
    expect(etiquetaTipo('hacer')).toBe('Qué hacer')
    expect(etiquetaTipo('no hacer')).toBe('Qué evitar')
    expect(etiquetaTipo('llevar')).toBe('Qué llevar')
  })
  it('cubre todos los tipos que existen en procedimientos.json', () => {
    const tipos = new Set(procedimientos.flatMap((p) => p.pasos.map((s) => s.tipo)))
    for (const t of tipos) expect(etiquetaTipo(t), t).toBeTruthy()
  })
})
