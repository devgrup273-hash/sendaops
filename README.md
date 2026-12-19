# SendaOps

**Every dispatch, visible from departure to delivery.**

SendaOps is an original B2B and retail logistics operations console built for the **AWS Amplify Your Ideas Competition (2026)** (`#workplace-efficiency`). It combines **AWS Amplify Gen 3**, **Amazon Bedrock (Converse API + Tool Use + Guardrails)**, and **AWS Location Service (HERE route geometry)** so small and mid-sized distributors can coordinate deliveries and branch transfers without mandatory mobile installs or simulated GPS telemetry.

[![AWS Amplify Gen 3](https://img.shields.io/badge/AWS-Amplify_Gen_3-FF9900?style=flat-square&logo=aws-amplify)](https://aws.amazon.com/amplify/)
[![Amazon Bedrock](https://img.shields.io/badge/Amazon-Bedrock_Converse-232F3E?style=flat-square&logo=amazon-aws)](https://aws.amazon.com/bedrock/)
[![Angular 22](https://img.shields.io/badge/Angular-22-DD0031?style=flat-square&logo=angular)](https://angular.io/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.168-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

---

## Live Links & Demo

- **Live Web App (AWS Amplify Gen 3 Free Tier):** https://sendaops.amplify.app
- **Git-Connected Mirror (us-east-2):** https://sendaops-vfyf29.amplify.app
- **Demo Video (1:25 HD):** https://youtu.be/rMuFiBKJSRU
- **Backend API & Interactive OpenAPI Docs:** https://sendaops.3-145-211-61.sslip.io/docs
- **GitHub Repository:** https://github.com/devgrup273-hash/sendaops
- **AWS Agent Toolkit Evidence (`aws-amplify` v3):** [docs/AGENT_TOOLKIT_EVIDENCE.md](docs/AGENT_TOOLKIT_EVIDENCE.md)

> **Honest Demo Boundary:** SendaOps runs on session-isolated synthetic workspaces (`X-Workspace-Id` / `?ws=`). Route polylines, distances, and drive durations are calculated dynamically via **AWS Location Service**, while shipment progress on the map is milestone/ETA-driven — never fabricated phone GPS telemetry or real customer PII.

---

## Why SendaOps?

Small distributors in Latin America still coordinate branch transfers and local deliveries across chaotic WhatsApp groups and spreadsheets. Enterprise fleet software requires driver apps and hardware trackers they do not want to deploy.

SendaOps gives dispatch teams one lightweight workspace:
1. Paste a plain-text order or transfer message -> **Amazon Bedrock Tool Use** validates corridors and creates a tracked dispatch.
2. View **real road geometry & corridor metrics** on an interactive map powered by **AWS Location Service** and **Chart.js** analytics.
3. Share a **scannable SVG QR tracking link** (`?tracking=<id>&ws=<workspace>`) protected by **Bedrock Guardrails** so recipients can ask status questions without ever exposing their 4-digit confirmation PIN.

---

## Architecture

```mermaid
flowchart LR
    U["Dispatcher / Receiver (Browser & Mobile)"] --> A["AWS Amplify Gen 3 (Angular 22 SPA · Free Tier)"]
    A -->|"HTTPS + X-Workspace-Id / ?ws="| C["Caddy Reverse Proxy"]
    C -->|"127.0.0.1:8001"| F["FastAPI + SQLite WAL"]
    F -->|"Converse API + Tool Use + Predictive AI"| B["Amazon Bedrock (Claude Haiku 4.5)"]
    F -->|"ApplyGuardrail + Perimeter Filter"| G["Amazon Bedrock Guardrails (Zero-PIN Leak)"]
    F -->|"CalculateRoute (HERE)"| L["AWS Location Service"]
```

---

## Key Capabilities

- **Amazon Bedrock Smart Dispatcher (`POST /api/agent/dispatch`):** Parses natural-language orders (`"Urgent delivery to Santa Ana for Central Pharmacy order CP-771"`) via Bedrock Tool Use (`list_hub_routes`, `create_dispatch`) and returns real **FinOps telemetry** (engine, model ID, latency in ms, input/output tokens, estimated USD cost).
- **Route & Incident Copilot (`POST /api/agent/triage`) & Predictive AI (`/api/predict/*`):** Evaluates corridor congestion, classifies delay risk (`LOW` / `MEDIUM` / `HIGH`), suggests route optimization or batch consolidation, and drafts copy-ready customer/branch updates.
- **Interactive Map with AWS Location Service (`GET /api/map/data`, `GET /api/shipments/{id}/route`):** Renders real truck route polylines, distances, travel times, status filters, satellite/street toggle, and heatmap overlays in Leaflet.js.
- **Analytics Dashboard:** Live SVG & CSS distribution metrics across dispatch status, movement types, delivery windows, and recent activity.
- **PIN-Safe Public Tracking, Guardrails & QR Receipt (`GET /api/tracking/{id}/qr.svg`, `POST /api/tracking/{id}/ask`, `POST /api/tracking/{id}/confirm`):** Generates cross-device QR codes, blocks prompt-injection and PIN extraction attempts in `/ask`, confirms delivery with a 4-digit PIN, and exports a Proof-of-Delivery JSON receipt.
- **Bilingual Ops & Isolated Demo Sessions:** English default UI with an instant `EN / ES` toggle, `Corridors & Hubs` capacity view (`GET /api/corridors`), and one-click `Reset Demo`.

---

## Estimated Operating Cost (FinOps)

| AWS Service | Usage / Tier | Estimated Monthly Cost |
| :--- | :--- | :--- |
| **AWS Amplify Gen 3** | Static SPA hosting + global CloudFront CDN (`Free Tier`) | **\$0.00 / month** |
| **Amazon Bedrock** (`us.anthropic.claude-haiku-4-5-20251001-v1:0`) | ~300–600 dispatches/mo (~1.5k–3.4k tokens/call; ~\$0.002–\$0.005/dispatch measured in live telemetry) | **~\$0.60 – \$2.50 / month** |
| **AWS Location Service** (`sendaops-routes`, HERE) | `CalculateRoute` (\$0.50 / 1,000 requests after trial) | **< \$0.15 / month** |
| **Backend Compute (EC2 Shared Demo)** | FastAPI + SQLite WAL behind Caddy | **\$0.00 – \$8.50 / month** *(shared `t3.small` demo host or Free Tier `t2.micro`)* |

---

## AWS Agent Toolkit & Amplify Gen 3 Setup Proof

This application was built and deployed using the **AWS Agent Toolkit** (`aws-amplify` skill `v3`) and the **`aws amplifygen3`** CLI (`amplify.jsonc` with `pnpm install --frozen-lockfile`, `pnpm build`, output directory `dist/sendaops/browser`, and SPA fallback `/index.html`).

See full CLI installation & deployment verification logs in [docs/AGENT_TOOLKIT_EVIDENCE.md](docs/AGENT_TOOLKIT_EVIDENCE.md).

---

## Local Development

### Prerequisites

- Node.js 22+ and `pnpm` 10+
- Python 3.12+

### 1. Run FastAPI Backend

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
PYTHONPATH=backend uvicorn app.main:app --reload --port 8000
```

### 2. Run Angular Frontend

```bash
pnpm install
pnpm start
```

Open `http://localhost:4200`. API requests to `/api/*` proxy to `http://127.0.0.1:8000` via `proxy.conf.json`.

### 3. Tests & Build Verification

```bash
# Backend lint & unit tests (Ruff + Pytest)
ruff check backend
PYTHONPATH=backend pytest -v backend/tests

# Frontend unit tests & production build (Vitest + Angular)
pnpm test
pnpm build

# End-to-end tests (Playwright)
pnpm test:e2e
```

---

## Project Structure

```text
sendaops/
├── amplify.jsonc                  # AWS Amplify Gen 3 build & SPA config
├── angular.json                   # Angular 22 build, Leaflet & Font Awesome assets
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI endpoints & CORS
│   │   ├── agent.py               # Amazon Bedrock Converse + Tool Use + Guardrails
│   │   ├── location.py            # AWS Location Service (CalculateRoute)
│   │   ├── predictive.py          # AI delay prediction & route optimization
│   │   ├── geo_data.py            # El Salvador hub coordinates
│   │   └── store.py               # SQLite WAL workspace-isolated persistence
│   └── tests/test_api.py          # Backend unit & concurrency tests
├── docs/
│   └── AGENT_TOOLKIT_EVIDENCE.md  # AWS Agent Toolkit & Amplify Gen 3 CLI proof
├── e2e/                           # Playwright E2E specs & demo recording
├── public/config.json             # Hosted FastAPI base URL config
└── src/app/
    ├── map/map.component.ts       # Interactive Leaflet + AWS Location map
    ├── analytics/                 # Live SVG & CSS logistics charts
    ├── predictive/                # Bedrock predictive insights UI
    ├── app.component.ts / .html   # Main console, AI dispatch, QR & public tracking
    └── i18n.ts                    # English / Spanish dictionaries
```

---

## License

Released under the [MIT License](LICENSE).
