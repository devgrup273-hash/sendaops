# SendaOps E2E Tests (Playwright)

Pruebas end-to-end automatizadas para SendaOps usando Playwright.

## 🔗 URLs de Producción

- **Frontend**: https://sendaops.amplify.app
- **Backend API**: https://sendaops.3-145-211-61.sslip.io/api/health
- **GitHub Actions**: https://github.com/devgrup273-hash/sendaops/actions

## 📋 Pruebas Incluidas

### Frontend Tests (`frontend.spec.ts`)
- ✅ Homepage load
- ✅ Navigation present
- ✅ Language toggle (EN/ES)

### API Tests (`api.spec.ts`)
- ✅ Health check
- ✅ Corridors endpoint
- ✅ AI Dispatch (Bedrock integration)
- ✅ Shipments list
- ✅ QR code generation
- ✅ Tracking assistant
- ✅ Guardrail security (PIN leak protection)

## 🚀 Ejecutar Pruebas

### Instalar dependencias
```bash
pnpm install
pnpm exec playwright install chromium
```

### Correr todas las pruebas
```bash
pnpm test:e2e
```

### Correr con UI interactiva
```bash
pnpm test:e2e:ui
```

### Ver reporte de resultados
```bash
pnpm test:e2e:report
```

### Correr solo tests de frontend
```bash
pnpm exec playwright test frontend.spec.ts
```

### Correr solo tests de API
```bash
pnpm exec playwright test api.spec.ts
```

## 📊 Reporte

Después de ejecutar las pruebas, se genera un reporte HTML en:
```
playwright-report/index.html
```

## 🔍 Debug

Para debuggear pruebas con breakpoints:
```bash
pnpm exec playwright test --debug
```

Para ver screenshots y traces:
```bash
pnpm test:e2e:report
```

## 🧪 Cobertura de Pruebas

| Feature | Probado |
|---------|---------|
| Frontend load | ✅ |
| API health | ✅ |
| Corridors API | ✅ |
| AI Dispatch (Bedrock) | ✅ |
| Shipments list | ✅ |
| QR generation | ✅ |
| Tracking assistant | ✅ |
| Guardrail security | ✅ |

## 📝 Notas

- Las pruebas usan un workspace aislado: `playwright-test`
- Las pruebas de API no requieren el frontend corriendo
- Los tests de Bedrock pueden tardar ~4 segundos cada uno
- Todos los tests usan la URL de producción
