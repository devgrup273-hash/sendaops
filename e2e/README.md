# SendaOps E2E Tests (Playwright)

Automated Playwright suite validating SendaOps against the live AWS Amplify Gen 3 frontend (`https://sendaops.amplify.app`) and FastAPI + Bedrock + AWS Location Service backend.

## Specs Included

- **`e2e/sendaops-demo.spec.ts`:** Core 7-test production smoke suite (dashboard metrics, AWS Location Service map & markers, analytics, predictive AI panel, manual dispatch creation, Bedrock Tool Use smart dispatch, EN/ES language toggle).
- **`e2e/demo-video.spec.ts`:** End-to-end 1280×720 HD live workflow + Bedrock Guardrail PIN-protection test and demo video capture.

## Run E2E Suite

```bash
pnpm install
pnpm exec playwright install chromium
pnpm test:e2e
```

Target a custom URL (e.g., local dev or staging):

```bash
PLAYWRIGHT_BASE_URL=http://localhost:4200 pnpm test:e2e
```
