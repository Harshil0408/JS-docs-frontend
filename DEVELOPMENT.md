# Development Architecture & Engineering Notes

## Core Architecture Decisions
- **Safe Client-Side Sandboxing (Zero Main-Thread `eval`):**
  - Execution Context and Memory Visualizer run on a custom **Acorn AST Step Interpreter** (`src/lib/interpreter/`) capturing exact step-by-step Call Stack frames, Lexical Environments, TDZ `<uninitialized>` states, reference edges, and Mark-and-Sweep GC snapshots.
  - Higher-Order Functions, Code Challenges, Practice Code Questions, and Real-World Engineering Builds execute inside an ephemeral **Web Worker Sandbox** (`src/lib/sandbox/worker-runner.ts`) with timeouts (`2000ms`), shadowed host/network/storage APIs, and `LanguageAdapter` preparation (`src/lib/sandbox/language-adapter.ts`).
- **Modular Content & Practice Architecture (`src/content/week-1/`):**
  - All 19 Week 1 topics feature developer-authored 12-section `DeepTopicGuide` modules rendered with clean inline markdown formatting (`InlineMarkdown.tsx`) and `CopyableCodeBlock`.
  - Every Week 1 topic ships 16 verified practice questions (`304` total across `mcq`, `scenario`, `predict-output`, `find-bug`, and `code` formats) powered by a randomized non-repeating 5-question session generator (`src/features/practice/lib/session-generator.ts`).
- **Unified Schema v2 & Multi-Profile Storage (`src/types/progress.ts`, `src/lib/auth/profile-auth.ts`):**
  - Local IndexedDB state (`ProgressRepository`) auto-migrates Schema v1 backups to Schema v2 cleanly while scoping storage per authenticated local developer profile (Guest mode + Web Crypto PBKDF2 local profile accounts).

## Upgrade Status Checklist
- [x] **Upgrade Phase 1:** Modular content architecture (`src/content/week-1/`) & deep human-written 12-section guides for all 19 Week 1 topics.
- [x] **Upgrade Phase 2:** 16 verified questions per topic (`304` total across all 5 formats) + configurable randomized 5-question Practice Session engine & detailed results analytics.
- [x] **Upgrade Phase 3:** Upgraded Code Lab (`LanguageAdapter`, hardened Web Worker sandbox, separate **Run Code** vs **Submit & Test** modes, **Expected vs Actual** diff views).
- [x] **Upgrade Phase 4:** Topic-specific interactive experiments (Creation Phase diff strip, `var`/`let`/`const` switcher, Currying converter, reorderable `pipe`/`compose` pipeline, HOF native-vs-custom comparator, Pure/Impure state mutation inspector).
- [x] **Upgrade Phase 5:** **Build It in Real Life** workbench with 7 tested production builds (`/projects` + `/projects/[id]`) + extension checklists & topic links.
- [x] **Upgrade Phase 6:** Smart Spaced-Repetition scheduler (`1d → 3d → 7d → 14d`), Schema v2 with automatic v1 migration, and drill-based active recall in `/revision`.
- [x] **Upgrade Phase 7:** Local multi-profile authentication (`Sign Up / Sign In / Guest Mode / Switch Profile`), dynamic `generateMetadata` per topic/build, loading & error boundaries, full Vitest verification, `next build`, and light/dark/mobile QA.
