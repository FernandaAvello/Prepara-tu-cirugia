import { test } from '@playwright/test'
import { textoAl200 } from './helpers'

// En una captura de página completa la barra inferior fija quedaría a mitad de página:
// se deja al final del documento solo para fotografiar.
const barraAlFinal = 'nav[aria-label="Navegación principal"] { position: static !important; }'

// Genera las capturas del README: npm run shots
test.skip(!process.env.SHOTS, 'solo con npm run shots')

const vistas = [
  ['inicio', '/#/'],
  ['plan', '/#/plan/PAC-061'],
  ['acompanante', '/#/acompanante/PAC-061?m=S1,S2'],
  ['centro', '/#/centro'],
  ['ayuda', '/#/ayuda'],
  ['enfermera', '/#/enfermera'],
] as const

for (const [nombre, ruta] of vistas) {
  test(`captura ${nombre}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto(ruta)
    await page.locator('h1').waitFor()
    await page.addStyleTag({ content: barraAlFinal })
    await page.screenshot({ path: `docs/capturas/movil-360-${nombre}.png`, fullPage: true })
    await textoAl200(page)
    await page.screenshot({ path: `docs/capturas/movil-360-zoom200-${nombre}.png`, fullPage: true })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.reload()
    await page.addStyleTag({ content: barraAlFinal })
    await page.screenshot({ path: `docs/capturas/escritorio-${nombre}.png`, fullPage: true })
  })
}

test('captura plan con cambio de fecha', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/#/plan/PAC-061')
  await page.getByText('Simular cambio de fecha').click()
  await page.getByRole('button', { name: /Aplicar cambio/ }).click()
  await page.addStyleTag({ content: barraAlFinal })
  await page.screenshot({ path: 'docs/capturas/movil-360-plan-cambio.png', fullPage: true })
})
