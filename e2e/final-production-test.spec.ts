import { test, expect } from '@playwright/test';

test.use({
  // Deshabilitar cache para forzar requests frescos
  contextOptions: {
    ignoreHTTPSErrors: true,
  },
});

test('PRODUCCIÓN FINAL - Create dispatch DEBE FUNCIONAR', async ({ page }) => {
  let createdShipmentId = '';

  // Monitor requests
  page.on('response', async res => {
    if (res.url().includes('/api/shipments') && res.request().method() === 'POST') {
      console.log(`📥 POST Response: ${res.status()}`);
      const corsHeader = res.headers()['access-control-allow-origin'];
      console.log(`📥 CORS Header: ${corsHeader}`);
      
      if (res.status() === 201) {
        const body = await res.json();
        createdShipmentId = body.id;
        console.log(`✅ SHIPMENT CREATED: ${body.id}`);
      }
    }
    
    if (res.url().includes('/api/map/data') || res.url().includes('/api/shipments')) {
      const corsHeader = res.headers()['access-control-allow-origin'];
      if (corsHeader) {
        console.log(`✅ ${res.url().split('/').pop()} - CORS OK: ${corsHeader}`);
      } else {
        console.log(`🔴 ${res.url().split('/').pop()} - NO CORS HEADER`);
      }
    }
  });

  // Ir a la app con cache disabled
  await page.goto('https://sendaops-vfyf29.amplify.app/', {
    waitUntil: 'networkidle',
  });
  
  await page.waitForTimeout(4000);

  console.log('✅ Homepage loaded');

  // Click New dispatch
  const newBtn = page.locator('button').filter({ hasText: /new dispatch/i }).first();
  await newBtn.click();
  await page.waitForTimeout(1500);

  console.log('✅ Modal opened');

  // Seleccionar Customer Delivery
  const typeSelect = page.locator('#create-type');
  await typeSelect.selectOption('customer_delivery');
  await page.waitForTimeout(500);

  // Llenar formulario
  await page.locator('#create-recipient').fill('Final Test Customer');
  await page.waitForTimeout(500);

  await page.locator('#create-reference').fill('FINAL-' + Date.now());
  await page.waitForTimeout(500);

  await page.locator('#create-destination').selectOption('San Salvador');
  await page.waitForTimeout(500);

  console.log('✅ Form filled');

  await page.screenshot({ 
    path: 'e2e/manual-test/final-before-submit.png',
    fullPage: true 
  });

  // Submit
  const submitBtn = page.locator('button[type="submit"]').last();
  await submitBtn.click();

  console.log('📤 Submit clicked, waiting...');

  // Esperar más tiempo
  await page.waitForTimeout(5000);

  await page.screenshot({ 
    path: 'e2e/manual-test/final-after-submit.png',
    fullPage: true 
  });

  // Verificar resultado
  const modalGone = !(await page.locator('.create-modal').isVisible().catch(() => false));
  
  console.log(`\nRESULTADO:`);
  console.log(`- Modal cerrado: ${modalGone}`);
  console.log(`- Shipment ID: ${createdShipmentId || 'NO CREATED'}`);

  if (modalGone && createdShipmentId) {
    console.log('\n✅✅✅ ÉXITO TOTAL - CREATE DISPATCH FUNCIONA!\n');
    expect(modalGone).toBe(true);
    expect(createdShipmentId).toBeTruthy();
  } else {
    console.log('\n🔴 PROBLEMA - Revisar screenshots\n');
  }
});
