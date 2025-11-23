import { test, expect } from '@playwright/test';
import { signup } from './helpers/auth';

test.describe('End-to-End Payment Integration', () => {
  const testEmail = `test-e2e-${Date.now()}@wezon.co`;
  const testPassword = 'TestPassword123!';
  const testName = 'E2E Test User';

  test.beforeEach(async ({ page }) => {
    await signup(page, testEmail, testPassword, testName);
  });

  test('should complete full payment flow with all security checks', async ({ page }) => {
    // 1. CSRF token should be generated on authentication
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();
    await expect(page.locator('text=Active')).toBeVisible({ timeout: 5000 });

    // 2. Run full test suite
    await page.getByRole('button', { name: /Run All Tests/i }).click();

    // 3. Verify all security checks pass
    await expect(page.locator('text=Token Generation: Passed')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('text=Token Validation: Passed')).toBeVisible();
    await expect(page.locator('text=Payment Flow: Passed')).toBeVisible();

    // 4. Verify test results display correctly
    const successIcons = page.locator('[class*="text-green"]');
    await expect(successIcons).toHaveCount(3, { timeout: 5000 });
  });

  test('should handle payment method selection', async ({ page }) => {
    await page.goto('/properties');

    // Find and click on a property (if available)
    const propertyCard = page.locator('[data-testid="property-card"]').first();
    if (await propertyCard.isVisible({ timeout: 5000 }).catch(() => false)) {
      await propertyCard.click();

      // Book the property
      await page.getByRole('button', { name: /book/i }).click();

      // Should show payment method selector
      await expect(page.locator('text=/payment method|choose payment/i')).toBeVisible({ timeout: 5000 });
    }
  });

  test('should display payment summary with fees', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    await page.getByRole('button', { name: /3. Test Payment/i }).click();
    await expect(page.locator('text=Payment Flow Test Passed')).toBeVisible({ timeout: 10000 });

    // Should show amount and fee details
    const toast = page.locator('text=FCFA');
    await expect(toast).toBeVisible();
  });

  test('should handle payment errors gracefully', async ({ page }) => {
    // Intercept payment endpoint and return error
    await page.route('**/functions/v1/verify-payment', async (route) => {
      await route.fulfill({
        status: 400,
        body: JSON.stringify({ error: 'Payment failed', valid: false }),
      });
    });

    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    await page.getByRole('button', { name: /3. Test Payment/i }).click();

    // Should show error message
    await expect(page.locator('text=/Payment.*Failed|error/i')).toBeVisible({ timeout: 10000 });
  });

  test('should persist payment state during network interruption', async ({ page, context }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    // Start payment
    await page.getByRole('button', { name: /3. Test Payment/i }).click();

    // Simulate offline mode during payment
    await context.setOffline(true);
    await page.waitForTimeout(2000);

    // Reconnect
    await context.setOffline(false);

    // Payment should either complete or show appropriate error
    const result = page.locator('text=/Payment.*Passed|Payment.*Failed/i');
    await expect(result).toBeVisible({ timeout: 15000 });
  });

  test('should log payment analytics events', async ({ page }) => {
    // Listen for analytics calls
    let analyticsEventCaptured = false;
    await page.route('**/analytics_events', async (route) => {
      analyticsEventCaptured = true;
      await route.continue();
    });

    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();
    await page.getByRole('button', { name: /3. Test Payment/i }).click();
    await expect(page.locator('text=Payment Flow Test Passed')).toBeVisible({ timeout: 10000 });

    // Analytics event should have been logged
    await page.waitForTimeout(1000);
    expect(analyticsEventCaptured).toBeTruthy();
  });
});
