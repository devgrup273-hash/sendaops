# 🎥 SendaOps - Demo Video Script (2:45 min)

**Target:** AWS Amplify Ideas Competition judges  
**Goal:** Show functional features + AWS Bedrock integration  
**Duration:** 2:45 minutes

---

## ⏱️ TIMELINE

| Time | Section | What to Show |
|------|---------|--------------|
| 0:00-0:20 | Intro | Problem + Solution |
| 0:20-0:50 | Interactive Map | Real-time tracking |
| 0:50-1:20 | Analytics | Charts + metrics |
| 1:20-2:00 | AI Dispatcher | Natural language → dispatch |
| 2:00-2:30 | Predictive AI | Delay prediction + optimization |
| 2:30-2:45 | Closing | Tech stack + call to action |

---

## 🎬 SCRIPT

### 0:00-0:20 — INTRO (20 sec)
**[Show browser opening https://sendaops-vfyf29.amplify.app]**

> "SendaOps solves logistics coordination for small distributors in El Salvador.  
> Built with AWS Amplify Gen 3, Amazon Bedrock, and Angular 22.  
> Real-time tracking, AI-powered routing, and predictive analytics—all for less than $1 per month."

**Visual:** Homepage loads, show logo and dashboard

---

### 0:20-0:50 — INTERACTIVE MAP (30 sec)
**[Scroll down to map section]**

> "First feature: Interactive real-time tracking.  
> Six cities across El Salvador visualized with Leaflet.js.  
> Each marker represents an active shipment.  
> Hover to see details: reference number, destination, current status.  
> Routes are calculated dynamically between hubs."

**Actions:**
1. Hover over 2-3 markers to show tooltips
2. Zoom in/out on map
3. Click marker to highlight

---

### 0:50-1:20 — ANALYTICS DASHBOARD (30 sec)
**[Scroll to analytics section]**

> "Second: Dynamic analytics powered by Chart.js.  
> Four real-time charts showing:  
> Status distribution—most shipments in transit.  
> Movement types—branch transfers versus customer deliveries.  
> Average delivery times by destination.  
> Weekly trends showing growth.  
> These update automatically as new dispatches are created."

**Actions:**
1. Point to each chart as you mention it
2. Hover to show tooltips on charts

---

### 1:20-2:00 — AI DISPATCHER (40 sec)
**[Scroll to "Smart Dispatch from plain text"]**

> "Third: AI-powered dispatch creation using Amazon Bedrock.  
> Instead of filling forms, just type in natural language.  
> Watch this."

**[Type in AI input box]:**
```
Urgent delivery to Santa Ana for Central Pharmacy order PH-991
```

**[Click "Run AI Dispatch"]**

> "Bedrock's Claude Haiku model parses the request,  
> validates the destination corridor using Bedrock Tool Use,  
> and creates the dispatch automatically.  
> Works in English or Spanish."

**Visual:** Watch response appear, scroll to show new dispatch in list

---

### 2:00-2:30 — PREDICTIVE AI (30 sec)
**[Scroll to "IA PREDICTIVA" panel]**

> "Fourth: Predictive AI for proactive operations.  
> Click 'Urgent shipment' to analyze delay risk."

**[Click button, wait for response]**

> "Bedrock analyzes route conditions, weather, traffic patterns,  
> calculates risk level—in this case LOW—  
> and suggests alternative corridors if needed.  
> This prevents delays before they happen."

**Visual:** Show full AI response with risk analysis

---

### 2:30-2:45 — CLOSING (15 sec)
**[Show browser URL bar clearly]**

> "Built with AWS Amplify Gen 3 Free Tier, Amazon Bedrock, and FastAPI.  
> Total monthly cost: under one dollar.  
> Try it live at sendaops-vfyf29.amplify.app.  
> Code on GitHub. Thank you."

**[Fade to black with URLs visible]**

---

## 📋 CHECKLIST BEFORE RECORDING

### Technical Setup
- [ ] Clear browser cache and cookies
- [ ] Close all other tabs and notifications
- [ ] Set browser zoom to 100%
- [ ] Use clean browser profile (no extensions visible)
- [ ] Test microphone audio levels
- [ ] Screen resolution: 1920x1080 (Full HD)

### Content Prep
- [ ] Backend is running (test API: https://sendaops.3-145-211-61.sslip.io/docs)
- [ ] Frontend is deployed latest version
- [ ] At least 5 dispatches exist in database (for map/analytics)
- [ ] AI Dispatcher input box is empty
- [ ] Clear console logs (F12 → clear)
- [ ] Language set to English

### Recording Settings
- [ ] Screen recorder ready (QuickTime/OBS/Loom)
- [ ] Record full screen OR browser window only
- [ ] Cursor highlighting enabled (optional)
- [ ] 1920x1080 resolution
- [ ] 30fps minimum
- [ ] MP4 format

---

## 🎙️ RECORDING TIPS

1. **Speak slowly and clearly** - Judges may not be native English speakers
2. **Pause 2 seconds** between sections - Easier to edit
3. **Show, don't just tell** - Let features speak for themselves
4. **Zoom in on important text** - Make sure details are visible
5. **Keep mouse movements smooth** - No frantic clicking
6. **Smile in your voice** - Enthusiasm is contagious
7. **If you mess up, pause and restart that section** - Don't start over entirely

---

## 🛠️ POST-PRODUCTION (Optional)

If you want to edit:
- **Add title cards** at 0:00 with logo
- **Add text overlays** highlighting key numbers ("< $1/month", "Claude Haiku 4.5")
- **Speed up wait times** (like AI responses) to 1.5x
- **Background music** (low volume, non-distracting)
- **End card** with URLs and QR code

**Tools:**
- iMovie (Mac) - Free, simple
- DaVinci Resolve (Mac/Windows) - Free, professional
- Kapwing (Web) - Free, online editor

---

## 📤 UPLOAD & SUBMIT

1. **YouTube:**
   - Title: "SendaOps - AI-Powered Logistics on AWS Amplify | AWS Amplify Ideas Competition"
   - Description: (paste from below)
   - Tags: aws, amplify, bedrock, angular, logistics, ai, hackathon
   - Visibility: **Public** or **Unlisted** (depending on competition rules)

2. **Description Template:**
```
SendaOps: AI-powered logistics operations console for small distributors.

Built with:
- AWS Amplify Gen 3 (hosting, CI/CD)
- Amazon Bedrock (Claude Haiku 4.5)
- Angular 22 (frontend)
- FastAPI (backend)
- Leaflet.js (interactive maps)
- Chart.js (analytics)

Features:
✅ Real-time shipment tracking
✅ AI-powered dispatch creation
✅ Predictive delay analysis
✅ Route optimization
✅ Interactive analytics

Cost: < $1/month using AWS Free Tier

🔗 Live Demo: https://sendaops-vfyf29.amplify.app
📂 GitHub: https://github.com/devgrup273-hash/sendaops
📝 Article: [builder.aws.com link after publish]

#AWSAmplify #AmazonBedrock #Hackathon #Logistics #AI
```

3. **Copy YouTube URL** and paste into:
   - Competition submission form
   - Article on builder.aws.com (replace `[YouTube link]`)
   - GitHub README (update video section)

---

## ✅ FINAL CHECKLIST

Before submitting video:
- [ ] Duration < 3 minutes
- [ ] Shows all 4 key features (map, analytics, AI dispatcher, predictive AI)
- [ ] Demonstrates Amazon Bedrock integration clearly
- [ ] Shows live URL in browser
- [ ] Audio is clear and understandable
- [ ] No personal information visible (emails, passwords, etc.)
- [ ] Video is public/unlisted on YouTube
- [ ] Added to builder.aws.com article
- [ ] Added to GitHub README

---

## 🎯 KEY MESSAGES TO EMPHASIZE

1. **"Built with AWS Amplify Gen 3"** - Say it in first 10 seconds
2. **"Amazon Bedrock with Claude Haiku 4.5"** - Mention model name
3. **"Less than $1 per month"** - Emphasize cost efficiency
4. **"Real-time tracking"** - Show it's not just a mockup
5. **"AI-powered"** - Highlight AI integration, not just UI

---

**Good luck! 🚀**

Remember: The video should **demonstrate functionality**, not explain code.  
Show judges that SendaOps **works right now**, not "could work someday."
