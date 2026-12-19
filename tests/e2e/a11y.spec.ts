import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { RUTAS, sinDesborde, textoAl200 } from './helpers'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  return r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)
}

test.describe('CA6 axe en cada vista', () => {
  for (const ruta of RUTAS) {
    test(`0 violaciones en ${ruta}`, async ({ page }) => {
      await page.goto(ruta)
      await page.locator('h1').waitFor()
      expect(await axe(page)).toEqual([])
    })
  }
  test('0 violaciones con cambio de fecha y paneles abiertos', async ({ page }) => {
    await page.goto('/#/plan/PAC-061')
    await page.getByText('Simular cambio de fecha').click()
    await page.getByRole('button', { name: /Aplicar cambio/ }).click()
    await page.getByText('Ver el resumen').click()
    await page.locator('[data-paso="S1"]').getByRole('checkbox').check()
    expect(await axe(page)).toEqual([])
    await page.goto('/#/centro')
    await page.getByText('Detalles técnicos').click()
    expect(await axe(page)).toEqual([])
    await page.goto('/#/enfermera')
    await page.getByRole('button', { name: 'Llamar acompañante' }).first().click()
    expect(await axe(page)).toEqual([])
  })
})

test.describe('CA4 360 px con texto al 200 %', () => {
  for (const ancho of [360, 320]) {
    for (const ruta of RUTAS) {
      test(`${ancho}px ${ruta}`, async ({ page }) => {
        await page.setViewportSize({ width: ancho, height: 800 })
        await page.goto(ruta)
        await page.locator('h1').waitFor()
        await textoAl200(page)
        const r = await sinDesborde(page)
        expect(r.scrollWidth).toBeLessThanOrEqual(r.innerWidth)
        expect(r.fuera).toEqual([])
      })
    }
  }
  test('con cambio de fecha y ayuda visibles', async ({ page }) => {
    await page.goto('/#/plan/PAC-061')
    await page.getByText('Simular cambio de fecha').click()
    await page.getByRole('button', { name: /Aplicar cambio/ }).click()
    await textoAl200(page)
    const r = await sinDesborde(page)
    expect(r.scrollWidth).toBeLessThanOrEqual(r.innerWidth)
    expect(r.fuera).toEqual([])
    expect(await axe(page)).toEqual([])
  })
})

test('CA5: teclado — Tab recorre, Space marca, foco siempre visible', async ({ page }) => {
  await page.goto('/#/plan/PAC-061')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.locator('h1').waitFor()
  const checkbox = page.locator('[data-paso="S1"]').getByRole('checkbox')
  let marcado = false
  const visibles: boolean[] = []
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab')
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement
      const cs = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      const nav = document.querySelector('nav')!.getBoundingClientRect()
      return {
        tag: el.tagName,
        outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
        tapado: el.closest('nav') ? false : r.bottom > nav.top && r.top < nav.bottom,
      }
    })
    visibles.push(info.outline)
    expect(info.tapado, 'el foco no queda bajo la barra').toBe(false)
    if (await checkbox.evaluate((el) => el === document.activeElement)) {
      await page.keyboard.press('Space')
      marcado = await checkbox.isChecked()
      break
    }
  }
  expect(marcado).toBe(true)
  expect(visibles.every(Boolean)).toBe(true)
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 de 7 pasos (14%)')
})

test('CA5: Enter en botones y navegación entre pestañas con teclado', async ({ page }) => {
  await page.goto('/#/')
  await page.getByLabel('Código de cirugía').focus()
  await page.keyboard.type('PAC-064')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/plan\/PAC-064/)
  await page.getByRole('link', { name: 'Enfermera' }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/enfermera/)
  await expect(page.getByRole('link', { name: 'Enfermera' })).toHaveAttribute('aria-current', 'page')
  await expect(page.locator('h1')).toBeFocused()
})

test('PWA: funciona sin conexión tras la primera carga', async ({ page, context }) => {
  await page.goto('/#/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload() // el SW ya controla la página
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('h1')).toContainText('Prepara tu cirugía')
  await page.getByRole('link', { name: 'Establecimiento' }).click()
  await expect(page.getByText('Avenida Ficticia 1234, Providencia, Metropolitana de Santiago')).toBeVisible()
})
