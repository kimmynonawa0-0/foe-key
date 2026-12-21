import { expect, test } from '@playwright/test'

test('home screen loads', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'foe-key' })).toBeVisible()
})
