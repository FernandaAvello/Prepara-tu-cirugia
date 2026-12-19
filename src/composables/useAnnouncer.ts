import { nextTick, ref } from 'vue'

/** Región aria-live global: announce() lee el mensaje a los lectores de pantalla. */
const mensaje = ref('')

export function useAnnouncer() {
  async function announce(texto: string) {
    mensaje.value = ''
    await nextTick()
    // Pequeño retardo para que se anuncie también un texto repetido.
    setTimeout(() => (mensaje.value = texto), 50)
  }
  return { mensaje, announce }
}
