import { expect, test, type Page } from '@playwright/test'

type Picks = Record<string, string>

const againstTheLead: Picks = {
  'hospital-ransomware': 'lead-leads', 'fund-two-of-three': 'hospitals-schools', 'train-junior': 'train',
  'leave-cancelled': 'accept', 'benefits-breach': 'lead-leads', 'press-asks': 'name-lead', 'gap-hit-deputy': 'handle-in-house',
}
const forTheLead: Picks = {
  'hospital-ransomware': 'coordinate-team', 'fund-two-of-three': 'hospitals-schools', 'hospital-pushback': 'compromise',
  'train-junior': 'keep-working', 'benefits-breach': 'both-lead', 'press-asks': 'take-blame', 'gap-hit-deputy': 'outside-help',
}

const review = (page: Page) => page.locator('[data-screen="review"]')

/** Plays to the final review and returns the events seen. */
async function play(page: Page, picks: Picks, talkTo: string): Promise<string[]> {
  const seen: string[] = []
  for (let step = 0; step < 150; step += 1) {
    if (await review(page).isVisible()) return seen
    const event = page.locator('[data-event]')
    if (await event.count()) {
      const id = (await event.getAttribute('data-event'))!
      seen.push(id)
      const wanted = event.locator(`[data-choice="${picks[id]}"]:enabled`)
      await ((await wanted.count()) ? wanted : event.locator('[data-choice]:enabled').first()).click()
    } else if (await page.locator('[data-conversation]').count()) {
      const wanted = page.locator(`[data-conversation="${talkTo}"]`)
      await ((await wanted.count()) ? wanted : page.locator('[data-conversation]').first()).click()
    } else {
      await page.locator('[data-continue]').click()
    }
  }
  throw new Error('No final review')
}

test('a run through the resignation', async ({ page }) => {
  await page.goto('/?seed=1')
  const seen = await play(page, againstTheLead, 'nadia')
  expect(seen).toContain('resignation')
  expect(seen).not.toContain('weakest-sector-turns')
  await expect(review(page)).toContainText('What the board remembers')
})

test('a run where the lead stays', async ({ page }) => {
  await page.goto('/?seed=1')
  const seen = await play(page, forTheLead, 'steve')
  expect(seen).toContain('weakest-sector-turns')
  expect(seen).not.toContain('resignation')
  await expect(review(page)).toContainText('What the board remembers')
})

test('the whole game works with the keyboard alone', async ({ page }) => {
  await page.goto('/?seed=2')
  for (let step = 0; step < 150; step += 1) {
    if (await review(page).isVisible()) return
    // Tab to the first thing to do on the screen, then press it.
    for (let tab = 0; tab < 10; tab += 1) {
      await page.keyboard.press('Tab')
      if (await page.locator(':focus').evaluate((element) => Boolean(element.closest('main') && element.matches('button')))) break
    }
    await page.keyboard.press('Enter')
  }
  throw new Error('No final review')
})

test('refreshing keeps progress', async ({ page }) => {
  await page.goto('/?seed=1')
  await page.locator('[data-continue]').click()
  await page.locator('[data-continue]').click()
  await page.locator('[data-choice="take-over"]').click()
  const before = await page.locator('main').innerText()
  await page.reload()
  await expect(page.locator('main')).toHaveText(before, { useInnerText: true })
})

test('fits 1280 by 720 without sideways scrolling', async ({ page }, info) => {
  await page.goto('/?seed=1')
  await page.locator('[data-continue]').click()
  await page.locator('[data-continue]').click()
  for (const choice of await page.locator('[data-choice]').all()) await expect(choice).toBeInViewport()
  await expect(page.getByRole('complementary')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280)
  await page.screenshot({ path: info.outputPath('event.png') })
})

test('new game starts again after confirming', async ({ page }) => {
  await page.goto('/?seed=1')
  await page.locator('[data-continue]').click()
  await page.getByRole('button', { name: 'New game' }).click()
  await page.getByRole('button', { name: 'Yes, start over' }).click()
  await expect(page.locator('[data-screen="intro"]')).toBeVisible()
})
