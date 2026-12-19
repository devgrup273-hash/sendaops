# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: demo-video.spec.ts >> 🎥 SendaOps Demo Video >> Generate complete demo video for competition
- Location: e2e/demo-video.spec.ts:20:3

# Error details

```
Test timeout of 300000ms exceeded.
```

```
Error: locator.scrollIntoViewIfNeeded: Test timeout of 300000ms exceeded.
Call log:
  - waiting for locator('text=Mapa de Envíos').first()

```

# Page snapshot

```yaml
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
          - generic [ref=e35]: ws-de124567-cd8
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
      - region "Smart Dispatch from plain text" [ref=e77]:
        - generic [ref=e78]:
          - generic [ref=e79]:
            - generic [ref=e80]: AMAZON BEDROCK AI DISPATCHER
            - heading "Smart Dispatch from plain text" [level=2] [ref=e81]
            - paragraph [ref=e82]: Paste an order or transfer request — AI checks hub corridors and creates the dispatch.
          - generic [ref=e83]:
            - button "⚡ Urgent pharmacy" [ref=e84] [cursor=pointer]
            - button "⚡ Branch transfer" [ref=e85] [cursor=pointer]
        - generic [ref=e86]:
          - generic [ref=e87]: Smart Dispatch from plain text
          - textbox "Smart Dispatch from plain text" [ref=e88]:
            - /placeholder: e.g. Urgent transfer to San Miguel for East Branch ref TR-4100
          - button "Run AI Dispatch" [ref=e89] [cursor=pointer]
      - generic [ref=e91]:
        - generic [ref=e92]:
          - generic [ref=e93]:
            - generic [ref=e94]: DISTRIBUTION VISIBILITY
            - heading "Recent dispatches" [level=2] [ref=e95]
          - button "View all →" [ref=e96] [cursor=pointer]
        - generic [ref=e97]:
          - generic [ref=e98]:
            - group "Filter by type" [ref=e99]:
              - button "All" [pressed] [ref=e100] [cursor=pointer]
              - button "Customer deliveries" [ref=e101] [cursor=pointer]
              - button "Branch transfers" [ref=e102] [cursor=pointer]
            - group "Filter by status" [ref=e103]:
              - button "All statuses" [pressed] [ref=e104] [cursor=pointer]
              - button "In Transit" [ref=e105] [cursor=pointer]
              - button "Out for Delivery" [ref=e106] [cursor=pointer]
              - button "Incident" [ref=e107] [cursor=pointer]
          - search [ref=e108]:
            - generic [ref=e109]:
              - generic [ref=e110]: ⌕
              - searchbox "Search dispatch" [ref=e111]
        - table [ref=e113]:
          - rowgroup [ref=e114]:
            - row [ref=e115]:
              - columnheader "RECIPIENT / REFERENCE" [ref=e116]
              - columnheader "DESTINATION" [ref=e117]
              - columnheader "STATUS" [ref=e118]
              - columnheader "UPDATED" [ref=e119]
              - columnheader [ref=e120]
          - rowgroup [ref=e121]:
            - row [ref=e122] [cursor=pointer]:
              - cell "Connect FastAPI to load workspace demo dispatches." [ref=e123]
        - generic [ref=e124]:
          - generic [ref=e125]: Showing 0 / 0
          - generic [ref=e126]: Honest demo · No simulated live GPS
      - generic [ref=e128]:
        - generic [ref=e129]: © 2026 SendaOps · Distribution Control
        - generic [ref=e130]:
          - button "Architecture & Cost" [ref=e131] [cursor=pointer]
          - generic [ref=e132]: ·
          - button "Privacy" [ref=e133] [cursor=pointer]
```