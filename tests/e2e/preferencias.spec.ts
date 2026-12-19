import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { RUTAS, sinDesborde, textoAl200 } from './helpers'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  return r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#/plan/PAC-061')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.locator('h1').waitFor()
})

test.describe('Alto contraste', () => {
  test('el botón lo activa, comunica su estado, se recuerda y se puede desactivar', async ({ page }) => {
    const boton = page.getByRole('button', { name: 'Alto contraste' })
    await expect(boton).toHaveAttribute('aria-pressed', 'false')
    await boton.click()
    await expect(boton).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('html')).toHaveClass(/alto-contraste/)
    await page.reload()
    await expect(page.locator('html')).toHaveClass(/alto-contraste/)
    await page.getByRole('button', { name: 'Alto contraste' }).click()
    await expect(page.locator('html')).not.toHaveClass(/alto-contraste/)
    await page.reload()
    await expect(page.locator('html')).not.toHaveClass(/alto-contraste/)
  })

  test('oscurece de verdad: el texto secundario pasa a negro y el fondo azul se hace más oscuro', async ({ page }) => {
    const medir = () =>
      page.evaluate(() => {
        const hero = document.querySelector<HTMLElement>('section[aria-labelledby="hero-titulo"]')!
        const desc = document.querySelector<HTMLElement>('[data-paso="S1"] p.text-slate-800')!
        return { fondo: getComputedStyle(hero).backgroundColor, texto: getComputedStyle(desc).color }
      })
    const antes = await medir()
    await page.getByRole('button', { name: 'Alto contraste' }).click()
    const despues = await medir()
    expect(despues.texto).toBe('rgb(0, 0, 0)')
    expect(despues.texto).not.toBe(antes.texto)
    expect(despues.fondo).not.toBe(antes.fondo)
  })

  test('si el sistema pide más contraste, parte activado salvo que la persona haya elegido otra cosa', async ({ page }) => {
    await page.emulateMedia({ contrast: 'more' })
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await expect(page.locator('html')).toHaveClass(/alto-contraste/)
    await expect(page.getByRole('button', { name: 'Alto contraste' })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: 'Alto contraste' }).click() // la persona lo apaga
    await page.reload()
    await expect(page.locator('html')).not.toHaveClass(/alto-contraste/)
  })

  test('0 violaciones de axe en todas las vistas con alto contraste', async ({ page }) => {
    await page.getByRole('button', { name: 'Alto contraste' }).click()
    for (const ruta of RUTAS) {
      await page.goto(ruta)
      await page.locator('h1').waitFor()
      expect(await axe(page), ruta).toEqual([])
    }
  })

  test('con cambio de fecha abierto y alto contraste sigue sin errores', async ({ page }) => {
    await page.getByRole('button', { name: 'Alto contraste' }).click()
    await page.getByText('Simular cambio de fecha').click()
    await page.getByRole('button', { name: /Aplicar cambio/ }).click()
    expect(await axe(page)).toEqual([])
  })

  test('la cabecera con el nuevo botón no desborda a 360 px con texto al 200 %', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await textoAl200(page)
    const r = await sinDesborde(page)
    expect(r.scrollWidth).toBeLessThanOrEqual(r.innerWidth)
    expect(r.fuera).toEqual([])
  })
})

test.describe('Calendario (.ics)', () => {
  test('descarga los pasos pendientes con las horas exactas (CA1 y CA2)', async ({ page }) => {
    const descarga = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Agregar a mi calendario' }).click()
    const archivo = await descarga
    expect(archivo.suggestedFilename()).toBe('plan-cirugia-PAC-061.ics')
    const ruta = await archivo.path()
    const { readFileSync } = await import('node:fs')
    const ics = readFileSync(ruta, 'utf-8')
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(7)
    expect(ics).toContain('DTSTART:20270112T003000') // última comida: 8 h antes de las 08:30
    expect(ics).toContain('DTSTART:20270112T063000') // llegar al centro: 2 h antes
    expect(ics).toContain('datos ficticios')
    await expect(page.getByRole('status').filter({ hasText: 'Descargamos 7 recordatorios' })).toBeVisible()
  })

  test('solo exporta lo que falta por hacer', async ({ page }) => {
    await page.locator('[data-paso="S1"]').getByRole('checkbox').check()
    const descarga = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Agregar a mi calendario' }).click()
    const { readFileSync } = await import('node:fs')
    const ics = readFileSync(await (await descarga).path(), 'utf-8')
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(6)
    expect(ics).not.toContain('PAC-061-S1@')
  })

  test('refleja el cambio de fecha (CA3): las horas se recalculan', async ({ page }) => {
    await page.getByText('Simular cambio de fecha').click()
    await page.getByRole('button', { name: /Aplicar cambio/ }).click()
    const descarga = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Agregar a mi calendario' }).click()
    const { readFileSync } = await import('node:fs')
    const ics = readFileSync(await (await descarga).path(), 'utf-8')
    expect(ics).toContain('DTSTART:20270113T020000') // última comida con la cirugía a las 10:00
  })
})

test.describe('Impresión en letra grande', () => {
  test('en pantalla de impresión se ocultan los controles y se mantiene el aviso de datos ficticios', async ({ page }) => {
    await page.emulateMedia({ media: 'print' })
    await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeHidden()
    await expect(page.getByRole('button', { name: 'Alto contraste' })).toBeHidden()
    await expect(page.getByRole('button', { name: 'Agregar a mi calendario' })).toBeHidden()
    await expect(page.getByRole('button', { name: 'Escuchar este paso' }).first()).toBeHidden()
    await expect(page.getByText('Simular cambio de fecha')).toBeHidden()
    await expect(page.getByRole('complementary', { name: 'Aviso de datos ficticios' })).toBeVisible()
    await expect(page.locator('[data-paso="S4"]')).toContainText('Desde las 00:30 del 12 de enero')
  })

  test('imprime en negro sobre blanco y con letra más grande', async ({ page }) => {
    const normal = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))
    await page.emulateMedia({ media: 'print' })
    const medidas = await page.evaluate(() => {
      const hero = document.querySelector<HTMLElement>('section[aria-labelledby="hero-titulo"]')!
      return {
        html: parseFloat(getComputedStyle(document.documentElement).fontSize),
        fondo: getComputedStyle(hero).backgroundColor,
        color: getComputedStyle(hero.querySelector('p')!).color,
      }
    })
    expect(medidas.html).toBeGreaterThanOrEqual(normal * 1.4)
    expect(medidas.fondo).toBe('rgb(255, 255, 255)')
    expect(medidas.color).toBe('rgb(0, 0, 0)')
  })

  test('el botón abre el diálogo de impresión', async ({ page }) => {
    await page.evaluate(() => {
      ;(window as unknown as { __impreso: number }).__impreso = 0
      window.print = () => {
        ;(window as unknown as { __impreso: number }).__impreso++
      }
    })
    await page.getByRole('button', { name: 'Imprimir en letra grande' }).click()
    expect(await page.evaluate(() => (window as unknown as { __impreso: number }).__impreso)).toBe(1)
  })
})
