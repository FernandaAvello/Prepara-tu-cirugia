import { expect, test } from '@playwright/test'

test('CA7: a las 09:00 del 11-01 necesitan ayuda PAC-063, PAC-067 y PAC-070', async ({ page }) => {
  await page.goto('/#/enfermera')
  await page.getByLabel('Cambiar fecha y hora').fill('2027-01-10T10:00')
  await page.getByRole('button', { name: /Probar caso CA7/ }).click()
  await expect(page.getByText('3 pacientes necesitan ayuda')).toBeVisible()
  const ayuda = page.locator('[data-estado="necesita_ayuda"]')
  await expect(ayuda).toHaveCount(3)
  for (const id of ['PAC-063', 'PAC-067', 'PAC-070']) {
    const c = page.locator(`[data-paciente="${id}"]`)
    await expect(c).toContainText('Necesita ayuda')
  }
  await expect(page.locator('[data-paciente="PAC-063"]')).toContainText('Suspender el medicamento indicado')
  await expect(page.locator('[data-paciente="PAC-063"]')).toContainText('Faltan 23 h 30 min')
  await expect(page.locator('[data-paciente="PAC-066"]')).toContainText('Al día')
  // orden: ayuda primero, menor tiempo restante primero
  const ids = await page.locator('[data-paciente]').evaluateAll((els) => els.map((e) => e.getAttribute('data-paciente')))
  expect(ids.slice(0, 3)).toEqual(['PAC-067', 'PAC-070', 'PAC-063'])
})

test('buscador y llamada simulada', async ({ page }) => {
  await page.goto('/#/enfermera')
  await page.getByLabel('Buscar por código o procedimiento').fill('063')
  await expect(page.locator('[data-paciente]')).toHaveCount(1)
  await page.getByRole('button', { name: 'Llamar acompañante' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Simulación' })).toBeVisible()
})

test('al avanzar la hora cambia el triage', async ({ page }) => {
  await page.goto('/#/enfermera')
  await page.getByLabel('Cambiar fecha y hora').fill('2027-01-11T10:30')
  await expect(page.locator('[data-paciente="PAC-066"]')).toContainText('Necesita ayuda')
})
