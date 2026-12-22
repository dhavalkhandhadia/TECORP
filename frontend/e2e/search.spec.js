import { test, expect } from '@playwright/test'
import { pages, absolute, metadata } from '../src/config/search.js'
import { catalogue } from '../src/config/products.js'

test('the public catalogue is readable without JavaScript and linked from home', async ({
  browser,
  baseURL,
}, testInfo) => {
  test.setTimeout(80000)
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    viewport: testInfo.project.use.viewport,
  })
  const page = await context.newPage()
  const seen = new Set()
  const queue = new Set(['/'])
  const titles = new Set()
  const descriptions = new Set()
  try {
    const robots = await context.request.get('/robots.txt')
    expect(robots.headers()['content-type']).toContain('text/plain')
    expect(await robots.text()).toContain('Sitemap: ' + absolute('/sitemap.xml'))
    const sitemap = await context.request.get('/sitemap.xml')
    expect(sitemap.headers()['content-type']).toContain('xml')
    const entries = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    expect(entries.sort()).toEqual(Object.keys(pages).map(absolute).sort())
    for (const path of queue) {
      const response = await page.goto(path)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path).toBe(
        true,
      )
      expect(response.status(), path).toBe(200)
      const expected = metadata(path)
      expect(await page.title()).toBe(expected.title)
      titles.add(expected.title)
      descriptions.add(expected.names.description)
      await expect(page.locator('main h1')).toBeVisible()
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', absolute(path))
      await expect(page.locator('meta[name=description]')).toHaveAttribute(
        'content',
        expected.names.description,
      )
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /^index,/)
      const imageUrl = await page.locator('meta[property="og:image"]').getAttribute('content')
      const image = await context.request.get(new URL(imageUrl).pathname)
      expect(image.headers()['content-type']).toContain('image/jpeg')
      const schema = await page.locator('script[type="application/ld+json"]').textContent()
      expect(JSON.parse(schema)).toEqual(expected.json)
      if (path === '/') await expect(page.locator('.sourcing-grid')).toBeVisible()
      if (path === '/products') await expect(page.locator('.family-caption a')).toHaveCount(catalogue.length)
      const links = await page.locator('a[href^="/"]').evaluateAll((nodes) => nodes.map((n) => n.pathname))
      for (const link of links) {
        expect(Object.hasOwn(pages, link), path + ' links to ' + link).toBe(true)
        queue.add(link)
      }
      seen.add(path)
    }
    expect([...seen].sort()).toEqual(Object.keys(pages).sort())
    expect(titles.size).toBe(seen.size)
    expect(descriptions.size).toBe(seen.size)
  } finally {
    await context.close()
  }
})

test('review routes stay private to search and unknown pages return 404', async ({ request }) => {
  for (const url of [
    '/compare',
    '/review/a/',
    '/review/b/industries',
    '/not-a-page',
    '/products/missing-part',
  ]) {
    const response = await request.get(url)
    expect(response.status(), url).toBe(url.startsWith('/review') || url === '/compare' ? 200 : 404)
    const html = await response.text()
    expect(html).toContain('name="robots" content="noindex')
    expect(html).not.toContain('rel="canonical"')
  }
  expect((await request.get('/assets/not-a-real-file.js')).status()).toBe(404)
})

test('old TEC links preserve the product and the public address opens TEC’s listing', async ({
  request,
  page,
}) => {
  for (const [source, destination] of [
    ['/cables/', '/products/armoured-instrumentation-cables'],
    ['/15c42-web-agency-gb-contact-us/', '/about'],
    ['/sitemap_index.xml', '/sitemap.xml'],
  ]) {
    const response = await request.get(source, { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toBe(destination)
  }
  await page.goto('/about')
  const href = await page.locator('main address a[target="_blank"]').getAttribute('href')
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph']
  const company = graph.find((node) => node['@type'] === 'LocalBusiness')
  expect(company.sameAs).toContain(href)
  expect(company.hasMap).toBe(href)
  expect(company.address).toMatchObject({
    streetAddress: '2/A, 1st Floor, D. N. Shopping Center, Station Road',
    addressLocality: 'Valsad',
    addressRegion: 'Gujarat',
    postalCode: '396001',
    addressCountry: 'IN',
  })
  await expect(page.locator('main address a[target="_blank"]')).toHaveText(
    '2/A, 1st Floor, D. N. Shopping Center, Station Road, Valsad, Gujarat 396001, India',
  )
})

test('a quick view tapped before the catalogue script arrives opens once and closes normally', async ({
  page,
}) => {
  let release
  const pending = new Promise((resolve) => { release = resolve })
  await page.route(/\/assets\/Products-[\w-]+\.js$/, async (route) => {
    await pending
    await route.continue()
  })
  try {
    await page.goto('/products', { waitUntil: 'commit' })
    await page.locator('#cables').click()
    await expect(page.locator('.product-dialog')).toHaveCount(0)
  } finally {
    release()
  }
  await expect(page.locator('.product-dialog')).toHaveCount(1)
  await expect(page.locator('#cables')).toHaveAttribute('data-presenting', 'true')
  await page.locator('.product-dismiss').click()
  await expect(page.locator('.product-dialog')).toHaveCount(0)
  await page.locator('#earthing').click()
  await expect(page.locator('#earthing')).toHaveAttribute('data-presenting', 'true')
})

test('product links change the search preview and pass a blank specification to the quote', async ({
  page,
}) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/products')
  const cable = catalogue.find((g) => g.id === 'cables')
  await page.locator('.family-caption a[href="' + cable.path + '"]').click()
  await expect(page.locator('main h1')).toContainText('Armoured')
  await expect(page).toHaveTitle(pages[cable.path].title)
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', absolute(cable.path))
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', absolute(cable.path))
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
  expect(
    schema['@graph'].find((entity) => entity['@type'] === 'BreadcrumbList').itemListElement,
  ).toHaveLength(3)
  await page.locator('main').getByRole('link', { name: 'Request a quote' }).click()
  await expect(page.locator('#requirements')).toHaveValue(/Product group: Cables & wiring/)
  await expect(page.locator('#requirements')).toHaveValue(/Length in metres:/)
  await expect(page.locator('#requirements')).not.toHaveValue(/50 m|100 m/)
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', absolute('/quote'))
  await page.goBack()
  await expect(page).toHaveTitle(pages[cable.path].title)
  await page.locator('main').getByRole('link', { name: 'Parts list template' }).click()
  await expect(page.locator('#family-select')).toHaveValue(cable.id)
  expect(errors).toEqual([])
})
