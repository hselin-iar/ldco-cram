# DM Cram

Study tool for the Digital Marketing end-sem (SE-IT), built on the same engine as LDCO Cram: Learn / Test cards, cloze, typing board, AI grading, Doubt Room, search, stars, cheat sheets and a Lab. Content covers all five syllabus units, with extra depth (more cards, diagrams and a full exam answer for every question-bank question) on what the teacher's slides and question banks in `source/` emphasise.

## Start
Online (no AI features): https://hselin-iar.github.io/ldco-cram/digitalmarketing/

Double-click `start.command`, or run `node server.mjs` in this folder and open http://localhost:5183.
(Opening `index.html` directly also works, but without AI grading and the Doubt Room.) It uses port 5183, so it can run next to LDCO Cram (5182).
AI features use your Claude Code login (`claude` CLI), so no API key is needed.

## What's in it
- **Cards** for every syllabus topic: definitions, concepts, lists, processes, comparisons (tables), formulas with worked examples, platform how-tos (Meta Ads Manager, YouTube Studio, Search Console…), real brand examples, case studies and exam questions. Diagrams: marketing funnel (B2C/B2B), mind maps, process steps, cycles (consumer decision journey), timelines (evolution of DM, SEO phases), bar charts, campaign trees.
- **Lab → Practice**: endless generated metric problems, checked automatically, each with the worked solution: CTR, conversion rate, CPC/CPM, CPA/CPL, ROI/ROAS, CAC/CLV, reach & frequency, e-mail metrics, buying models, bounce rate, budget split, engagement rate, Facebook budget, A/B test lift, YouTube earnings & YPP eligibility, keyword density, organic traffic, SEO audit KPIs, affiliate commission, influencer cost per engagement, AI personalisation lift, chatbot savings, OTT cost per completed view. Cards with a **Practise this** button jump to the matching drill.
- **Lab → Tools** (also embedded in the relevant cards): campaign metrics calculator, CAC vs CLV, funnel calculator, buying models compared, engagement rate & YouTube earnings, Google SERP snippet & on-page checker, keyword density analyser, UTM link builder.
- **Cheat sheet** per unit (printable) with the exam-day checklist.

## Keys
| Where | Key | Does |
|---|---|---|
| Learn | just start typing | typing board over the card (Enter closes it, Shift+Enter new line, Ctrl/⌘+B hides the card fully, Esc closes) |
| Learn | Tab | switch this card between Learn and Test |
| Learn | ← → | previous / next card |
| Learn | Alt+C | cloze: cover the keywords (click a cover to peek) |
| Learn | Alt+S | star the card |
| Lab | Enter | next field → check → next problem |
| anywhere | Alt+D | Doubt Room (AI tutor that knows the current card or Lab problem and can search the web) |
| anywhere | Ctrl/⌘+K | search all cards |
| anywhere | Alt+F | focus mode: fullscreen, no sidebar, bigger card (Esc leaves it) |
| anywhere | Alt+L / Alt+P | light/dark theme / sepia tint (also in the bottom-left dock) |
| Test tab / test session | Ctrl/⌘+Enter | grade your answer (AI grades meaning, not wording) |

Progress lives in the browser's localStorage (separate from LDCO Cram's). Reset it per topic (↺), per unit, or everything from the home page or the sidebar.

## Card format
`content/unitN.js` pushes `{ unit, title, cheat, checklist, topics: [{ id, title, cards }] }` into `window.CRAM`. Each card: `id`, `kind` (def, concept, list, method, process, compare, formula, numerical, pyq, case, example, platform, table), `q`, `a` (markdown), `keys` (grading keywords), optional `tip`, `dg` (diagram specs, see the comments in `diagrams.js`), `viz` (a tool id: metrics, clv, funnel, buying, social, serp, density, utm) and `drill` (a Lab drill id). `BRIEF.md` documents the full format.

Checks: `node scripts/check-content.js` (cards), `node scripts/check-drills.js` (every Lab drill is generated hundreds of times and must accept its own answer), `node scripts/render-unit.js N out.html` (all diagrams of a unit on one page, to eyeball).

## Files
`app.js` (UI) · `lab.js` (Lab framework) · `drills/unitN.js` (Lab generators) · `tools.js` (interactive tools) · `diagrams.js` (SVG renderer) · `content/` (cards) · `source/` (the slides, question banks, their extracted text, the syllabus) · `server.mjs` (local helper for AI grading and the Doubt Room).
