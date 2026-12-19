import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { sinDesborde, textoAl200 } from './helpers'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']

test('vista de acompañante: consejos para ayudar', async ({ page }) => {
  await page.goto('/#/acompanante/PAC-061?m=S2&i=2027-01-12T08:30')
  await page.locator('h1').waitFor()
  await expect(page.getByRole('heading', { name: 'Cómo puedes ayudar' })).toBeVisible()
  const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  expect(axe.violations).toEqual([])
})

test.describe('Preguntas y palabras', () => {
  test('se llega desde Inicio y Mi plan; preguntas con teclado; glosario y aviso', async ({ page }) => {
    await page.goto('/#/')
    await page.getByRole('link', { name: 'Preguntas y palabras de salud' }).click()
    await expect(page.locator('h1')).toHaveText('Preguntas y palabras')
    await expect(page.getByRole('complementary', { name: 'Aviso de datos ficticios' })).toContainText('no son indicaciones médicas reales')
    await expect(page.getByText('no son indicaciones médicas reales')).toHaveCount(1)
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
