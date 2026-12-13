import { test, expect } from '@playwright/test';

test.describe('SendaOps - AWS Bedrock Hackathon Demo', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('/');
    // Wait for app to load
    await page.waitForSelector('.brand', { timeout: 10000 });
  });

  test('01 - Dashboard loads with metrics', async ({ page }) => {
    // Verify main elements are present
    await expect(page.locator('.brand')).toContainText('SendaOps');
    await expect(page.locator('h1')).toContainText('Dispatches in motion');
    
    // Check metric cards
    await expect(page.locator('.metric-card').first()).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/01-dashboard.png', fullPage: true });
  });

  test('02 - Interactive Map is visible', async ({ page }) => {
    // Scroll to map section
    await page.locator('text=Mapa de Envíos en Tiempo Real').scrollIntoViewIfNeeded();
    
    // Verify map container exists
    await expect(page.locator('.map-container')).toBeVisible();
    
    // Check for Leaflet map
    const mapExists = await page.locator('.leaflet-container').isVisible();
    expect(mapExists).toBeTruthy();
    
    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/02-map.png', fullPage: true });
  });

  test('03 - Analytics Dashboard displays charts', async ({ page }) => {
    // Scroll to analytics section
    await page.locator('text=Panel de Análisis').scrollIntoViewIfNeeded();
    
    // Verify analytics section is visible
    await expect(page.locator('app-analytics-dashboard')).toBeVisible();
    
    // Check for chart containers (even if empty with no data)
    const analyticsVisible = await page.locator('.analytics-grid, .analytics-container, app-analytics-dashboard').first().isVisible();
    expect(analyticsVisible).toBeTruthy();
    
    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/03-analytics.png', fullPage: true });
  });

  test('04 - Predictive AI Panel is present', async ({ page }) => {
    // Scroll to predictive section
    await page.locator('text=IA PREDICTIVA').scrollIntoViewIfNeeded();
    
    // Verify predictive AI component
    await expect(page.locator('app-predictive-panel')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/04-predictive-ai.png', fullPage: true });
  });

  test('05 - Create dispatch modal opens', async ({ page }) => {
    // Click on "New dispatch" button
    await page.locator('text=New dispatch').click();
    
    // Verify modal is visible
    await expect(page.locator('.create-modal')).toBeVisible();
    await expect(page.locator('text=Create a dispatch')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/05-create-modal.png', fullPage: true });
  });

  test('06 - Create a new shipment', async ({ page }) => {
    // Open create modal
    await page.locator('text=New dispatch').click();
    await page.waitForSelector('.create-modal');
    
    // Fill out the form
    await page.selectOption('select#create-type', 'branch_transfer');
    await page.fill('input#create-recipient', 'Sucursal Test Playwright');
    await page.fill('input#create-reference', 'PW-TEST-001');
    await page.selectOption('select#create-destination', 'San Miguel');
    
    // Take screenshot before submit
    await page.screenshot({ path: 'e2e/screenshots/06a-form-filled.png', fullPage: true });
    
    // Submit form (use more specific selector to avoid ambiguity)
    await page.locator('.create-modal button[type="submit"]').click();
    
    // Wait for modal to close and shipment to appear
    await page.waitForSelector('.create-modal', { state: 'hidden', timeout: 5000 });
    
    // Verify shipment appears in table
    await expect(page.locator('text=Sucursal Test Playwright')).toBeVisible({ timeout: 10000 });
    
    // Take screenshot after creation
    await page.screenshot({ path: 'e2e/screenshots/06b-shipment-created.png', fullPage: true });
  });

  test('07 - Smart Dispatch with AI', async ({ page }) => {
    // Scroll to AI Dispatch section
    await page.locator('h2:has-text("Smart Dispatch from plain text")').scrollIntoViewIfNeeded();
    
    // Fill AI prompt
    const prompt = 'Urgent transfer to San Miguel for East Branch ref TR-9999';
    await page.fill('input#ai-dispatch-input', prompt);
    
    // Take screenshot before submitting
    await page.screenshot({ path: 'e2e/screenshots/07a-ai-prompt.png', fullPage: true });
    
    // Submit AI dispatch
    await page.locator('button:has-text("Run AI Dispatch")').click();
    
    // Wait for AI to process (max 10 seconds)
    await page.waitForSelector('.ai-result-banner, text=Routing', { timeout: 15000 });
    
    // Take screenshot of result
    await page.screenshot({ path: 'e2e/screenshots/07b-ai-result.png', fullPage: true });
  });

  test('08 - View shipment details', async ({ page }) => {
    // Create a shipment first
    await page.locator('text=New dispatch').click();
    await page.fill('input#create-recipient', 'Test Details View');
    await page.fill('input#create-reference', 'DETAIL-001');
    await page.locator('.create-modal button[type="submit"]').click();
    await page.waitForSelector('.create-modal', { state: 'hidden' });
    
    // Click on the shipment in the table
    await page.locator('text=Test Details View').click();
    
    // Verify detail panel appears
    await expect(page.locator('.detail-panel')).toBeVisible();
    await expect(page.locator('text=Dispatch detail')).toBeVisible();
    
    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/08-detail-panel.png', fullPage: true });
  });

  test('09 - Full page screenshot', async ({ page }) => {
    // Create some test data first
    await page.locator('text=New dispatch').click();
    await page.fill('input#create-recipient', 'Demo Shipment');
    await page.fill('input#create-reference', 'DEMO-001');
    await page.locator('.create-modal button[type="submit"]').click();
    await page.waitForSelector('.create-modal', { state: 'hidden' });
    
    // Wait a moment for everything to settle
    await page.waitForTimeout(1000);
    
    // Take full page screenshot
    await page.screenshot({ path: 'e2e/screenshots/09-full-page.png', fullPage: true });
  });

  test('10 - Language toggle works', async ({ page }) => {
    // Find current language
    const langButton = page.locator('.lang-toggle').first();
    const initialText = await langButton.textContent();
    
    // Click to toggle
    await langButton.click();
    
    // Wait for content to update
    await page.waitForTimeout(500);
    
    // Verify language changed
    const newText = await langButton.textContent();
    expect(newText).not.toBe(initialText);
    
    // Take screenshot in alternate language
    await page.screenshot({ path: 'e2e/screenshots/10-language-toggle.png', fullPage: true });
  });
});
