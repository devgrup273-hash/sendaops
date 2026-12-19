import { expect, test } from '@playwright/test';

test.describe('SendaOps Live Operations E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.brand', { timeout: 15_000 });
    await expect(page.locator('.demo-pill')).toContainText('LIVE DEMO API', { timeout: 20_000 });
  });

  test('01 - Dashboard loads with live metrics', async ({ page }) => {
    await expect(page.locator('.brand')).toContainText('SendaOps');
    await expect(page.locator('h1')).toContainText('Dispatches in motion');
    await expect(page.locator('.metric-card').first()).toBeVisible();
  });

  test('02 - Interactive Map displays AWS Location routes', async ({ page }) => {
    const mapHeading = page.locator('app-map h3');
    await mapHeading.scrollIntoViewIfNeeded();
    await expect(mapHeading).toContainText('Live Route & Dispatch Map');
    await expect(page.locator('.leaflet-container')).toBeVisible();
    await page.waitForSelector('.leaflet-marker-icon', { timeout: 20_000 });
  });

  test('03 - Analytics Dashboard displays metrics', async ({ page }) => {
    const analytics = page.locator('app-analytics-dashboard .analytics-container');
    await analytics.scrollIntoViewIfNeeded();
    await expect(analytics).toBeVisible();
  });

  test('04 - Predictive AI Panel is interactive', async ({ page }) => {
    const predictive = page.locator('app-predictive-panel');
    await predictive.scrollIntoViewIfNeeded();
    await expect(predictive.locator('.ai-badge')).toContainText('PREDICTIVE AI');
    await expect(predictive.locator('h3')).toContainText('Predictive Dispatch Intelligence');
  });

  test('05 - Create a new branch transfer shipment', async ({ page }) => {
    await page.locator('button:has-text("New dispatch")').click();
    await expect(page.locator('.create-modal')).toBeVisible();
    await expect(page.locator('text=Create a dispatch')).toBeVisible();

    await page.selectOption('select#create-type', 'branch_transfer');
    await page.fill('input#create-recipient', 'East Hub Playwright');
    await page.fill('input#create-reference', 'PW-TEST-001');
    await page.selectOption('select#create-destination', 'San Miguel');

    await page.locator('[data-testid="create-dispatch-submit"]').click();
    await page.waitForSelector('.create-modal', { state: 'hidden', timeout: 10_000 });
    await expect(page.locator('text=East Hub Playwright').first()).toBeVisible({ timeout: 15_000 });
  });

  test('06 - Smart Dispatch with Amazon Bedrock Tool Use', async ({ page }) => {
    await page.locator('h2:has-text("Smart Dispatch from plain text")').scrollIntoViewIfNeeded();
    await page.fill('input#ai-dispatch-input', 'Urgent transfer to San Miguel for East Branch ref TR-9999');
    await page.locator('button:has-text("Run AI Dispatch")').click();
    await page.locator('.ai-result-banner').waitFor({ state: 'visible', timeout: 25_000 });
  });

  test('07 - Language toggle switches between EN and ES', async ({ page }) => {
    const langButton = page.locator('.lang-toggle').first();
    const initialText = (await langButton.textContent())?.trim();

    await langButton.click();
    await expect(page.locator('app-map h3')).toContainText('Mapa de Envíos en Tiempo Real');
    const newText = (await langButton.textContent())?.trim();
    expect(newText).not.toBe(initialText);
  });
});
