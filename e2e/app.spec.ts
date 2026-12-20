import { expect, test } from '@playwright/test'

test('enters an amount with the keypad', async ({ page }) => {
  await page.goto('/')

  for (const name of ['5', '0', '0']) {
    await page.getByRole('button', { name, exact: true }).click()
  }

  await expect(page.getByRole('status', { name: 'Сумма' })).toHaveText('500\u00a0₸')
})
