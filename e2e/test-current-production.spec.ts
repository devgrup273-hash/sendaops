import { test } from '@playwright/test';

test('Test producción ACTUAL - sin data-testid', async ({ page }) => {
  // Capturar requests
  page.on('request', req => {
    if (req.url().includes('/api/shipments') && req.method() === 'POST') {
      console.log('📤 POST REQUEST:', req.url());
      console.log('📤 BODY:', req.postData());
    }
  });

  page.on('response', async res => {
    if (res.url().includes('/api/shipments') && res.request().method() === 'POST') {
      console.log('📥 RESPONSE:', res.status());
      if (res.status() === 201) {
        const body = await res.json();
        console.log('✅ CREADO:', body.id);
      } else {
        const text = await res.text();
        console.log('🔴 ERROR:', text);
      }
    }
  });

  page.on('console', msg => {
    if (msg.type() === 'error' || msg.text().includes('Creating shipment') || msg.text().includes('validation')) {
      console.log('💬 CONSOLE:', msg.text());
    }
  });

  await page.goto('https://sendaops-vfyf29.amplify.app/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Click New dispatch
  await page.locator('button:has-text("New dispatch")').first().click();
  await page.waitForTimeout(1500);

  // Cambiar a Customer Delivery
  await page.locator('#create-type').selectOption('customer_delivery');
  await page.waitForTimeout(500);

  // Llenar con IDs directos (código viejo)
  await page.locator('#create-recipient').fill('Pedro Prueba');
  await page.waitForTimeout(500);

  await page.locator('#create-reference').fill('REF-' + Date.now());
  await page.waitForTimeout(500);

  await page.locator('#create-destination').selectOption('San Salvador');
  await page.waitForTimeout(500);

  console.log('✅ Formulario lleno, haciendo submit...');

  await page.screenshot({ 
    path: 'e2e/manual-test/prod-before.png',
    fullPage: true 
  });

  // Submit
  await page.locator('button[type="submit"]').last().click();

  await page.waitForTimeout(4000);

  await page.screenshot({ 
    path: 'e2e/manual-test/prod-after.png',
    fullPage: true 
  });

  const modalGone = !(await page.locator('.create-modal').isVisible().catch(() => false));
  console.log('Modal cerrado:', modalGone);
});
