# SendaOps

**Every dispatch, visible from departure to delivery.**

SendaOps is an independent B2B & retail logistics operations console and public tracking app built with **Angular 22**, **FastAPI**, **SQLite (WAL)**, **Amazon Bedrock (Converse API + Tool Use + Guardrails)**, and **AWS Amplify Gen 3**.

- **Live Production App (AWS Amplify Gen 3):** https://sendaops.amplify.app
- **Live API Endpoint (FastAPI + Amazon Bedrock):** https://sendaops.3-145-211-61.sslip.io/api/health

> **Honest Hackathon Demo:** SendaOps operates on synthetic demo workspaces isolated per session (`X-Workspace-Id` / `?ws=`), without simulated live GPS coordinates, authentication accounts, or real customer PII.

---

## Why SendaOps?

Small and mid-sized distributors coordinate branch transfers and customer deliveries through scattered WhatsApp threads and spreadsheets without wanting forced mobile installs or pricey GPS hardware. SendaOps turns plain-text dispatch messages into validated routes, equips dispatchers with corridor risk triage, and shares **PIN-safe QR tracking links** with recipients.

---

## Architecture

```mermaid
flowchart LR
    U["Dispatcher / Receiver (Desktop & Mobile)"] --> A["AWS Amplify Gen 3 (Angular 22 SPA)"]
    A -->|"HTTPS + X-Workspace-Id / ?ws="| C["Caddy Reverse Proxy"]
    C -->|"127.0.0.1:8001"| F["FastAPI + SQLite WAL"]
    F -->|"Converse API + Tool Use"| B["Amazon Bedrock (Claude Haiku 4.5 / Nova)"]
    F -->|"ApplyGuardrail + Perimeter Check"| G["Bedrock Guardrail (Zero-PIN Leak)"]
```

### Core Capabilities

1. **Amazon Bedrock Smart Dispatcher (`POST /api/agent/dispatch`)**
   - Converts natural-language dispatch messages into structured shipments via Bedrock Tool Use (`list_hub_routes`, `create_dispatch`).
   - Returns real **FinOps telemetry** (engine, model ID, latency in ms, input/output tokens, tools executed, and estimated USD cost).
   - Includes a verified deterministic local fallback when running offline without AWS credentials.
2. **Route & Incident Copilot (`POST /api/agent/triage`)**
   - Analyzes route congestion across the workspace (`get_shipment_and_corridor_state`), assigns risk (`LOW` / `MEDIUM` / `HIGH`), suggests operational mitigation, and drafts a copy-ready customer/branch notice.
3. **PIN-Safe Public Tracking, Guardrails & QR Confirmation (`GET /api/tracking/{id}/qr.svg`, `POST /api/tracking/{id}/ask`, `POST /api/tracking/{id}/confirm`)**
   - Generates real scannable SVG QR codes carrying `?tracking=<id>&ws=<workspace>` for instant cross-device lookup.
   - Hosts a public Tracking Assistant protected by perimeter injection filters, AWS Bedrock Guardrails, and strict schema filtering (`receiptCode` never enters public JSON or LLM context).
   - Allows 4-digit PIN receipt confirmation and exports a verifiable **Proof-of-Delivery JSON receipt**.
4. **Live Corridors & Bilingual UI (`GET /api/corridors`)**
   - Displays hub corridor capacity, distances, typical windows, and incident counts.
   - English default UI with an instant `EN / ES` toggle.

---

## Estimated Operating Cost (FinOps)

| Component | Tier / Model | Estimated Cost |
| :--- | :--- | :--- |
| Frontend Hosting & CDN | AWS Amplify Gen 3 (Free Tier) | **\$0.00 / month** |
| AI Dispatch & Route Triage | Amazon Bedrock (`us.anthropic.claude-haiku-4-5-20251001-v1:0`, ~450 tokens/call) | **~\$0.001 / dispatch** (~\$1.00 per 1,000 dispatches) |
| Public Tracking Q&A | Amazon Bedrock Guardrail + Converse | **< \$0.001 / question** |
| Backend Runtime | FastAPI + SQLite WAL on EC2 | Shared demo compute |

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

Interactive API docs are available at `http://localhost:8000/docs`.

### 2. Run Angular Frontend

```bash
pnpm install
pnpm start
```

Open `http://localhost:4200`. Dev calls to `/api/*` are proxied to `http://127.0.0.1:8000` via `proxy.conf.json`.

### 3. Verification & Tests

```bash
# Backend lint & unit tests
ruff check backend
PYTHONPATH=backend pytest -v backend/tests

# Frontend unit tests & production build
pnpm test
pnpm build
```

---

## AWS Amplify Gen 3 & Production Configuration

- `amplify.jsonc` configures static SPA hosting (`dist/sendaops/browser`) with `/index.html` fallback on AWS Amplify Gen 3.
- For hosted environments, set your public FastAPI base URL in `public/config.json`:
  ```json
  {
    "apiBaseUrl": "https://your-api-domain.example.com"
  }
  ```
- Restrict backend CORS origins via `SENDAOPS_ALLOWED_ORIGINS` (for example `https://main.<app-id>.amplifyapp.com`).
- Optional Bedrock environment variables on the backend:
  - `AWS_REGION` (default `us-east-1`)
  - `BEDROCK_MODEL_ID` (default `us.anthropic.claude-haiku-4-5-20251001-v1:0`)
  - `BEDROCK_GUARDRAIL_ID` and `BEDROCK_GUARDRAIL_VERSION`

---

## License

Released under the [MIT License](LICENSE).
<!-- Auto-deploy test 2026-12-12 13:54:47 -->
