import { Page } from '@playwright/test';

export async function login(page: Page, email: string, password: string) {
  await page.goto('/auth');
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL('/');
}

export async function signup(page: Page, email: string, password: string, fullName: string) {
  await page.goto('/auth');
  await page.getByRole('button', { name: /sign up/i }).click();
  await page.getByPlaceholder('Full Name').fill(fullName);
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: /sign up/i }).click();
  await page.waitForURL('/');
}

export async function logout(page: Page) {
  await page.getByRole('button', { name: /logout/i }).click();
  await page.waitForURL('/auth');
}
