/**
 * Contenido del PDF «Mi plan» como datos simples (sin Vue ni librería de PDF):
 * así se prueba con Vitest y el dibujo queda aparte (src/lib/pdfPlan.ts).
 */
import { formatDiaCompleto, formatHora } from './dateCalculator'
import type { PasoCalculado } from '../types'

export interface EntradaHoja {
  plan: readonly PasoCalculado[]
  codigo: string
  procedimiento: string
  inicio: string
  inicioOriginal?: string
  centro: string
  direccion: string
  recepcion: string
  aviso: string
}

export interface ItemHoja {
  id: string
  /** Hora exacta, ej. «Desde las 00:30 del 12 de enero». */
  hora: string
  titulo: string
  texto: string
  critico: boolean
  /** Solo si la fecha de la cirugía cambió y este paso se movió. */
  antes?: string
  nuevo?: string
}

export interface HojaPlan {
  titulo: string
  cirugia: { procedimiento: string; codigo: string; cuando: string; cambio?: string }
  centro: { nombre: string; direccion: string; recepcion: string }
  pendientes: { encabezado: string; vacio: string; items: ItemHoja[] }
  listos: { encabezado: string; vacio: string; items: ItemHoja[] }
  aviso: string
  nombreArchivo: string
}

const cuando = (iso: string) => `${formatHora(iso)} del ${formatDiaCompleto(iso)}`

const aItem = (p: PasoCalculado): ItemHoja => ({
  id: p.id,
  hora: p.fechaHoraLegible,
  titulo: p.titulo,
  texto: p.textoSimple,
  critico: p.critico,
  antes: p.cambio?.anteriorLegible,
  nuevo: p.cambio?.nuevoLegible,
})

export function armarHojaPlan(e: EntradaHoja): HojaPlan {
  const pendientes = e.plan.filter((p) => !p.completado).map(aItem)
  const listos = e.plan.filter((p) => p.completado).map(aItem)
  return {
    titulo: 'Mi plan para la cirugía',
    cirugia: {
      procedimiento: e.procedimiento,
      codigo: e.codigo,
      cuando: cuando(e.inicio),
      cambio: e.inicioOriginal
        ? `La fecha cambió. Antes era el ${cuando(e.inicioOriginal)}. Todos los horarios ya están recalculados.`
        : undefined,
    },
    centro: { nombre: e.centro, direccion: e.direccion, recepcion: e.recepcion },
    pendientes: { encabezado: `Pendientes (${pendientes.length})`, vacio: 'No queda ningún paso pendiente.', items: pendientes },
    listos: { encabezado: `Listos (${listos.length})`, vacio: 'Todavía no marcas ningún paso como cumplido.', items: listos },
    aviso: e.aviso,
    nombreArchivo: `plan-cirugia-${e.codigo}.pdf`,
  }
}
