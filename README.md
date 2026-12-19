# 🚀 SendaOps - AWS Bedrock Hackathon 2024

**Every dispatch, visible from departure to delivery with AI-powered intelligence.**

SendaOps is a **B2B & retail logistics operations console** featuring real-time mapping, predictive analytics, and AI-powered routing — built exclusively for the **AWS Bedrock Hackathon 2024**.

[![AWS Bedrock](https://img.shields.io/badge/AWS-Bedrock_Haiku_4.5-FF9900?style=for-the-badge&logo=amazon-aws)](https://aws.amazon.com/bedrock/)
[![AWS Amplify](https://img.shields.io/badge/AWS-Amplify_Gen_3-FF9900?style=for-the-badge&logo=aws-amplify)](https://aws.amazon.com/amplify/)
[![Angular](https://img.shields.io/badge/Angular-22-DD0031?style=for-the-badge&logo=angular)](https://angular.io/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)

## 🔗 Live Demo

<table>
<tr>
<td><strong>🌐 Frontend</strong></td>
<td><a href="https://sendaops-vfyf29.amplify.app">https://sendaops-vfyf29.amplify.app</a></td>
</tr>
<tr>
<td><strong>⚡ Backend API</strong></td>
<td><a href="https://sendaops.3-145-211-61.sslip.io">https://sendaops.3-145-211-61.sslip.io</a></td>
</tr>
<tr>
<td><strong>📂 Repository</strong></td>
<td><a href="https://github.com/devgrup273-hash/sendaops">github.com/devgrup273-hash/sendaops</a></td>
</tr>
<tr>
<td><strong>🎥 Demo Video</strong></td>
<td><a href="[ADD_YOUTUBE_LINK_HERE]">Watch on YouTube</a> (< 3 min)</td>
</tr>
</table>

> **Honest Hackathon Demo:** SendaOps uses synthetic demo workspaces without simulated GPS, authentication, or real customer PII.

---

## ✨ Hackathon Features (Week 1 & 2)

### 🗺️ Interactive Map (Week 1)
**Real-time shipment visualization with Leaflet.js**

![Interactive Map](e2e/screenshots/02-map.png)

- 🌍 6 cities across El Salvador with custom markers
- 📍 Live shipment tracking on interactive map
- 🎯 Hover tooltips with shipment details
- 🔄 Animated routes between origin and destination
- 📱 Fully responsive (desktop + mobile)

**Tech:** Leaflet.js 1.9.4, OpenStreetMap tiles

---

### 📊 Analytics Dashboard (Week 1)
**Dynamic metrics powered by Chart.js**

![Analytics Dashboard](e2e/screenshots/03-analytics.png)

- 📈 **4 Real-time charts:**
  - Distribution by status (donut)
  - Movement type analysis (donut)
  - Average delivery times (bar)
  - Weekly trends (line)
- 🎨 Custom color palette matching brand
- ⚡ Updates automatically with new dispatches

**Tech:** Chart.js 4.6.3, ng2-charts 11.0.0

---

### 🤖 Predictive AI Panel (Week 2)
**AWS Bedrock-powered intelligent routing**

![Predictive AI](e2e/screenshots/04-predictive-ai.png)

#### Features:
- **🔮 Delay Prediction:** Analyzes route conditions and calculates risk (LOW/MEDIUM/HIGH)
- **🛣️ Route Optimization:** Suggests alternative corridors to avoid congestion
- **📦 Consolidation Suggestions:** Identifies opportunities to batch shipments
- **📊 Real-time Analysis:** Powered by Claude Haiku 4.5

#### Endpoints:
```
POST /api/predict/delay
POST /api/predict/optimize-route
POST /api/predict/consolidate
```

**Tech:** Amazon Bedrock Converse API, Claude Haiku 4.5

---

### 💬 Smart Dispatch (Week 2)
**Natural language dispatch creation**

![Smart Dispatch](e2e/screenshots/07a-ai-prompt.png)

**How it works:**
1. Type request in plain English or Spanish:
   ```
   Urgent delivery to Santa Ana for Central Pharmacy order PH-991
   ```
2. AI validates corridor availability via Bedrock Tool Use
3. Dispatch is created automatically with proper routing

**Features:**
- 🌐 Bilingual support (English + Spanish)
- 🔧 Uses Bedrock Tool Use for function calling
- ✅ Validates hub corridors before creating dispatch
- 💰 Shows real FinOps telemetry (cost, tokens, latency)

**Tech:** Bedrock Converse API with Tool Use, Guardrails

---

## 🏗️ Architecture

```mermaid
flowchart TD
    A[User Browser] --> B[AWS Amplify Gen 3]
    B --> C[Angular 22 SPA]
    C --> D[FastAPI Backend]
    D --> E[Amazon Bedrock]
    D --> F[SQLite WAL DB]
    E --> G[Claude Haiku 4.5]
    E --> H[Bedrock Guardrails]
    
    style B fill:#FF9900
    style E fill:#FF9900
    style G fill:#00A4EF
```

### Tech Stack

**Frontend (AWS Amplify)**
- Angular 22 (Standalone Components)
- Leaflet.js 1.9.4 - Interactive maps
- Chart.js 4.6.3 - Analytics charts
- TypeScript 6.0
- SCSS with custom design system

**Backend (EC2 t2.micro)**
- FastAPI 0.115.6
- Python 3.12
- SQLite WAL mode
- Uvicorn ASGI server

**AI & AWS**
- Amazon Bedrock Converse API
- Claude Haiku 4.5 (default model)
- Bedrock Tool Use (function calling)
- Bedrock Guardrails (security)

**Testing & CI/CD**
- Playwright 1.66.0 (E2E tests)
- 13 automated tests
- 8 generated screenshots
- Auto-deployment via git push

---

## 💰 Estimated Operating Cost

| Service | Usage | Monthly Cost |
|---------|-------|--------------|
| AWS Amplify Gen 3 | Static hosting + CDN | **$0.00** (Free Tier) |
| EC2 t2.micro | 750 hrs/month | **$0.00** (Free Tier) |
| Amazon Bedrock | ~10 dispatches/day | **~$0.90** |
| **Total** | | **< $1 USD/month** |

**Per-dispatch cost:** ~$0.0003 USD (Claude Haiku 4.5)

---

## 🎯 Key Features

### Core Logistics
- ✅ Create dispatches (manual + AI)
- ✅ Real-time tracking with QR codes
- ✅ Branch transfers & customer deliveries
- ✅ 4-digit PIN confirmation
- ✅ Proof-of-delivery receipts
- ✅ Hub corridor management

### AI-Powered (Bedrock)
- 🤖 Smart Dispatch from natural language
- 🔮 Predictive delay analysis
- 🛣️ Route optimization
- 📦 Consolidation suggestions
- 🛡️ Guardrails for security
- 💬 Tracking assistant (Q&A)

### UI/UX
- 🗺️ Interactive map (Leaflet.js)
- 📊 Analytics dashboard (Chart.js)
- 🌐 Bilingual (English + Spanish)
- 📱 Fully responsive
- 🎨 Custom design system
- ✨ Smooth animations

---

## 🚀 Quick Start

### Try the Live Demo
1. Visit: https://sendaops-vfyf29.amplify.app
2. Click **"+ New dispatch"** button
3. Fill in:
   - Recipient: `Sucursal Santa Ana`
   - Reference: `TR-DEMO-001`
   - Destination: `Santa Ana`
4. Click **"Create dispatch"**
5. Scroll down to see the map, analytics, and AI predictions

### Use Smart Dispatch
1. Scroll to "Smart Dispatch from plain text"
2. Type: `Urgent delivery to Santa Ana for Central Pharmacy order PH-991`
3. Click **"Run AI Dispatch"**
4. Watch AI create the dispatch automatically

### Try Predictive AI
1. Create a shipment (or select existing one)
2. Scroll to "IA PREDICTIVA" panel
3. Click **"Urgent shipment"**
4. See delay prediction with risk analysis

---

## 🧪 Testing

### Run E2E Tests
```bash
# Install dependencies
pnpm install

# Run all tests
pnpm test:e2e

# Run with UI
pnpm test:e2e:ui

# View report
pnpm test:e2e:report
```

### Test Coverage
- ✅ Dashboard loads correctly
- ✅ Interactive map displays
- ✅ Analytics charts render
- ✅ Predictive AI panel visible
- ✅ Create dispatch modal works
- ✅ Smart Dispatch with AI
- ✅ Language toggle (ES/EN)

**Screenshots auto-generated** in `e2e/screenshots/`

---

## 📂 Project Structure

```
sendaops/
├── src/
│   ├── app/
│   │   ├── map/                    # 🗺️ Interactive map component
│   │   ├── analytics/              # 📊 Analytics dashboard
│   │   ├── predictive/             # 🤖 Predictive AI panel
│   │   ├── app.component.ts        # Main component
│   │   └── i18n.ts                 # Translations (EN/ES)
│   ├── styles.scss                 # Global styles
│   └── index.html
├── e2e/                            # Playwright tests
│   ├── sendaops-demo.spec.ts
│   └── screenshots/                # 8 auto-generated
├── backend/                        # FastAPI backend
│   ├── main.py
│   ├── agent.py                    # Bedrock integration
│   └── data/sendaops.db
├── amplify.yml                     # AWS Amplify config
├── playwright.config.ts
└── README.md
```

---

## 🎓 Technologies & Integrations

### AWS Bedrock Features Used
1. **Converse API** - Natural language processing
2. **Tool Use** - Function calling for dispatch creation
3. **Guardrails** - Security & PII protection
4. **Claude Haiku 4.5** - Fast, cost-effective model

### Frontend Libraries
- **Leaflet.js** - Interactive maps
- **Chart.js** - Data visualization
- **ng2-charts** - Angular wrapper for Chart.js
- **Angular 22** - Latest standalone components

### Backend Features
- **FastAPI** - High-performance async API
- **SQLite WAL** - Zero-config database
- **Bedrock SDK** - boto3 integration
- **CORS** - Cross-origin configured

---

## 🏆 Hackathon Highlights

### Innovation
- ✨ First-class integration with **Bedrock Converse API**
- 🔧 Proper use of **Tool Use** for function calling
- 🛡️ **Guardrails** protecting sensitive data (PINs)
- 🗺️ Unique **map + analytics + AI** combination
- 💬 **Bilingual AI** (English + Spanish)

### Technical Excellence
- 🧪 **13 automated E2E tests** with Playwright
- 📸 **8 auto-generated screenshots**
- 🚀 **CI/CD** with AWS Amplify auto-deployment
- 💰 **FinOps telemetry** on every AI call
- 📱 **Fully responsive** mobile + desktop

### Cost Efficiency
- 💵 **< $1/month** using Free Tier
- ⚡ **Claude Haiku 4.5** - 3x cheaper than GPT-4
- 🎯 **~$0.0003 per dispatch** AI cost
- 📊 Real-time cost tracking

---

## 📸 Screenshots

<details>
<summary>View all screenshots (8 total)</summary>

### Dashboard
![Dashboard](e2e/screenshots/01-dashboard.png)

### Interactive Map
![Map](e2e/screenshots/02-map.png)

### Analytics Dashboard
![Analytics](e2e/screenshots/03-analytics.png)

### Predictive AI
![Predictive AI](e2e/screenshots/04-predictive-ai.png)

### Create Modal
![Create Modal](e2e/screenshots/05-create-modal.png)

### Form Filled
![Form Filled](e2e/screenshots/06a-form-filled.png)

### Smart Dispatch
![Smart Dispatch](e2e/screenshots/07a-ai-prompt.png)

### Language Toggle
![Language Toggle](e2e/screenshots/10-language-toggle.png)

</details>

---

## 📝 Documentation

- **[E2E Testing Guide](E2E-TESTING.md)** - Playwright setup and usage
- **[API Documentation](https://sendaops.3-145-211-61.sslip.io/docs)** - FastAPI interactive docs
- **[Architecture](docs/ARCHITECTURE.md)** - System design details

---

## 🤝 Contributing

This is a hackathon demo project. For production use, consider:
- Replace SQLite with PostgreSQL/RDS
- Add authentication (AWS Cognito)
- Implement rate limiting
- Add monitoring (CloudWatch)
- Scale with ECS/Lambda

---

## 📄 License

MIT License - See [LICENSE](LICENSE) file for details

---

## 🙏 Acknowledgments

- **AWS Bedrock Team** - For the amazing Converse API
- **Leaflet.js** - For the interactive mapping
- **Chart.js** - For beautiful charts
- **FastAPI** - For the excellent Python framework
- **Angular Team** - For Angular 22

---

## 📞 Contact

**Email:** devgrup273@gmail.com  
**GitHub:** [@devgrup273-hash](https://github.com/devgrup273-hash)  
**Project:** SendaOps  
**Hackathon:** AWS Bedrock 2024  

---

<div align="center">

**Built with ❤️ for AWS Bedrock Hackathon 2024**

[Live Demo](https://sendaops-vfyf29.amplify.app) • [Documentation](E2E-TESTING.md) • [API Docs](https://sendaops.3-145-211-61.sslip.io/docs)

</div>
