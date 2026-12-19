# SendaOps — Synchronized Demo Video & AI Voiceover Guide (1:25 min / 85.4 s)

> **HD Video File (`1280×720`, `85.4 s`):** `private/sendaops-demo-hd.webm`  
> **Amazon Polly Neural Clips (`Matthew`):** `private/voiceover/*.mp3`  
> **Live App Shown:** https://sendaops.amplify.app  
> **Mandatory Rule Checklist:**
> - ✅ Under 3 minutes (exact runtime: **1:25 / 85.4 s** at `1280×720`)
> - ✅ Verbal mention of **"Amplify your Ideas Competition"** in `01-intro-corridors.mp3`
> - ✅ Public upload on YouTube or Vimeo (no copyrighted music or third-party logos)
> - ✅ Description **must start** with `#AWSAmplifyCompetition`

---

## Timeline & Generated Audio Clips (Exact Measured Durations)

| Video Window | Audio Clip (`private/voiceover/`) | Clip Length | Recommended Timeline Start | Spoken Script (`Matthew` Neural) |
| :--- | :--- | :--- | :--- | :--- |
| `0:00 – 0:11` | `01-intro-corridors.mp3` | **13.22 s** | `0:00` | *"Hi everyone! I built SendaOps for the Amplify your Ideas Competition. Deployed on AWS Amplify Gen 3, SendaOps lets small distributors manage deliveries and branch corridors without messy spreadsheets or forced driver apps."* |
| `0:11 – 0:28` | `02-map-location.mp3` | **9.26 s** | `0:14` | *"On the live map, SendaOps calls AWS Location Service for real road routes, distances, and drive times—complete with congestion heatmaps and satellite mode."* |
| `0:28 – 0:40` | `03-analytics-predictive.mp3` | **7.13 s** | `0:27` | *"Real-time analytics track fleet performance, while Amazon Bedrock predicts delay risk and explains operational factors inside the workspace."* |
| `0:40 – 0:53` | `04-smart-dispatch.mp3` | **10.82 s** | `0:39` | *"Instead of manual entry, dispatchers paste plain text into the AI Dispatcher. Bedrock Tool Use validates corridors, creates the shipment, and logs exact token latency and FinOps cost."* |
| `0:53 – 1:03` | `05-qr-triage.mp3` | **7.03 s** | `0:52` | *"Every dispatch generates a scannable SVG QR code, and the Route Copilot drafts instant customer updates for delayed incidents."* |
| `1:03 – 1:14` | `06-tracking-guardrail-pin.mp3` | **8.47 s** | `1:02` | *"The public tracking link protects the 4-digit delivery PIN—prompt injection attempts are blocked by Bedrock Guardrails before confirmation exports a JSON receipt."* |
| `1:14 – 1:25` | `07-finops-closing.mp3` | **8.04 s** | `1:14` | *"Amplify Gen 3 hosts the frontend on the zero-dollar Free Tier, keeping total AI and routing spend under a few dollars a month. Thanks for watching!"* |

- **Combined Single Track (`sendaops-full-narration-matthew.mp3`):** `70.08 s` total (fits cleanly inside the `85.4 s` video with natural pauses). Using the 7 separate `.mp3` clips lets you align every single sentence to the exact visual transition!

---

## How to Combine Video + Voice for Free (No Watermark)

1. Open **Microsoft Clipchamp** (`https://app.clipchamp.com`, free web editor — exports **1080p/720p MP4 with zero watermark**) or **CapCut Desktop** (free tier).
2. Import:
   - `sendaops/private/sendaops-demo-hd.webm` -> place on the Video track.
   - The 7 `.mp3` files from `sendaops/private/voiceover/` -> place on the Audio track at the timestamps in the table above (`0:00`, `0:14`, `0:27`, `0:39`, `0:52`, `1:02`, `1:14`).
3. Play through once to verify each voice clip aligns cleanly with what is on screen (you can nudge any clip ±1 s or freeze any frame for 1 s if needed).
4. Export as **MP4 (720p or 1080p)** and upload **Public** to YouTube / Vimeo.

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
