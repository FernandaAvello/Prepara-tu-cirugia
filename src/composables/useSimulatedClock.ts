import { readonly, ref } from 'vue'
import { listaEnfermera } from '../data'

export const CA7_AHORA = '2027-01-11T09:00'

/** Reloj simulado compartido (por defecto, el «ahora» de los datos). */
const ahora = ref(listaEnfermera.ahora)

export function useSimulatedClock() {
  return {
    ahora: readonly(ahora),
    set(iso: string) {
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(iso)) ahora.value = iso
    },
    reset() {
      ahora.value = listaEnfermera.ahora
    },
  }
}
