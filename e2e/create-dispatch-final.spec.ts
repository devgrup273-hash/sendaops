import { test, expect } from '@playwright/test';

const BASE_URL = 'https://sendaops-vfyf29.amplify.app';

test.describe('SendaOps - Create Dispatch (Final Fix)', () => {
  
  test('Create dispatch funciona correctamente', async ({ page }) => {
    // Setup: Capturar logs y requests
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('Creating shipment') || text.includes('created successfully') || text.includes('validation failed')) {
        console.log('📋 CONSOLE:', text);
      }
    });

    let shipmentCreated = false;
    page.on('response', async response => {
      if (response.url().includes('/api/shipments') && response.request().method() === 'POST') {
        console.log('📥 POST /api/shipments:', response.status());
        if (response.status() === 201) {
          const body = await response.json();
          console.log('✅ SHIPMENT CREATED:', body.id);
          shipmentCreated = true;
        }
      }
    });

    // 1. Cargar homepage
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    await page.screenshot({ 
      path: 'e2e/final/01-homepage.png',
      fullPage: true 
    });
    console.log('✅ Step 1: Homepage loaded');

    // 2. Click en "New dispatch" button
    const newDispatchBtn = page.getByRole('button', { name: /new dispatch|nuevo/i });
    await expect(newDispatchBtn).toBeVisible();
    await newDispatchBtn.click();
    
    await page.waitForTimeout(1000);
    await page.screenshot({ 
      path: 'e2e/final/02-modal-opened.png',
      fullPage: true 
    });
    console.log('✅ Step 2: Modal opened');

    // 3. Llenar formulario usando data-testid
    const customerInput = page.getByTestId('create-customer-input');
    const referenceInput = page.getByTestId('create-reference-input');
    const destinationSelect = page.getByTestId('create-destination-select');

    // Verificar que los campos existen
    await expect(customerInput).toBeVisible();
    await expect(referenceInput).toBeVisible();
    await expect(destinationSelect).toBeVisible();
    console.log('✅ Step 3: Form fields visible');

    // Llenar campos
    await customerInput.fill('E2E Test Customer');
    await page.waitForTimeout(200);
    
    await referenceInput.fill('E2E-' + Date.now());
    await page.waitForTimeout(200);
    
    await destinationSelect.selectOption('San Salvador');
    await page.waitForTimeout(200);

    await page.screenshot({ 
      path: 'e2e/final/03-form-filled.png',
      fullPage: true 
    });
    console.log('✅ Step 4: Form filled');

    // 4. Submit
    const submitBtn = page.getByTestId('create-dispatch-submit');
    await submitBtn.click();
    console.log('📤 Step 5: Submit clicked');

    // 5. Esperar que el modal se cierre (éxito) o que muestre error
    await page.waitForTimeout(3000);

    await page.screenshot({ 
      path: 'e2e/final/04-after-submit.png',
      fullPage: true 
    });

    // 6. Verificar resultado
    const modalGone = !(await page.locator('.create-modal').isVisible().catch(() => false));
    
    if (modalGone && shipmentCreated) {
      console.log('✅✅✅ SUCCESS: Modal closed and shipment created!');
      await page.screenshot({ 
        path: 'e2e/final/05-SUCCESS.png',
        fullPage: true 
      });
      
      // Verificar que el nuevo dispatch aparece en la lista
      await page.waitForTimeout(1000);
      const dispatches = page.locator('[class*="shipment"]');
      const count = await dispatches.count();
      console.log(`📦 Total dispatches visible: ${count}`);
      
      expect(modalGone).toBe(true);
      expect(shipmentCreated).toBe(true);
    } else {
      console.log('🔴 FAILED: Modal still open or shipment not created');
      console.log('  - Modal gone:', modalGone);
      console.log('  - Shipment created:', shipmentCreated);
      
      // Buscar mensajes de error
      const toastMsg = await page.locator('.toast, [class*="toast"]').textContent().catch(() => '');
      if (toastMsg) {
        console.log('  - Toast message:', toastMsg);
      }
      
      throw new Error('Create dispatch failed');
    }
  });

  test('Formulario valida campos requeridos', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Abrir modal
    const newDispatchBtn = page.getByRole('button', { name: /new dispatch|nuevo/i });
    await newDispatchBtn.click();
    await page.waitForTimeout(1000);

    // Intentar submit sin llenar campos
    const submitBtn = page.getByTestId('create-dispatch-submit');
    await submitBtn.click();

    await page.waitForTimeout(1500);

    // Modal debe seguir abierto (validación falló)
    const modalStillOpen = await page.locator('.create-modal').isVisible();
    expect(modalStillOpen).toBe(true);
    
    console.log('✅ Validation works: Empty form rejected');

    await page.screenshot({ 
      path: 'e2e/final/validation-test.png',
      fullPage: true 
    });
  });

  test('Puede cambiar tipo de dispatch (Customer/Branch)', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Abrir modal
    const newDispatchBtn = page.getByRole('button', { name: /new dispatch|nuevo/i });
    await newDispatchBtn.click();
    await page.waitForTimeout(1000);

    // Cambiar a Branch Transfer
    const typeSelect = page.locator('#create-type');
    await typeSelect.selectOption('branch_transfer');
    
    await page.waitForTimeout(500);
    await page.screenshot({ 
      path: 'e2e/final/type-branch-transfer.png',
      fullPage: true 
    });

    // Labels deben cambiar
    const label = page.locator('label[for="create-recipient"]');
    const labelText = await label.textContent();
    
    console.log('📋 Label text for branch transfer:', labelText);
    
    // Cambiar de vuelta a Customer Delivery
    await typeSelect.selectOption('customer_delivery');
    await page.waitForTimeout(500);

    const labelText2 = await label.textContent();
    console.log('📋 Label text for customer delivery:', labelText2);

    // Los labels deben ser diferentes
    expect(labelText).not.toBe(labelText2);
    console.log('✅ Type switching works correctly');
  });
});
