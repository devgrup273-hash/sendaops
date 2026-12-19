import { expect, test } from '@playwright/test';

/**
 * Senior-Elite HD Demo Video Recorder (~2:25–2:40, strictly < 3:00)
 * AWS Amplify Your Ideas Competition (2026)
 *
 * Run against production:
 *   PLAYWRIGHT_BASE_URL=https://sendaops.amplify.app pnpm exec playwright test e2e/demo-video.spec.ts --reporter=list
 */
test.use({
  viewport: { width: 1280, height: 720 },
  video: { mode: 'on', size: { width: 1280, height: 720 } },
});

test.describe('SendaOps Amplify Your Ideas Demo Recording', () => {
  test.setTimeout(240_000);

  test('Record end-to-end live flow under 3 minutes', async ({ page }) => {
    const baseUrl = process.env.PLAYWRIGHT_BASE_URL || 'https://sendaops.amplify.app';

    // 1. Live Homepage, KPI Cards & Corridors Modal (0:00 - 0:18)
    const shipmentsOk = page.waitForResponse(
      (res) => res.url().includes('/api/shipments') && res.status() === 200,
    );
    await page.goto(baseUrl);
    await shipmentsOk;
    await expect(page.locator('.brand')).toBeVisible();
    await expect(page.locator('.demo-pill')).toContainText('LIVE DEMO API');
    await page.waitForTimeout(4000);

    await page.locator('.sidebar button.nav-item').nth(2).click();
    await expect(page.locator('.corridor-row').first()).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(3500);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);

    // 2. Interactive Map + AWS Location Service Popup + Heatmap & Satellite (0:18 - 0:50)
    const mapSection = page.locator('app-map .map-wrapper');
    await mapSection.scrollIntoViewIfNeeded();
    await expect(page.locator('.truck-marker').first()).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(2000);

    // Click truck marker to reveal AWS Location Service distance & progress popup
    await page.locator('.truck-marker').first().click({ force: true });
    await expect(page.locator('.leaflet-popup-content')).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(4000);

    // Close popup by clicking map controls, then toggle Heatmap + Satellite
    const heatBtn = page.locator('button.heatmap-btn');
    await heatBtn.click();
    await page.waitForTimeout(3000);
    await heatBtn.click();
    await page.waitForTimeout(1500);

    await page.locator('[data-testid="map-style-satellite"]').click();
    await page.waitForTimeout(3000);
    await page.locator('[data-testid="map-style-streets"]').click();
    await page.waitForTimeout(1500);

    // 3. Operations Analytics & Bedrock Predictive AI (0:50 - 1:15)
    await page.locator('.analytics-container').scrollIntoViewIfNeeded();
    await page.waitForTimeout(4000);

    await page.locator('.predictive-container').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await page.locator('button.predict-button').first().click();
    await expect(page.locator('.prediction-card')).toBeVisible({ timeout: 25_000 });
    await page.waitForTimeout(4500);

    // 4. Smart Dispatch via Amazon Bedrock Tool Use + FinOps Telemetry (1:15 - 1:42)
    const aiSection = page.locator('.ai-dispatch-card');
    await aiSection.scrollIntoViewIfNeeded();
    const aiInput = page.locator('#ai-dispatch-input');
    await aiInput.click();
    await aiInput.pressSequentially('Urgent delivery to Santa Ana for Central Pharmacy order CP-771', { delay: 30 });
    await page.waitForTimeout(1500);
    await page.locator('.ai-dispatch-form button[type="submit"]').click();
    await expect(page.locator('.ai-result-banner')).toBeVisible({ timeout: 25_000 });
    await page.waitForTimeout(4500);

    // 5. Detail Panel: Scannable QR + Incident Route Triage Copilot (1:42 - 2:04)
    const detailPanel = page.locator('.detail-panel');
    await detailPanel.scrollIntoViewIfNeeded();
    await expect(page.locator('.qr-card img')).toBeVisible();
    await page.waitForTimeout(2000);

    await page.locator('tbody tr', { hasText: 'CC-1036' }).click();
    await page.waitForTimeout(800);
    await page.locator('button.ai-analyze-btn').click();
    await expect(page.locator('.ai-triage-body')).toBeVisible({ timeout: 25_000 });
    await page.waitForTimeout(4000);

    // 6. PIN-Safe Public Tracking + Guardrail Block + 4-Digit PIN Receipt (2:04 - 2:34)
    await page.locator('tbody tr', { hasText: 'CC-1048' }).click();
    await page.waitForTimeout(800);
    await page.locator('.detail-actions button.button-primary').click();
    await expect(page.locator('.tracking-card .public-timeline')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(2500);

    await page.locator('button.guard-chip').click();
    await expect(page.locator('.ai-answer-card.guardrail-blocked')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(4000);

    const pinInput = page.locator('#receipt-code');
    await pinInput.scrollIntoViewIfNeeded();
    await pinInput.pressSequentially('4821', { delay: 80 });
    await page.locator('.receipt-confirmation button[type="submit"]').click();
    await expect(page.locator('.receipt-download-btn')).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(3500);

    // 7. Back to Dashboard, Reset Demo, Architecture & FinOps Modal, Final Frame (2:34 - 2:48)
    await page.locator('header.tracking-header button.brand').click();
    await expect(page.locator('button.reset-btn')).toBeVisible({ timeout: 15_000 });
    await page.locator('button.reset-btn').click();
    await page.waitForTimeout(1500);

    await page.locator('footer.app-footer button.footer-link-btn').first().click();
    await expect(page.locator('#arch-title')).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(4000);
    await page.keyboard.press('Escape');

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(2500);
  });
});
