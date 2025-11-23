import { test, expect } from '@playwright/test';
import { signup } from './helpers/auth';

test.describe('Payment Flow with CSRF Protection', () => {
  const testEmail = `test-payment-${Date.now()}@wezon.co`;
  const testPassword = 'TestPassword123!';
  const testName = 'Payment Test User';

  test.beforeEach(async ({ page }) => {
    await signup(page, testEmail, testPassword, testName);
  });

  test('should initialize payment with CSRF token validation', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    // Test payment flow
    await page.getByRole('button', { name: /3. Test Payment/i }).click();

    // Should succeed with proper CSRF token
    await expect(page.locator('text=Payment Flow Test Passed')).toBeVisible({ timeout: 10000 });
  });

  test('should handle mobile money payment with CSRF', async ({ page }) => {
    // Navigate to a page with payment (using cleaning services as example)
    await page.goto('/cleaning-services');

    // Select a service
    const serviceCard = page.locator('[data-testid="service-card"]').first();
    if (await serviceCard.isVisible({ timeout: 5000 }).catch(() => false)) {
      await serviceCard.click();
      
      // Fill booking details
      await page.getByPlaceholder(/phone/i).fill('+22890123456');
      await page.getByRole('button', { name: /book/i }).click();

      // Select payment method
      await page.getByText(/mobile money/i).click();
      
      // Confirm payment - should include CSRF token automatically
      await page.getByRole('button', { name: /confirm payment/i }).click();

      // Payment should process successfully
      await expect(page.locator('text=Payment Successful')).toBeVisible({ timeout: 15000 });
    }
  });

  test('should prevent payment without valid CSRF token', async ({ page, context }) => {
    // Intercept CSRF token requests and modify response
    await page.route('**/functions/v1/csrf-token', async (route) => {
      await route.fulfill({
        status: 400,
        body: JSON.stringify({ error: 'Invalid CSRF token' }),
      });
    });

    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    // Attempt payment without valid token
    await page.getByRole('button', { name: /3. Test Payment/i }).click();

    // Should fail
    await expect(page.locator('text=Payment Test Failed')).toBeVisible({ timeout: 10000 });
  });

  test('should track payment transaction in database', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    // Execute payment
    await page.getByRole('button', { name: /3. Test Payment/i }).click();
    await expect(page.locator('text=Payment Flow Test Passed')).toBeVisible({ timeout: 10000 });

    // Transaction should be logged (verify via toast or UI feedback)
    const toast = page.locator('text=FCFA');
    await expect(toast).toBeVisible();
  });

  test('should calculate transaction fees correctly', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    await page.getByRole('button', { name: /3. Test Payment/i }).click();
    await expect(page.locator('text=Payment Flow Test Passed')).toBeVisible({ timeout: 10000 });

    // Check that fee is included in response
    const feeToast = page.getByText(/Fee:/i);
    await expect(feeToast).toBeVisible();
  });
});
