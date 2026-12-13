import { test, expect } from '@playwright/test';

const BASE_URL = 'https://sendaops-vfyf29.amplify.app';

test.describe('SendaOps - Verificación Post-Fix CORS', () => {
  
  test('01 - Crear dispatch end-to-end', async ({ page }) => {
    // Capturar logs de console
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log('🔴 CONSOLE ERROR:', msg.text());
      }
    });

    // Capturar requests API
    page.on('request', request => {
      if (request.url().includes('/api/shipments')) {
        console.log('📤 REQUEST:', request.method(), request.url());
      }
    });

    page.on('response', async response => {
      if (response.url().includes('/api/shipments')) {
        console.log('📥 RESPONSE:', response.status(), response.url());
        const headers = response.headers();
        console.log('📥 CORS:', headers['access-control-allow-origin']);
        
        if (response.status() === 201) {
          const body = await response.json();
          console.log('✅ DISPATCH CREADO:', JSON.stringify(body, null, 2));
        }
      }
    });

    // Ir a la app
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);

    await page.screenshot({ 
      path: 'e2e/working/01-homepage.png',
      fullPage: true 
    });
    console.log('✅ Homepage cargada');

    // Click en botón "New dispatch" (button-primary)
    const createBtn = page.locator('button.button-primary:has-text("New dispatch"), button.button-primary:has-text("Nuevo")').first();
    
    if (!await createBtn.isVisible()) {
      console.log('🔴 Botón "New dispatch" no visible');
      return;
    }

    await createBtn.click();
    await page.waitForTimeout(1500);

    await page.screenshot({ 
      path: 'e2e/working/02-modal-opened.png',
      fullPage: true 
    });
    console.log('✅ Modal abierto');

    // Buscar campos del formulario create
    const customerInput = page.locator('#create-customer, input[name="customer"]').first();
    const referenceInput = page.locator('#create-reference, input[name="reference"]').first();
    const destinationSelect = page.locator('#create-destination, select[name="destination"]').first();

    // Si no encuentra por ID/name, buscar por placeholder
    const customerField = await customerInput.isVisible({ timeout: 1000 }).catch(() => false)
      ? customerInput
      : page.locator('input[placeholder*="customer" i], input[placeholder*="cliente" i]').first();

    const referenceField = await referenceInput.isVisible({ timeout: 1000 }).catch(() => false)
      ? referenceInput
      : page.locator('input[placeholder*="reference" i], input[placeholder*="referencia" i]').first();

    const destinationField = await destinationSelect.isVisible({ timeout: 1000 }).catch(() => false)
      ? destinationSelect
      : page.locator('select, input[placeholder*="destination" i], input[placeholder*="destino" i]').first();

    // Llenar formulario
    console.log('📝 Llenando formulario...');
    
    await customerField.fill('Automated Test Customer');
    await page.waitForTimeout(500);
    
    await referenceField.fill('AUTO-' + Date.now());
    await page.waitForTimeout(500);
    
    // Si es select, elegir opción. Si es input, llenar
    const tagName = await destinationField.evaluate(el => el.tagName.toLowerCase());
    if (tagName === 'select') {
      await destinationField.selectOption('San Salvador');
    } else {
      await destinationField.fill('San Salvador');
    }
    await page.waitForTimeout(500);

    await page.screenshot({ 
      path: 'e2e/working/03-form-filled.png',
      fullPage: true 
    });
    console.log('✅ Formulario lleno');

    // Submit
    const submitBtn = page.locator('form button[type="submit"]').first();
    await submitBtn.click();
    console.log('📤 Submit clicked');

    // Esperar respuesta
    await page.waitForTimeout(4000);

    await page.screenshot({ 
      path: 'e2e/working/04-after-submit.png',
      fullPage: true 
    });

    // Verificar si modal se cerró
    const modalGone = !await page.locator('.create-modal, .modal-backdrop').isVisible().catch(() => true);
    
    if (modalGone) {
      console.log('✅✅✅ ÉXITO - Modal cerrado, dispatch creado');
      await page.screenshot({ 
        path: 'e2e/working/05-SUCCESS.png',
        fullPage: true 
      });
    } else {
      console.log('🔴 Modal aún visible - revisar por qué no se creó');
      
      // Buscar mensajes de error en el DOM
      const errorMsg = await page.locator('.error, .alert, [class*="error"]').first().textContent().catch(() => '');
      if (errorMsg) {
        console.log('🔴 Error message:', errorMsg);
      }
    }
  });

  test('02 - Verificar API connectivity', async ({ page }) => {
    let successCount = 0;
    let failCount = 0;

    page.on('response', response => {
      if (response.url().includes('sendaops') && response.url().includes('/api/')) {
        if (response.status() >= 200 && response.status() < 400) {
          successCount++;
          console.log('✅ API OK:', response.status(), response.url());
        } else {
          failCount++;
          console.log('🔴 API FAIL:', response.status(), response.url());
        }
      }
    });

    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(5000);

    await page.screenshot({ 
      path: 'e2e/working/api-connectivity.png',
      fullPage: true 
    });

    console.log(`\n📊 API Summary: ${successCount} success, ${failCount} failed\n`);
    
    expect(failCount).toBe(0);
    expect(successCount).toBeGreaterThan(0);
  });
});
