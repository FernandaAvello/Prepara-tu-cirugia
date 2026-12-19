import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { sinDesborde, textoAl200 } from './helpers'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']

test.describe('Qué llevar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#/plan/PAC-061')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.locator('h1').waitFor()
  })

  test('lista los pasos «llevar», se marca con teclado, persiste y suma al avance', async ({ page }) => {
    const sec = page.locator('[data-llevar]')
    await expect(sec.getByRole('heading', { name: 'Qué llevar' })).toBeVisible()
    await expect(sec).toContainText('0 de 3 listos')
    const caja = sec.getByRole('checkbox', { name: /Preparar tus documentos/ })
    await caja.focus()
    await page.keyboard.press('Space')
    await expect(caja).toBeChecked()
    await expect(sec).toContainText('1 de 3 listos')
    await expect(page.locator('[data-paso="S2"]').getByRole('checkbox')).toBeChecked() // misma marca que el paso
    await page.reload()
    await expect(sec.getByRole('checkbox', { name: /Preparar tus documentos/ })).toBeChecked()
  })

  test('360 px al 200 %: sin desborde y 0 violaciones de axe', async ({ page }) => {
    await textoAl200(page)
    const r = await sinDesborde(page)
    expect(r.scrollWidth).toBeLessThanOrEqual(r.innerWidth)
    expect(r.fuera).toEqual([])
    const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze()
    expect(axe.violations).toEqual([])
  })
})

test('vista de acompañante: Qué llevar de solo lectura y consejos', async ({ page }) => {
  await page.goto('/#/acompanante/PAC-061?m=S2&i=2027-01-12T08:30')
  await page.locator('h1').waitFor()
  const sec = page.locator('[data-llevar]')
  await expect(sec).toContainText('1 de 3 listos')
  await expect(sec.getByRole('checkbox')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Cómo puedes ayudar' })).toBeVisible()
  const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  expect(axe.violations).toEqual([])
})

test.describe('Preguntas y palabras', () => {
  test('se llega desde Inicio y Mi plan; preguntas con teclado; glosario y aviso', async ({ page }) => {
    await page.goto('/#/')
    await page.getByRole('link', { name: 'Preguntas y palabras de salud' }).click()
    await expect(page.locator('h1')).toHaveText('Preguntas y palabras')
    await expect(page.getByRole('note')).toContainText('no son indicaciones médicas reales')
    const resumen = page.locator('[data-pregunta="Q1"] summary')
    await resumen.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-pregunta="Q1"]')).toHaveAttribute('open', '')
    await expect(page.getByRole('term').filter({ hasText: 'Ayuno' })).toBeVisible()
    await page.goto('/#/plan/PAC-061')
    await expect(page.getByRole('link', { name: 'Preguntas y palabras de salud' })).toBeVisible()
  })

  test('360 px al 200 %: sin desborde y 0 violaciones de axe (también con alto contraste)', async ({ page }) => {
    await page.goto('/#/ayuda')
    await page.locator('h1').waitFor()
    await textoAl200(page)
    await page.locator('[data-pregunta="Q2"] summary').click()
    const r = await sinDesborde(page)
    expect(r.scrollWidth).toBeLessThanOrEqual(r.innerWidth)
    expect(r.fuera).toEqual([])
    await page.getByRole('button', { name: 'Alto contraste' }).click()
    const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze()
    expect(axe.violations).toEqual([])
  })
})
