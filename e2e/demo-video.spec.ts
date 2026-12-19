import { expect, test } from '@playwright/test';

/**
 * HD Demo Video Recorder (< 3 min) for AWS Amplify Your Ideas Competition (2026)
 *
 * Run against production:
 *   PLAYWRIGHT_BASE_URL=https://sendaops.amplify.app pnpm exec playwright test e2e/demo-video.spec.ts --reporter=list
 */
test.use({
  viewport: { width: 1280, height: 720 },
  video: { mode: 'on', size: { width: 1280, height: 720 } },
});

test.describe('SendaOps Amplify Your Ideas Demo Recording', () => {
  test.setTimeout(180_000);

  test('Record end-to-end live flow under 3 minutes', async ({ page }) => {
    const baseUrl = process.env.PLAYWRIGHT_BASE_URL || 'https://sendaops.amplify.app';

    // 1. Live Homepage & API Hydration (0:00 - 0:15)
    const shipmentsOk = page.waitForResponse(
      (res) => res.url().includes('/api/shipments') && res.status() === 200,
    );
    await page.goto(baseUrl);
    await shipmentsOk;
    await expect(page.locator('.brand')).toBeVisible();
    await expect(page.locator('.demo-pill')).toContainText('LIVE DEMO API');
    await page.waitForTimeout(2500);

    // 2. Interactive Map & AWS Location Service Routes (0:15 - 0:40)
    const mapSection = page.locator('app-map .map-wrapper');
    await mapSection.scrollIntoViewIfNeeded();
    await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(2000);

    const heatBtn = page.locator('button.heatmap-btn');
    await heatBtn.click();
    await page.waitForTimeout(2000);
    await heatBtn.click();
    await page.waitForTimeout(1500);

    await page.locator('[data-testid="map-style-satellite"]').click();
    await page.waitForTimeout(2000);
    await page.locator('[data-testid="map-style-streets"]').click();
    await page.waitForTimeout(1500);

    // 3. Analytics & Predictive AI (Bedrock) (0:40 - 1:10)
    await page.locator('.analytics-container').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);

    await page.locator('.predictive-container').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await page.locator('button.predict-button').first().click();
    await expect(page.locator('.prediction-card')).toBeVisible({ timeout: 25_000 });
    await page.waitForTimeout(3000);

    // 4. Smart Dispatch via Amazon Bedrock Tool Use (1:10 - 1:40)
    const aiSection = page.locator('.ai-dispatch-card');
    await aiSection.scrollIntoViewIfNeeded();
    const aiInput = page.locator('#ai-dispatch-input');
    await aiInput.click();
    await aiInput.fill('Urgent delivery to Santa Ana for Central Pharmacy order CP-771');
    await page.waitForTimeout(1200);
    await page.locator('.ai-dispatch-form button[type="submit"]').click();
    await expect(page.locator('.ai-result-banner')).toBeVisible({ timeout: 25_000 });
    await page.waitForTimeout(3000);

    // 5. QR Detail + Route Triage Copilot (1:40 - 2:00)
    const detailPanel = page.locator('.detail-panel');
    await detailPanel.scrollIntoViewIfNeeded();
    await expect(page.locator('.qr-card img')).toBeVisible();
    await page.locator('button.ai-analyze-btn').click();
    await expect(page.locator('.ai-triage-body')).toBeVisible({ timeout: 25_000 });
    await page.waitForTimeout(2500);

    // 6. PIN-Safe Public Tracking + Bedrock Guardrail Test (2:00 - 2:30)
    await page.locator('.detail-actions button.button-primary').click();
    await expect(page.locator('.tracking-card .public-timeline')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1500);

    await page.locator('button.guard-chip').click();
    await expect(page.locator('.ai-answer-card.guardrail-blocked')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(3000);

    // 7. Back to Dashboard, Reset Demo & Final Frame (2:30 - 2:45)
    await page.locator('header.tracking-header button.brand').click();
    await expect(page.locator('button.reset-btn')).toBeVisible({ timeout: 15_000 });
    await page.locator('button.reset-btn').click();
    await page.waitForTimeout(2000);
  });
});
