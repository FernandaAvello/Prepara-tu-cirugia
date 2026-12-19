import type { Page } from '@playwright/test'

export const RUTAS = ['/#/', '/#/plan', '/#/plan/PAC-061', '/#/acompanante/PAC-061?m=S1&i=2027-01-13T10:00', '/#/centro', '/#/ayuda', '/#/enfermera']

/** Simula «texto ampliado al 200 %» (WCAG 1.4.4): la raíz crece y todo usa rem. */
export async function textoAl200(page: Page) {
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' })
}

export async function sinDesborde(page: Page) {
  return page.evaluate(() => {
    const ancho = window.innerWidth
    const fuera: string[] = []
    document.querySelectorAll<HTMLElement>('body *').forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && (r.right > ancho + 1 || r.left < -1)) {
        fuera.push(`${el.tagName}.${el.className} ${Math.round(r.left)}-${Math.round(r.right)}`)
      }
    })
    return { scrollWidth: document.documentElement.scrollWidth, innerWidth: ancho, fuera: fuera.slice(0, 5) }
  })
}
