import { test } from '@playwright/test';

test('Manual test - Create dispatch con screenshot', async ({ page }) => {
  // Ir a la app
  await page.goto('https://sendaops-vfyf29.amplify.app/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  console.log('✅ Homepage cargada');

  // Click en "New dispatch"
  const newBtn = page.locator('button:has-text("New dispatch")').first();
  await newBtn.click();
  await page.waitForTimeout(1500);

  console.log('✅ Modal abierto');

  // Cambiar a Customer Delivery (si está en Branch Transfer)
  const typeSelect = page.locator('#create-type');
  await typeSelect.selectOption('customer_delivery');
  await page.waitForTimeout(500);

  console.log('✅ Tipo cambiado a Customer Delivery');

  // Llenar campos
  const customerInput = page.locator('#create-recipient');
  const referenceInput = page.locator('#create-reference');
  const destinationSelect = page.locator('#create-destination');

  await customerInput.fill('Test Customer Manual');
  await page.waitForTimeout(300);

  await referenceInput.fill('MANUAL-' + Date.now());
  await page.waitForTimeout(300);

  await destinationSelect.selectOption('San Salvador');
  await page.waitForTimeout(300);

  console.log('✅ Formulario lleno');

  await page.screenshot({ 
    path: 'e2e/manual-test/before-submit.png',
    fullPage: true 
  });

  // Click submit
  const submitBtn = page.locator('button[type="submit"]').last();
  await submitBtn.click();

  console.log('📤 Submit clicked, esperando...');

  await page.waitForTimeout(5000);

  await page.screenshot({ 
    path: 'e2e/manual-test/after-submit.png',
    fullPage: true 
  });

  // Verificar si cerró
  const modalGone = !(await page.locator('.create-modal').isVisible().catch(() => false));
  
  if (modalGone) {
    console.log('✅✅✅ ÉXITO - Modal cerrado');
  } else {
    console.log('🔴 PROBLEMA - Modal aún abierto');
    
    // Capturar console logs
    const logs = await page.evaluate(() => {
      return (window as any).__consoleLogs || [];
    });
    console.log('Console logs:', logs);
  }
});
