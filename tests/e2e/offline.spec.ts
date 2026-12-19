import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

/**
 * Con la red cortada (después de la primera carga) siguen funcionando las funciones nuevas:
 * voz, alto contraste, calendario (.ics) e impresión. Todo se genera en el dispositivo.
 */
test('sin conexión: voz, alto contraste, calendario e impresión siguen funcionando', async ({ page, context }) => {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>
    class FakeUtterance {
      lang = ''
      rate = 1
      voice: unknown = null
      onend: (() => void) | null = null
      onerror: (() => void) | null = null
      constructor(public text: string) {}
    }
    const dichas: FakeUtterance[] = []
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [{ name: 'Voz es-CL', lang: 'es-CL', localService: true }],
        addEventListener: () => {},
        removeEventListener: () => {},
        speak: (u: FakeUtterance) => dichas.push(u),
        cancel: () => {},
      },
    })
    w.SpeechSynthesisUtterance = FakeUtterance
    w.__dichas = dichas
    w.print = () => {
      w.__impresiones = (Number(w.__impresiones) || 0) + 1
    }
  })

  // Primera carga con red: el service worker precachea la app.
  await page.goto('/#/plan/PAC-061')
  await page.evaluate(() => localStorage.clear())
  await page.evaluate(async () => navigator.serviceWorker.ready)
  await page.reload()
  await page.locator('h1').waitFor()

  await context.setOffline(true)
  await page.reload()
  await page.locator('h1').waitFor()

  // Voz
  const hero = page.getByRole('region', { name: 'Tu próximo paso' })
  await hero.getByRole('button', { name: 'Escuchar este paso' }).click()
  await expect(hero.getByRole('button', { name: 'Detener lectura' })).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => (window as unknown as { __dichas: unknown[] }).__dichas.length)).toBeGreaterThan(0)

  // Alto contraste (y persiste al recargar sin red)
  await page.getByRole('button', { name: 'Alto contraste' }).click()
  await expect(page.locator('html')).toHaveClass(/alto-contraste/)
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/alto-contraste/)

  // Calendario (.ics)
  const descarga = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Agregar a mi calendario' }).click()
  const archivo = await descarga
  expect(archivo.suggestedFilename()).toBe('plan-cirugia-PAC-061.ics')
  const ics = readFileSync((await archivo.path())!, 'utf-8')
  expect(ics).toContain('DTSTART:20270112T003000')
  expect(ics).toContain('DTSTART:20270112T063000')

  // Impresión: hoja propia visible solo al imprimir
  await page.getByRole('button', { name: 'Imprimir mi lista de pasos' }).click()
  expect(await page.evaluate(() => (window as unknown as { __impresiones: number }).__impresiones)).toBe(1)
  const hoja = page.locator('[data-impresion]')
  await expect(hoja).toBeHidden()
  await page.emulateMedia({ media: 'print' })
  await expect(hoja).toBeVisible()
  await expect(hoja).toContainText('Pendientes')
})
