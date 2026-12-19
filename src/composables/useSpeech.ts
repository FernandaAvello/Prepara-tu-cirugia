import { computed, ref } from 'vue'
import { dividirEnFrases, prepararParaVoz } from '../domain/speechText'
import { elegirVoz, esVozEspanola, puntuarVoz } from '../domain/voiceSelector'
import { useAnnouncer } from './useAnnouncer'

/** Velocidades ofrecidas a la persona (1 = velocidad normal de la voz). */
export const VELOCIDADES = [
  { valor: 0.7, etiqueta: 'Lenta' },
  { valor: 0.85, etiqueta: 'Normal' },
  { valor: 1, etiqueta: 'Rápida' },
] as const

const KEY_VOZ = 'rc:voz'
const KEY_VEL = 'rc:vel'

const soportado = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

function leerLS(clave: string): string | null {
  try {
    return localStorage.getItem(clave)
  } catch {
    return null
  }
}
function guardarLS(clave: string, valor: string) {
  try {
    localStorage.setItem(clave, valor)
  } catch {
    /* sin almacenamiento */
  }
}

const todasLasVoces = ref<SpeechSynthesisVoice[]>([])
const cargado = ref(!soportado)
const vozGuardada = ref<string | undefined>(leerLS(KEY_VOZ) ?? undefined)
const velocidad = ref(
  VELOCIDADES.some((v) => String(v.valor) === leerLS(KEY_VEL)) ? Number(leerLS(KEY_VEL)) : 0.85,
)
/** Id del texto que se está leyendo (para que cada botón sepa si es el suyo). */
const hablandoId = ref<string | null>(null)
/** Se incrementa en cada lectura nueva o cancelación, para ignorar eventos de lecturas viejas. */
let turno = 0
let iniciado = false

const voces = computed(() =>
  todasLasVoces.value
    .filter(esVozEspanola)
    .sort((a, b) => puntuarVoz(b) - puntuarVoz(a)),
)
const voz = computed(() => elegirVoz(voces.value, vozGuardada.value))
/** Hay voces instaladas pero ninguna en español: no tiene sentido ofrecer la lectura. */
const sinVozEspanola = computed(() => cargado.value && todasLasVoces.value.length > 0 && voces.value.length === 0)
const disponible = computed(() => soportado && !sinVozEspanola.value)

function cargarVoces() {
  todasLasVoces.value = window.speechSynthesis.getVoices()
  if (todasLasVoces.value.length > 0) cargado.value = true
}

/** Idempotente: engancha los eventos del navegador una sola vez. */
function iniciar() {
  if (!soportado || iniciado) return
  iniciado = true
  cargarVoces()
  window.speechSynthesis.addEventListener('voiceschanged', cargarVoces)
  // Algunos navegadores nunca avisan; tras un momento damos por cargada la lista.
  setTimeout(() => {
    cargarVoces()
    cargado.value = true
  }, 1500)
  // Si la pestaña se oculta, se corta la lectura.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) detener()
  })
}

function detener() {
  if (!soportado) return
  turno++
  window.speechSynthesis.cancel()
  hablandoId.value = null
}

function hablar(id: string, texto: string, opciones: { velocidad?: number } = {}) {
  if (!soportado) return
  const frases = dividirEnFrases(prepararParaVoz(texto))
  if (frases.length === 0) return
  const synth = window.speechSynthesis
  synth.cancel()
  const miTurno = ++turno
  hablandoId.value = id
  frases.forEach((frase, i) => {
    const u = new SpeechSynthesisUtterance(frase)
    u.lang = voz.value?.lang ?? 'es-CL'
    if (voz.value) u.voice = voz.value
    u.rate = opciones.velocidad ?? velocidad.value
    const fin = () => {
      if (turno === miTurno && i === frases.length - 1) hablandoId.value = null
    }
    u.onend = fin
    u.onerror = (e) => {
      // 'interrupted' / 'canceled' llegan al cortar la lectura a propósito.
      if (turno === miTurno && e.error !== 'interrupted' && e.error !== 'canceled') hablandoId.value = null
    }
    synth.speak(u)
  })
}

export function useSpeech() {
  iniciar()
  const { announce } = useAnnouncer()
  return {
    soportado,
    disponible,
    cargado,
    sinVozEspanola,
    voces,
    voz,
    velocidad,
    hablandoId,
    /** Lee el texto; si ese mismo texto ya se estaba leyendo, detiene la lectura. */
    alternar(id: string, texto: string) {
      if (hablandoId.value === id) {
        detener()
        announce('Lectura detenida.')
      } else {
        hablar(id, texto)
        announce('Leyendo en voz alta.')
      }
    },
    probar() {
      hablar('prueba', 'Hola. Así suena esta voz. Tu próximo paso es a las ocho y media de la mañana.')
    },
    detener: () => detener(),
    elegirVoz(nombre: string) {
      vozGuardada.value = nombre
      guardarLS(KEY_VOZ, nombre)
    },
    cambiarVelocidad(valor: number) {
      velocidad.value = valor
      guardarLS(KEY_VEL, String(valor))
    },
  }
}
