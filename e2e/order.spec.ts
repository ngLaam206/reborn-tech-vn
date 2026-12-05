import { test, expect } from '@playwright/test'

test('customer can place an order end to end', async ({ page }) => {
  // Go to the shop
  await page.goto('/')
  await expect(page).toHaveTitle(/Take Ownership/)

  // Find a product that is in stock (MacBook Air M1 d01, stock=4)
  await page.waitForSelector('[data-testid="product-card"], a[href^="/product/"]')

  // Click first in-stock product
  const cards = page.locator('a[href^="/product/"]')
  await cards.first().click()

  // On product page — add to cart
  await expect(page.locator('h1')).toBeVisible()
  const addBtn = page.getByRole('button', { name: /add to cart/i })
  await expect(addBtn).toBeVisible()
  await addBtn.click()

  // Go to cart
  await page.getByRole('link', { name: /cart/i }).first().click()
  await expect(page.locator('h1')).toContainText('Cart')

  // Proceed to checkout
  await page.getByRole('button', { name: /checkout/i }).click()
  await expect(page.locator('h1')).toContainText('Checkout')

  // Fill the form
  await page.getByLabel(/full name/i).fill('Nguyen Van A')
  await page.getByLabel(/phone/i).fill('0901234567')
  await page.getByLabel(/email/i).fill('test@example.com')
  await page.getByLabel(/address/i).fill('123 Test Street, Hanoi')

  // Place order
  await page.getByRole('button', { name: /place order/i }).click()

  // Confirm page — order code shown
  await expect(page.locator('h1')).toContainText('Order placed')
  const code = page.locator('text=/ORD-/')
  await expect(code).toBeVisible()
})
