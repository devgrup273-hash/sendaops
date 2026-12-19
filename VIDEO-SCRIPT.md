# SendaOps — Synchronized Demo Video Voiceover Script (1:25 min / 85.4 s, strictly < 3:00)

> **Recorded HD Video (`1280×720`):** `private/sendaops-demo-hd.webm`  
> **Live App Shown:** https://sendaops.amplify.app  
> **Mandatory Rule Checklist:**
> - ✅ Under 3 minutes (exact runtime: **1:25 / 85.4 s** at `1280×720`)
> - ✅ Verbal mention of **"Amplify your Ideas Competition"** in Scene 1
> - ✅ Public upload on YouTube or Vimeo (no copyrighted music or third-party logos)
> - ✅ Description **must start** with `#AWSAmplifyCompetition`

---

## Voiceover Script (Synced to Video Scenes · ~185 Words)

### `0:00 – 0:12` · Intro & Hub Capacity (`LIVE DEMO API` + `Corridors & Hubs`)
> "Hi everyone! I built **SendaOps** for the **Amplify your Ideas Competition**.  
> Small distributors across Latin America still coordinate deliveries through messy WhatsApp threads. SendaOps gives them one lightweight workspace—deployed on **AWS Amplify Gen 3**—to manage deliveries and branch corridors without forcing drivers to install a mobile app."

### `0:12 – 0:30` · Interactive Map + AWS Location Service
> "Here on the live map, SendaOps calls **AWS Location Service** to compute real road polylines, distances, and drive times. Operators can inspect live route popups, toggle congestion heatmaps, or switch to satellite view."

### `0:30 – 0:44` · Operations Analytics & Bedrock Predictive AI
> "Below the map, real-time analytics track fleet status, while **Amazon Bedrock** powers delay risk forecasting—explaining risk factors, confidence, and estimated minutes of delay right inside the workspace."

### `0:44 – 0:58` · Smart Dispatch with Amazon Bedrock Tool Use + FinOps
> "Instead of manual data entry, dispatchers paste a plain-text message into the AI Dispatcher. **Amazon Bedrock Converse Tool Use** validates corridor data, creates the shipment, and logs exact token latency and FinOps cost—just fractions of a cent per dispatch."

### `0:58 – 1:10` · Scannable QR + Incident Route Triage
> "Every dispatch generates a scannable SVG QR code, and for delayed trips like this incident, the Route Copilot drafts a copy-ready customer update."

### `1:10 – 1:20` · PIN-Safe Public Tracking, Guardrails & Proof of Delivery
> "Opening the public link shows milestone updates without exposing the delivery PIN. When someone tries a prompt-injection attack to extract the PIN, **Bedrock Guardrails** and perimeter filters block it immediately. Once the receiver enters the 4-digit PIN, SendaOps records confirmation and exports a verifiable JSON receipt."

### `1:18 – 1:25` · FinOps Cost & Closing (`Architecture & Cost` modal)
> "Amplify Gen 3 hosting runs on the `$0/month` Free Tier, keeping total AI and routing costs under a few dollars a month. Thanks for watching!"

---

## YouTube / Vimeo Description Template (Copy Exact Top Line!)

```text
#AWSAmplifyCompetition

SendaOps is an independent B2B & retail logistics operations console built for the AWS Amplify Your Ideas Competition (2026) in the #workplace-efficiency category.

Live App (AWS Amplify Gen 3 Free Tier): https://sendaops.amplify.app
GitHub Repository (MIT License): https://github.com/devgrup273-hash/sendaops
API Docs (FastAPI + Amazon Bedrock + AWS Location Service): https://sendaops.3-145-211-61.sslip.io/docs

Key AWS Stack:
- AWS Amplify Gen 3 (Angular 22 SPA hosting + CloudFront CDN)
- Amazon Bedrock Converse API + Tool Use + Predictive Analytics (Claude Haiku 4.5)
- Amazon Bedrock Guardrails (zero-PIN leak protection on public tracking Q&A)
- AWS Location Service (CalculateRoute HERE road geometry)
```
