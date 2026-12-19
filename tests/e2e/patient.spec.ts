import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/#/plan/PAC-061')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('CA1: última comida muestra «Desde las 00:30 del 12 de enero»', async ({ page }) => {
  const paso = page.locator('[data-paso="S4"]')
  await expect(paso).toContainText('Desde las 00:30 del 12 de enero')
})

test('CA2: llegar al centro muestra 06:30', async ({ page }) => {
  await expect(page.locator('[data-paso="S5"]')).toContainText('06:30')
})

test('R2: próximo paso arriba con progreso accesible', async ({ page }) => {
  const hero = page.getByRole('region', { name: 'Tu próximo paso' })
  await expect(hero).toContainText('Suspender el medicamento indicado')
  const barra = page.getByRole('progressbar')
  await expect(barra).toHaveAttribute('aria-valuetext', '0 de 7 pasos (0%)')
  await page.locator('[data-paso="S1"]').getByRole('checkbox').check()
  await page.locator('[data-paso="S2"]').getByRole('checkbox').check()
  await expect(barra).toHaveAttribute('aria-valuetext', '2 de 7 pasos (28%)')
  await expect(hero).toContainText('Ducha con jabón especial')
  await page.reload() // persistencia
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '2 de 7 pasos (28%)')
})

test('CA3: cambio simulado recalcula y muestra Antes / Nuevo; se puede restaurar', async ({ page }) => {
  await page.getByText('Simular cambio de fecha').click()
  await page.getByRole('button', { name: /Aplicar cambio/ }).click()
  await expect(page.getByRole('region', { name: 'La fecha de tu cirugía cambió' })).toBeVisible()
  const s4 = page.locator('[data-paso="S4"]')
  await expect(s4).toContainText('Antes:')
  await expect(s4).toContainText('Desde las 00:30 del 12 de enero')
  await expect(s4).toContainText('Nuevo:')
  await expect(s4).toContainText('Desde las 02:00 del 13 de enero')
  const s5 = page.locator('[data-paso="S5"]')
  await expect(s5).toContainText('06:30 del 12 de enero')
  await expect(s5).toContainText('08:00 del 13 de enero')
  await page.getByRole('button', { name: 'Restaurar fecha original' }).click()
  await expect(page.getByText('La fecha de tu cirugía cambió')).toHaveCount(0)
  await expect(s4).not.toContainText('Antes:')
})

test('código inválido muestra error; código válido abre el plan', async ({ page }) => {
  await page.goto('/#/')
  await page.getByLabel('Escribe el código de tu cirugía').fill('nada')
  await page.getByRole('button', { name: 'Ver mi plan' }).click()
  await expect(page.getByRole('alert')).toContainText('No encontramos')
  await page.getByLabel('Escribe el código de tu cirugía').fill(' pac-063 ')
  await page.getByRole('button', { name: 'Ver mi plan' }).click()
  await expect(page).toHaveURL(/plan\/PAC-063/)
})

test('copiar resumen avisa al usuario', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: 'Copiar resumen para WhatsApp' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Resumen copiado' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Desde las 00:30 del 12 de enero')
})
