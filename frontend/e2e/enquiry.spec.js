import { test, expect } from '@playwright/test'

test('editing a bento selection only refreshes the changed text in the enquiry', async ({ page }) => {
  await page.goto('/#sourcing')
  const card = page.locator('.enquiry')
  await expect(card).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const watched = await card.evaluateHandle((node) => {
    const fixed = [node, ...node.querySelectorAll('.letter, .envelope, .card-copy, h3, p, a, a svg')]
    const geometry = (el) => {
      const card = node.getBoundingClientRect()
      const box = el.getBoundingClientRect()
      return [box.left - card.left, box.top - card.top, box.width, box.height]
    }
    const start = fixed.map(geometry)
    const moving = []
    node.addEventListener('animationstart', (e) => {
      if (!e.target.classList.contains('enquiry-ink')) moving.push(e.animationName)
    })
    return () => ({
      mounted: fixed.every((el) => el.isConnected),
      stable: fixed.every((el, i) => geometry(el).every((n, k) => Math.abs(n - start[i][k]) < 1)),
      moving,
    })
  })
  const target = page.getByRole('button', { name: 'Earlier delivery target' })
  await target.click()
  await expect(card.locator('p')).toContainText('Target 10 days')
  await page.locator('.range-stage').press('ArrowLeft')
  await page.getByRole('switch', { name: /alternative parts/ }).press('ArrowRight')
  await page.locator('.cut-add').click()
  await expect(card.locator('p')).toContainText('Alternatives OK')
  await expect(card.locator('p')).toContainText('Electrical equipment')
  await expect(card.getByRole('link')).toHaveAccessibleName('Review enquiry')
  await target.click()
  await expect(card.locator('p')).toContainText('Target 7 days')
  expect(await watched.evaluate((read) => read())).toEqual({ mounted: true, stable: true, moving: [] })
})
