import { test, expect } from '@playwright/test';
import { signup, login } from './helpers/auth';

test.describe('CSRF Token Protection', () => {
  const testEmail = `test-csrf-${Date.now()}@wezon.co`;
  const testPassword = 'TestPassword123!';
  const testName = 'CSRF Test User';

  test.beforeEach(async ({ page }) => {
    await signup(page, testEmail, testPassword, testName);
  });

  test('should generate CSRF token on user authentication', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    // Token should be generated automatically
    const tokenStatus = page.locator('text=Active').first();
    await expect(tokenStatus).toBeVisible({ timeout: 10000 });
  });

  test('should generate new CSRF token on demand', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    // Click generate token button
    await page.getByRole('button', { name: /1. Generate Token/i }).click();

    // Wait for success toast
    await expect(page.locator('text=Token Generated')).toBeVisible({ timeout: 5000 });
    
    // Verify token is displayed
    const tokenCode = page.locator('code').first();
    await expect(tokenCode).toBeVisible();
    const tokenText = await tokenCode.textContent();
    expect(tokenText).toBeTruthy();
    expect(tokenText?.length).toBeGreaterThan(40);
  });

  test('should validate existing CSRF token', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    // Generate token first
    await page.getByRole('button', { name: /1. Generate Token/i }).click();
    await expect(page.locator('text=Token Generated')).toBeVisible();

    // Validate token
    await page.getByRole('button', { name: /2. Validate Token/i }).click();
    await expect(page.locator('text=Token Valid')).toBeVisible({ timeout: 5000 });

    // Check result indicator
    await expect(page.locator('text=Token Validation: Passed')).toBeVisible();
  });

  test('should reject invalid CSRF token', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    // Attempt to validate without generating token
    await page.getByRole('button', { name: /2. Validate Token/i }).click();
    await expect(page.locator('text=No Token')).toBeVisible({ timeout: 5000 });
  });

  test('should complete full CSRF token lifecycle', async ({ page }) => {
    await page.goto('/tools');
    await page.getByRole('tab', { name: /🔒 Test/i }).click();

    // Run all tests
    await page.getByRole('button', { name: /Run All Tests/i }).click();

    // Wait for all tests to complete
    await expect(page.locator('text=Token Generation: Passed')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('text=Token Validation: Passed')).toBeVisible();
    await expect(page.locator('text=Payment Flow: Passed')).toBeVisible();
  });
});
