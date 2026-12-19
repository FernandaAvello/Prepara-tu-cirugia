import { describe, expect, it } from 'vitest'
import { ayuda, getProcedimiento, procedimientos } from '../../src/data'
import { buildPlan } from '../../src/domain/planEngine'
import { pasosQueLlevar, resumenQueLlevar } from '../../src/domain/queLlevar'

const plan = (marcados: string[] = []) => buildPlan(getProcedimiento('PROC-01'), '2027-01-12T08:30', marcados)

describe('queLlevar', () => {
  it('toma solo los pasos «llevar», en orden cronológico', () => {
    const lista = pasosQueLlevar(plan())
    expect(lista.map((p) => p.id)).toEqual(['S2', 'S9', 'S6'])
    expect(lista.every((p) => p.tipo === 'llevar')).toBe(true)
  })
  it('cuenta los listos con las mismas marcas del plan', () => {
    expect(resumenQueLlevar(plan()).texto).toBe('0 de 3 listos')
    expect(resumenQueLlevar(plan(['S9'])).texto).toBe('1 de 3 listos')
    expect(resumenQueLlevar(plan(['S2', 'S9'])).listos).toBe(2)
  })
  it('todos los procedimientos tienen al menos un paso para llevar', () => {
    for (const p of procedimientos) {
      expect(pasosQueLlevar(buildPlan(p, '2027-01-12T08:30', [])).length, p.procedimiento_id).toBeGreaterThan(0)
    }
  })
})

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
