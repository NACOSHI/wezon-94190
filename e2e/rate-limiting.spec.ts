import { test, expect } from '@playwright/test';
import { signup } from './helpers/auth';

test.describe('Rate Limiting Protection', () => {
  const testEmail = `test-ratelimit-${Date.now()}@wezon.co`;
  const testPassword = 'TestPassword123!';
  const testName = 'Rate Limit Test User';

  test.beforeEach(async ({ page }) => {
    await signup(page, testEmail, testPassword, testName);
  });

  test('should enforce rate limits on CSRF token generation', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    const generateButton = page.getByRole('button', { name: /1. Generate Token/i });

    // Make multiple rapid requests
    for (let i = 0; i < 25; i++) {
      await generateButton.click();
      await page.waitForTimeout(100);
    }

    // Should eventually show rate limit error
    const rateLimitToast = page.locator('text=/rate limit|too many requests/i');
    await expect(rateLimitToast).toBeVisible({ timeout: 10000 });
  });

  test('should enforce rate limits on payment verification', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    const paymentButton = page.getByRole('button', { name: /3. Test Payment/i });

    // Make multiple rapid payment attempts
    for (let i = 0; i < 15; i++) {
      await paymentButton.click();
      await page.waitForTimeout(200);
    }

    // Should show rate limit error after threshold
    const rateLimitError = page.locator('text=/rate limit|too many/i');
    await expect(rateLimitError).toBeVisible({ timeout: 15000 });
  });

  test('should allow requests after rate limit window expires', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    const generateButton = page.getByRole('button', { name: /1. Generate Token/i });

    // Trigger rate limit
    for (let i = 0; i < 25; i++) {
      await generateButton.click();
      await page.waitForTimeout(50);
    }

    await expect(page.locator('text=/rate limit/i')).toBeVisible({ timeout: 10000 });

    // Wait for rate limit window to reset (assuming 1 minute window)
    await page.waitForTimeout(65000);

    // Should be able to make request again
    await generateButton.click();
    await expect(page.locator('text=Token Generated')).toBeVisible({ timeout: 5000 });
  });

  test('should have separate rate limits per user', async ({ page, context }) => {
    // First user triggers rate limit
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();
    
    const generateButton = page.getByRole('button', { name: /1. Generate Token/i });
    for (let i = 0; i < 25; i++) {
      await generateButton.click();
      await page.waitForTimeout(50);
    }

    await expect(page.locator('text=/rate limit/i')).toBeVisible({ timeout: 10000 });

    // Create new user in new context
    const newPage = await context.newPage();
    const secondEmail = `test-ratelimit-2-${Date.now()}@wezon.co`;
    await signup(newPage, secondEmail, testPassword, 'Second User');

    await newPage.goto('/tools');
    await newPage.getByRole('tab', { name: /🔒 Test/i }).click();

    // Second user should not be rate limited
    await newPage.getByRole('button', { name: /1. Generate Token/i }).click();
    await expect(newPage.locator('text=Token Generated')).toBeVisible({ timeout: 5000 });

    await newPage.close();
  });
});
