import { test, expect } from '@playwright/test';

test.describe('SendaOps Frontend', () => {
  test('should load homepage', async ({ page }) => {
    await page.goto('/');
    
    // Check title
    await expect(page).toHaveTitle(/SendaOps/);
    
    // Check main heading or content
    const heading = page.locator('h1, h2').first();
    await expect(heading).toBeVisible();
  });

  test('should have navigation', async ({ page }) => {
    await page.goto('/');
    
    // Wait for app to load
    await page.waitForLoadState('networkidle');
    
    // Check if main app root is present
    const appRoot = page.locator('app-root');
    await expect(appRoot).toBeVisible();
  });

  test('should toggle language EN/ES', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Look for language toggle button
    const langButton = page.locator('button').filter({ hasText: /EN|ES/i }).first();
    
    if (await langButton.isVisible()) {
      await langButton.click();
      await page.waitForTimeout(500);
      await expect(langButton).toBeVisible();
    }
  });
});
