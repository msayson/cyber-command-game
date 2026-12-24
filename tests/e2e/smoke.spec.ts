import { expect, test } from '@playwright/test'

test('app loads', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Cyber Command' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'A quiet first morning' })).toBeVisible()
  await page.getByRole('button', { name: 'Meet the team' }).click()
  await expect(page.getByRole('status')).toContainText('Selected: Meet the team')
})
