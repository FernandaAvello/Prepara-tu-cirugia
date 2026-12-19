import { expect, test } from '@playwright/test'

test('Establecimiento: dirección decodificada, aviso y códigos N°231', async ({ page }) => {
  await page.goto('/#/centro')
  await expect(page.getByText('Avenida Ficticia 1234, Providencia, Metropolitana de Santiago')).toBeVisible()
  await expect(page.getByText('100 % ficticios').first()).toBeVisible()
  await page.getByText('Detalles técnicos / Códigos N°231').click()
  await expect(page.getByText('13123 → Providencia')).toBeVisible()
  await expect(page.getByText('2 → Avenida')).toBeVisible()
  await expect(page.getByText('13 → Metropolitana de Santiago')).toBeVisible()
  await expect(page.getByText('999001')).toBeVisible()
})
