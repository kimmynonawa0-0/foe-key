import { expect, test } from '@playwright/test'

test('auth page loads', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('foe-key')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
})
