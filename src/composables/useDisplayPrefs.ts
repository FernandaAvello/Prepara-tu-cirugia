import { computed, ref } from 'vue'

/** Tamaño de letra elegido por la persona (porcentaje del tamaño base del navegador). */
const NIVELES = [100, 115, 130, 150] as const
const KEY = 'rc:letra'

function leer(): number {
  try {
    const n = Number(localStorage.getItem(KEY))
    return Number.isInteger(n) && n >= 0 && n < NIVELES.length ? n : 0
  } catch {
    return 0
  }
}

const nivel = ref(leer())

function aplicar() {
  document.documentElement.style.fontSize = `${NIVELES[nivel.value]}%`
  try {
    localStorage.setItem(KEY, String(nivel.value))
  } catch {
    /* sin almacenamiento */
  }
}

/**
 * Marca <html class="texto-grande"> cuando 1 rem mide más de 17 px (letra ampliada por la
 * persona, por el navegador o por el selector A+). Una sonda de 1 rem + ResizeObserver
 * detecta cualquier cambio de tamaño de letra, sin depender de media queries.
 */
function vigilarTextoGrande() {
  const sonda = document.createElement('div')
  sonda.setAttribute('aria-hidden', 'true')
  sonda.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:1rem;height:0;'
  document.body.appendChild(sonda)
  const revisar = () =>
    document.documentElement.classList.toggle('texto-grande', sonda.getBoundingClientRect().width > 17)
  new ResizeObserver(revisar).observe(sonda)
  revisar()
}

export function initPrefs() {
  aplicar()
  vigilarTextoGrande()
}

export function useDisplayPrefs() {
  return {
    porcentaje: computed(() => NIVELES[nivel.value]),
    puedeMas: computed(() => nivel.value < NIVELES.length - 1),
    puedeMenos: computed(() => nivel.value > 0),
    mas() {
      if (nivel.value < NIVELES.length - 1) nivel.value++
      aplicar()
    },
    menos() {
      if (nivel.value > 0) nivel.value--
      aplicar()
    },
  }
}
