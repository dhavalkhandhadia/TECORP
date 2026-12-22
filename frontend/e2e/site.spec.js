import { test, expect } from '@playwright/test'

test('a cold load recovers the large hero image after a broken response without probing the catalogue', async ({
  page,
}) => {
  const probes = []
  page.on('request', (request) => {
    if (request.method() === 'HEAD') probes.push(request.url())
  })
  await page.route('**/media/catalogue/cables-*.webp*', (route) => {
    // A missing file can be rewritten to index.html with a 200 status.
    if (route.request().url().includes('retry=1')) return route.continue()
    return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Missing</title>' })
  })
  await page.goto('/')
  const picture = page.locator('.feature-object[data-main] img:not(.contact-print)')
  await expect(picture).toBeVisible()
  await expect.poll(() => picture.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
  await expect(picture).toHaveAttribute('src', /catalogue\/cables-640\.webp\?retry=1/)
  await expect(page.locator('.sourcing-grid > article')).toHaveCount(7)
  expect(probes).toEqual([])
})

test('a missing illustration keeps the featured products usable and recovers on reconnect', async ({
  page,
}) => {
  const cables = '**/media/catalogue/cables-*.webp*'
  await page.route(cables, (route) => route.abort())
  await page.goto('/')
  const hero = page.locator('.feature-object[data-main]')
  await expect(hero.locator('.image-description')).toBeVisible()
  const selector = page.getByRole('group', { name: 'Featured products' })
  await expect(selector.getByRole('button')).toHaveCount(6)
  await selector.getByRole('button', { name: 'Instrumentation' }).click()
  await expect(hero).toHaveAttribute('data-part', 'automation')
  await expect(hero.locator('img:not(.contact-print)')).toBeVisible()
  await selector.getByRole('button', { name: 'Cables & wiring' }).click()
  await expect(hero.locator('.image-description')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Browse products' })).toHaveAttribute('href', '/products')
  await page.unroute(cables)
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  const picture = hero.locator('img:not(.contact-print)')
  await expect.poll(() => picture.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
})

test('the homepage waits to start 3D and the route image works without a GPU', async ({ page }) => {
  await page.addInitScript(() => {
    // Exercise the main-thread fallback even if this browser supports GL in workers.
    Object.defineProperty(HTMLCanvasElement.prototype, 'transferControlToOffscreen', { value: undefined })
    const context = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type !== 'webgl2') return context.call(this, type, ...args)
      this.dataset.contextRequested = 'true'
      return null
    }
  })
  await page.goto('/')
  const globe = page.locator('.world')
  const canvas = globe.locator('canvas')
  await expect(globe).toBeAttached()
  await page.evaluate(() => document.fonts.ready)
  await expect(globe).not.toBeInViewport()
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  await expect(canvas).toHaveCount(0)
  await globe.scrollIntoViewIfNeeded()
  await expect(canvas).toHaveAttribute('data-context-requested', 'true')
  await globe.locator('.orbit').press('ArrowRight')
  await expect(globe.locator('.orbit')).toHaveAccessibleName(/Singapore to India/)
  const still = globe.locator('.still-world')
  await expect(still).toHaveAttribute('src', /flight-sg\.webp/)
  await expect.poll(() => still.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
})

test('a temporary failure of the Products bundle recovers on the same visit', async ({ page }) => {
  let failed = false
  await page.route(/\/assets\/Products-[\w-]+\.js$/, (route) => {
    if (failed) return route.continue()
    failed = true
    return route.fulfill({ status: 503, body: 'Unavailable' })
  })
  await page.goto('/products')
  await expect(page.locator('.family')).toHaveCount(6)
  expect(failed).toBe(true)
})

test('a failed import recovers even when the preload error has not reached the page', async ({ page }) => {
  await page.addInitScript(() => {
    window.addEventListener('error', (event) => {
      if (event.target instanceof HTMLLinkElement) event.stopImmediatePropagation()
    }, true)
  })
  const requests = []
  await page.route(/\/assets\/Products-[\w-]+\.js(?:\?.*)?$/, (route) => {
    requests.push(route.request().url())
    if (requests.length > 1) return route.continue()
    return route.fulfill({ status: 503, body: 'Unavailable' })
  })
  await page.goto('/products')
  await expect(page.locator('.family')).toHaveCount(6)
  expect(requests).toEqual([requests[0], requests[0] + '?retry=1'])
})

for (const type of ['js', 'css']) {
  test('a temporary failure of the sourcing ' + type + ' recovers without a reload', async ({ page }) => {
    const requests = []
    await page.route(new RegExp('/assets/SourcingGrid-[\\w-]+\\.' + type + '(?:\\?.*)?$'), (route) => {
      requests.push(route.request().url())
      if (requests.length > 1) return route.continue()
      return route.fulfill({ status: 503, body: 'Unavailable' })
    })
    await page.goto('/#sourcing')
    await expect(page.locator('.sourcing-grid > article')).toHaveCount(7)
    await expect(page.locator('.orbit')).toBeVisible()
    await expect(page.getByRole('slider', { name: 'Sample transmitter pressure' })).toBeAttached()
    expect(requests).toEqual([requests[0], requests[0] + '?retry=1'])
  })
}

test('a product can reverse mid-open, fit a short screen and close back onto its card', async ({ page }) => {
  await page.goto('/products#cables')
  const trigger = page.locator('#cables')
  const panel = page.getByRole('dialog', { name: 'Cables & wiring' })
  const close = page.getByRole('button', { name: 'Close product details' })
  await expect(trigger).toBeInViewport()
  await page.evaluate(() => document.fonts.ready)
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(panel).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(trigger).toBeFocused()

  const start = await trigger.boundingBox()
  await trigger.click()
  await expect(close).toBeFocused()
  await expect(panel.locator('.product-scrim')).toHaveCSS('opacity', '1')
  await expect(close).toBeInViewport({ ratio: 1 })
  await expect(panel.getByRole('link', { name: 'Request quote' })).toBeInViewport({ ratio: 1 })
  await close.click()
  await expect(panel).toHaveCount(0)
  await expect(trigger).toBeFocused()
  const end = await trigger.boundingBox()
  for (const key of ['x', 'y', 'width', 'height']) expect(Math.abs(start[key] - end[key])).toBeLessThan(1)
})

test('only the buyer’s choices reach the quote, including a length entered immediately before adding it', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#sourcing')
  await page.getByRole('button', { name: 'Earlier delivery target' }).click()
  const target = await page.getByRole('slider', { name: 'Delivery urgency' }).getAttribute('aria-valuetext')
  await page.getByRole('slider', { name: 'Sample transmitter pressure' }).press('End')
  await expect(page.locator('.rail-part[data-main] text')).toHaveText('10.00')
  await page.getByRole('button', { name: 'Next product' }).click()
  await expect(page.getByRole('button', { name: 'Inspect Cables & wiring' })).toBeVisible()
  const length = page.getByLabel('Edit cable length in metres', { exact: false })
  await length.focus()
  await length.fill('238')
  await page.locator('.cut-add').click()
  await expect(page.locator('.cut-add')).toHaveAttribute('aria-pressed', 'true')
  const lever = page.getByRole('switch', { name: 'Allow alternative parts in my enquiry' })
  await lever.click()
  await expect(lever).toBeChecked()
  await page.getByRole('link', { name: 'Review enquiry' }).click()
  const request = await page.locator('#requirements').inputValue()
  expect(request).toContain('Cable length: 238 m')
  expect(request).toContain('Product group: Cables & wiring')
  expect(request).toContain('Part matching: Alternatives welcome')
  expect(request).toContain('Requested delivery: ' + target)
  expect(request).not.toMatch(/CB-|TC-|bar|mA|10\.00/)
})

test('a sample reading leaves the quote untouched and the selected part opens in place', async ({ page }) => {
  await page.goto('/#sourcing')
  const pressure = page.getByRole('slider', { name: 'Sample transmitter pressure' })
  await pressure.press('Home')
  await expect(pressure).toHaveAttribute('aria-valuetext', '0.00 bar, output 4.0 milliamps')
  await expect(page.locator('.enquiry a')).toContainText('Get a quote')
  const stage = page.locator('.range-stage')
  await stage.press('ArrowLeft')
  await expect(stage).toHaveAccessibleName('Inspect Electrical equipment')
  await stage.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Electrical equipment' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(stage).toBeFocused()
  await stage.press('ArrowRight')
  await expect(stage).toHaveAccessibleName('Inspect Instrumentation, 0.00 bar')
  await page.getByRole('switch', { name: /alternative parts/ }).press('ArrowLeft')
  await expect(page.locator('.enquiry p')).toContainText('Exact only')
})

test('the order walkthrough is optional, reversible and independent of real quotes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const renderer = []
  page.on('request', (request) => {
    if (/\/(dispatch|consignment|studio|truck|three)-[\w-]+\.js/.test(request.url())) renderer.push(request.url())
  })
  await page.goto('/#order')
  const example = page.locator('.order-bench')
  const controls = example.getByRole('group', { name: 'Order steps' })
  for (const i of [0, 1, 2, 3, 4, 2]) {
    const button = controls.locator('button').nth(i)
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    const photo = example.locator('.dispatch-scene img')
    await expect(photo).toHaveAttribute('src', '/media/order-' + i + '.webp')
    await expect.poll(() => photo.evaluate((n) => n.naturalWidth)).toBeGreaterThan(0)
  }
  await example.locator('.dispatch-scene').press('Home')
  await expect(controls.locator('button').first()).toHaveAttribute('aria-pressed', 'true')
  expect(renderer).toEqual([])
  await expect(page.locator('.enquiry a')).toContainText('Get a quote')
})
