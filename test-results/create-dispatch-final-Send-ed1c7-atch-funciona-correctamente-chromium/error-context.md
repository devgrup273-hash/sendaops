# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: create-dispatch-final.spec.ts >> SendaOps - Create Dispatch (Final Fix) >> Create dispatch funciona correctamente
- Location: e2e/create-dispatch-final.spec.ts:7:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: Create dispatch failed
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
      - button "↗ Dispatches 5" [ref=e21] [cursor=pointer]:
        - generic [ref=e22]: ↗
        - text: Dispatches
        - generic [ref=e23]: "5"
      - button "⇄ Corridors & Hubs" [ref=e24] [cursor=pointer]:
        - generic [ref=e25]: ⇄
        - text: Corridors & Hubs
      - generic [ref=e26]:
        - generic [ref=e27]:
          - generic [ref=e28]: i
          - strong [ref=e29]: API connected
          - paragraph [ref=e30]: Workspace demo records persist in SQLite with session isolation.
        - generic [ref=e31]:
          - generic [ref=e32]: SO
          - generic [ref=e33]:
            - strong [ref=e34]: Dispatch Ops
            - generic [ref=e35]: ws-086a1e02-a64
          - generic [ref=e36]: ···
    - main [ref=e37]:
      - generic [ref=e38]:
        - generic [ref=e39]:
          - text: Operations /
          - strong [ref=e40]: Overview
        - generic [ref=e41]:
          - button "Switch language" [ref=e42] [cursor=pointer]: ES
          - button "Reset Demo" [ref=e43] [cursor=pointer]
          - generic [ref=e44]: LIVE DEMO API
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
            - generic [ref=e60]: 3 dispatches
            - generic [ref=e61]: Active deliveries and transfers
          - article [ref=e63]:
            - generic [ref=e64]:
              - generic [ref=e65]: With incidents
              - generic [ref=e66]: "!"
            - generic [ref=e67]: 1 dispatch
            - generic [ref=e68]: Needs route triage
          - article [ref=e70]:
            - generic [ref=e71]:
              - generic [ref=e72]: Tracked today
              - generic [ref=e73]: ⌖
            - generic [ref=e74]: 5 dispatches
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
            - generic [ref=e104]:
              - generic [ref=e105]:
                - generic [ref=e106]: Distribución por Estado
                - generic [ref=e107]: 5 total
              - generic [ref=e108]:
                - generic [ref=e109]:
                  - generic [ref=e110]: In Transit
                  - generic [ref=e115]: "2"
                - generic [ref=e116]:
                  - generic [ref=e117]: Delivered
                  - generic [ref=e122]: "1"
                - generic [ref=e123]:
                  - generic [ref=e124]: Incident
                  - generic [ref=e129]: "1"
                - generic [ref=e130]:
                  - generic [ref=e131]: Out for Delivery
                  - generic [ref=e136]: "1"
            - generic [ref=e137]:
              - generic [ref=e138]:
                - generic [ref=e139]: Tipo de Movimiento
                - generic [ref=e140]: 5 activos
              - generic [ref=e145]:
                - generic [ref=e146]: "Entregas: 4"
                - generic [ref=e149]: "Traslados: 1"
            - generic [ref=e152]:
              - generic [ref=e153]:
                - generic [ref=e154]: Actividad Reciente
                - generic [ref=e155]: Últimas 5
              - generic [ref=e156]:
                - generic [ref=e157]:
                  - generic [ref=e158]: →
                  - generic [ref=e159]:
                    - generic [ref=e160]: TR-2071 · San Miguel
                    - generic [ref=e161]: In Transit · 12m ago
                - generic [ref=e162]:
                  - generic [ref=e163]: ✓
                  - generic [ref=e164]:
                    - generic [ref=e165]: CC-1029 · Antiguo Cuscatlán
                    - generic [ref=e166]: Delivered · 1h ago
                - generic [ref=e167]:
                  - generic [ref=e168]: "!"
                  - generic [ref=e169]:
                    - generic [ref=e170]: CC-1036 · San Salvador
                    - generic [ref=e171]: Incident · 36m ago
                - generic [ref=e172]:
                  - generic [ref=e173]: →
                  - generic [ref=e174]:
                    - generic [ref=e175]: CC-1042 · Antiguo Cuscatlán
                    - generic [ref=e176]: In Transit · 22m ago
                - generic [ref=e177]:
                  - generic [ref=e178]: →
                  - generic [ref=e179]:
                    - generic [ref=e180]: CC-1048 · San Salvador
                    - generic [ref=e181]: Out for Delivery · 8m ago
            - generic [ref=e182]:
              - generic [ref=e183]: Métricas de Rendimiento
              - generic [ref=e185]:
                - generic [ref=e186]:
                  - generic [ref=e187]: 80%
                  - generic [ref=e188]: Entregas a tiempo
                - generic [ref=e189]:
                  - generic [ref=e190]: 20%
                  - generic [ref=e191]: Tasa de incidentes
                - generic [ref=e192]:
                  - generic [ref=e193]: 60%
                  - generic [ref=e194]: En movimiento
                - generic [ref=e195]:
                  - generic [ref=e196]: 20%
                  - generic [ref=e197]: Tasa de finalización
        - generic [ref=e199]:
          - generic [ref=e201]:
            - generic [ref=e202]: 🤖 IA PREDICTIVA
            - heading "Análisis Inteligente de Entregas" [level=3] [ref=e203]
            - paragraph [ref=e204]: Predicción de retrasos y optimización de rutas con AWS Bedrock
          - generic [ref=e205]:
            - button "⚡ Predecir Retrasos" [ref=e206] [cursor=pointer]:
              - generic [ref=e207]: ⚡
              - text: Predecir Retrasos
            - button "📦 Sugerir Consolidación" [ref=e208] [cursor=pointer]:
              - generic [ref=e209]: 📦
              - text: Sugerir Consolidación
        - region "Smart Dispatch from plain text" [ref=e210]:
          - generic [ref=e211]:
            - generic [ref=e212]:
              - generic [ref=e213]: AMAZON BEDROCK AI DISPATCHER
              - heading "Smart Dispatch from plain text" [level=2] [ref=e214]
              - paragraph [ref=e215]: Paste an order or transfer request — AI checks hub corridors and creates the dispatch.
            - generic [ref=e216]:
              - button "⚡ Urgent pharmacy" [ref=e217] [cursor=pointer]
              - button "⚡ Branch transfer" [ref=e218] [cursor=pointer]
          - generic [ref=e219]:
            - generic [ref=e220]: Smart Dispatch from plain text
            - textbox "Smart Dispatch from plain text" [ref=e221]:
              - /placeholder: e.g. Urgent transfer to San Miguel for East Branch ref TR-4100
            - button "Run AI Dispatch" [ref=e222] [cursor=pointer]
        - generic [ref=e223]:
          - generic [ref=e224]:
            - generic [ref=e225]:
              - generic [ref=e226]:
                - generic [ref=e227]: DISTRIBUTION VISIBILITY
                - heading "Recent dispatches" [level=2] [ref=e228]
              - button "View all →" [ref=e229] [cursor=pointer]
            - generic [ref=e230]:
              - generic [ref=e231]:
                - group "Filter by type" [ref=e232]:
                  - button "All" [pressed] [ref=e233] [cursor=pointer]
                  - button "Customer deliveries" [ref=e234] [cursor=pointer]
                  - button "Branch transfers" [ref=e235] [cursor=pointer]
                - group "Filter by status" [ref=e236]:
                  - button "All statuses" [pressed] [ref=e237] [cursor=pointer]
                  - button "In Transit" [ref=e238] [cursor=pointer]
                  - button "Out for Delivery" [ref=e239] [cursor=pointer]
                  - button "Incident" [ref=e240] [cursor=pointer]
              - search [ref=e241]:
                - generic [ref=e242]:
                  - generic [ref=e243]: ⌕
                  - searchbox "Search dispatch" [ref=e244]
            - table [ref=e246]:
              - rowgroup [ref=e247]:
                - row [ref=e248]:
                  - columnheader "RECIPIENT / REFERENCE" [ref=e249]
                  - columnheader "DESTINATION" [ref=e250]
                  - columnheader "STATUS" [ref=e251]
                  - columnheader "UPDATED" [ref=e252]
                  - columnheader [ref=e253]
              - rowgroup [ref=e254]:
                - row [ref=e255] [cursor=pointer]:
                  - cell "S San Miguel Branch Branch transfer Transfer TR-2071 · TR-2071" [ref=e256]:
                    - generic [ref=e257]:
                      - generic [ref=e258]: S
                      - generic [ref=e259]:
                        - strong [ref=e260]: San Miguel Branch
                        - generic [ref=e261]: Branch transfer
                        - generic [ref=e262]: Transfer TR-2071 · TR-2071
                  - cell "San Miguel From Santa Tecla" [ref=e263]:
                    - generic [ref=e264]: San Miguel
                    - generic [ref=e265]: From Santa Tecla
                  - cell "In Transit" [ref=e266]
                  - cell "12m ago" [ref=e269]
                  - cell [ref=e270]:
                    - button "TR-2071" [ref=e271]: ···
                - row [ref=e272] [cursor=pointer]:
                  - cell "H Hardware 25 Customer delivery Order FL-341 · CC-1029" [ref=e273]:
                    - generic [ref=e274]:
                      - generic [ref=e275]: H
                      - generic [ref=e276]:
                        - strong [ref=e277]: Hardware 25
                        - generic [ref=e278]: Customer delivery
                        - generic [ref=e279]: Order FL-341 · CC-1029
                  - cell "Antiguo Cuscatlán From Santa Tecla" [ref=e280]:
                    - generic [ref=e281]: Antiguo Cuscatlán
                    - generic [ref=e282]: From Santa Tecla
                  - cell "Delivered" [ref=e283]
                  - cell "1h ago" [ref=e286]
                  - cell [ref=e287]:
                    - button "CC-1029" [ref=e288]: ···
                - row [ref=e289] [cursor=pointer]:
                  - cell "V Vida Pharmacy Customer delivery Order FV-092 · CC-1036" [ref=e290]:
                    - generic [ref=e291]:
                      - generic [ref=e292]: V
                      - generic [ref=e293]:
                        - strong [ref=e294]: Vida Pharmacy
                        - generic [ref=e295]: Customer delivery
                        - generic [ref=e296]: Order FV-092 · CC-1036
                  - cell "San Salvador From Soyapango" [ref=e297]:
                    - generic [ref=e298]: San Salvador
                    - generic [ref=e299]: From Soyapango
                  - cell "Incident" [ref=e300]
                  - cell "36m ago" [ref=e303]
                  - cell [ref=e304]:
                    - button "CC-1036" [ref=e305]: ···
                - row [ref=e306] [cursor=pointer]:
                  - cell "M Monte Alto Coffee Customer delivery Order CMA-517 · CC-1042" [ref=e307]:
                    - generic [ref=e308]:
                      - generic [ref=e309]: M
                      - generic [ref=e310]:
                        - strong [ref=e311]: Monte Alto Coffee
                        - generic [ref=e312]: Customer delivery
                        - generic [ref=e313]: Order CMA-517 · CC-1042
                  - cell "Antiguo Cuscatlán From San Salvador" [ref=e314]:
                    - generic [ref=e315]: Antiguo Cuscatlán
                    - generic [ref=e316]: From San Salvador
                  - cell "In Transit" [ref=e317]
                  - cell "22m ago" [ref=e320]
                  - cell [ref=e321]:
                    - button "CC-1042" [ref=e322]: ···
                - row [ref=e323] [cursor=pointer]:
                  - cell "G Green Market Customer delivery Order MV-208 · CC-1048" [ref=e324]:
                    - generic [ref=e325]:
                      - generic [ref=e326]: G
                      - generic [ref=e327]:
                        - strong [ref=e328]: Green Market
                        - generic [ref=e329]: Customer delivery
                        - generic [ref=e330]: Order MV-208 · CC-1048
                  - cell "San Salvador From Santa Tecla" [ref=e331]:
                    - generic [ref=e332]: San Salvador
                    - generic [ref=e333]: From Santa Tecla
                  - cell "Out for Delivery" [ref=e334]
                  - cell "8m ago" [ref=e337]
                  - cell [ref=e338]:
                    - button "CC-1048" [ref=e339]: ···
            - generic [ref=e340]:
              - generic [ref=e341]: Showing 5 / 5
              - generic [ref=e342]: Honest demo · No simulated live GPS
          - complementary [ref=e344]:
            - generic [ref=e345]:
              - generic [ref=e346]:
                - generic [ref=e347]: QUICK VIEW
                - heading "Dispatch detail" [level=2] [ref=e348]
              - button "More options" [ref=e349] [cursor=pointer]: ···
            - generic [ref=e350]:
              - generic [ref=e351]: G
              - generic [ref=e352]:
                - strong [ref=e353]: Green Market
                - generic [ref=e354]: Customer delivery · Order MV-208
            - generic [ref=e355]:
              - generic [ref=e356]: TRACKING REFERENCE
              - strong [ref=e357]: CC-1048
            - generic [ref=e358]:
              - generic [ref=e359]:
                - generic [ref=e360]: CORRIDOR
                - generic [ref=e361]: Demo
              - generic [ref=e362]:
                - generic [ref=e365]:
                  - generic [ref=e366]: ORIGIN
                  - strong [ref=e367]: Santa Tecla
                - generic [ref=e371]:
                  - generic [ref=e372]: DESTINATION
                  - strong [ref=e373]: San Salvador
              - generic [ref=e374]: ↗ Illustrative hub corridor · does not represent live GPS
            - generic [ref=e375]:
              - generic [ref=e376]: Current status
              - generic [ref=e377]: Out for Delivery
            - generic [ref=e379]:
              - generic [ref=e380]: Estimated window
              - strong [ref=e381]: Today · 2:30–4:00 PM
            - generic [ref=e382]:
              - generic [ref=e383]: CONFIRMATION PIN · DEMO
              - strong [ref=e384]: "4821"
              - generic [ref=e385]: Share this 4-digit PIN or scan the QR below to confirm receipt.
            - generic [ref=e386]:
              - img "QR code for CC-1048" [ref=e387]
              - generic [ref=e388]:
                - text: PUBLIC TRACKING QR
                - generic [ref=e389]: CC-1048 · San Salvador
            - generic [ref=e391]:
              - generic [ref=e392]: AI Route & Incident Copilot
              - button "Analyze route & draft update" [ref=e393] [cursor=pointer]
            - generic [ref=e394]:
              - heading "Activity" [level=3] [ref=e395]
              - generic [ref=e396]: Updated 8m ago
            - generic [ref=e397]:
              - generic [ref=e400]:
                - strong [ref=e401]: Out for delivery
                - generic [ref=e402]: 11:42 AM · Next stop in San Salvador
              - generic [ref=e405]:
                - strong [ref=e406]: In transit
                - generic [ref=e407]: 9:02 AM · Departure confirmed by driver
              - generic [ref=e410]:
                - strong [ref=e411]: Order prepared
                - generic [ref=e412]: 8:10 AM · Dispatch hub · Santa Tecla
            - generic [ref=e413]:
              - button "↗ Copy link" [ref=e414] [cursor=pointer]:
                - generic [ref=e415]: ↗
                - text: Copy link
              - button "Open tracking →" [ref=e416] [cursor=pointer]:
                - text: Open tracking
                - generic [ref=e417]: →
            - generic [ref=e418]:
              - generic [ref=e419]: DEMO ACTIONS
              - generic [ref=e422]:
                - button "Confirm delivery" [ref=e423] [cursor=pointer]
                - button "Report incident" [ref=e424] [cursor=pointer]
        - generic [ref=e425]:
          - generic [ref=e426]: © 2026 SendaOps · Distribution Control
          - generic [ref=e427]:
            - button "Architecture & Cost" [ref=e428] [cursor=pointer]
            - generic [ref=e429]: ·
            - button "Privacy" [ref=e430] [cursor=pointer]
  - dialog "Create a dispatch" [ref=e432]:
    - generic [ref=e433]:
      - generic [ref=e434]:
        - generic [ref=e435]: NEW RECORD
        - heading "Create a dispatch" [level=2] [ref=e436]
      - button "Close" [ref=e437] [cursor=pointer]: ×
    - paragraph [ref=e438]: Create a synthetic record to test tracking, AI triage, and QR confirmation.
    - generic [ref=e439]:
      - generic [ref=e440]: Dispatch type
      - combobox "Dispatch type" [ref=e441]:
        - option "Customer delivery" [selected]
        - option "Branch transfer"
      - generic [ref=e442]: Customer name
      - textbox "Customer name" [required] [ref=e443]:
        - /placeholder: e.g. Las Palmas Store
        - text: E2E Test Customer
      - generic [ref=e444]: Order reference
      - textbox "Order reference" [required] [ref=e445]:
        - /placeholder: e.g. Order LP-120
        - text: E2E-1797139661358
      - generic [ref=e446]: Delivery zone
      - combobox "Delivery zone" [ref=e447]:
        - option "San Salvador" [selected]
        - option "Santa Tecla"
        - option "Antiguo Cuscatlán"
        - option "Soyapango"
        - option "Santa Ana"
        - option "San Miguel"
      - generic [ref=e448]:
        - generic [ref=e449]: i
        - paragraph [ref=e450]: Use synthetic data only. This prototype runs in an isolated demo workspace.
      - generic [ref=e451]:
        - button "Cancel" [ref=e452] [cursor=pointer]
        - button "Create dispatch →" [active] [ref=e453] [cursor=pointer]:
          - text: Create dispatch
          - generic [ref=e454]: →
```

# Test source

```ts
  20  |         if (response.status() === 201) {
  21  |           const body = await response.json();
  22  |           console.log('✅ SHIPMENT CREATED:', body.id);
  23  |           shipmentCreated = true;
  24  |         }
  25  |       }
  26  |     });
  27  | 
  28  |     // 1. Cargar homepage
  29  |     await page.goto(BASE_URL);
  30  |     await page.waitForLoadState('networkidle');
  31  |     await page.waitForTimeout(2000);
  32  | 
  33  |     await page.screenshot({ 
  34  |       path: 'e2e/final/01-homepage.png',
  35  |       fullPage: true 
  36  |     });
  37  |     console.log('✅ Step 1: Homepage loaded');
  38  | 
  39  |     // 2. Click en "New dispatch" button
  40  |     const newDispatchBtn = page.getByRole('button', { name: /new dispatch|nuevo/i });
  41  |     await expect(newDispatchBtn).toBeVisible();
  42  |     await newDispatchBtn.click();
  43  |     
  44  |     await page.waitForTimeout(1000);
  45  |     await page.screenshot({ 
  46  |       path: 'e2e/final/02-modal-opened.png',
  47  |       fullPage: true 
  48  |     });
  49  |     console.log('✅ Step 2: Modal opened');
  50  | 
  51  |     // 3. Llenar formulario usando data-testid
  52  |     const customerInput = page.getByTestId('create-customer-input');
  53  |     const referenceInput = page.getByTestId('create-reference-input');
  54  |     const destinationSelect = page.getByTestId('create-destination-select');
  55  | 
  56  |     // Verificar que los campos existen
  57  |     await expect(customerInput).toBeVisible();
  58  |     await expect(referenceInput).toBeVisible();
  59  |     await expect(destinationSelect).toBeVisible();
  60  |     console.log('✅ Step 3: Form fields visible');
  61  | 
  62  |     // Llenar campos
  63  |     await customerInput.fill('E2E Test Customer');
  64  |     await page.waitForTimeout(200);
  65  |     
  66  |     await referenceInput.fill('E2E-' + Date.now());
  67  |     await page.waitForTimeout(200);
  68  |     
  69  |     await destinationSelect.selectOption('San Salvador');
  70  |     await page.waitForTimeout(200);
  71  | 
  72  |     await page.screenshot({ 
  73  |       path: 'e2e/final/03-form-filled.png',
  74  |       fullPage: true 
  75  |     });
  76  |     console.log('✅ Step 4: Form filled');
  77  | 
  78  |     // 4. Submit
  79  |     const submitBtn = page.getByTestId('create-dispatch-submit');
  80  |     await submitBtn.click();
  81  |     console.log('📤 Step 5: Submit clicked');
  82  | 
  83  |     // 5. Esperar que el modal se cierre (éxito) o que muestre error
  84  |     await page.waitForTimeout(3000);
  85  | 
  86  |     await page.screenshot({ 
  87  |       path: 'e2e/final/04-after-submit.png',
  88  |       fullPage: true 
  89  |     });
  90  | 
  91  |     // 6. Verificar resultado
  92  |     const modalGone = !(await page.locator('.create-modal').isVisible().catch(() => false));
  93  |     
  94  |     if (modalGone && shipmentCreated) {
  95  |       console.log('✅✅✅ SUCCESS: Modal closed and shipment created!');
  96  |       await page.screenshot({ 
  97  |         path: 'e2e/final/05-SUCCESS.png',
  98  |         fullPage: true 
  99  |       });
  100 |       
  101 |       // Verificar que el nuevo dispatch aparece en la lista
  102 |       await page.waitForTimeout(1000);
  103 |       const dispatches = page.locator('[class*="shipment"]');
  104 |       const count = await dispatches.count();
  105 |       console.log(`📦 Total dispatches visible: ${count}`);
  106 |       
  107 |       expect(modalGone).toBe(true);
  108 |       expect(shipmentCreated).toBe(true);
  109 |     } else {
  110 |       console.log('🔴 FAILED: Modal still open or shipment not created');
  111 |       console.log('  - Modal gone:', modalGone);
  112 |       console.log('  - Shipment created:', shipmentCreated);
  113 |       
  114 |       // Buscar mensajes de error
  115 |       const toastMsg = await page.locator('.toast, [class*="toast"]').textContent().catch(() => '');
  116 |       if (toastMsg) {
  117 |         console.log('  - Toast message:', toastMsg);
  118 |       }
  119 |       
> 120 |       throw new Error('Create dispatch failed');
      |             ^ Error: Create dispatch failed
  121 |     }
  122 |   });
  123 | 
  124 |   test('Formulario valida campos requeridos', async ({ page }) => {
  125 |     await page.goto(BASE_URL);
  126 |     await page.waitForLoadState('networkidle');
  127 |     await page.waitForTimeout(2000);
  128 | 
  129 |     // Abrir modal
  130 |     const newDispatchBtn = page.getByRole('button', { name: /new dispatch|nuevo/i });
  131 |     await newDispatchBtn.click();
  132 |     await page.waitForTimeout(1000);
  133 | 
  134 |     // Intentar submit sin llenar campos
  135 |     const submitBtn = page.getByTestId('create-dispatch-submit');
  136 |     await submitBtn.click();
  137 | 
  138 |     await page.waitForTimeout(1500);
  139 | 
  140 |     // Modal debe seguir abierto (validación falló)
  141 |     const modalStillOpen = await page.locator('.create-modal').isVisible();
  142 |     expect(modalStillOpen).toBe(true);
  143 |     
  144 |     console.log('✅ Validation works: Empty form rejected');
  145 | 
  146 |     await page.screenshot({ 
  147 |       path: 'e2e/final/validation-test.png',
  148 |       fullPage: true 
  149 |     });
  150 |   });
  151 | 
  152 |   test('Puede cambiar tipo de dispatch (Customer/Branch)', async ({ page }) => {
  153 |     await page.goto(BASE_URL);
  154 |     await page.waitForLoadState('networkidle');
  155 |     await page.waitForTimeout(2000);
  156 | 
  157 |     // Abrir modal
  158 |     const newDispatchBtn = page.getByRole('button', { name: /new dispatch|nuevo/i });
  159 |     await newDispatchBtn.click();
  160 |     await page.waitForTimeout(1000);
  161 | 
  162 |     // Cambiar a Branch Transfer
  163 |     const typeSelect = page.locator('#create-type');
  164 |     await typeSelect.selectOption('branch_transfer');
  165 |     
  166 |     await page.waitForTimeout(500);
  167 |     await page.screenshot({ 
  168 |       path: 'e2e/final/type-branch-transfer.png',
  169 |       fullPage: true 
  170 |     });
  171 | 
  172 |     // Labels deben cambiar
  173 |     const label = page.locator('label[for="create-recipient"]');
  174 |     const labelText = await label.textContent();
  175 |     
  176 |     console.log('📋 Label text for branch transfer:', labelText);
  177 |     
  178 |     // Cambiar de vuelta a Customer Delivery
  179 |     await typeSelect.selectOption('customer_delivery');
  180 |     await page.waitForTimeout(500);
  181 | 
  182 |     const labelText2 = await label.textContent();
  183 |     console.log('📋 Label text for customer delivery:', labelText2);
  184 | 
  185 |     // Los labels deben ser diferentes
  186 |     expect(labelText).not.toBe(labelText2);
  187 |     console.log('✅ Type switching works correctly');
  188 |   });
  189 | });
  190 | 
```