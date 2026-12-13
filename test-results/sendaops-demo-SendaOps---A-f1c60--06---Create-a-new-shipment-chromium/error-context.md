# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sendaops-demo.spec.ts >> SendaOps - AWS Bedrock Hackathon Demo >> 06 - Create a new shipment
- Location: e2e/sendaops-demo.spec.ts:77:3

# Error details

```
Error: locator.click: Error: strict mode violation: locator('button[type="submit"]') resolved to 2 elements:
    1) <button type="submit" class="button button-primary"> Run AI Dispatch </button> aka getByRole('button', { name: 'Run AI Dispatch' })
    2) <button type="submit" class="button button-primary">…</button> aka getByRole('button', { name: 'Create dispatch →' })

Call log:
  - waiting for locator('button[type="submit"]')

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
            - generic [ref=e35]: ws-22820907-111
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
              - generic [ref=e87]:
                - button "Zoom in" [ref=e88] [cursor=pointer]: +
                - button "Zoom out" [ref=e89] [cursor=pointer]: −
              - generic [ref=e90]:
                - link "Leaflet" [ref=e91] [cursor=pointer]:
                  - /url: https://leafletjs.com/
                - text: "| © OpenStreetMap contributors"
          - paragraph [ref=e97]: No hay envíos en tránsito en este momento
        - generic [ref=e99]:
          - generic [ref=e100]:
            - heading "Panel de Análisis" [level=3] [ref=e101]
            - generic [ref=e102]: En vivo
          - generic [ref=e103]:
            - generic [ref=e105]:
              - generic [ref=e106]: Distribución por Estado
              - generic [ref=e107]: 0 total
            - generic [ref=e108]:
              - generic [ref=e109]:
                - generic [ref=e110]: Tipo de Movimiento
                - generic [ref=e111]: 0 activos
              - generic [ref=e116]:
                - generic [ref=e117]: "Entregas: 0"
                - generic [ref=e120]: "Traslados: 0"
            - generic [ref=e124]:
              - generic [ref=e125]: Actividad Reciente
              - generic [ref=e126]: Últimas 5
            - generic [ref=e127]:
              - generic [ref=e128]: Métricas de Rendimiento
              - generic [ref=e130]:
                - generic [ref=e131]:
                  - generic [ref=e132]: 100%
                  - generic [ref=e133]: Entregas a tiempo
                - generic [ref=e134]:
                  - generic [ref=e135]: 0%
                  - generic [ref=e136]: Tasa de incidentes
                - generic [ref=e137]:
                  - generic [ref=e138]: 0%
                  - generic [ref=e139]: En movimiento
                - generic [ref=e140]:
                  - generic [ref=e141]: 0%
                  - generic [ref=e142]: Tasa de finalización
        - generic [ref=e144]:
          - generic [ref=e146]:
            - generic [ref=e147]: 🤖 IA PREDICTIVA
            - heading "Análisis Inteligente de Entregas" [level=3] [ref=e148]
            - paragraph [ref=e149]: Predicción de retrasos y optimización de rutas con AWS Bedrock
          - generic [ref=e150]:
            - generic [ref=e151]: 📊
            - paragraph [ref=e152]: Selecciona un envío para ver predicciones y análisis inteligente
        - region "Smart Dispatch from plain text" [ref=e153]:
          - generic [ref=e154]:
            - generic [ref=e155]:
              - generic [ref=e156]: AMAZON BEDROCK AI DISPATCHER
              - heading "Smart Dispatch from plain text" [level=2] [ref=e157]
              - paragraph [ref=e158]: Paste an order or transfer request — AI checks hub corridors and creates the dispatch.
            - generic [ref=e159]:
              - button "⚡ Urgent pharmacy" [ref=e160] [cursor=pointer]
              - button "⚡ Branch transfer" [ref=e161] [cursor=pointer]
          - generic [ref=e162]:
            - generic [ref=e163]: Smart Dispatch from plain text
            - textbox "Smart Dispatch from plain text" [ref=e164]:
              - /placeholder: e.g. Urgent transfer to San Miguel for East Branch ref TR-4100
            - button "Run AI Dispatch" [ref=e165] [cursor=pointer]
        - generic [ref=e167]:
          - generic [ref=e168]:
            - generic [ref=e169]:
              - generic [ref=e170]: DISTRIBUTION VISIBILITY
              - heading "Recent dispatches" [level=2] [ref=e171]
            - button "View all →" [ref=e172] [cursor=pointer]
          - generic [ref=e173]:
            - generic [ref=e174]:
              - group "Filter by type" [ref=e175]:
                - button "All" [pressed] [ref=e176] [cursor=pointer]
                - button "Customer deliveries" [ref=e177] [cursor=pointer]
                - button "Branch transfers" [ref=e178] [cursor=pointer]
              - group "Filter by status" [ref=e179]:
                - button "All statuses" [pressed] [ref=e180] [cursor=pointer]
                - button "In Transit" [ref=e181] [cursor=pointer]
                - button "Out for Delivery" [ref=e182] [cursor=pointer]
                - button "Incident" [ref=e183] [cursor=pointer]
            - search [ref=e184]:
              - generic [ref=e185]:
                - generic [ref=e186]: ⌕
                - searchbox "Search dispatch" [ref=e187]
          - table [ref=e189]:
            - rowgroup [ref=e190]:
              - row [ref=e191]:
                - columnheader "RECIPIENT / REFERENCE" [ref=e192]
                - columnheader "DESTINATION" [ref=e193]
                - columnheader "STATUS" [ref=e194]
                - columnheader "UPDATED" [ref=e195]
                - columnheader [ref=e196]
            - rowgroup [ref=e197]:
              - row [ref=e198] [cursor=pointer]:
                - cell "Connect FastAPI to load workspace demo dispatches." [ref=e199]
          - generic [ref=e200]:
            - generic [ref=e201]: Showing 0 / 0
            - generic [ref=e202]: Honest demo · No simulated live GPS
        - generic [ref=e204]:
          - generic [ref=e205]: © 2026 SendaOps · Distribution Control
          - generic [ref=e206]:
            - button "Architecture & Cost" [ref=e207] [cursor=pointer]
            - generic [ref=e208]: ·
            - button "Privacy" [ref=e209] [cursor=pointer]
  - dialog "Create a dispatch" [ref=e211]:
    - generic [ref=e212]:
      - generic [ref=e213]:
        - generic [ref=e214]: NEW RECORD
        - heading "Create a dispatch" [level=2] [ref=e215]
      - button "Close" [ref=e216] [cursor=pointer]: ×
    - paragraph [ref=e217]: Create a synthetic record to test tracking, AI triage, and QR confirmation.
    - generic [ref=e218]:
      - generic [ref=e219]: Dispatch type
      - combobox "Dispatch type" [ref=e220]:
        - option "Customer delivery"
        - option "Branch transfer" [selected]
      - generic [ref=e221]: Receiving branch
      - textbox "Receiving branch" [required] [ref=e222]:
        - /placeholder: e.g. Las Palmas Store
        - text: Sucursal Test Playwright
      - generic [ref=e223]: Transfer reference
      - textbox "Transfer reference" [active] [required] [ref=e224]:
        - /placeholder: e.g. Order LP-120
        - text: PW-TEST-001
      - generic [ref=e225]: Destination branch
      - combobox "Destination branch" [ref=e226]:
        - option "San Salvador"
        - option "Santa Tecla"
        - option "Antiguo Cuscatlán"
        - option "Soyapango"
        - option "Santa Ana"
        - option "San Miguel" [selected]
      - generic [ref=e227]:
        - generic [ref=e228]: i
        - paragraph [ref=e229]: Use synthetic data only. This prototype runs in an isolated demo workspace.
      - generic [ref=e230]:
        - button "Cancel" [ref=e231] [cursor=pointer]
        - button "Create dispatch →" [ref=e232] [cursor=pointer]:
          - text: Create dispatch
          - generic [ref=e233]: →
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe('SendaOps - AWS Bedrock Hackathon Demo', () => {
  4   |   
  5   |   test.beforeEach(async ({ page }) => {
  6   |     // Navigate to the app
  7   |     await page.goto('/');
  8   |     // Wait for app to load
  9   |     await page.waitForSelector('.brand', { timeout: 10000 });
  10  |   });
  11  | 
  12  |   test('01 - Dashboard loads with metrics', async ({ page }) => {
  13  |     // Verify main elements are present
  14  |     await expect(page.locator('.brand')).toContainText('SendaOps');
  15  |     await expect(page.locator('h1')).toContainText('Dispatches in motion');
  16  |     
  17  |     // Check metric cards
  18  |     await expect(page.locator('.metric-card').first()).toBeVisible();
  19  |     
  20  |     // Take screenshot
  21  |     await page.screenshot({ path: 'e2e/screenshots/01-dashboard.png', fullPage: true });
  22  |   });
  23  | 
  24  |   test('02 - Interactive Map is visible', async ({ page }) => {
  25  |     // Scroll to map section
  26  |     await page.locator('text=Mapa de Envíos en Tiempo Real').scrollIntoViewIfNeeded();
  27  |     
  28  |     // Verify map container exists
  29  |     await expect(page.locator('.map-container')).toBeVisible();
  30  |     
  31  |     // Check for Leaflet map
  32  |     const mapExists = await page.locator('.leaflet-container').isVisible();
  33  |     expect(mapExists).toBeTruthy();
  34  |     
  35  |     // Take screenshot
  36  |     await page.screenshot({ path: 'e2e/screenshots/02-map.png', fullPage: true });
  37  |   });
  38  | 
  39  |   test('03 - Analytics Dashboard displays charts', async ({ page }) => {
  40  |     // Scroll to analytics section
  41  |     await page.locator('text=Panel de Análisis').scrollIntoViewIfNeeded();
  42  |     
  43  |     // Verify analytics section is visible
  44  |     await expect(page.locator('app-analytics-dashboard')).toBeVisible();
  45  |     
  46  |     // Check for chart containers (even if empty with no data)
  47  |     const analyticsVisible = await page.locator('.analytics-grid, .analytics-container, app-analytics-dashboard').first().isVisible();
  48  |     expect(analyticsVisible).toBeTruthy();
  49  |     
  50  |     // Take screenshot
  51  |     await page.screenshot({ path: 'e2e/screenshots/03-analytics.png', fullPage: true });
  52  |   });
  53  | 
  54  |   test('04 - Predictive AI Panel is present', async ({ page }) => {
  55  |     // Scroll to predictive section
  56  |     await page.locator('text=IA PREDICTIVA').scrollIntoViewIfNeeded();
  57  |     
  58  |     // Verify predictive AI component
  59  |     await expect(page.locator('app-predictive-panel')).toBeVisible();
  60  |     
  61  |     // Take screenshot
  62  |     await page.screenshot({ path: 'e2e/screenshots/04-predictive-ai.png', fullPage: true });
  63  |   });
  64  | 
  65  |   test('05 - Create dispatch modal opens', async ({ page }) => {
  66  |     // Click on "New dispatch" button
  67  |     await page.locator('text=New dispatch').click();
  68  |     
  69  |     // Verify modal is visible
  70  |     await expect(page.locator('.create-modal')).toBeVisible();
  71  |     await expect(page.locator('text=Create a dispatch')).toBeVisible();
  72  |     
  73  |     // Take screenshot
  74  |     await page.screenshot({ path: 'e2e/screenshots/05-create-modal.png', fullPage: true });
  75  |   });
  76  | 
  77  |   test('06 - Create a new shipment', async ({ page }) => {
  78  |     // Open create modal
  79  |     await page.locator('text=New dispatch').click();
  80  |     await page.waitForSelector('.create-modal');
  81  |     
  82  |     // Fill out the form
  83  |     await page.selectOption('select#create-type', 'branch_transfer');
  84  |     await page.fill('input#create-recipient', 'Sucursal Test Playwright');
  85  |     await page.fill('input#create-reference', 'PW-TEST-001');
  86  |     await page.selectOption('select#create-destination', 'San Miguel');
  87  |     
  88  |     // Take screenshot before submit
  89  |     await page.screenshot({ path: 'e2e/screenshots/06a-form-filled.png', fullPage: true });
  90  |     
  91  |     // Submit form
> 92  |     await page.locator('button[type="submit"]').click();
      |                                                 ^ Error: locator.click: Error: strict mode violation: locator('button[type="submit"]') resolved to 2 elements:
  93  |     
  94  |     // Wait for modal to close and shipment to appear
  95  |     await page.waitForSelector('.create-modal', { state: 'hidden', timeout: 5000 });
  96  |     
  97  |     // Verify shipment appears in table
  98  |     await expect(page.locator('text=Sucursal Test Playwright')).toBeVisible({ timeout: 10000 });
  99  |     
  100 |     // Take screenshot after creation
  101 |     await page.screenshot({ path: 'e2e/screenshots/06b-shipment-created.png', fullPage: true });
  102 |   });
  103 | 
  104 |   test('07 - Smart Dispatch with AI', async ({ page }) => {
  105 |     // Scroll to AI Dispatch section
  106 |     await page.locator('text=Smart Dispatch from plain text').scrollIntoViewIfNeeded();
  107 |     
  108 |     // Fill AI prompt
  109 |     const prompt = 'Urgent transfer to San Miguel for East Branch ref TR-9999';
  110 |     await page.fill('input#ai-dispatch-input', prompt);
  111 |     
  112 |     // Take screenshot before submitting
  113 |     await page.screenshot({ path: 'e2e/screenshots/07a-ai-prompt.png', fullPage: true });
  114 |     
  115 |     // Submit AI dispatch
  116 |     await page.locator('button:has-text("Run AI Dispatch")').click();
  117 |     
  118 |     // Wait for AI to process (max 10 seconds)
  119 |     await page.waitForSelector('.ai-result-banner, text=Routing', { timeout: 15000 });
  120 |     
  121 |     // Take screenshot of result
  122 |     await page.screenshot({ path: 'e2e/screenshots/07b-ai-result.png', fullPage: true });
  123 |   });
  124 | 
  125 |   test('08 - View shipment details', async ({ page }) => {
  126 |     // Create a shipment first
  127 |     await page.locator('text=New dispatch').click();
  128 |     await page.fill('input#create-recipient', 'Test Details View');
  129 |     await page.fill('input#create-reference', 'DETAIL-001');
  130 |     await page.locator('button[type="submit"]').click();
  131 |     await page.waitForSelector('.create-modal', { state: 'hidden' });
  132 |     
  133 |     // Click on the shipment in the table
  134 |     await page.locator('text=Test Details View').click();
  135 |     
  136 |     // Verify detail panel appears
  137 |     await expect(page.locator('.detail-panel')).toBeVisible();
  138 |     await expect(page.locator('text=Dispatch detail')).toBeVisible();
  139 |     
  140 |     // Take screenshot
  141 |     await page.screenshot({ path: 'e2e/screenshots/08-detail-panel.png', fullPage: true });
  142 |   });
  143 | 
  144 |   test('09 - Full page screenshot', async ({ page }) => {
  145 |     // Create some test data first
  146 |     await page.locator('text=New dispatch').click();
  147 |     await page.fill('input#create-recipient', 'Demo Shipment');
  148 |     await page.fill('input#create-reference', 'DEMO-001');
  149 |     await page.locator('button[type="submit"]').click();
  150 |     await page.waitForSelector('.create-modal', { state: 'hidden' });
  151 |     
  152 |     // Wait a moment for everything to settle
  153 |     await page.waitForTimeout(1000);
  154 |     
  155 |     // Take full page screenshot
  156 |     await page.screenshot({ path: 'e2e/screenshots/09-full-page.png', fullPage: true });
  157 |   });
  158 | 
  159 |   test('10 - Language toggle works', async ({ page }) => {
  160 |     // Find current language
  161 |     const langButton = page.locator('.lang-toggle').first();
  162 |     const initialText = await langButton.textContent();
  163 |     
  164 |     // Click to toggle
  165 |     await langButton.click();
  166 |     
  167 |     // Wait for content to update
  168 |     await page.waitForTimeout(500);
  169 |     
  170 |     // Verify language changed
  171 |     const newText = await langButton.textContent();
  172 |     expect(newText).not.toBe(initialText);
  173 |     
  174 |     // Take screenshot in alternate language
  175 |     await page.screenshot({ path: 'e2e/screenshots/10-language-toggle.png', fullPage: true });
  176 |   });
  177 | });
  178 | 
```