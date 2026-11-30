# LDCO Cram

Study tool for the Logic Design & Computer Organization end-sem, built from the five unit PDFs (`source/Unit_1_Number_Systems.pdf` … `Unit_5_Multiprocessor.pdf`). It reuses the CG Cram engine: Learn / Test cards, cloze, typing board, AI grading, Doubt Room, search, stars, cheat sheets and a Lab. The content and the Lab are LDCO-specific.

## Start
Double-click `start.command`, or run `node server.mjs` here and open http://localhost:5182.
(Opening `index.html` directly also works, but without AI grading and the Doubt Room.)
AI features use your Claude Code login (`claude` CLI), so no API key is needed.

## What's in it
- **Cards** for every section of the five units: definitions, procedures, comparisons, truth/excitation/state tables, worked numericals, circuit and IC cards (pin diagrams), synchronous designs and exam questions. Diagrams are drawn from the PDFs: gate-level circuits, K-maps with loops, IC pin-outs, bit fields (IEEE 754, address splits), timing waveforms, FSM state diagrams, pipeline charts and block diagrams.
- **Lab → Practice**: generated numericals that are checked automatically and show the worked solution (base conversion, complements, binary arithmetic, IEEE 754, K-map minimisation, MUX/decoder realisations, flip-flop and counter problems, cache mapping, pipeline speed-up …). Cards with a **Practise this** button jump to the matching drill.
- **Lab → Tools** (also embedded in the relevant cards): base converter, IEEE 754 encoder/decoder, signed-arithmetic calculator, truth table / canonical forms, K-map minimiser, flip-flop & counter simulator, cache simulator, pipeline timing calculator.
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

Progress lives in the browser's localStorage. Reset it per topic (↺), per unit, or everything from the home page or the sidebar.

## Card format
`content/unitN.js` pushes `{ unit, title, cheat, checklist, topics: [{ id, title, cards }] }` into `window.CRAM`. Each card: `id`, `kind` (def, concept, list, method, algo, compare, formula, trace, numerical, pyq, case, circuit, ic, design, table), `q`, `a` (markdown), `keys` (grading keywords), optional `tip`, `dg` (diagram specs, see the comments in `diagrams.js`), `viz` (a tool id: base, ieee, arith, truth, kmap, ff, cache, pipe) and `drill` (a Lab drill id). `BRIEF.md` documents the full format.

Checks: `node scripts/check-content.js` (cards), `node scripts/check-drills.js` (every Lab drill is generated hundreds of times and must accept its own answer).

## Files
`app.js` (UI) · `lab.js` (Lab framework) · `drills/unitN.js` (Lab generators) · `tools.js` (interactive tools) · `logic.js` (number-system / Boolean / K-map engine) · `diagrams.js` (SVG renderer) · `content/` (cards) · `source/` (the PDFs and their text) · `server.mjs` (local helper for AI grading and the Doubt Room).
