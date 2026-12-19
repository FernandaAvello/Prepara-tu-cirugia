import type { Establecimiento, TablaCodigos } from '../types'

/** Parsea un CSV oficial N°231 (UTF-8 con BOM, separador ';', columnas Código;Valor). */
export function parseCsvN231(texto: string): TablaCodigos {
  const tabla: TablaCodigos = {}
  const lineas = texto.replace(/^\uFEFF/, '').split(/\r?\n/)
  for (const linea of lineas.slice(1)) {
    if (!linea.trim()) continue
    const i = linea.indexOf(';')
    if (i < 0) continue
    tabla[Number(linea.slice(0, i))] = linea.slice(i + 1).trim()
  }
  return tabla
}

export interface TablasN231 {
  tipoVia: TablaCodigos
  comuna: TablaCodigos
  region: TablaCodigos
  especialidad: TablaCodigos
  tipoIdentificador: TablaCodigos
}

export interface CodigoDecodificado {
  etiqueta: string
  codigo: number
  valor: string
}

export interface DireccionDecodificada {
  /** 'Avenida Ficticia 1234, Providencia, Metropolitana de Santiago' */
  legible: string
  codigos: CodigoDecodificado[]
}

export function decodificar(tabla: TablaCodigos, codigo: number): string {
  const v = tabla[codigo]
  if (v === undefined) throw new Error(`Código N°231 desconocido: ${codigo}`)
  return v
}

export function decodificarDireccion(est: Establecimiento, t: TablasN231): DireccionDecodificada {
  const d = est.direccion
  const tipoVia = decodificar(t.tipoVia, d.tipo_via_codigo)
  const comuna = decodificar(t.comuna, d.comuna_codigo)
  const region = decodificar(t.region, d.region_codigo)
  // nombre_via ya puede incluir el tipo ("Avenida Ficticia"): no duplicarlo.
  const via = d.nombre_via.toLowerCase().startsWith(tipoVia.toLowerCase())
    ? d.nombre_via
    : `${tipoVia} ${d.nombre_via}`
  return {
    legible: `${via} ${d.numero}, ${comuna}, ${region}`,
    codigos: [
      { etiqueta: 'Tipo de vía', codigo: d.tipo_via_codigo, valor: tipoVia },
      { etiqueta: 'Comuna', codigo: d.comuna_codigo, valor: comuna },
      { etiqueta: 'Región', codigo: d.region_codigo, valor: region },
    ],
  }
}
