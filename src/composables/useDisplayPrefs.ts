import { computed, ref } from 'vue'

/** Tamaño de letra elegido por la persona (porcentaje del tamaño base del navegador). */
const NIVELES = [100, 115, 130, 150] as const
const KEY = 'rc:letra'
const KEY_CONTRASTE = 'rc:contraste'

function leer(): number {
  try {
    const n = Number(localStorage.getItem(KEY))
    return Number.isInteger(n) && n >= 0 && n < NIVELES.length ? n : 0
  } catch {
    return 0
  }
}

/**
 * Alto contraste: si la persona ya eligió, se respeta su elección; si no, se parte de lo que
 * pide su sistema (prefers-contrast: more).
 */
function leerContraste(): boolean {
  try {
    const guardado = localStorage.getItem(KEY_CONTRASTE)
    if (guardado === '1') return true
    if (guardado === '0') return false
  } catch {
    /* sin almacenamiento */
  }
  return typeof matchMedia === 'function' && matchMedia('(prefers-contrast: more)').matches
}

const nivel = ref(leer())
const altoContraste = ref(leerContraste())

function aplicar() {
  document.documentElement.style.fontSize = `${NIVELES[nivel.value]}%`
  document.documentElement.classList.toggle('alto-contraste', altoContraste.value)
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
    altoContraste: computed(() => altoContraste.value),
    mas() {
      if (nivel.value < NIVELES.length - 1) nivel.value++
      aplicar()
    },
    menos() {
      if (nivel.value > 0) nivel.value--
      aplicar()
    },
    alternarContraste() {
      altoContraste.value = !altoContraste.value
      try {
        localStorage.setItem(KEY_CONTRASTE, altoContraste.value ? '1' : '0')
      } catch {
        /* sin almacenamiento */
      }
      aplicar()
    },
  }
}
