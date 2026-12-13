import { test, expect } from '@playwright/test';

test.describe('Debug: Create Dispatch Flow', () => {
  
  test('Complete create dispatch flow with screenshots', async ({ page }) => {
    // 1. Navigate to app
    console.log('Step 1: Navigating to app...');
    await page.goto('https://sendaops-vfyf29.amplify.app');
    await page.waitForSelector('.brand', { timeout: 15000 });
    await page.screenshot({ path: 'e2e/debug/01-dashboard-loaded.png', fullPage: true });
    console.log('✅ Dashboard loaded');

    // 2. Click "New dispatch" button
    console.log('Step 2: Looking for "New dispatch" button...');
    const newDispatchButton = page.locator('text=New dispatch').or(page.locator('button:has-text("New dispatch")')).first();
    await newDispatchButton.waitFor({ timeout: 10000 });
    await page.screenshot({ path: 'e2e/debug/02-before-click-new-dispatch.png', fullPage: true });
    
    await newDispatchButton.click();
    console.log('✅ Clicked "New dispatch" button');
    
    // 3. Wait for modal to appear
    console.log('Step 3: Waiting for modal...');
    await page.waitForSelector('.create-modal', { timeout: 10000 });
    await page.waitForTimeout(1000); // Wait for animations
    await page.screenshot({ path: 'e2e/debug/03-modal-opened.png', fullPage: true });
    console.log('✅ Modal opened');

    // 4. Check form fields
    console.log('Step 4: Inspecting form fields...');
    
    // Get all input fields
    const typeSelect = page.locator('select#create-type');
    const recipientInput = page.locator('input#create-recipient');
    const referenceInput = page.locator('input#create-reference');
    const destinationSelect = page.locator('select#create-destination');
    
    // Log field states
    const typeValue = await typeSelect.inputValue();
    const recipientValue = await recipientInput.inputValue();
    const referenceValue = await referenceInput.inputValue();
    const destinationValue = await destinationSelect.inputValue();
    
    console.log('Current field values:');
    console.log('  Type:', typeValue);
    console.log('  Recipient:', recipientValue);
    console.log('  Reference:', referenceValue);
    console.log('  Destination:', destinationValue);

    // Check if fields are required
    const recipientRequired = await recipientInput.getAttribute('required');
    const referenceRequired = await referenceInput.getAttribute('required');
    
    console.log('Required attributes:');
    console.log('  Recipient required:', recipientRequired !== null);
    console.log('  Reference required:', referenceRequired !== null);

    await page.screenshot({ path: 'e2e/debug/04-empty-form.png', fullPage: true });

    // 5. Fill form with VALID data
    console.log('Step 5: Filling form with valid data...');
    
    // Change to customer delivery
    await typeSelect.selectOption('customer_delivery');
    await page.waitForTimeout(500);
    console.log('✅ Selected: customer_delivery');
    
    // Fill recipient (customer name)
    await recipientInput.fill('Farmacia Central San Salvador');
    await page.waitForTimeout(500);
    console.log('✅ Filled recipient: Farmacia Central San Salvador');
    
    // Fill reference (order reference)
    await referenceInput.fill('ORDER-TEST-12345');
    await page.waitForTimeout(500);
    console.log('✅ Filled reference: ORDER-TEST-12345');
    
    // Select destination
    await destinationSelect.selectOption('Santa Tecla');
    await page.waitForTimeout(500);
    console.log('✅ Selected destination: Santa Tecla');
    
    await page.screenshot({ path: 'e2e/debug/05-form-filled.png', fullPage: true });

    // 6. Check submit button state
    console.log('Step 6: Checking submit button...');
    const submitButton = page.locator('.create-modal button[type="submit"]');
    
    const isDisabled = await submitButton.isDisabled();
    const buttonText = await submitButton.textContent();
    
    console.log('Submit button state:');
    console.log('  Text:', buttonText);
    console.log('  Disabled:', isDisabled);
    
    await page.screenshot({ path: 'e2e/debug/06-before-submit.png', fullPage: true });

    // 7. Try to submit
    console.log('Step 7: Attempting to submit...');
    
    // Click submit button
    await submitButton.click();
    console.log('✅ Clicked submit button');
    
    // Wait for either success or error
    await page.waitForTimeout(3000);
    
    // Check if modal closed (success)
    const modalStillVisible = await page.locator('.create-modal').isVisible().catch(() => false);
    
    if (!modalStillVisible) {
      console.log('✅ SUCCESS: Modal closed, dispatch created');
      await page.screenshot({ path: 'e2e/debug/07-success-modal-closed.png', fullPage: true });
      
      // Wait for new dispatch to appear in table
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'e2e/debug/08-dispatch-in-table.png', fullPage: true });
      
      // Check if dispatch appears
      const dispatchVisible = await page.locator('text=Farmacia Central').isVisible();
      console.log('Dispatch visible in table:', dispatchVisible);
      
    } else {
      console.log('❌ FAILED: Modal still open, dispatch NOT created');
      await page.screenshot({ path: 'e2e/debug/07-failed-modal-still-open.png', fullPage: true });
      
      // Check for error messages
      const errorVisible = await page.locator('.error, .alert, [role="alert"]').isVisible().catch(() => false);
      if (errorVisible) {
        const errorText = await page.locator('.error, .alert, [role="alert"]').textContent();
        console.log('Error message:', errorText);
      }
      
      // Check console errors
      page.on('console', msg => {
        if (msg.type() === 'error') {
          console.log('Browser console error:', msg.text());
        }
      });
    }

    // 8. Check network requests
    console.log('Step 8: Checking network...');
    page.on('response', response => {
      if (response.url().includes('/api/shipments')) {
        console.log('API Response:', response.status(), response.url());
      }
    });

    // 9. Final screenshot
    await page.screenshot({ path: 'e2e/debug/09-final-state.png', fullPage: true });
    
    console.log('Test complete. Check e2e/debug/ folder for screenshots.');
  });

  test('Try with Branch Transfer type', async ({ page }) => {
    console.log('\n=== Testing with Branch Transfer ===\n');
    
    await page.goto('https://sendaops-vfyf29.amplify.app');
    await page.waitForSelector('.brand');
    
    // Click new dispatch
    await page.locator('text=New dispatch').first().click();
    await page.waitForSelector('.create-modal');
    await page.waitForTimeout(1000);
    
    await page.screenshot({ path: 'e2e/debug/branch-01-modal-opened.png', fullPage: true });
    
    // Select Branch Transfer
    await page.locator('select#create-type').selectOption('branch_transfer');
    await page.waitForTimeout(500);
    
    console.log('Selected: branch_transfer');
    await page.screenshot({ path: 'e2e/debug/branch-02-type-selected.png', fullPage: true });
    
    // Fill form
    await page.locator('input#create-recipient').fill('Sucursal Santa Ana Centro');
    await page.waitForTimeout(500);
    
    await page.locator('input#create-reference').fill('TR-BRANCH-001');
    await page.waitForTimeout(500);
    
    await page.locator('select#create-destination').selectOption('Santa Ana');
    await page.waitForTimeout(500);
    
    await page.screenshot({ path: 'e2e/debug/branch-03-form-filled.png', fullPage: true });
    
    // Submit
    await page.locator('.create-modal button[type="submit"]').click();
    console.log('Clicked submit');
    
    await page.waitForTimeout(3000);
    
    const modalStillVisible = await page.locator('.create-modal').isVisible().catch(() => false);
    
    if (!modalStillVisible) {
      console.log('✅ Branch transfer created successfully');
    } else {
      console.log('❌ Branch transfer creation failed');
    }
    
    await page.screenshot({ path: 'e2e/debug/branch-04-final.png', fullPage: true });
  });

  test('Check backend connectivity', async ({ page }) => {
    console.log('\n=== Testing Backend Connectivity ===\n');
    
    await page.goto('https://sendaops-vfyf29.amplify.app');
    await page.waitForSelector('.brand');
    
    // Check API connection indicator
    const apiPill = page.locator('.demo-pill');
    const apiText = await apiPill.textContent();
    console.log('API Status indicator:', apiText);
    
    await page.screenshot({ path: 'e2e/debug/backend-01-status.png', fullPage: true });
    
    // Try to fetch backend directly
    const response = await page.request.get('https://sendaops.3-145-211-61.sslip.io/api/health');
    console.log('Backend health check:', response.status());
    
    if (response.ok()) {
      const data = await response.json();
      console.log('Backend response:', data);
    }
  });
});
