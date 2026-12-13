# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: test-create-dispatch-working.spec.ts >> SendaOps - Verificación Post-Fix CORS >> 01 - Crear dispatch end-to-end
- Location: e2e/test-create-dispatch-working.spec.ts:7:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.fill: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('input[placeholder*="customer" i], input[placeholder*="cliente" i]').first()

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - complementary [ref=e4]:
      - generic [ref=e5]: SendaOps
      - generic [ref=e12]:
        - generic [ref=e13]: M
        - generic [ref=e14]:
          - strong [ref=e15]: Green Market
          - generic [ref=e16]: Isolated Workspace
        - generic [ref=e17]: ⌄
      - generic [ref=e18]: OPERATIONS
      - button "◫ Overview" [ref=e19] [cursor=pointer]:
        - generic [ref=e20]: ◫
        - text: Overview
      - button "↗ Dispatches 0" [ref=e21] [cursor=pointer]:
        - generic [ref=e22]: ↗
        - text: Dispatches
        - generic [ref=e23]: "0"
      - button "⇄ Corridors & Hubs" [ref=e24] [cursor=pointer]:
        - generic [ref=e25]: ⇄
        - text: Corridors & Hubs
      - generic [ref=e26]:
        - generic [ref=e27]:
          - generic [ref=e28]: i
          - strong [ref=e29]: FastAPI offline
          - paragraph [ref=e30]: Start the FastAPI backend to run live dispatch & Bedrock AI flows.
        - generic [ref=e31]:
          - generic [ref=e32]: SO
          - generic [ref=e33]:
            - strong [ref=e34]: Dispatch Ops
            - generic [ref=e35]: ws-dedfcba7-ea3
          - generic [ref=e36]: ···
    - main [ref=e37]:
      - generic [ref=e38]:
        - generic [ref=e39]:
          - text: Operations /
          - strong [ref=e40]: Overview
        - generic [ref=e41]:
          - button "Switch language" [ref=e42] [cursor=pointer]: ES
          - button "Reset Demo" [ref=e43] [cursor=pointer]
          - generic [ref=e44]: API OFFLINE
          - generic [ref=e46]: SO
      - generic [ref=e47]:
        - generic [ref=e48]:
          - generic [ref=e49]:
            - generic [ref=e50]: DISTRIBUTION CONTROL
            - heading "Dispatches in motion." [level=1] [ref=e51]
            - paragraph [ref=e52]: Coordinate deliveries and branch transfers with AI route triage and QR confirmation.
          - button "＋ New dispatch" [ref=e53] [cursor=pointer]:
            - generic [ref=e54]: ＋
            - text: New dispatch
        - region "Distribution summary" [ref=e55]:
          - article [ref=e56]:
            - generic [ref=e57]:
              - generic [ref=e58]: In motion
              - generic [ref=e59]: ↗
            - generic [ref=e60]: 0 dispatches
            - generic [ref=e61]: Active deliveries and transfers
          - article [ref=e63]:
            - generic [ref=e64]:
              - generic [ref=e65]: With incidents
              - generic [ref=e66]: "!"
            - generic [ref=e67]: 0 dispatches
            - generic [ref=e68]: Needs route triage
          - article [ref=e70]:
            - generic [ref=e71]:
              - generic [ref=e72]: Tracked today
              - generic [ref=e73]: ⌖
            - generic [ref=e74]: 0 dispatches
            - generic [ref=e75]: FastAPI + Bedrock Ops Copilot
        - generic [ref=e78]:
          - generic [ref=e79]:
            - heading "Mapa de Envíos en Tiempo Real" [level=3] [ref=e80]
            - button "Cargando..." [disabled] [ref=e81]
          - generic [ref=e86]:
            - generic:
              - generic:
                - img:
                  - generic:
                    - generic [ref=e87] [cursor=pointer]
                    - generic [ref=e88] [cursor=pointer]
                    - generic [ref=e89] [cursor=pointer]
                    - generic [ref=e90] [cursor=pointer]
              - generic:
                - button [ref=e91] [cursor=pointer]
                - button [ref=e93] [cursor=pointer]
                - button [ref=e95] [cursor=pointer]
                - button [ref=e97] [cursor=pointer]
                - button [ref=e99] [cursor=pointer]
                - button [ref=e101] [cursor=pointer]
                - button [ref=e103] [cursor=pointer]
                - button [ref=e105] [cursor=pointer]
                - button "Santa Tecla" [ref=e107] [cursor=pointer]
                - button "San Salvador" [ref=e109] [cursor=pointer]
                - button "Antiguo Cuscatlán" [ref=e111] [cursor=pointer]
                - button "Soyapango" [ref=e113] [cursor=pointer]
                - button "Santa Ana" [ref=e115] [cursor=pointer]
                - button "San Miguel" [ref=e117] [cursor=pointer]
            - generic:
              - generic [ref=e119]:
                - button "Zoom in" [ref=e120] [cursor=pointer]: +
                - button "Zoom out" [ref=e121] [cursor=pointer]: −
              - generic [ref=e122]:
                - link "Leaflet" [ref=e123] [cursor=pointer]:
                  - /url: https://leafletjs.com/
                - text: "| © OpenStreetMap contributors"
          - paragraph [ref=e129]: No hay envíos en tránsito en este momento
        - generic [ref=e131]:
          - generic [ref=e132]:
            - heading "Panel de Análisis" [level=3] [ref=e133]
            - generic [ref=e134]: En vivo
          - generic [ref=e135]:
            - generic [ref=e137]:
              - generic [ref=e138]: Distribución por Estado
              - generic [ref=e139]: 0 total
            - generic [ref=e140]:
              - generic [ref=e141]:
                - generic [ref=e142]: Tipo de Movimiento
                - generic [ref=e143]: 0 activos
              - generic [ref=e148]:
                - generic [ref=e149]: "Entregas: 0"
                - generic [ref=e152]: "Traslados: 0"
            - generic [ref=e156]:
              - generic [ref=e157]: Actividad Reciente
              - generic [ref=e158]: Últimas 5
            - generic [ref=e159]:
              - generic [ref=e160]: Métricas de Rendimiento
              - generic [ref=e162]:
                - generic [ref=e163]:
                  - generic [ref=e164]: 100%
                  - generic [ref=e165]: Entregas a tiempo
                - generic [ref=e166]:
                  - generic [ref=e167]: 0%
                  - generic [ref=e168]: Tasa de incidentes
                - generic [ref=e169]:
                  - generic [ref=e170]: 0%
                  - generic [ref=e171]: En movimiento
                - generic [ref=e172]:
                  - generic [ref=e173]: 0%
                  - generic [ref=e174]: Tasa de finalización
        - generic [ref=e176]:
          - generic [ref=e178]:
            - generic [ref=e179]: 🤖 IA PREDICTIVA
            - heading "Análisis Inteligente de Entregas" [level=3] [ref=e180]
            - paragraph [ref=e181]: Predicción de retrasos y optimización de rutas con AWS Bedrock
          - generic [ref=e182]:
            - generic [ref=e183]: 📊
            - paragraph [ref=e184]: Selecciona un envío para ver predicciones y análisis inteligente
        - region "Smart Dispatch from plain text" [ref=e185]:
          - generic [ref=e186]:
            - generic [ref=e187]:
              - generic [ref=e188]: AMAZON BEDROCK AI DISPATCHER
              - heading "Smart Dispatch from plain text" [level=2] [ref=e189]
              - paragraph [ref=e190]: Paste an order or transfer request — AI checks hub corridors and creates the dispatch.
            - generic [ref=e191]:
              - button "⚡ Urgent pharmacy" [ref=e192] [cursor=pointer]
              - button "⚡ Branch transfer" [ref=e193] [cursor=pointer]
          - generic [ref=e194]:
            - generic [ref=e195]: Smart Dispatch from plain text
            - textbox "Smart Dispatch from plain text" [ref=e196]:
              - /placeholder: e.g. Urgent transfer to San Miguel for East Branch ref TR-4100
            - button "Run AI Dispatch" [ref=e197] [cursor=pointer]
        - generic [ref=e199]:
          - generic [ref=e200]:
            - generic [ref=e201]:
              - generic [ref=e202]: DISTRIBUTION VISIBILITY
              - heading "Recent dispatches" [level=2] [ref=e203]
            - button "View all →" [ref=e204] [cursor=pointer]
          - generic [ref=e205]:
            - generic [ref=e206]:
              - group "Filter by type" [ref=e207]:
                - button "All" [pressed] [ref=e208] [cursor=pointer]
                - button "Customer deliveries" [ref=e209] [cursor=pointer]
                - button "Branch transfers" [ref=e210] [cursor=pointer]
              - group "Filter by status" [ref=e211]:
                - button "All statuses" [pressed] [ref=e212] [cursor=pointer]
                - button "In Transit" [ref=e213] [cursor=pointer]
                - button "Out for Delivery" [ref=e214] [cursor=pointer]
                - button "Incident" [ref=e215] [cursor=pointer]
            - search [ref=e216]:
              - generic [ref=e217]:
                - generic [ref=e218]: ⌕
                - searchbox "Search dispatch" [ref=e219]
          - table [ref=e221]:
            - rowgroup [ref=e222]:
              - row [ref=e223]:
                - columnheader "RECIPIENT / REFERENCE" [ref=e224]
                - columnheader "DESTINATION" [ref=e225]
                - columnheader "STATUS" [ref=e226]
                - columnheader "UPDATED" [ref=e227]
                - columnheader [ref=e228]
            - rowgroup [ref=e229]:
              - row [ref=e230] [cursor=pointer]:
                - cell "Connect FastAPI to load workspace demo dispatches." [ref=e231]
          - generic [ref=e232]:
            - generic [ref=e233]: Showing 0 / 0
            - generic [ref=e234]: Honest demo · No simulated live GPS
        - generic [ref=e236]:
          - generic [ref=e237]: © 2026 SendaOps · Distribution Control
          - generic [ref=e238]:
            - button "Architecture & Cost" [ref=e239] [cursor=pointer]
            - generic [ref=e240]: ·
            - button "Privacy" [ref=e241] [cursor=pointer]
  - dialog "Create a dispatch" [ref=e243]:
    - generic [ref=e244]:
      - generic [ref=e245]:
        - generic [ref=e246]: NEW RECORD
        - heading "Create a dispatch" [level=2] [ref=e247]
      - button "Close" [ref=e248] [cursor=pointer]: ×
    - paragraph [ref=e249]: Create a synthetic record to test tracking, AI triage, and QR confirmation.
    - generic [ref=e250]:
      - generic [ref=e251]: Dispatch type
      - combobox "Dispatch type" [active] [ref=e252]:
        - option "Customer delivery" [selected]
        - option "Branch transfer"
      - generic [ref=e253]: Customer name
      - textbox "Customer name" [required] [ref=e254]:
        - /placeholder: e.g. Las Palmas Store
      - generic [ref=e255]: Order reference
      - textbox "Order reference" [required] [ref=e256]:
        - /placeholder: e.g. Order LP-120
      - generic [ref=e257]: Delivery zone
      - combobox "Delivery zone" [ref=e258]:
        - option "San Salvador" [selected]
        - option "Santa Tecla"
        - option "Antiguo Cuscatlán"
        - option "Soyapango"
        - option "Santa Ana"
        - option "San Miguel"
      - generic [ref=e259]:
        - generic [ref=e260]: i
        - paragraph [ref=e261]: Use synthetic data only. This prototype runs in an isolated demo workspace.
      - generic [ref=e262]:
        - button "Cancel" [ref=e263] [cursor=pointer]
        - button "Create dispatch →" [ref=e264] [cursor=pointer]:
          - text: Create dispatch
          - generic [ref=e265]: →
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | const BASE_URL = 'https://sendaops-vfyf29.amplify.app';
  4   | 
  5   | test.describe('SendaOps - Verificación Post-Fix CORS', () => {
  6   |   
  7   |   test('01 - Crear dispatch end-to-end', async ({ page }) => {
  8   |     // Capturar logs de console
  9   |     page.on('console', msg => {
  10  |       if (msg.type() === 'error') {
  11  |         console.log('🔴 CONSOLE ERROR:', msg.text());
  12  |       }
  13  |     });
  14  | 
  15  |     // Capturar requests API
  16  |     page.on('request', request => {
  17  |       if (request.url().includes('/api/shipments')) {
  18  |         console.log('📤 REQUEST:', request.method(), request.url());
  19  |       }
  20  |     });
  21  | 
  22  |     page.on('response', async response => {
  23  |       if (response.url().includes('/api/shipments')) {
  24  |         console.log('📥 RESPONSE:', response.status(), response.url());
  25  |         const headers = response.headers();
  26  |         console.log('📥 CORS:', headers['access-control-allow-origin']);
  27  |         
  28  |         if (response.status() === 201) {
  29  |           const body = await response.json();
  30  |           console.log('✅ DISPATCH CREADO:', JSON.stringify(body, null, 2));
  31  |         }
  32  |       }
  33  |     });
  34  | 
  35  |     // Ir a la app
  36  |     await page.goto(BASE_URL);
  37  |     await page.waitForLoadState('networkidle');
  38  |     await page.waitForTimeout(3000);
  39  | 
  40  |     await page.screenshot({ 
  41  |       path: 'e2e/working/01-homepage.png',
  42  |       fullPage: true 
  43  |     });
  44  |     console.log('✅ Homepage cargada');
  45  | 
  46  |     // Click en botón "New dispatch" (button-primary)
  47  |     const createBtn = page.locator('button.button-primary:has-text("New dispatch"), button.button-primary:has-text("Nuevo")').first();
  48  |     
  49  |     if (!await createBtn.isVisible()) {
  50  |       console.log('🔴 Botón "New dispatch" no visible');
  51  |       return;
  52  |     }
  53  | 
  54  |     await createBtn.click();
  55  |     await page.waitForTimeout(1500);
  56  | 
  57  |     await page.screenshot({ 
  58  |       path: 'e2e/working/02-modal-opened.png',
  59  |       fullPage: true 
  60  |     });
  61  |     console.log('✅ Modal abierto');
  62  | 
  63  |     // Buscar campos del formulario create
  64  |     const customerInput = page.locator('#create-customer, input[name="customer"]').first();
  65  |     const referenceInput = page.locator('#create-reference, input[name="reference"]').first();
  66  |     const destinationSelect = page.locator('#create-destination, select[name="destination"]').first();
  67  | 
  68  |     // Si no encuentra por ID/name, buscar por placeholder
  69  |     const customerField = await customerInput.isVisible({ timeout: 1000 }).catch(() => false)
  70  |       ? customerInput
  71  |       : page.locator('input[placeholder*="customer" i], input[placeholder*="cliente" i]').first();
  72  | 
  73  |     const referenceField = await referenceInput.isVisible({ timeout: 1000 }).catch(() => false)
  74  |       ? referenceInput
  75  |       : page.locator('input[placeholder*="reference" i], input[placeholder*="referencia" i]').first();
  76  | 
  77  |     const destinationField = await destinationSelect.isVisible({ timeout: 1000 }).catch(() => false)
  78  |       ? destinationSelect
  79  |       : page.locator('select, input[placeholder*="destination" i], input[placeholder*="destino" i]').first();
  80  | 
  81  |     // Llenar formulario
  82  |     console.log('📝 Llenando formulario...');
  83  |     
> 84  |     await customerField.fill('Automated Test Customer');
      |                         ^ Error: locator.fill: Test timeout of 30000ms exceeded.
  85  |     await page.waitForTimeout(500);
  86  |     
  87  |     await referenceField.fill('AUTO-' + Date.now());
  88  |     await page.waitForTimeout(500);
  89  |     
  90  |     // Si es select, elegir opción. Si es input, llenar
  91  |     const tagName = await destinationField.evaluate(el => el.tagName.toLowerCase());
  92  |     if (tagName === 'select') {
  93  |       await destinationField.selectOption('San Salvador');
  94  |     } else {
  95  |       await destinationField.fill('San Salvador');
  96  |     }
  97  |     await page.waitForTimeout(500);
  98  | 
  99  |     await page.screenshot({ 
  100 |       path: 'e2e/working/03-form-filled.png',
  101 |       fullPage: true 
  102 |     });
  103 |     console.log('✅ Formulario lleno');
  104 | 
  105 |     // Submit
  106 |     const submitBtn = page.locator('form button[type="submit"]').first();
  107 |     await submitBtn.click();
  108 |     console.log('📤 Submit clicked');
  109 | 
  110 |     // Esperar respuesta
  111 |     await page.waitForTimeout(4000);
  112 | 
  113 |     await page.screenshot({ 
  114 |       path: 'e2e/working/04-after-submit.png',
  115 |       fullPage: true 
  116 |     });
  117 | 
  118 |     // Verificar si modal se cerró
  119 |     const modalGone = !await page.locator('.create-modal, .modal-backdrop').isVisible().catch(() => true);
  120 |     
  121 |     if (modalGone) {
  122 |       console.log('✅✅✅ ÉXITO - Modal cerrado, dispatch creado');
  123 |       await page.screenshot({ 
  124 |         path: 'e2e/working/05-SUCCESS.png',
  125 |         fullPage: true 
  126 |       });
  127 |     } else {
  128 |       console.log('🔴 Modal aún visible - revisar por qué no se creó');
  129 |       
  130 |       // Buscar mensajes de error en el DOM
  131 |       const errorMsg = await page.locator('.error, .alert, [class*="error"]').first().textContent().catch(() => '');
  132 |       if (errorMsg) {
  133 |         console.log('🔴 Error message:', errorMsg);
  134 |       }
  135 |     }
  136 |   });
  137 | 
  138 |   test('02 - Verificar API connectivity', async ({ page }) => {
  139 |     let successCount = 0;
  140 |     let failCount = 0;
  141 | 
  142 |     page.on('response', response => {
  143 |       if (response.url().includes('sendaops') && response.url().includes('/api/')) {
  144 |         if (response.status() >= 200 && response.status() < 400) {
  145 |           successCount++;
  146 |           console.log('✅ API OK:', response.status(), response.url());
  147 |         } else {
  148 |           failCount++;
  149 |           console.log('🔴 API FAIL:', response.status(), response.url());
  150 |         }
  151 |       }
  152 |     });
  153 | 
  154 |     await page.goto(BASE_URL);
  155 |     await page.waitForLoadState('networkidle');
  156 |     await page.waitForTimeout(5000);
  157 | 
  158 |     await page.screenshot({ 
  159 |       path: 'e2e/working/api-connectivity.png',
  160 |       fullPage: true 
  161 |     });
  162 | 
  163 |     console.log(`\n📊 API Summary: ${successCount} success, ${failCount} failed\n`);
  164 |     
  165 |     expect(failCount).toBe(0);
  166 |     expect(successCount).toBeGreaterThan(0);
  167 |   });
  168 | });
  169 | 
```