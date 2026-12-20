# Mastery Lab — Qualitative Keyword-to-URL Mapping & GSC Monitoring Plan

> **Important Note:** Search volumes, keyword difficulty (KD), impressions, and ranking positions are **Unverified** from source code and are marked qualitatively. Use Google Search Console (`https://masterlab-two.vercel.app`) for real performance measurements.

## 1. Primary Hub & Marketing Pages

| URL | Primary Search Intent | Primary Keyword (Qualitative) | Secondary Terms | Indexability |
|---|---|---|---|---|
| `/` | Brand + interactive JS learning platform | interactive JavaScript learning platform | learn JavaScript from first principles, JavaScript execution visualizer | Index |
| `/javascript` | Complete JS tutorial & structured roadmap | JavaScript tutorial and roadmap | learn JavaScript step by step, 124 JavaScript lessons | Index |
| `/blog` | JavaScript engineering guides hub | JavaScript engineering blog | JavaScript concepts explained, JavaScript interview guides | Index |
| `/projects` | Hands-on JS utility coding projects | real-world JavaScript projects | implement debounce, deep clone, event emitter in JS | Index |
| `/daily` | Quick daily JS output prediction practice | daily JavaScript output puzzle | 60-second JavaScript brainteaser, predict JS output | Index |
| `/feed` | Rapid-fire JS practice & timed quiz | JavaScript quick-fire practice quiz | 60-second JS blitz, spot the bug JavaScript | Index |
| `/bug-lab` | Interactive JS frontend bug debugging | JavaScript debugging practice lab | fix stale closures, async race condition bug lab | Index |
| `/milestones` | Personal progress & badge snapshot | N/A (user-specific state) | N/A | **Noindex** |
| `/dashboard`, `/playground`, `/revision`, `/settings`, `/login`, `/register` | Private workspace & auth | N/A | N/A | **Noindex** |

## 2. Blog Cluster Map (12 Non-Overlapping Articles)

| Blog Slug (`/blog/...`) | Cluster | Distinct Search Intent (Non-Cannibalizing) | Linked Interactive Lessons |
|---|---|---|---|
| `what-is-javascript-beginners-guide` | Fundamentals | Beginner overview of JS vs HTML/CSS and browser vs Node.js | `what-is-programming`, `what-is-javascript`, `javascript-vs-ecmascript` |
| `javascript-roadmap-for-beginners` | Fundamentals | Step-by-step learning order before React/TypeScript | `what-is-programming`, `declaration-initialization-assignment`, `closures-lexical-env` |
| `var-vs-let-vs-const-javascript-hoisting-tdz` | Fundamentals | Direct comparison table of `var`, `let`, `const`, TDZ | `hoisting-tdz`, `declaration-initialization-assignment` |
| `javascript-array-map-filter-reduce-explained` | Fundamentals | Pipeline comparison of `map`, `filter`, `reduce`, `forEach` | `closures-lexical-env`, `shallow-vs-deep-copy` |
| `how-javascript-executes-code-internally` | Runtime Internals | High-level engine pipeline: AST → Creation Phase → Stack/Heap | `execution-context-call-stack`, `hoisting-tdz` |
| `javascript-closures-explained-stale-state-examples` | Runtime Internals | **Problem-focused:** Why stale closures break timers & React state | `closures-lexical-env`, `execution-context-call-stack` |
| `shallow-copy-vs-deep-copy-javascript-structuredclone` | Runtime Internals | **Problem-focused:** Why spread mutates nested objects & `structuredClone` | `shallow-vs-deep-copy`, `object-creation-prototypes` |
| `javascript-this-keyword-call-apply-bind-explained` | Runtime Internals | 4-rule priority table for `this` + `call`/`apply`/`bind` | `getters-setters-this`, `object-creation-prototypes` |
| `javascript-event-loop-microtasks-macrotasks-promises` | Async JS | **Output-prediction focus:** Predicting Promise vs `setTimeout` order | `event-loop-queues`, `callbacks-promises-async-await` |
| `javascript-promises-vs-async-await-error-handling` | Async JS | Avoiding `await` waterfalls + Promise combinators comparison | `callbacks-promises-async-await`, `event-loop-queues` |
| `how-to-implement-debounce-and-throttle-javascript` | Practical Patterns | Writing debounce/throttle from scratch + UI use-case matrix | `closures-lexical-env`, `event-loop-queues` |
| `javascript-interview-questions-and-output-challenges` | Practical Patterns | High-signal interview output prediction & reference traps | `hoisting-tdz`, `closures-lexical-env`, `event-loop-queues`, `getters-setters-this` |

## 3. Cannibalization Resolution Summary

| Topic | Concept Lesson URL & Intent | Blog URL & Distinct Intent |
|---|---|---|
| **Closures** | `/javascript/closures-lexical-env` — Interactive reference + Closure Bank Visualizer | `/blog/javascript-closures-explained-stale-state-examples` — Debugging stale state in timers & React |
| **Event Loop** | `/javascript/event-loop-queues` — Interactive reference + Event Loop Visualizer | `/blog/javascript-event-loop-microtasks-macrotasks-promises` — Predicting Promise vs `setTimeout` output order |
| **Shallow vs Deep Copy** | `/javascript/shallow-vs-deep-copy` — Memory reference visualizer & lesson | `/blog/shallow-copy-vs-deep-copy-javascript-structuredclone` — Why spread mutates nested objects & `structuredClone` trade-offs |

## 4. Google Search Console 10-Metric Monitoring Plan

Review weekly in Google Search Console for `https://masterlab-two.vercel.app`:
1. **Total Impressions** (trend across `/javascript/*`, `/blog/*`, `/projects/*`)
2. **Total Organic Clicks** (non-branded vs. branded filter)
3. **Average CTR** (flag pages with >200 impressions and <2% CTR for title/description refinement)
4. **Average Position** (track movement into Top 20 and Top 10)
5. **Indexed Pages** (`Indexing → Pages` vs. 191 sitemap URLs)
6. **Top Queries Generating Impressions** (identify unexpected long-tail queries to add to FAQs)
7. **Top Pages Receiving Impressions** (prioritize internal links from top performers)
8. **High-Impression / Low-CTR Queries** (rewrite meta descriptions to answer query directly)
9. **Striking-Distance Pages (Positions 5–20)** (expand examples, FAQs, and contextual blog links)
10. **Declining Pages** (check for outdated examples, broken links, or intent drift)
