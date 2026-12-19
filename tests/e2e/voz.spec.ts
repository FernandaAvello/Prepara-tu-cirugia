import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { sinDesborde, textoAl200 } from './helpers'

interface VozFalsa {
  name: string
  lang: string
  localService: boolean
}

const VOCES_ES: VozFalsa[] = [
  { name: 'Microsoft Helena Desktop - Spanish (Spain)', lang: 'es-ES', localService: true },
  { name: 'Microsoft Sabina Online (Natural) - Spanish (Mexico)', lang: 'es-MX', localService: false },
  { name: 'Microsoft Catalina Online (Natural) - Spanish (Chile)', lang: 'es-CL', localService: false },
  { name: 'Microsoft Zira Online (Natural) - English (United States)', lang: 'en-US', localService: false },
]

/** Reemplaza speechSynthesis por una versión controlable que registra lo que se «habla». */
async function simularVoz(page: Page, voces: VozFalsa[]) {
  await page.addInitScript((lista) => {
    const w = window as unknown as Record<string, unknown>
    class FakeUtterance {
      text: string
      lang = ''
      rate = 1
      voice: unknown = null
      onend: (() => void) | null = null
      onerror: ((e: { error: string }) => void) | null = null
      constructor(text: string) {
        this.text = text
      }
    }
    const dichas: FakeUtterance[] = []
    let cola: FakeUtterance[] = []
    const oyentes: Array<() => void> = []
    const fake = {
      getVoices: () => lista,
      addEventListener: (_t: string, fn: () => void) => oyentes.push(fn),
      removeEventListener: () => {},
      speak(u: FakeUtterance) {
        dichas.push(u)
        cola.push(u)
      },
      cancel() {
        const pendientes = cola
        cola = []
        pendientes.forEach((u) => u.onerror?.({ error: 'interrupted' }))
        w.__cancelaciones = (Number(w.__cancelaciones) || 0) + 1
      },
    }
    Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true })
    w.SpeechSynthesisUtterance = FakeUtterance
    w.__dichas = dichas
    w.__terminarLectura = () => {
      const pendientes = cola
      cola = []
      pendientes.forEach((u) => u.onend?.())
    }
  }, voces)
}

const dichas = (page: Page) =>
  page.evaluate(() =>
    ((window as unknown as { __dichas: Array<{ text: string; rate: number; voice: { name: string } | null }> }).__dichas).map(
      (u) => ({ text: u.text, rate: u.rate, voz: u.voice?.name ?? null }),
    ),
  )

test.describe('Lectura en voz alta', () => {
  test.beforeEach(async ({ page }) => {
    await simularVoz(page, VOCES_ES)
    await page.goto('/#/plan/PAC-061')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.locator('h1').waitFor()
  })

  test('elige sola la mejor voz en español y solo ofrece voces en español', async ({ page }) => {
    await page.getByText('Voz de lectura').click()
    const select = page.getByLabel('Voz', { exact: true })
    await expect(select).toHaveValue('Microsoft Catalina Online (Natural) - Spanish (Chile)')
    const opciones = await select.locator('option').allTextContents()
    expect(opciones).toHaveLength(3)
    expect(opciones.join(' ')).not.toContain('English')
  })

  test('lee el próximo paso por frases, con la hora en palabras y la voz elegida', async ({ page }) => {
    const hero = page.getByRole('region', { name: 'Tu próximo paso' })
    const boton = hero.getByRole('button', { name: 'Escuchar este paso' })
    await expect(boton).toHaveAttribute('aria-pressed', 'false')
    await boton.click()
    await expect(hero.getByRole('button', { name: 'Detener lectura' })).toHaveAttribute('aria-pressed', 'true')

    const habladas = await dichas(page)
    expect(habladas.length).toBeGreaterThan(2) // una por frase
    const todo = habladas.map((h) => h.text).join(' ')
    expect(todo).toContain('ocho y media de la mañana')
    expect(todo).not.toMatch(/\d{2}:\d{2}/)
    expect(habladas.every((h) => h.voz === 'Microsoft Catalina Online (Natural) - Spanish (Chile)')).toBe(true)
    expect(habladas.every((h) => h.rate === 0.85)).toBe(true)

    // Al terminar la última frase el botón vuelve a su estado inicial.
    await page.evaluate(() => (window as unknown as { __terminarLectura: () => void }).__terminarLectura())
    await expect(hero.getByRole('button', { name: 'Escuchar este paso' })).toHaveAttribute('aria-pressed', 'false')
  })

  test('se detiene con un segundo clic y con teclado (Enter)', async ({ page }) => {
    const hero = page.getByRole('region', { name: 'Tu próximo paso' })
    await hero.getByRole('button', { name: 'Escuchar este paso' }).focus()
    await page.keyboard.press('Enter')
    const detener = hero.getByRole('button', { name: 'Detener lectura' })
    await expect(detener).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(hero.getByRole('button', { name: 'Escuchar este paso' })).toHaveAttribute('aria-pressed', 'false')
  })

  test('solo un texto suena a la vez: leer otro paso corta el anterior', async ({ page }) => {
    const hero = page.getByRole('region', { name: 'Tu próximo paso' })
    await hero.getByRole('button', { name: 'Escuchar este paso' }).click()
    await page.locator('[data-paso="S2"]').getByRole('button', { name: 'Escuchar este paso' }).click()
    await expect(hero.getByRole('button', { name: 'Escuchar este paso' })).toHaveAttribute('aria-pressed', 'false')
    await expect(page.locator('[data-paso="S2"]').getByRole('button', { name: 'Detener lectura' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  test('cambiar de pestaña corta la lectura', async ({ page }) => {
    await page.getByRole('region', { name: 'Tu próximo paso' }).getByRole('button', { name: 'Escuchar este paso' }).click()
    await page.getByRole('link', { name: 'Centro' }).click()
    await page.getByRole('link', { name: 'Mi plan' }).click()
    await expect(
      page.getByRole('region', { name: 'Tu próximo paso' }).getByRole('button', { name: 'Escuchar este paso' }),
    ).toHaveAttribute('aria-pressed', 'false')
  })

  test('la velocidad elegida se usa y se recuerda', async ({ page }) => {
    await page.getByText('Voz de lectura').click()
    await page.getByText('Lenta', { exact: true }).click()
    await page.reload()
    await page.getByRole('region', { name: 'Tu próximo paso' }).getByRole('button', { name: 'Escuchar este paso' }).click()
    expect((await dichas(page)).every((h) => h.rate === 0.7)).toBe(true)
  })

  test('«Probar voz» usa la voz elegida', async ({ page }) => {
    await page.getByText('Voz de lectura').click()
    await page.getByLabel('Voz', { exact: true }).selectOption('Microsoft Sabina Online (Natural) - Spanish (Mexico)')
    await page.getByRole('button', { name: 'Detener prueba' }).waitFor() // al elegir una voz suena una muestra
    const habladas = await dichas(page)
    expect(habladas.at(-1)?.voz).toBe('Microsoft Sabina Online (Natural) - Spanish (Mexico)')
  })

  test('el panel es accesible (axe), usable con teclado y no desborda al 200 % en 360 px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.getByText('Voz de lectura').click()
    await textoAl200(page)
    const r = await sinDesborde(page)
    expect(r.scrollWidth).toBeLessThanOrEqual(r.innerWidth)
    expect(r.fuera).toEqual([])
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
    expect(axe.violations.map((v) => v.id)).toEqual([])
  })
})

test('sin voz en español: avisa y no ofrece botones de lectura', async ({ page }) => {
  await simularVoz(page, [VOCES_ES[3]])
  await page.goto('/#/plan/PAC-061')
  await page.locator('h1').waitFor()
  await expect(page.getByRole('button', { name: 'Escuchar este paso' })).toHaveCount(0)
  await page.getByText('Voz de lectura').click()
  await expect(page.getByText('Tu dispositivo no tiene una voz en español')).toBeVisible()
})

test('sin soporte de voz en el navegador: no se muestra ningún control de voz', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance
  })
  await page.goto('/#/plan/PAC-061')
  await page.locator('h1').waitFor()
  await expect(page.getByRole('button', { name: 'Escuchar este paso' })).toHaveCount(0)
  await expect(page.getByText('Voz de lectura')).toHaveCount(0)
})
