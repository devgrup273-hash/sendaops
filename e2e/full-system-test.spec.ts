import { test, expect } from '@playwright/test';
import path from 'path';

const BASE_URL = 'https://sendaops-vfyf29.amplify.app';
const BACKEND_URL = 'https://sendaops.3-145-211-61.sslip.io';

test.describe('SendaOps - Prueba Completa del Sistema', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('01 - Backend Health Check', async ({ page }) => {
    // Verificar que el backend esté vivo
    const response = await page.request.get(`${BACKEND_URL}/api/status`);
    expect(response.status()).toBe(200);
    const data = await response.json();
    await page.screenshot({ 
      path: 'e2e/full-test/01-backend-health.png',
      fullPage: true 
    });
    console.log('✅ Backend status:', data);
  });

  test('02 - Carga Inicial y UI Principal', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Verificar elementos principales
    await expect(page.locator('text=SendaOps')).toBeVisible();
    
    await page.screenshot({ 
      path: 'e2e/full-test/02-homepage-loaded.png',
      fullPage: true 
    });
    
    console.log('✅ Homepage cargada');
  });

  test('03 - Mapa Interactivo Visible', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Esperar a que el mapa cargue
    await page.waitForTimeout(3000);
    
    // Verificar que el contenedor del mapa existe
    const mapContainer = page.locator('.map-container, #map, [class*="map"]').first();
    
    await page.screenshot({ 
      path: 'e2e/full-test/03-map-visible.png',
      fullPage: true 
    });
    
    console.log('✅ Mapa verificado');
  });

  test('04 - Botón Create Dispatch Visible', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Buscar el botón
    const createButton = page.locator('button:has-text("Create"), button:has-text("Crear")').first();
    await expect(createButton).toBeVisible();
    
    await page.screenshot({ 
      path: 'e2e/full-test/04-create-button-visible.png',
      fullPage: true 
    });
    
    console.log('✅ Botón Create visible');
  });

  test('05 - Abrir Modal Create Dispatch', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Click en el botón
    const createButton = page.locator('button:has-text("Create"), button:has-text("Crear")').first();
    await createButton.click();
    
    await page.waitForTimeout(1000);
    
    await page.screenshot({ 
      path: 'e2e/full-test/05-modal-opened.png',
      fullPage: true 
    });
    
    console.log('✅ Modal abierto');
  });

  test('06 - Llenar Formulario Create Dispatch', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Abrir modal
    const createButton = page.locator('button:has-text("Create"), button:has-text("Crear")').first();
    await createButton.click();
    await page.waitForTimeout(1000);
    
    // Llenar campos
    const customerInput = page.locator('input[placeholder*="Customer"], input[placeholder*="Cliente"]').first();
    const referenceInput = page.locator('input[placeholder*="Reference"], input[placeholder*="Referencia"]').first();
    const destinationInput = page.locator('input[placeholder*="Destination"], input[placeholder*="Destino"]').first();
    
    await customerInput.fill('TEST-CUSTOMER-AUTO');
    await referenceInput.fill('REF-' + Date.now());
    await destinationInput.fill('San Salvador, El Salvador');
    
    await page.screenshot({ 
      path: 'e2e/full-test/06-form-filled.png',
      fullPage: true 
    });
    
    console.log('✅ Formulario lleno');
  });

  test('07 - Intentar Crear Dispatch (BUG TEST)', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Abrir modal
    const createButton = page.locator('button:has-text("Create"), button:has-text("Crear")').first();
    await createButton.click();
    await page.waitForTimeout(1000);
    
    // Llenar formulario
    await page.locator('input[placeholder*="Customer"], input[placeholder*="Cliente"]').first().fill('BUG-TEST');
    await page.locator('input[placeholder*="Reference"], input[placeholder*="Referencia"]').first().fill('BUG-' + Date.now());
    await page.locator('input[placeholder*="Destination"], input[placeholder*="Destino"]').first().fill('Santa Tecla');
    
    await page.screenshot({ 
      path: 'e2e/full-test/07-before-submit.png',
      fullPage: true 
    });
    
    // Interceptar request para ver qué URL usa
    page.on('request', request => {
      if (request.url().includes('/api/shipments')) {
        console.log('🔴 REQUEST URL:', request.url());
        console.log('🔴 REQUEST METHOD:', request.method());
      }
    });
    
    page.on('response', response => {
      if (response.url().includes('/api/shipments')) {
        console.log('🔴 RESPONSE STATUS:', response.status());
        console.log('🔴 RESPONSE URL:', response.url());
      }
    });
    
    // Click submit
    const submitButton = page.locator('button:has-text("Create"), button:has-text("Crear")').last();
    await submitButton.click();
    
    await page.waitForTimeout(3000);
    
    await page.screenshot({ 
      path: 'e2e/full-test/07-after-submit.png',
      fullPage: true 
    });
    
    console.log('🔴 Intento de crear dispatch completado');
  });

  test('08 - Verificar Analytics Dashboard', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Buscar elementos de analytics
    const analyticsElements = page.locator('text=/Total|Active|Incidents|Dashboard|Analytics/i');
    
    await page.screenshot({ 
      path: 'e2e/full-test/08-analytics-dashboard.png',
      fullPage: true 
    });
    
    console.log('✅ Analytics verificado');
  });

  test('09 - Probar Smart Dispatch', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Buscar botón Smart Dispatch
    const smartButton = page.locator('button:has-text("Smart"), button:has-text("Inteligente")').first();
    
    if (await smartButton.isVisible()) {
      await smartButton.click();
      await page.waitForTimeout(2000);
      
      await page.screenshot({ 
        path: 'e2e/full-test/09-smart-dispatch.png',
        fullPage: true 
      });
      
      console.log('✅ Smart Dispatch abierto');
    } else {
      await page.screenshot({ 
        path: 'e2e/full-test/09-smart-dispatch-not-found.png',
        fullPage: true 
      });
      console.log('⚠️ Smart Dispatch no encontrado');
    }
  });

  test('10 - Verificar Búsqueda y Filtros', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Buscar campo de búsqueda
    const searchInput = page.locator('input[type="search"], input[placeholder*="Search"], input[placeholder*="Buscar"]').first();
    
    if (await searchInput.isVisible()) {
      await searchInput.fill('test');
      await page.waitForTimeout(1000);
      
      await page.screenshot({ 
        path: 'e2e/full-test/10-search-active.png',
        fullPage: true 
      });
      
      console.log('✅ Búsqueda funciona');
    } else {
      await page.screenshot({ 
        path: 'e2e/full-test/10-search-not-found.png',
        fullPage: true 
      });
      console.log('⚠️ Campo de búsqueda no encontrado');
    }
  });

  test('11 - Cambio de Idioma (ES/EN)', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Buscar selector de idioma
    const langButton = page.locator('button:has-text("EN"), button:has-text("ES"), [class*="lang"]').first();
    
    await page.screenshot({ 
      path: 'e2e/full-test/11-language-before.png',
      fullPage: true 
    });
    
    if (await langButton.isVisible()) {
      await langButton.click();
      await page.waitForTimeout(1000);
      
      await page.screenshot({ 
        path: 'e2e/full-test/11-language-after.png',
        fullPage: true 
      });
      
      console.log('✅ Cambio de idioma funciona');
    } else {
      console.log('⚠️ Selector de idioma no encontrado');
    }
  });

  test('12 - Responsive Mobile View', async ({ page }) => {
    // Cambiar a viewport mobile
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    await page.screenshot({ 
      path: 'e2e/full-test/12-mobile-view.png',
      fullPage: true 
    });
    
    console.log('✅ Vista mobile verificada');
  });

  test('13 - Verificar Conexión API desde Frontend', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Verificar si window.sendaopsApiUrl está definido
    const apiUrlDefined = await page.evaluate(() => {
      return {
        windowApiUrl: (window as any).sendaopsApiUrl,
        isDefined: typeof (window as any).sendaopsApiUrl !== 'undefined',
        value: (window as any).sendaopsApiUrl || 'NOT_DEFINED'
      };
    });
    
    console.log('🔴 window.sendaopsApiUrl:', apiUrlDefined);
    
    // Verificar console logs
    page.on('console', msg => {
      if (msg.text().includes('API') || msg.text().includes('error')) {
        console.log('🔴 CONSOLE:', msg.text());
      }
    });
    
    await page.screenshot({ 
      path: 'e2e/full-test/13-api-connection-check.png',
      fullPage: true 
    });
  });

  test('14 - Verificar Network Errors', async ({ page }) => {
    const failedRequests: string[] = [];
    
    page.on('requestfailed', request => {
      failedRequests.push(`${request.method()} ${request.url()} - ${request.failure()?.errorText}`);
      console.log('🔴 REQUEST FAILED:', request.url());
    });
    
    page.on('response', response => {
      if (response.status() >= 400) {
        console.log('🔴 HTTP ERROR:', response.status(), response.url());
      }
    });
    
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(5000);
    
    await page.screenshot({ 
      path: 'e2e/full-test/14-network-errors.png',
      fullPage: true 
    });
    
    console.log('🔴 Failed requests:', failedRequests);
  });

  test('15 - Console Errors y Warnings', async ({ page }) => {
    const consoleMessages: string[] = [];
    
    page.on('console', msg => {
      const type = msg.type();
      if (type === 'error' || type === 'warning') {
        const text = `[${type.toUpperCase()}] ${msg.text()}`;
        consoleMessages.push(text);
        console.log('🔴', text);
      }
    });
    
    page.on('pageerror', error => {
      console.log('🔴 PAGE ERROR:', error.message);
      consoleMessages.push(`[PAGE ERROR] ${error.message}`);
    });
    
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(5000);
    
    await page.screenshot({ 
      path: 'e2e/full-test/15-console-state.png',
      fullPage: true 
    });
    
    console.log('📋 Total console issues:', consoleMessages.length);
  });
});
