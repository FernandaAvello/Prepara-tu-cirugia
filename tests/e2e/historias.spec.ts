import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { sinDesborde } from './helpers'

test.beforeEach(async ({ page }) => {
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test.describe('Historia 1: ingresar el código y ver el plan', () => {
  test('el campo de código está a la vista en Inicio, sin hacer scroll', async ({ page }) => {
    const campo = page.getByLabel('Escribe el código de tu cirugía')
    await expect(campo).toBeInViewport()
    await expect(page.getByRole('button', { name: /Ver mi plan/ })).toBeVisible()
  })
  test('«Mi plan» sin paciente pide el código en la misma pantalla', async ({ page }) => {
    await page.getByRole('link', { name: 'Mi plan' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Primero, tu código')
    await page.getByLabel('Escribe el código de tu cirugía').fill('CIR-5530')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/plan\/PAC-062/)
  })
})

test.describe('Navegación: siempre se puede volver', () => {
  test('desde el plan: marca de la app, pestaña Inicio y «Cambiar de paciente» llevan a Inicio', async ({ page }) => {
    await page.goto('/#/plan/PAC-061')
    await page.getByRole('link', { name: 'Cambiar de paciente o código' }).click()
    await expect(page).toHaveURL(/#\/$/)
    await page.goto('/#/plan/PAC-061')
    await page.getByRole('link', { name: 'Prepara tu cirugía' }).click()
    await expect(page).toHaveURL(/#\/$/)
    await page.goto('/#/enfermera')
    await page.getByRole('link', { name: 'Inicio' }).click()
    await expect(page).toHaveURL(/#\/$/)
    await expect(page.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page')
  })
  test('«Continuar con…» recuerda al último paciente', async ({ page }) => {
    await page.goto('/#/plan/PAC-064')
    await page.getByRole('link', { name: 'Inicio' }).click()
    await expect(page.getByRole('link', { name: 'Continuar con PAC-064' })).toBeVisible()
  })
})

test.describe('Historia 3: marcar lo que ya hice', () => {
  test('cada paso tiene un botón claro «Ya lo cumplí» que cambia a «¡Hecho!»', async ({ page }) => {
    await page.goto('/#/plan/PAC-061')
    const paso = page.locator('[data-paso="S1"]')
    await expect(paso).toContainText('Ya lo cumplí')
    await paso.getByRole('checkbox').check()
    await expect(paso).toContainText('Completado')
    await expect(paso).toContainText('Completado')
    await paso.getByRole('checkbox').uncheck()
    await expect(paso).toContainText('Ya lo cumplí')
  })
  test('también se puede marcar desde «Tu próximo paso» y avanza al siguiente', async ({ page }) => {
    await page.goto('/#/plan/PAC-061')
    const hero = page.getByRole('region', { name: 'Tu próximo paso' })
    await hero.getByRole('button', { name: /Ya lo cumplí/ }).click()
    await expect(hero).toContainText('Preparar tus documentos')
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 de 7 pasos (14%)')
  })
})

test.describe('Historia 4: acompañante', () => {
  test('vista simple: refleja marcas y fecha del enlace compartido, sin controles de edición', async ({ page }) => {
    await page.goto('/#/acompanante/PAC-061?m=S1,S2&i=2027-01-13T10:00')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Vista para acompañante')
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '2 de 7 pasos (28%)')
    await expect(page.locator('ol').getByText('Desde las 02:00 del 13 de enero').first()).toBeVisible()
    await expect(page.getByText('La fecha de tu cirugía cambió')).toBeVisible()
    await expect(page.getByRole('checkbox')).toHaveCount(0)
    await expect(page.getByRole('button', { name: /Ya lo cumplí/ })).toHaveCount(0)
  })
  test('desde el plan se abre la vista simple con las marcas actuales y el resumen incluye el enlace', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/#/plan/PAC-061')
    await page.locator('[data-paso="S1"]').getByRole('checkbox').check()
    await page.getByRole('button', { name: 'Copiar resumen para WhatsApp' }).click()
    const copiado = await page.evaluate(() => navigator.clipboard.readText())
    expect(copiado).toContain('#/acompanante/PAC-061?m=S1')
    await page.getByRole('link', { name: 'Abrir vista simple para acompañante' }).click()
    await expect(page).toHaveURL(/acompanante\/PAC-061\?m=S1/)
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 de 7 pasos (14%)')
  })
})

test.describe('Historia 5: qué instrucciones cambiaron', () => {
  test('el aviso lista cada instrucción con Antes y Nuevo', async ({ page }) => {
    await page.goto('/#/plan/PAC-062')
    await page.getByText('Simular cambio de fecha').click()
    await page.getByRole('button', { name: /Aplicar cambio/ }).click()
    const banner = page.getByRole('region', { name: 'La fecha de tu cirugía cambió' })
    await expect(banner).toContainText('Motivo: Retraso en el pabellón')
    await expect(banner).toContainText('Qué instrucciones cambiaron')
    await banner.getByText('Qué instrucciones cambiaron').click()
    await expect(banner.getByText('Antes:').first()).toBeVisible()
    await expect(banner).toContainText('2 h 30 min más tarde')
  })
})

test.describe('Accesibilidad para adultos mayores', () => {
  test('tamaño de letra: A+ agranda, se recuerda al recargar y no desborda a 360 px', async ({ page }) => {
    const px = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))
    expect(await px()).toBe(16)
    await page.getByRole('button', { name: 'Letra más grande' }).click()
    await page.getByRole('button', { name: 'Letra más grande' }).click()
    await page.getByRole('button', { name: 'Letra más grande' }).click()
    expect(await px()).toBe(24)
    await expect(page.getByRole('button', { name: 'Letra más grande' })).toBeDisabled()
    await page.reload()
    expect(await px()).toBe(24)
    for (const ruta of ['/#/', '/#/plan/PAC-061', '/#/acompanante/PAC-061', '/#/enfermera', '/#/centro']) {
      await page.goto(ruta)
      await page.locator('h1').waitFor()
      const r = await sinDesborde(page)
      expect(r.scrollWidth, ruta).toBeLessThanOrEqual(r.innerWidth)
    }
    const v = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(v.violations.map((x) => x.id)).toEqual([])
  })
  test('objetivos táctiles de botones y enlaces ≥ 48 px de alto en el plan', async ({ page }) => {
    await page.goto('/#/plan/PAC-061')
    const chicos = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('button, a[href], input:not([type=checkbox]), summary, label:has(input[type=checkbox])')]
        .filter((el) => el.getBoundingClientRect().width > 0 && !el.closest('.sr-only') && !el.classList.contains('sr-only'))
        .map((el) => ({ t: (el.textContent || el.tagName).trim().slice(0, 30), h: el.getBoundingClientRect().height }))
        .filter((x) => x.h < 47.5),
    )
    expect(chicos).toEqual([])
  })
})

test.describe('Sin contradicciones en pasos «Qué evitar»', () => {
  test('«Suspender el medicamento» dice «Qué evitar», el botón es «Ya lo cumplí» y nunca «Marcar como hecho»', async ({ page }) => {
    await page.goto('/#/plan/PAC-061')
    const paso = page.locator('[data-paso="S1"]')
    await expect(paso).toContainText('Qué evitar')
    await expect(paso).toContainText('Ya lo cumplí')
    await expect(page.getByText('Marcar como hecho')).toHaveCount(0)
    await expect(page.getByText('No hacer', { exact: true })).toHaveCount(0) // categoría interna del dato
    await expect(page.getByText('esto NO se hace')).toHaveCount(0)
    await paso.getByRole('checkbox').check()
    await expect(paso).toContainText('Completado')
  })
})

test.describe('Etiquetas: cada dato se dice una vez, sin chips repetidos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#/plan/PAC-061')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
  })
  test('el tipo (traducido, no el valor interno del dato) va como texto del encabezado y no hay chips «Pendiente» ni de tipo', async ({ page }) => {
    const s4 = page.locator('[data-paso="S4"]')
    await expect(s4).toContainText('Paso 4 de 7 · Qué evitar')
    await expect(page.locator('[data-paso="S5"]')).toContainText('Paso 6 de 7 · Qué hacer')
    await expect(page.locator('[data-paso="S2"]')).toContainText('Paso 2 de 7 · Qué llevar')
    await expect(page.locator('[data-paso]').first()).not.toContainText('Pendiente')
    const pastillas = await page.locator('[data-paso] .rounded-full').count()
    expect(pastillas).toBe(0)
  })
  test('crítico explica por qué importa; los pasos no críticos no lo muestran', async ({ page }) => {
    await expect(page.locator('[data-paso="S1"]')).toContainText('Paso crítico. Si no lo cumples, tu cirugía puede suspenderse.')
    await expect(page.locator('[data-paso="S2"]')).not.toContainText('Paso crítico')
    await expect(page.locator('[data-paso="S3"]')).not.toContainText('Paso crítico')
  })
  test('completado se dice una vez (botón verde) y la fecha cambiada es el título del bloque Antes / Nuevo', async ({ page }) => {
    const s2 = page.locator('[data-paso="S2"]')
    await s2.getByRole('checkbox').check()
    await expect(s2).toContainText('Completado')
    await expect(s2.getByText('Completado')).toHaveCount(1)
    await page.getByText('Simular cambio de fecha').click()
    await page.getByRole('button', { name: /Aplicar cambio/ }).click()
    const s4 = page.locator('[data-paso="S4"]')
    await expect(s4).toContainText('Fecha cambiada')
    await expect(s4.getByText('Fecha cambiada')).toHaveCount(1)
    await expect(s4).toContainText('Antes:')
    await expect(s4).toContainText('Nuevo:')
  })
  test('«Qué evitar» + crítico: el aviso rojo explica el porqué y hay un único botón «Ya lo cumplí»', async ({ page }) => {
    const s1 = page.locator('[data-paso="S1"]')
    await expect(s1).toContainText('Paso crítico')
    await expect(s1.getByRole('checkbox')).toHaveCount(1)
    await expect(s1.locator('label')).toContainText('Ya lo cumplí')
  })
})
