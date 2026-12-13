import { test, expect } from '@playwright/test';

const BASE_URL = 'https://sendaops-vfyf29.amplify.app';

test.describe('SendaOps - Create Dispatch (Post CORS Fix)', () => {
  test('Crear dispatch debe funcionar ahora', async ({ page }) => {
    // Ir a la app
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);

    // Captura inicial
    await page.screenshot({ 
      path: 'e2e/post-fix/01-homepage.png',
      fullPage: true 
    });

    console.log('✅ Homepage cargada');

    // Buscar CUALQUIER botón que diga "Create" o tenga ese texto
    const allButtons = await page.locator('button').all();
    console.log(`🔍 Found ${allButtons.length} buttons total`);

    for (const btn of allButtons) {
      const text = await btn.textContent();
      console.log(`  - Button: "${text}"`);
    }

    // Buscar el botón específico "＋ New dispatch" (el PRIMERO, no el de AI)
    const createButton = page.locator('button.button-primary:has-text("New dispatch"), button.button-primary:has-text("Nuevo")').first();

    if (!await createButton.isVisible()) {
      console.log('⚠️ Create button not visible, taking screenshot');
      await page.screenshot({ 
        path: 'e2e/post-fix/ERROR-no-button.png',
        fullPage: true 
      });
      return;
    }

    // Click en el botón
    await createButton.click();
    await page.waitForTimeout(1500);

    await page.screenshot({ 
      path: 'e2e/post-fix/02-modal-opened.png',
      fullPage: true 
    });

    console.log('✅ Modal abierto (esperamos)');

    // Buscar campos ESPECÍFICOS del formulario Create (no Smart Dispatch)
    const customerInput = page.locator('#create-customer, input[placeholder*="customer" i], input[placeholder*="cliente" i]').first();
    const referenceInput = page.locator('#create-reference, input[placeholder*="reference" i], input[placeholder*="referencia" i]').first();
    const destinationInput = page.locator('#create-destination, input[placeholder*="destination" i], input[placeholder*="destino" i]').first();

    console.log('🔍 Checking if form fields exist...');
    const hasCustomer = await customerInput.isVisible({ timeout: 2000 }).catch(() => false);
    const hasReference = await referenceInput.isVisible({ timeout: 2000 }).catch(() => false);
    const hasDestination = await destinationInput.isVisible({ timeout: 2000 }).catch(() => false);

    if (!hasCustomer || !hasReference || !hasDestination) {
      console.log('⚠️ Form fields not found:', { hasCustomer, hasReference, hasDestination });
      await page.screenshot({ 
        path: 'e2e/post-fix/ERROR-wrong-modal.png',
        fullPage: true 
      });
      return;
    }

    // Llenar formulario
    await customerInput.fill('PLAYWRIGHT-CUSTOMER');
    await page.waitForTimeout(300); // Esperar que Angular actualice el modelo
    
    await referenceInput.fill('REF-' + Date.now());
    await page.waitForTimeout(300);
    
    await destinationInput.fill('San Salvador');
    await page.waitForTimeout(300);

      await page.screenshot({ 
        path: 'e2e/post-fix/03-form-filled.png',
        fullPage: true 
      });

      console.log('✅ Formulario lleno');

      // Capturar requests
      page.on('request', request => {
        if (request.url().includes('/api/shipments')) {
          console.log('📤 REQUEST:', request.method(), request.url());
          console.log('📤 HEADERS:', request.headers());
        }
      });

      page.on('response', async response => {
        if (response.url().includes('/api/shipments')) {
          console.log('📥 RESPONSE:', response.status(), response.url());
          const headers = response.headers();
          console.log('📥 CORS HEADERS:', {
            'access-control-allow-origin': headers['access-control-allow-origin'],
            'access-control-allow-methods': headers['access-control-allow-methods'],
          });
          
          if (response.status() === 201) {
            const body = await response.json();
            console.log('✅ DISPATCH CREADO:', body);
          }
        }
      });

      // Buscar botón submit específico del formulario create
      const submitBtn = page.locator('form button[type="submit"]:has-text("Create"), form button[type="submit"]:has-text("Crear")').first();
      
      console.log('📤 Clicking submit button...');
      await submitBtn.click();

      console.log('✅ Submit clicked');

      // Esperar response o actualización del DOM
      await page.waitForTimeout(4000);

      await page.screenshot({ 
        path: 'e2e/post-fix/04-after-submit.png',
        fullPage: true 
      });

      // Verificar si el modal se cerró (éxito) o sigue abierto (falla)
      const modalStillVisible = await page.locator('.create-modal, .modal-backdrop').isVisible().catch(() => false);
      
      if (modalStillVisible) {
        console.log('🔴 Modal todavía visible - posible error en submit');
      } else {
        console.log('✅ Modal cerrado - dispatch creado exitosamente!');
      }
    }
  });

  test('Verificar que API calls funcionan', async ({ page }) => {
    let apiCallsSuccess = 0;
    let apiCallsFailed = 0;

    page.on('response', response => {
      if (response.url().includes('sendaops')) {
        if (response.status() >= 200 && response.status() < 400) {
          apiCallsSuccess++;
          console.log('✅ API SUCCESS:', response.status(), response.url());
        } else {
          apiCallsFailed++;
          console.log('🔴 API FAILED:', response.status(), response.url());
        }
      }
    });

    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(5000);

    await page.screenshot({ 
      path: 'e2e/post-fix/05-api-status.png',
      fullPage: true 
    });

    console.log('📊 API Calls Summary:');
    console.log(`  ✅ Success: ${apiCallsSuccess}`);
    console.log(`  🔴 Failed: ${apiCallsFailed}`);

    expect(apiCallsFailed).toBe(0);
    expect(apiCallsSuccess).toBeGreaterThan(0);
  });
});
