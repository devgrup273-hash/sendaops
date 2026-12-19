import { test } from '@playwright/test';

/**
 * 🎥 DEMO VIDEO GENERATOR FOR AWS AMPLIFY IDEAS COMPETITION
 * 
 * Este test genera un video completo del demo de SendaOps
 * siguiendo el script exacto para el hackathon.
 * 
 * Para ejecutar CON VIDEO:
 * pnpm exec playwright test demo-video.spec.ts --headed --video=on
 * 
 * El video se guardará en: test-results/
 */

test.describe('🎥 SendaOps Demo Video', () => {
  
  // Aumentar timeout para el test completo (3 minutos)
  test.setTimeout(180000);
  
  test('Generate complete demo video for competition', async ({ page }) => {
    
    // ============================================================
    // 🎬 SECCIÓN 1: INTRO (0:00 - 0:15)
    // ============================================================
    console.log('🎬 Section 1: INTRO');
    
    // Navegar a la app
    await page.goto('https://sendaops.amplify.app/');
    
    // Esperar a que cargue completamente
    await page.waitForSelector('.brand', { timeout: 15000 });
    
    // Pausa para mostrar homepage (3 segundos)
    await page.waitForTimeout(3000);
    
    // ============================================================
    // 🗺️ SECCIÓN 2: MAPA INTERACTIVO (0:15 - 0:45)
    // ============================================================
    console.log('🗺️ Section 2: INTERACTIVE MAP');
    
    // Scroll al mapa
    await page.locator('.map-wrapper').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    
    // Esperar a que el mapa cargue (marcadores Leaflet)
    await page.waitForSelector('.leaflet-marker-icon', { timeout: 10000 });
    await page.waitForTimeout(1000);
    
    // Hover sobre primer marcador (verde - In Transit)
    const markers = page.locator('.leaflet-marker-icon');
    const firstMarker = markers.first();
    await firstMarker.hover();
    await page.waitForTimeout(2000); // Pausa para ver tooltip
    
    // Hover sobre segundo marcador (rojo - Delivered)
    const secondMarker = markers.nth(1);
    await secondMarker.hover();
    await page.waitForTimeout(2000);
    
    // Click toggle Heatmap ON
    const heatmapButton = page.locator('button.filter-chip.heatmap-btn, button:has-text("Heat")');
    await heatmapButton.click();
    await page.waitForTimeout(3000); // Ver heatmap rojo
    
    // Click toggle Heatmap OFF
    await heatmapButton.click();
    await page.waitForTimeout(2000); // Ver que desaparece
    
    // Zoom in en el mapa (simular)
    const mapContainer = page.locator('.leaflet-container');
    await mapContainer.click({ position: { x: 300, y: 200 } });
    await page.waitForTimeout(1000);
    
    // ============================================================
    // 📊 SECCIÓN 3: ANALYTICS (0:45 - 1:15)
    // ============================================================
    console.log('📊 Section 3: ANALYTICS DASHBOARD');
    
    // Scroll a Analytics
    await page.locator('app-analytics-dashboard, .analytics-section').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    
    // Apuntar a cada gráfica con movimiento de mouse
    // Gráfica 1: Status Distribution (donut)
    const chart1 = page.locator('canvas').first();
    await chart1.hover();
    await page.waitForTimeout(2000);
    
    // Gráfica 2: Movement Types (bar)
    const chart2 = page.locator('canvas').nth(1);
    await chart2.hover();
    await page.waitForTimeout(2000);
    
    // Gráfica 3: Average Delivery Times (horizontal bar)
    const chart3 = page.locator('canvas').nth(2);
    await chart3.hover();
    await page.waitForTimeout(2000);
    
    // Gráfica 4: Weekly Trends (line)
    const chart4 = page.locator('canvas').nth(3);
    await chart4.hover();
    await page.waitForTimeout(2000);
    
    // Hover para mostrar tooltip en una barra
    await chart2.click({ position: { x: 100, y: 100 } });
    await page.waitForTimeout(1500);
    
    // ============================================================
    // 🤖 SECCIÓN 4: AI DISPATCHER (1:15 - 1:55)
    // ============================================================
    console.log('🤖 Section 4: AI DISPATCHER');
    
    // Scroll a Smart Dispatch section
    await page.locator('text=Smart Dispatch from plain text').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    
    // Localizar el textarea de AI input
    const aiInput = page.locator('textarea[placeholder*="natural language"], textarea[placeholder*="lenguaje natural"]');
    
    // Click en el textarea
    await aiInput.click();
    await page.waitForTimeout(1000);
    
    // Escribir el prompt DESPACIO (efecto typing)
    const promptText = 'Urgent delivery to Santa Ana for Central Pharmacy order PH-991';
    await aiInput.fill(''); // Limpiar primero
    await page.waitForTimeout(500);
    
    // Escribir letra por letra para efecto visual
    for (const char of promptText) {
      await aiInput.type(char, { delay: 80 });
    }
    await page.waitForTimeout(2000); // Pausa para ver el texto completo
    
    // Click en "Run AI Dispatch" button
    const runButton = page.locator('button:has-text("Run AI"), button:has-text("Ejecutar")').first();
    await runButton.click();
    
    // Esperar respuesta de Bedrock (máx 15 segundos)
    await page.waitForTimeout(3000); // Mínimo para ver loading
    
    // Esperar a que aparezca la respuesta
    try {
      await page.waitForSelector('.ai-response, .response-text, pre', { timeout: 15000 });
      await page.waitForTimeout(3000); // Pausa para leer respuesta
    } catch (e) {
      console.warn('⚠️ AI response took longer than expected');
      await page.waitForTimeout(5000); // Esperar más si es necesario
    }
    
    // Scroll suave para ver el nuevo dispatch creado (si aparece en lista)
    await page.evaluate(() => window.scrollBy(0, 200));
    await page.waitForTimeout(2000);
    
    // ============================================================
    // 🔮 SECCIÓN 5: PREDICTIVE AI (1:55 - 2:30)
    // ============================================================
    console.log('🔮 Section 5: PREDICTIVE AI');
    
    // Scroll a Predictive AI panel
    await page.locator('text=IA PREDICTIVA, text=PREDICTIVE').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    
    // Click en botón de análisis urgente
    const predictiveButton = page.locator('button:has-text("Urgent shipment"), button:has-text("🚨")').first();
    await predictiveButton.click();
    
    // Esperar respuesta de Bedrock
    await page.waitForTimeout(3000); // Mínimo para ver loading
    
    try {
      await page.waitForSelector('.predictive-response, .analysis-result, pre', { timeout: 15000 });
      await page.waitForTimeout(4000); // Pausa para leer análisis completo
    } catch (e) {
      console.warn('⚠️ Predictive AI response took longer than expected');
      await page.waitForTimeout(5000);
    }
    
    // ============================================================
    // 🏁 SECCIÓN 6: CIERRE (2:30 - 2:45)
    // ============================================================
    console.log('🏁 Section 6: CLOSING');
    
    // Scroll de vuelta arriba para mostrar URL
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(2000);
    
    // Hover sobre logo/brand para destacar
    await page.locator('.brand').hover();
    await page.waitForTimeout(3000); // Pausa final mostrando homepage + URL
    
    console.log('✅ Demo video recording complete!');
    console.log('📹 Video saved in: test-results/');
  });
  
});
