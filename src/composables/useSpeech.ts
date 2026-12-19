import { computed, ref } from 'vue'
import { dividirEnFrases, prepararParaVoz } from '../domain/speechText'
import { elegirVoz, esVozEspanola } from '../domain/voiceSelector'
import { useAnnouncer } from './useAnnouncer'

/**
 * Lectura en voz alta con la mejor voz en español que tenga el dispositivo.
 * No hay ajustes: la voz se elige sola y la velocidad es pausada y fija.
 */
const VELOCIDAD = 0.85

const soportado = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

const todasLasVoces = ref<SpeechSynthesisVoice[]>([])
const cargado = ref(!soportado)
/** Id del texto que se está leyendo (para que cada botón sepa si es el suyo). */
const hablandoId = ref<string | null>(null)
/** Se incrementa en cada lectura nueva o cancelación, para ignorar eventos de lecturas viejas. */
let turno = 0
let iniciado = false

const voz = computed(() => elegirVoz(todasLasVoces.value))
/** Hay voces instaladas pero ninguna en español: no tiene sentido ofrecer la lectura. */
const sinVozEspanola = computed(
  () => cargado.value && todasLasVoces.value.length > 0 && !todasLasVoces.value.some(esVozEspanola),
)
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

function hablar(id: string, texto: string) {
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
    u.rate = VELOCIDAD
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
    disponible,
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
    detener: () => detener(),
  }
}
