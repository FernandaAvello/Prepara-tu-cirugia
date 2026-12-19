import { expect, test } from '@playwright/test'

test('la fuente es Inter, alojada en el proyecto y sin pedir nada a terceros', async ({ page }) => {
  const externas: string[] = []
  page.on('request', (r) => {
    if (!r.url().startsWith('http://localhost:4173') && !r.url().startsWith('data:')) externas.push(r.url())
  })
  await page.goto('/#/plan/PAC-061')
  await page.locator('h1').waitFor()
  await page.evaluate(() => document.fonts.ready)
  const info = await page.evaluate(() => ({
    familia: getComputedStyle(document.body).fontFamily,
    regular: document.fonts.check('400 1rem "Inter"'),
    negrita: document.fonts.check('700 1rem "Inter"'),
    cargadas: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')),
  }))
  expect(info.familia).toContain('Inter')
  expect(info.cargadas).toContain('Inter')
  expect(info.regular && info.negrita).toBe(true)
  expect(externas).toEqual([])
})

test('la fuente también funciona sin conexión', async ({ page, context }) => {
  await page.goto('/#/')
  await page.evaluate(async () => navigator.serviceWorker.ready)
  await page.reload()
  await page.evaluate(() => document.fonts.ready)
  await context.setOffline(true)
  await page.reload()
  await page.evaluate(() => document.fonts.ready)
  const ok = await page.evaluate(() => [...document.fonts].some((f) => f.family.includes('Inter') && f.status === 'loaded'))
  expect(ok).toBe(true)
})

test('base 18 px y la raíz respeta la preferencia del usuario (porcentaje, no píxeles)', async ({ page }) => {
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  const r = await page.evaluate(() => {
    const regla = [...document.styleSheets]
      .flatMap((s) => { try { return [...s.cssRules] } catch { return [] } })
      .flatMap((c) => ('cssRules' in c ? [...(c as CSSGroupingRule).cssRules] : [c]))
      .find((c): c is CSSStyleRule => c instanceof CSSStyleRule && c.selectorText === 'html' && !!c.style.fontSize)
    return {
      raiz: regla?.style.fontSize,
      html: parseFloat(getComputedStyle(document.documentElement).fontSize),
      body: parseFloat(getComputedStyle(document.body).fontSize),
      lh: parseFloat(getComputedStyle(document.body).lineHeight) / parseFloat(getComputedStyle(document.body).fontSize),
    }
  })
  expect(r.raiz).toBe('100%')
  expect(r.html).toBe(16)
  expect(r.body).toBe(18)
  expect(r.lh).toBeCloseTo(1.6, 1)
})

test('horas clave: ≥ 24 px, negrita y cifras tabulares', async ({ page }) => {
  await page.goto('/#/plan/PAC-061')
  const hora = page.locator('[data-paso="S4"] .hora').first()
  const e = await hora.evaluate((el) => {
    const cs = getComputedStyle(el)
    return { px: parseFloat(cs.fontSize), peso: cs.fontWeight, nums: cs.fontVariantNumeric }
  })
  expect(e.px).toBeGreaterThanOrEqual(24)
  expect(Number(e.peso)).toBeGreaterThanOrEqual(700)
  expect(e.nums).toContain('tabular-nums')
})

test('badges y textos informativos ≥ 16 px (ninguno menor)', async ({ page }) => {
  for (const ruta of ['/#/plan/PAC-061', '/#/enfermera', '/#/centro', '/#/']) {
    await page.goto(ruta)
    await page.locator('h1').waitFor()
    const chicos = await page.evaluate(() => {
      const out: string[] = []
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      let n: Node | null
      while ((n = w.nextNode())) {
        const el = n.parentElement
        if (!el || !n.textContent?.trim() || el.closest('.sr-only, script, style, textarea')) continue
        const px = parseFloat(getComputedStyle(el).fontSize)
        if (px < 15.9) out.push(`${n.textContent.trim().slice(0, 25)} ${px}px`)
      }
      return out
    })
    expect(chicos, ruta).toEqual([])
  }
})

test('foco de dos tonos: anillo blanco + azul, visible también sobre un relleno de color', async ({ page }) => {
  await page.goto('/#/plan/PAC-061')
  const boton = page.getByRole('region', { name: 'Tu próximo paso' }).getByRole('button', { name: /Ya lo cumplí/ })
  await boton.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  const f = await boton.evaluate((el) => {
    const cs = getComputedStyle(el)
    return { outline: cs.outlineColor, w: parseFloat(cs.outlineWidth), sombra: cs.boxShadow }
  })
  expect(f.w).toBeGreaterThanOrEqual(3)
  expect(f.outline).toBe('rgb(29, 78, 216)')
  expect(f.sombra).toContain('rgb(255, 255, 255)')
})

test('vocabulario del SPEC: Antes / Nuevo y Completado', async ({ page }) => {
  await page.goto('/#/plan/PAC-061')
  await page.locator('[data-paso="S1"]').getByRole('checkbox').check()
  await expect(page.locator('[data-paso="S1"]')).toContainText('Completado')
  await page.getByText('Simular cambio de fecha').click()
  await page.getByRole('button', { name: /Aplicar cambio/ }).click()
  await expect(page.locator('[data-paso="S4"]')).toContainText('Antes:')
  await expect(page.locator('[data-paso="S4"]')).toContainText('Nuevo:')
})

test('cifras tabulares reales: «1111» y «0000» miden lo mismo en las horas, y el cero no lleva barra extra de ancho', async ({ page }) => {
  await page.goto('/#/plan/PAC-061')
  await page.evaluate(() => document.fonts.ready)
  const [a, b] = await page.evaluate(() => {
    const hora = document.querySelector<HTMLElement>('.hora')!
    const medir = (txt: string) => {
      const s = document.createElement('span')
      s.textContent = txt
      s.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'
      hora.appendChild(s)
      const w = s.getBoundingClientRect().width
      s.remove()
      return w
    }
    return [medir('1111'), medir('0000')]
  })
  expect(Math.abs(a - b)).toBeLessThan(0.5)
})
