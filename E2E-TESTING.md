# SendaOps - E2E Testing con Playwright

## 🎯 Propósito

Tests automáticos end-to-end (E2E) para validar todas las funcionalidades del hackathon AWS Bedrock SendaOps.

## 📸 Screenshots Generados

Los tests generan screenshots automáticamente de cada funcionalidad en `e2e/screenshots/`:

1. **01-dashboard.png** - Dashboard principal con métricas
2. **02-map.png** - Mapa interactivo con Leaflet.js
3. **03-analytics.png** - Panel de análisis con gráficos
4. **04-predictive-ai.png** - Panel de IA predictiva
5. **05-create-modal.png** - Modal de creación de despacho
6. **06a-form-filled.png** - Formulario lleno con datos de prueba
7. **10-language-toggle.png** - Cambio de idioma (ES/EN)

## 🚀 Comandos

### Correr todos los tests
```bash
pnpm test:e2e
```

### Correr tests con interfaz interactiva
```bash
pnpm test:e2e:ui
```

### Ver reporte de tests
```bash
pnpm test:e2e:report
```

### Correr tests en modo headed (con navegador visible)
```bash
pnpm exec playwright test --headed
```

### Correr un test específico
```bash
pnpm exec playwright test e2e/sendaops-demo.spec.ts
```

## ✅ Tests Implementados

### UI Tests (sendaops-demo.spec.ts)
- ✅ Dashboard loads with metrics
- ✅ Interactive Map is visible
- ✅ Analytics Dashboard displays charts
- ✅ Predictive AI Panel is present
- ✅ Create dispatch modal opens
- ✅ Create a new shipment
- ✅ Smart Dispatch with AI
- ✅ View shipment details
- ✅ Full page screenshot
- ✅ Language toggle works

## 📋 Requisitos

- Node.js 18+
- pnpm 8+
- Chromium (se instala automáticamente con Playwright)

## 🔧 Configuración

La configuración está en `playwright.config.ts`:

- **Base URL**: `https://sendaops-vfyf29.amplify.app` (producción en AWS Amplify)
- **Workers**: 1 (secuencial para evitar conflictos)
- **Retries**: 2 en CI, 0 en local
- **Screenshots**: Solo en fallo
- **Videos**: Solo en fallo
- **Trace**: En primer reintento

## 🎥 Videos y Traces

Cuando un test falla, Playwright genera automáticamente:
- Screenshot del error
- Video de la sesión
- Trace detallado (ver con `pnpm exec playwright show-trace <archivo>`)

Los archivos se guardan en `test-results/`

## 📝 Notas

- Los tests usan el entorno de producción (Amplify)
- El backend debe estar corriendo: `https://sendaops.3-145-211-61.sslip.io`
- Los tests crean datos sintéticos que se limpian automáticamente
- Cada test es independiente y puede correr en paralelo

## 🐛 Debugging

Si un test falla:

1. Ver el screenshot en `test-results/`
2. Ver el video completo del test
3. Correr con `--debug` para modo paso a paso:
   ```bash
   pnpm exec playwright test --debug
   ```
4. Ver el trace:
   ```bash
   pnpm exec playwright show-trace test-results/<carpeta>/trace.zip
   ```

## 📊 CI/CD Integration

Los tests están listos para integrarse con GitHub Actions:

```yaml
- name: Run E2E Tests
  run: pnpm test:e2e
```

## 🎯 Para el Hackathon

**Usar estos screenshots para:**
- Documentación del proyecto
- Presentación del demo
- README principal
- Video de demostración
- Validación de funcionalidades

**Ubicación de screenshots:** `/Users/jdev/Desktop/SendaOps-Screenshots/`
