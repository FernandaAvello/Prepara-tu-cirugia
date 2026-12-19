/** Tipos fieles a los JSON de src/data (nombres de propiedades sin renombrar). */

export type TipoPaso = 'hacer' | 'no hacer' | 'llevar'

export interface Paso {
  paso_id: string
  titulo: string
  texto_simple: string
  desfase_horas: number
  tipo: TipoPaso
  critico: boolean
}

export interface Procedimiento {
  procedimiento_id: string
  nombre: string
  especialidad_codigo: number
  duracion_estimada_min: number
  aviso: string
  pasos: Paso[]
}

export interface ProcedimientosFile {
  aviso: string
  procedimientos: Procedimiento[]
}

export interface Acompanante {
  nombre: string
  parentesco: string
}

export interface PacienteDemo {
  paciente_id: string
  tipo_identificador: number
  codigo_cirugia: string
  procedimiento_id: string
  inicio: string
  acompanante: Acompanante
  pasos_marcados: string[]
}

export interface PacienteEnfermera {
  paciente_id: string
  procedimiento_id: string
  inicio: string
  pasos_marcados: string[]
}

export interface PacientesDemoFile {
  aviso: string
  pacientes: PacienteDemo[]
  lista_enfermera: {
    ahora: string
    pacientes: PacienteEnfermera[]
  }
}

export interface CambioSimulado {
  paciente_id: string
  nuevo_inicio: string
  motivo: string
}

export interface Direccion {
  tipo_via_codigo: number
  nombre_via: string
  numero: string
  comuna_codigo: number
  region_codigo: number
}

export interface Establecimiento {
  aviso: string
  codigo_deis: number
  nombre: string
  region_codigo: number
  comuna_codigo: number
  direccion: Direccion
  recepcion: string
}

/** Registro unificado: cualquier paciente que se puede abrir por código. */
export interface PacienteRegistro {
  paciente_id: string
  codigo_cirugia?: string
  tipo_identificador: number
  procedimiento_id: string
  inicio: string
  acompanante?: Acompanante
  pasos_marcados: string[]
}

/* ---------- Derivados del dominio ---------- */

export interface CambioPaso {
  anteriorLegible: string
  nuevoLegible: string
  deltaHoras: number
}

export interface PasoCalculado {
  id: string
  titulo: string
  textoSimple: string
  tipo: TipoPaso
  desfaseHoras: number
  fechaHoraIso: string
  fechaHoraLegible: string
  completado: boolean
  critico: boolean
  cambio?: CambioPaso
}

export interface Progreso {
  hechos: number
  total: number
  porcentaje: number
  texto: string
}

export type EstadoTriage = 'necesita_ayuda' | 'al_dia'

export interface ResultadoTriage {
  paciente_id: string
  procedimiento_id: string
  inicio: string
  estado: EstadoTriage
  /** Horas hasta la cirugía (negativo si ya ocurrió). */
  horasRestantes: number
  pasosCriticosFaltantes: PasoCalculado[]
}

export type TablaCodigos = Record<number, string>

export interface PreguntaFrecuente {
  id: string
  pregunta: string
  respuesta: string
}

export interface TerminoGlosario {
  termino: string
  significado: string
}

export interface AyudaFile {
  aviso: string
  preguntas: PreguntaFrecuente[]
  glosario: TerminoGlosario[]
  consejos_acompanante: string[]
}
