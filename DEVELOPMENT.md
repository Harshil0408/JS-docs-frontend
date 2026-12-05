# Frontend Mastery Lab — Development Log

## Phase Status

- [x] **Phase 1: Application Shell, Design System, Theme Support & Curriculum Registry**
- [x] **Phase 2: Execution Context & Scope Visualizer (Module A)**
- [x] **Phase 3: Memory, References & GC Reachability Visualizer (Module B)**
- [x] **Phase 4: Functions & Functional Programming Playgrounds (Module C)**
- [x] **Phase 5: Practical Challenges & Automated Web Worker Evaluation**
- [x] **Phase 6: Progress Tracking Dashboard & Revision System Enhancements**

---

## Architecture Decisions

1. **Extensible Curriculum Registry (`src/config/curriculum.ts`, `src/config/weeks/`)**:
   - Weeks are registered declaratively in `WEEKS: WeekDefinition[]`. Adding Week 2 through Week 16 requires adding a week config module and registering any new `labKind` visualizer component without redesigning routing, sidebar navigation, search, or progress storage.
2. **Separation of Execution Engine & UI Visualizers**:
   - `src/lib/interpreter/` emits immutable `ExecutionStepSnapshot[]` states for deterministic step-forward, step-backward, reset, and auto-play scrubbing.
   - `src/lib/sandbox/` executes open-ended user code and automated challenge tests inside an isolated Web Worker with watchdog termination rather than main-thread `eval()`.
3. **Persistence & Schema Integrity (`src/lib/storage/`, `src/types/progress.ts`)**:
   - Learning progress, bookmarks, revision flags, solved challenges, active days, and editor preferences are stored locally via IndexedDB (`idb`) with a `localStorage` fallback and strict Zod schema validation (`LearningStateSchema`).
   - Progress metrics and learning streaks are computed strictly from real persisted timestamps—never mocked.
4. **Design System**:
   - Neutral Perplexity-inspired 3-pane shell (`LeftSidebar`, scrollable main `TopicWorkspace`, collapsible `ContextualPanel`) with responsive mobile drawers (`Sheet`), synchronized light/dark themes (`next-themes` + custom `fml-light` / `fml-dark` Monaco themes), `1px` borders, compact spacing, and semantic accents.

---

## Known Technical Limitations (JavaScript Execution Visualization)

1. **AST Interpreter vs. Native V8 Inspection**:
   - Native browser JS engines do not expose synchronous Call Stack frames, Temporal Dead Zone (`<uninitialized>`) bindings, or Lexical Environment parent pointers to in-page code. Stepping labs therefore use a controlled `acorn`-based AST interpreter modeling ECMAScript Creation Phase and Execution Phase semantics.
   - Unsupported syntax (e.g., `async`/`await`, `Proxy`, `eval`, `with`, generators, exotic prototype mutation) is explicitly surfaced as an unsupported diagnostic rather than faked.
2. **Garbage Collection Modeling**:
   - JavaScript provides no deterministic API to observe or trigger V8's physical garbage collector. The Module B GC simulator accurately computes **reachability via Mark-and-Sweep graph traversal** from active Global and Stack roots when references change or are cleared, and explicitly documents that actual GC timing is engine-managed.
3. **Web Worker Sandbox Boundaries**:
   - Challenge and playground code executes in an isolated browser Web Worker without DOM (`window`/`document`) access, with network globals shadowed and a strict timeout watchdog terminating infinite loops.
