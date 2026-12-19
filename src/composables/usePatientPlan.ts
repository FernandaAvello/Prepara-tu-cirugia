import { computed, reactive, watch, type Ref } from 'vue'
import { buscarPaciente, cambioPara, establecimiento, getProcedimiento, tablasN231 } from '../data'
import { buildPlan, nextPending, progress } from '../domain/planEngine'
import { diffPlans } from '../domain/diffEngine'
import { decodificarDireccion } from '../domain/n231Decoder'
import { buildSummary } from '../domain/summaryBuilder'
import type { PacienteRegistro } from '../types'

interface Guardado {
  marcados: string[]
  inicioNuevo?: string
  motivo?: string
}

const KEY = (id: string) => `rc:paciente:${id}`
export const KEY_ULTIMO = 'rc:ultimo'

function leer(id: string): Guardado | undefined {
  try {
    const raw = localStorage.getItem(KEY(id))
    if (!raw) return undefined
    const g = JSON.parse(raw) as Guardado
    if (!Array.isArray(g.marcados)) return undefined
    return {
      marcados: g.marcados.filter((x) => typeof x === 'string'),
      inicioNuevo: typeof g.inicioNuevo === 'string' ? g.inicioNuevo : undefined,
      motivo: typeof g.motivo === 'string' ? g.motivo : undefined,
    }
  } catch {
    return undefined
  }
}

function escribir(id: string, g: Guardado) {
  try {
    localStorage.setItem(KEY(id), JSON.stringify(g))
  } catch {
    /* almacenamiento no disponible: el estado sigue en memoria */
  }
}

export function ultimoCodigo(): string | null {
  try {
    return localStorage.getItem(KEY_ULTIMO)
  } catch {
    return null
  }
}

/** Estado reactivo del plan de un paciente (marcas y cambio de fecha persistidos). */
export function usePatientPlan(codigo: Ref<string>) {
  const paciente = computed<PacienteRegistro | undefined>(() => buscarPaciente(codigo.value))
  const estado = reactive<Guardado>({ marcados: [] })

  watch(
    paciente,
    (p) => {
      if (!p) return
      const g = leer(p.paciente_id)
      estado.marcados = g?.marcados ?? [...p.pasos_marcados]
      estado.inicioNuevo = g?.inicioNuevo
      estado.motivo = g?.motivo
      try {
        localStorage.setItem(KEY_ULTIMO, p.paciente_id)
      } catch {
        /* sin almacenamiento */
      }
    },
    { immediate: true },
  )

  const procedimiento = computed(() => (paciente.value ? getProcedimiento(paciente.value.procedimiento_id) : undefined))
  const inicioOriginal = computed(() => paciente.value?.inicio ?? '')
  const inicioActual = computed(() => estado.inicioNuevo ?? inicioOriginal.value)
  const hayCambio = computed(() => !!estado.inicioNuevo && estado.inicioNuevo !== inicioOriginal.value)

  const planOriginal = computed(() =>
    procedimiento.value ? buildPlan(procedimiento.value, inicioOriginal.value, estado.marcados) : [],
  )
  const plan = computed(() => {
    if (!procedimiento.value) return []
    const nuevo = buildPlan(procedimiento.value, inicioActual.value, estado.marcados)
    return hayCambio.value ? diffPlans(planOriginal.value, nuevo) : nuevo
  })
  const avance = computed(() => progress(plan.value))
  const siguiente = computed(() => nextPending(plan.value))
  const cambioDisponible = computed(() => (paciente.value ? cambioPara(paciente.value.paciente_id) : undefined))
  const direccion = computed(() => decodificarDireccion(establecimiento, tablasN231))

  function guardar() {
    if (paciente.value) escribir(paciente.value.paciente_id, { ...estado, marcados: [...estado.marcados] })
  }

  function alternar(id: string, marcado: boolean) {
    const set = new Set(estado.marcados)
    if (marcado) set.add(id)
    else set.delete(id)
    estado.marcados = [...set]
    guardar()
  }

  function aplicarCambio(inicio: string, motivo = 'Cambio simulado') {
    estado.inicioNuevo = inicio === inicioOriginal.value ? undefined : inicio
    estado.motivo = estado.inicioNuevo ? motivo : undefined
    guardar()
  }

  function restaurar() {
    estado.inicioNuevo = undefined
    estado.motivo = undefined
    guardar()
  }

  /** Parámetros para la vista simple compartible (reflejan marcas y cambio de fecha). */
  const queryCompartir = computed<Record<string, string>>(() => {
    const q: Record<string, string> = { m: estado.marcados.join(',') }
    if (hayCambio.value) q.i = inicioActual.value
    return q
  })
  const enlace = computed(() => {
    const p = paciente.value
    if (!p) return ''
    const q = queryCompartir.value
    const params = `m=${q.m}${q.i ? `&i=${q.i}` : ''}`
    return `${location.origin}${location.pathname}#/acompanante/${p.paciente_id}?${params}`
  })

  const resumen = computed(() => {
    const p = paciente.value
    const proc = procedimiento.value
    if (!p || !proc) return ''
    return buildSummary({
      codigo: p.paciente_id,
      procedimiento: proc.nombre,
      inicioIso: inicioActual.value,
      plan: plan.value,
      centro: establecimiento.nombre,
      direccion: direccion.value.legible,
      enlace: enlace.value,
      acompanante: p.acompanante ? `${p.acompanante.nombre} (${p.acompanante.parentesco})` : undefined,
    })
  })

  return {
    paciente, procedimiento, estado, inicioOriginal, inicioActual, hayCambio, plan, avance, siguiente,
    cambioDisponible, direccion, resumen, queryCompartir, alternar, aplicarCambio, restaurar,
  }
}
