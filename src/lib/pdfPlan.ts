import type { HojaPlan, ItemHoja } from '../domain/hojaPlan'

const MARGEN = 15 // mm
const ANCHO = 210
const ALTO = 297
const TEXTO = ANCHO - MARGEN * 2
const MM_POR_PT = 0.3528

/** Dibuja la hoja en un PDF A4, en negro sobre blanco y con letra grande. jsPDF se carga solo al pedir el PDF. */
export async function crearPdf(hoja: HojaPlan): Promise<Blob> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: false })
  doc.setProperties({ title: `${hoja.titulo} (${hoja.cirugia.codigo})`, subject: hoja.aviso })
  doc.setLanguage('es')
  doc.setTextColor(0, 0, 0)
  doc.setDrawColor(0, 0, 0)

  let y = MARGEN

  const pie = () => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    const lineas: string[] = doc.splitTextToSize(hoja.aviso, TEXTO)
    doc.text(lineas, MARGEN, ALTO - MARGEN + 2 - (lineas.length - 1) * 4.5)
  }
  const limite = () => ALTO - MARGEN - 12
  const nuevaPagina = () => {
    pie()
    doc.addPage()
    y = MARGEN
  }
  const asegurar = (alto: number) => {
    if (y + alto > limite()) nuevaPagina()
  }

  /** Escribe texto con salto de línea automático; devuelve cuánto alto ocupa. */
  const parrafo = (texto: string, pt: number, negrita: boolean, x = MARGEN, ancho = TEXTO) => {
    doc.setFont('helvetica', negrita ? 'bold' : 'normal')
    doc.setFontSize(pt)
    const lineas: string[] = doc.splitTextToSize(texto, ancho)
    const alto = lineas.length * pt * MM_POR_PT * 1.3
    doc.text(lineas, x, y + pt * MM_POR_PT, { baseline: 'alphabetic' })
    y += alto
    return alto
  }
  const medir = (texto: string, pt: number, negrita: boolean, ancho: number) => {
    doc.setFont('helvetica', negrita ? 'bold' : 'normal')
    doc.setFontSize(pt)
    return (doc.splitTextToSize(texto, ancho) as string[]).length * pt * MM_POR_PT * 1.3
  }

  // Título, cirugía y centro
  parrafo(hoja.titulo, 22, true)
  y += 2
  parrafo(`${hoja.cirugia.procedimiento} · ${hoja.cirugia.codigo}`, 14, true)
  parrafo(`Cirugía: ${hoja.cirugia.cuando}`, 16, true)
  if (hoja.cirugia.cambio) {
    y += 1
    parrafo(hoja.cirugia.cambio, 13, false)
  }
  y += 4
  parrafo('Centro médico', 14, true)
  parrafo(hoja.centro.nombre, 13, false)
  parrafo(`Dirección: ${hoja.centro.direccion}`, 13, false)
  parrafo(`Dónde llegar: ${hoja.centro.recepcion}`, 13, false)
  y += 4

  const CAJA = 5
  const SANGRIA = MARGEN + CAJA + 3
  const ANCHO_ITEM = ANCHO - MARGEN - SANGRIA

  const item = (it: ItemHoja, hecho: boolean) => {
    const partes: Array<[string, number, boolean]> = hecho
      ? [[it.titulo, 13, true], [it.hora, 13, false]]
      : [
          [it.hora, 15, true],
          [it.titulo, 13, true],
          [it.texto, 13, false],
          ...(it.critico ? ([['Paso crítico: si no lo cumples, tu cirugía puede suspenderse.', 13, true]] as Array<[string, number, boolean]>) : []),
          ...(it.antes ? ([[`Antes: ${it.antes}  ·  Nuevo: ${it.nuevo}`, 13, false]] as Array<[string, number, boolean]>) : []),
        ]
    const alto = partes.reduce((s, [t, pt, b]) => s + medir(t, pt, b, ANCHO_ITEM), 0) + 4
    asegurar(alto)
    const inicio = y
    doc.setLineWidth(0.5)
    doc.rect(MARGEN, inicio + 1, CAJA, CAJA)
    if (hecho) {
      doc.setLineWidth(0.8)
      doc.line(MARGEN + 1, inicio + 3.6, MARGEN + 2.2, inicio + 5)
      doc.line(MARGEN + 2.2, inicio + 5, MARGEN + 4.2, inicio + 2)
    }
    for (const [t, pt, b] of partes) parrafo(t, pt, b, SANGRIA, ANCHO_ITEM)
    y += 2
    doc.setLineWidth(0.2)
    doc.line(MARGEN, y, ANCHO - MARGEN, y)
    y += 2
  }

  const seccion = (s: HojaPlan['pendientes'], hecho: boolean) => {
    asegurar(24)
    parrafo(s.encabezado, 18, true)
    doc.setLineWidth(0.7)
    doc.line(MARGEN, y, ANCHO - MARGEN, y)
    y += 3
    if (s.items.length === 0) parrafo(s.vacio, 14, false)
    for (const it of s.items) item(it, hecho)
    y += 4
  }

  seccion(hoja.pendientes, false)
  seccion(hoja.listos, true)
  pie()
  return doc.output('blob')
}
