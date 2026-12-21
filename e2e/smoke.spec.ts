import { expect, test } from '@playwright/test'

test('app shell loads', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('foe-key')).toBeVisible()
  for (const tab of ['Home', 'Wall', 'Us']) {
    await expect(page.getByRole('link', { name: tab })).toBeVisible()
  }
})
