import { test, expect } from '@playwright/test';

test('PRODUCCIÓN - Create dispatch DEBE FUNCIONAR SIN BUGS', async ({ page }) => {
  let postRequestMade = false;
  let responseStatus = 0;
  let createdShipmentId = '';
  
  // Interceptar requests
  page.on('request', req => {
    if (req.url().includes('/api/shipments') && req.method() === 'POST') {
      postRequestMade = true;
      console.log('✅ POST REQUEST ENVIADO');
      console.log('📤 URL:', req.url());
      console.log('📤 Body:', req.postData());
    }
  });

  page.on('response', async res => {
    if (res.url().includes('/api/shipments') && res.request().method() === 'POST') {
      responseStatus = res.status();
      console.log('📥 RESPONSE STATUS:', responseStatus);
      
      if (responseStatus === 201) {
        const body = await res.json();
        createdShipmentId = body.id;
        console.log('✅ SHIPMENT CREADO:', createdShipmentId);
      } else {
        const text = await res.text();
        console.log('🔴 ERROR RESPONSE:', text);
      }
    }
  });

  // Capturar errores de console
  page.on('console', msg => {
    const text = msg.text();
    if (msg.type() === 'error') {
      console.log('🔴 CONSOLE ERROR:', text);
    }
    if (text.includes('Creating shipment') || text.includes('validation') || text.includes('created successfully')) {
      console.log('💬 CONSOLE LOG:', text);
    }
  });

  // 1. Ir a la app
  console.log('\n🌐 Cargando app...');
  
  // Set cache-busting headers
  await page.route('**/*', route => {
    const headers = {
      ...route.request().headers(),
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
    };
    route.continue({ headers });
  });
  
  await page.goto('https://sendaops-vfyf29.amplify.app/?_=' + Date.now(), {
    waitUntil: 'networkidle',
  });
  await page.waitForTimeout(3000);
  
  // Check which bundle is loaded
  const bundleHash = await page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll('script[src*="main-"]'));
    return scripts.map(s => s.src).join(', ');
  });
  console.log('📦 Bundle cargado:', bundleHash || 'No encontrado');
  
  await page.screenshot({ 
    path: 'e2e/final-real/01-homepage.png',
    fullPage: true 
  });
  console.log('✅ Homepage cargada');

  // 2. Abrir modal
  console.log('\n📋 Abriendo modal...');
  const newBtn = page.locator('button').filter({ hasText: /new dispatch/i }).first();
  await newBtn.click();
  await page.waitForTimeout(1500);
  
  await page.screenshot({ 
    path: 'e2e/final-real/02-modal-abierto.png',
    fullPage: true 
  });
  console.log('✅ Modal abierto');

  // 3. Verificar que atributo 'required' NO existe
  console.log('\n🔍 Verificando atributo required...');
  const customerInput = page.locator('#create-recipient');
  const hasRequired = await customerInput.evaluate(el => el.hasAttribute('required'));
  console.log('Atributo required en customer input:', hasRequired);
  
  if (hasRequired) {
    console.log('🔴 ERROR: Atributo required TODAVÍA EXISTE');
    throw new Error('HTML5 validation not removed');
  } else {
    console.log('✅ Atributo required removido correctamente');
  }

  // 4. Cambiar a Customer delivery
  console.log('\n📝 Configurando formulario...');
  await page.locator('#create-type').selectOption('customer_delivery');
  await page.waitForTimeout(500);
  console.log('✅ Tipo: Customer delivery');

  // 5. Llenar campos CON PAUSA entre cada uno
  console.log('\n✍️ Llenando campos...');
  
  await customerInput.fill('Playwright Test Customer');
  await page.waitForTimeout(800); // Esperar que Angular actualice
  console.log('✅ Customer lleno');

  await page.locator('#create-reference').fill('PLAYWRIGHT-' + Date.now());
  await page.waitForTimeout(800);
  console.log('✅ Reference lleno');

  await page.locator('#create-destination').selectOption('San Salvador');
  await page.waitForTimeout(800);
  console.log('✅ Destination seleccionado');

  await page.screenshot({ 
    path: 'e2e/final-real/03-form-lleno.png',
    fullPage: true 
  });

  // 6. Verificar que los valores están en el DOM
  const customerValue = await customerInput.inputValue();
  const refValue = await page.locator('#create-reference').inputValue();
  const destValue = await page.locator('#create-destination').inputValue();
  
  console.log('\n📊 Valores en inputs:');
  console.log('  Customer:', customerValue);
  console.log('  Reference:', refValue);
  console.log('  Destination:', destValue);

  if (!customerValue || !refValue || !destValue) {
    console.log('🔴 ERROR: Campos vacíos después de llenar');
    throw new Error('Form fields are empty');
  }

  // 7. Submit
  console.log('\n📤 Haciendo submit...');
  const submitBtn = page.locator('button[type="submit"]').last();
  await submitBtn.click();
  console.log('✅ Submit clicked');

  // 8. Esperar respuesta
  await page.waitForTimeout(5000);

  await page.screenshot({ 
    path: 'e2e/final-real/04-despues-submit.png',
    fullPage: true 
  });

  // 9. Verificar resultado
  const modalGone = !(await page.locator('.create-modal').isVisible().catch(() => false));
  
  console.log('\n📊 RESULTADOS:');
  console.log('  POST request enviado:', postRequestMade);
  console.log('  Response status:', responseStatus);
  console.log('  Shipment ID:', createdShipmentId || 'NO CREATED');
  console.log('  Modal cerrado:', modalGone);

  // 10. Assertions
  if (!postRequestMade) {
    console.log('\n🔴 FALLO: NO SE ENVIÓ POST REQUEST');
    console.log('Esto significa que la validación bloqueó el submit');
    throw new Error('POST request was not sent - validation blocked submit');
  }

  if (responseStatus !== 201) {
    console.log('\n🔴 FALLO: Backend respondió con error');
    throw new Error(`Backend returned status ${responseStatus} instead of 201`);
  }

  if (!createdShipmentId) {
    console.log('\n🔴 FALLO: No se recibió shipment ID');
    throw new Error('No shipment ID received');
  }

  if (!modalGone) {
    console.log('\n🔴 FALLO: Modal NO se cerró');
    throw new Error('Modal did not close after successful creation');
  }

  console.log('\n✅✅✅ ÉXITO TOTAL - CREATE DISPATCH FUNCIONA 100%\n');
  
  expect(postRequestMade).toBe(true);
  expect(responseStatus).toBe(201);
  expect(createdShipmentId).toBeTruthy();
  expect(modalGone).toBe(true);

  await page.screenshot({ 
    path: 'e2e/final-real/05-SUCCESS.png',
    fullPage: true 
  });
});
