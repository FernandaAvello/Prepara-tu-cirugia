import procedimientosFile from './procedimientos.json'
import pacientesFile from './pacientes_demo.json'
import ayudaFile from './ayuda.json'
import cambiosFile from './cambios_simulados.json'
import establecimientoFile from './establecimiento.json'
import tipoViaCsv from './codigos_n231/tipo_via_v1.0.0.csv?raw'
import comunaCsv from './codigos_n231/comuna_v1.0.0.csv?raw'
import regionCsv from './codigos_n231/region_v1.0.0.csv?raw'
import especialidadCsv from './codigos_n231/especialidad-subespecialidad_medica_v1.0.0.csv?raw'
import tipoIdentCsv from './codigos_n231/tipo_identificador_v1.0.0.csv?raw'
import { parseCsvN231, type TablasN231 } from '../domain/n231Decoder'
import type {
  AyudaFile,
  CambioSimulado,
  Establecimiento,
  PacienteRegistro,
  PacientesDemoFile,
  Procedimiento,
  ProcedimientosFile,
} from '../types'

export const procedimientos = (procedimientosFile as ProcedimientosFile).procedimientos
const pacientes = pacientesFile as PacientesDemoFile
export const cambiosSimulados = cambiosFile as CambioSimulado[]
export const establecimiento = establecimientoFile as Establecimiento

export const AVISO_FICTICIO =
  'Datos 100 % ficticios. Las instrucciones son ejemplos y no son indicaciones médicas reales.'

export const tablasN231: TablasN231 = {
  tipoVia: parseCsvN231(tipoViaCsv),
  comuna: parseCsvN231(comunaCsv),
  region: parseCsvN231(regionCsv),
  especialidad: parseCsvN231(especialidadCsv),
  tipoIdentificador: parseCsvN231(tipoIdentCsv),
}

export const TIPO_IDENT_HISTORIA_CLINICA = 7

/** Pacientes demo (acceso rápido en Inicio). */
export const pacientesDemo: PacienteRegistro[] = pacientes.pacientes.map((p) => ({ ...p }))

/** Lista de la vista Enfermera (NO incluye los demo, para no alterar CA7). */
export const listaEnfermera = {
  ahora: pacientes.lista_enfermera.ahora,
  pacientes: pacientes.lista_enfermera.pacientes.map(
    (p): PacienteRegistro => ({ ...p, tipo_identificador: TIPO_IDENT_HISTORIA_CLINICA }),
  ),
}

const registro: PacienteRegistro[] = [...pacientesDemo, ...listaEnfermera.pacientes]

/** Busca por paciente_id o codigo_cirugia, sin distinguir mayúsculas ni espacios laterales. */
export function buscarPaciente(codigo: string): PacienteRegistro | undefined {
  const c = codigo.trim().toUpperCase()
  if (!c) return undefined
  return registro.find((p) => p.paciente_id.toUpperCase() === c || p.codigo_cirugia?.toUpperCase() === c)
}

export function getProcedimiento(id: string): Procedimiento {
  const p = procedimientos.find((x) => x.procedimiento_id === id)
  if (!p) throw new Error(`Procedimiento desconocido: ${id}`)
  return p
}

export function cambioPara(pacienteId: string): CambioSimulado | undefined {
  return cambiosSimulados.find((c) => c.paciente_id === pacienteId)
}

export const ayuda = ayudaFile as AyudaFile
