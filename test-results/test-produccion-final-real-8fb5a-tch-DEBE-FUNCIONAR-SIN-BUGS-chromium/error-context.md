# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: test-produccion-final-real.spec.ts >> PRODUCCIÓN - Create dispatch DEBE FUNCIONAR SIN BUGS
- Location: e2e/test-produccion-final-real.spec.ts:3:1

# Error details

```
Error: POST request was not sent - validation blocked submit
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
            - generic [ref=e35]: ws-444612b1-be7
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
      - combobox "Dispatch type" [ref=e252]:
        - option "Customer delivery" [selected]
        - option "Branch transfer"
      - generic [ref=e253]: Customer name
      - textbox "Customer name" [ref=e254]:
        - /placeholder: e.g. Las Palmas Store
        - text: Playwright Test Customer
      - generic [ref=e255]: Order reference
      - textbox "Order reference" [ref=e256]:
        - /placeholder: e.g. Order LP-120
        - text: PLAYWRIGHT-1797189772563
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
        - button "Create dispatch →" [active] [ref=e264] [cursor=pointer]:
          - text: Create dispatch
          - generic [ref=e265]: →
```

# Test source

```ts
  69  |   
  70  |   await page.screenshot({ 
  71  |     path: 'e2e/final-real/01-homepage.png',
  72  |     fullPage: true 
  73  |   });
  74  |   console.log('✅ Homepage cargada');
  75  | 
  76  |   // 2. Abrir modal
  77  |   console.log('\n📋 Abriendo modal...');
  78  |   const newBtn = page.locator('button').filter({ hasText: /new dispatch/i }).first();
  79  |   await newBtn.click();
  80  |   await page.waitForTimeout(1500);
  81  |   
  82  |   await page.screenshot({ 
  83  |     path: 'e2e/final-real/02-modal-abierto.png',
  84  |     fullPage: true 
  85  |   });
  86  |   console.log('✅ Modal abierto');
  87  | 
  88  |   // 3. Verificar que atributo 'required' NO existe
  89  |   console.log('\n🔍 Verificando atributo required...');
  90  |   const customerInput = page.locator('#create-recipient');
  91  |   const hasRequired = await customerInput.evaluate(el => el.hasAttribute('required'));
  92  |   console.log('Atributo required en customer input:', hasRequired);
  93  |   
  94  |   if (hasRequired) {
  95  |     console.log('🔴 ERROR: Atributo required TODAVÍA EXISTE');
  96  |     throw new Error('HTML5 validation not removed');
  97  |   } else {
  98  |     console.log('✅ Atributo required removido correctamente');
  99  |   }
  100 | 
  101 |   // 4. Cambiar a Customer delivery
  102 |   console.log('\n📝 Configurando formulario...');
  103 |   await page.locator('#create-type').selectOption('customer_delivery');
  104 |   await page.waitForTimeout(500);
  105 |   console.log('✅ Tipo: Customer delivery');
  106 | 
  107 |   // 5. Llenar campos CON PAUSA entre cada uno
  108 |   console.log('\n✍️ Llenando campos...');
  109 |   
  110 |   await customerInput.fill('Playwright Test Customer');
  111 |   await page.waitForTimeout(800); // Esperar que Angular actualice
  112 |   console.log('✅ Customer lleno');
  113 | 
  114 |   await page.locator('#create-reference').fill('PLAYWRIGHT-' + Date.now());
  115 |   await page.waitForTimeout(800);
  116 |   console.log('✅ Reference lleno');
  117 | 
  118 |   await page.locator('#create-destination').selectOption('San Salvador');
  119 |   await page.waitForTimeout(800);
  120 |   console.log('✅ Destination seleccionado');
  121 | 
  122 |   await page.screenshot({ 
  123 |     path: 'e2e/final-real/03-form-lleno.png',
  124 |     fullPage: true 
  125 |   });
  126 | 
  127 |   // 6. Verificar que los valores están en el DOM
  128 |   const customerValue = await customerInput.inputValue();
  129 |   const refValue = await page.locator('#create-reference').inputValue();
  130 |   const destValue = await page.locator('#create-destination').inputValue();
  131 |   
  132 |   console.log('\n📊 Valores en inputs:');
  133 |   console.log('  Customer:', customerValue);
  134 |   console.log('  Reference:', refValue);
  135 |   console.log('  Destination:', destValue);
  136 | 
  137 |   if (!customerValue || !refValue || !destValue) {
  138 |     console.log('🔴 ERROR: Campos vacíos después de llenar');
  139 |     throw new Error('Form fields are empty');
  140 |   }
  141 | 
  142 |   // 7. Submit
  143 |   console.log('\n📤 Haciendo submit...');
  144 |   const submitBtn = page.locator('button[type="submit"]').last();
  145 |   await submitBtn.click();
  146 |   console.log('✅ Submit clicked');
  147 | 
  148 |   // 8. Esperar respuesta
  149 |   await page.waitForTimeout(5000);
  150 | 
  151 |   await page.screenshot({ 
  152 |     path: 'e2e/final-real/04-despues-submit.png',
  153 |     fullPage: true 
  154 |   });
  155 | 
  156 |   // 9. Verificar resultado
  157 |   const modalGone = !(await page.locator('.create-modal').isVisible().catch(() => false));
  158 |   
  159 |   console.log('\n📊 RESULTADOS:');
  160 |   console.log('  POST request enviado:', postRequestMade);
  161 |   console.log('  Response status:', responseStatus);
  162 |   console.log('  Shipment ID:', createdShipmentId || 'NO CREATED');
  163 |   console.log('  Modal cerrado:', modalGone);
  164 | 
  165 |   // 10. Assertions
  166 |   if (!postRequestMade) {
  167 |     console.log('\n🔴 FALLO: NO SE ENVIÓ POST REQUEST');
  168 |     console.log('Esto significa que la validación bloqueó el submit');
> 169 |     throw new Error('POST request was not sent - validation blocked submit');
      |           ^ Error: POST request was not sent - validation blocked submit
  170 |   }
  171 | 
  172 |   if (responseStatus !== 201) {
  173 |     console.log('\n🔴 FALLO: Backend respondió con error');
  174 |     throw new Error(`Backend returned status ${responseStatus} instead of 201`);
  175 |   }
  176 | 
  177 |   if (!createdShipmentId) {
  178 |     console.log('\n🔴 FALLO: No se recibió shipment ID');
  179 |     throw new Error('No shipment ID received');
  180 |   }
  181 | 
  182 |   if (!modalGone) {
  183 |     console.log('\n🔴 FALLO: Modal NO se cerró');
  184 |     throw new Error('Modal did not close after successful creation');
  185 |   }
  186 | 
  187 |   console.log('\n✅✅✅ ÉXITO TOTAL - CREATE DISPATCH FUNCIONA 100%\n');
  188 |   
  189 |   expect(postRequestMade).toBe(true);
  190 |   expect(responseStatus).toBe(201);
  191 |   expect(createdShipmentId).toBeTruthy();
  192 |   expect(modalGone).toBe(true);
  193 | 
  194 |   await page.screenshot({ 
  195 |     path: 'e2e/final-real/05-SUCCESS.png',
  196 |     fullPage: true 
  197 |   });
  198 | });
  199 | 
```