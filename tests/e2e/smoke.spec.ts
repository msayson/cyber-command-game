import { expect, test } from '@playwright/test'

test('app loads', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Cyber Command' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'A hospital needs a response' })).toBeVisible()
  await page.getByRole('button', { name: 'Let Steve lead' }).click()
  await expect(page.getByRole('status')).toContainText('Selected: Let Steve lead')
})
