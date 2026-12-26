import { expect, test, type Page } from '@playwright/test'

type Picks = Record<string, string>

const againstTheLead: Picks = {
  'hospital-ransomware': 'lead-leads', 'fund-two-of-three': 'hospitals-schools', 'train-junior': 'train',
  'leave-cancelled': 'accept', 'benefits-breach': 'lead-leads', 'press-asks': 'name-lead', 'gap-hit-deputy': 'handle-in-house',
}
const forTheLead: Picks = {
  'hospital-ransomware': 'coordinate-team', 'fund-two-of-three': 'hospitals-schools', 'hospital-pushback': 'compromise',
  'train-junior': 'keep-working', 'benefits-breach': 'both-lead', 'press-asks': 'take-blame', 'gap-hit-deputy': 'outside-help',
  // Taking the blame adds stress. An easier talk keeps the player from burning out.
  'gone-quiet': 'offer-time',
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
      const wanted = page.locator('[data-conversation]', { has: page.getByText(talkTo, { exact: true }) })
      await ((await wanted.count()) ? wanted : page.locator('[data-conversation]').first()).click()
    } else {
      await page.locator('[data-continue]').click()
    }
  }
  throw new Error('No final review')
}

/** Clicks through the two opening pages. */
async function takeTheJob(page: Page) {
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByRole('button', { name: 'Take the job' }).click()
}

/** Opens the first event of seed 1. */
async function firstEvent(page: Page) {
  await page.goto('/?seed=1')
  await takeTheJob(page)
  await page.locator('[data-continue]').click()
}

test('the opening introduces the team on its second page', async ({ page }, info) => {
  await page.goto('/?seed=1')
  await expect(page.locator('main').getByRole('img')).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('opening-1.png') })
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Six months to prove it' })).toBeFocused()
  await page.reload()
  await expect(page.locator('main').getByRole('img')).toHaveCount(3)
  await expect(page.getByRole('button', { name: 'Take the job' })).toBeInViewport({ ratio: 1 })
  await page.screenshot({ path: info.outputPath('opening-2.png') })
})

test('a run through the resignation', async ({ page }) => {
  await page.goto('/?seed=1')
  const seen = await play(page, againstTheLead, 'Nadia')
  expect(seen).toContain('resignation')
  expect(seen).not.toContain('weakest-sector-turns')
  await expect(review(page)).toContainText('What the board remembers')
})

test('a run where the lead stays', async ({ page }) => {
  await page.goto('/?seed=1')
  const seen = await play(page, forTheLead, 'Steve')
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
  await firstEvent(page)
  await page.locator('[data-choice="take-over"]').click()
  const before = await page.locator('main').innerText()
  await page.reload()
  await expect(page.locator('main')).toHaveText(before, { useInnerText: true })
})

test('fits 1280 by 720 without sideways scrolling', async ({ page }, info) => {
  await firstEvent(page)
  for (const choice of await page.locator('[data-choice]').all()) await expect(choice).toBeInViewport()
  await expect(page.getByRole('complementary')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280)
  await page.screenshot({ path: info.outputPath('event.png') })
})

test('new game starts again after confirming', async ({ page }) => {
  await page.goto('/?seed=1')
  await takeTheJob(page)
  await page.getByRole('button', { name: 'New game' }).click()
  await page.getByRole('button', { name: 'Yes, start over' }).click()
  await expect(page.locator('[data-screen="intro"]')).toBeVisible()
})

test('the status bar and team stay in view while reaching every choice', async ({ page }) => {
  await firstEvent(page)
  for (const choice of await page.locator('[data-choice]').all()) {
    await choice.scrollIntoViewIfNeeded()
    await expect(choice).toBeInViewport({ ratio: 1 })
    for (const region of ['status', 'team', 'sectors']) {
      await expect(page.locator(`[data-region="${region}"]`)).toBeInViewport({ ratio: 1 })
    }
  }
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('portraits name the teammate and their mood', async ({ page }) => {
  await firstEvent(page)
  const stage = page.locator('[data-region="stage"]')
  for (const name of ['Steve, tired', 'Nadia, rested', 'Tomas, rested']) {
    await expect(stage.getByRole('img', { name })).toBeVisible()
  }
  await expect(page.locator('[data-region="team"]').getByRole('img')).toHaveCount(3)
  const loaded = await page.getByRole('img').evaluateAll((images) =>
    images.every((image) => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))
  expect(loaded).toBe(true)
})

test('a reaction says what changed and survives a refresh', async ({ page }) => {
  await firstEvent(page)
  await page.locator('[data-choice="take-over"]').click()
  const reaction = page.locator('[data-reaction="steve"]')
  await expect(reaction.getByRole('img', { name: /^Steve, / })).toBeVisible()
  await expect(reaction).toContainText('Steve')
  await expect(reaction.getByRole('img', { name: /^(Trust|Energy) (up|down)/ }).first()).toBeVisible()
  await expect(page.locator('[data-continue]')).toBeInViewport({ ratio: 1 })
  const before = await reaction.innerText()
  await page.reload()
  await expect(reaction).toHaveText(before, { useInnerText: true })
})

test('each sector shows an icon that starts unknown', async ({ page }) => {
  await firstEvent(page)
  const icons = page.locator('[data-region="sectors"] svg')
  await expect(icons).toHaveCount(3)
  for (const icon of await icons.all()) {
    await expect(icon).toBeInViewport({ ratio: 1 })
    await expect(icon).toHaveAttribute('data-level', 'unknown')
  }
})

test('month end shows teammate changes as labelled arrows', async ({ page }) => {
  await firstEvent(page)
  await page.locator('[data-choice="lead-leads"]').click()
  while (!(await page.locator('[data-screen="month-end"]').count())) {
    const choice = page.locator('[data-choice]:enabled').first()
    await (await choice.count() ? choice : page.locator('[data-continue]')).click()
  }
  await expect(page.locator('[data-reaction="steve"]').getByRole('img', { name: 'Energy down' })).toBeVisible()
  await expect(page.locator('[data-region="stage"]')).not.toContainText('Steve trusts you')
  await expect(page.locator('[data-region="stage"]')).not.toContainText('Trust in you')
  await expect(page.locator('[data-continue]')).toBeInViewport({ ratio: 1 })
})

test('a missing portrait never blocks play', async ({ page }) => {
  await page.route('**/portraits/**', (route) => route.abort())
  await firstEvent(page)
  await expect(page.locator('[data-region="stage"]').getByRole('img', { name: 'Steve, tired' })).toBeVisible()
  await page.locator('[data-choice="take-over"]').click()
  await expect(page.locator('[data-continue]')).toBeVisible()
})

test('the header shows the logo, matched to the colour scheme', async ({ page }) => {
  for (const [scheme, file] of [['light', 'logo.svg'], ['dark', 'logo-on-dark.svg']] as const) {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/')
    const logo = page.getByRole('heading', { level: 1, name: 'Cyber Command' }).locator('img')
    await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    expect(await logo.evaluate((img: HTMLImageElement) => img.currentSrc)).toContain(`/${file}`)
  }
})

const phones = { 'a phone': [390, 844], 'a small phone': [320, 568], 'a phone on its side': [844, 390] } as const

for (const [name, [width, height]] of Object.entries(phones)) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport: { width, height }, hasTouch: true, isMobile: true })

    test('every screen fits the width and has buttons big enough to tap', async ({ page }) => {
      await page.goto('/?seed=1')
      for (let step = 0; step < 150; step += 1) {
        const screen = await page.locator('[data-screen]').getAttribute('data-screen')
        expect(await page.evaluate(() => document.documentElement.scrollWidth), screen!).toBeLessThanOrEqual(width)
        const heights = await page.getByRole('button').evaluateAll((all) => all.map((item) => item.getBoundingClientRect().height))
        expect(Math.min(...heights), screen!).toBeGreaterThanOrEqual(44)
        if (await review(page).isVisible()) return
        await page.locator('main button:enabled').first().tap()
      }
      throw new Error('No final review')
    })

    test('the status bar stays in view at the last choice', async ({ page }) => {
      await firstEvent(page)
      const status = page.locator('[data-region="status"]')
      await page.locator('[data-choice]').last().scrollIntoViewIfNeeded()
      await expect(page.locator('[data-choice]').last()).toBeInViewport({ ratio: 1 })
      expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
      await expect(status).toBeInViewport({ ratio: 1 })
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      await expect(status).toBeInViewport({ ratio: 1 })
    })

    test('starting over fits while it asks to confirm', async ({ page }, info) => {
      await firstEvent(page)
      await page.getByRole('button', { name: 'New game' }).tap()
      await expect(page.getByRole('button', { name: 'Yes, start over' })).toBeInViewport({ ratio: 1 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.screenshot({ path: info.outputPath('confirm.png') })
    })
  })
}
