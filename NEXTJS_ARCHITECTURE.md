# Next.js Server-First Architecture Guide

Frontend Mastery Lab uses Next.js App Router (`16.5.0`) with a **Server-First Component Architecture**. Server Components are the strict default across all pages and presentational trees; `"use client"` is restricted strictly to interactive leaf islands, dialogs, editors, live simulators, and route error boundaries.

---

## 1. Server vs. Client Component Conventions

### Default: Server Components (`src/app/**`, `src/server/**`, non-interactive UI)
Keep components on the server whenever they:
- Read public curriculum modules, topic guides (`DeepTopicGuide`), or real-world project briefs.
- Fetch user session progress or dashboard summaries via `src/server/services/`.
- Format headings, tables, badges, markdown prose, code `<pre><code>` blocks, navigation `<Link>`s, or JSON-LD metadata.

### When `"use client"` is Permitted
Introduce `"use client"` ONLY when genuinely required by:
- React state/lifecycle hooks (`useState`, `useEffect`, `useRef`, `useSyncExternalStore`) — e.g. `TopicTabsWorkspace`, `SettingsClientForm`.
- Browser-only APIs (`navigator.clipboard`, Web Workers, `Blob` download, keyboard shortcuts `Ctrl+K`) — e.g. `CopyCodeButton`, `TopicSearchDialog`.
- Zustand stores (`useLearningStore`, `useLabSessionStore`) — e.g. `LeftSidebar`, `ContextualPanel`, `TopicProgressActions`.
- Rich client-only libraries (`@monaco-editor/react`, `acorn`, `framer-motion`, Radix UI dialog/sheet/tabs primitives).
- Route `error.tsx` boundaries (required by Next.js).

### Donut Composition Pattern
Client wrappers (like `ShellFrameClient` and `TopicTabsWorkspace`) accept **slots** (`children`, `guideSlot`, `practiceSlot`, `challengesSlot`, `sessionStreamSlot`) rather than importing heavy server/curriculum trees into Client Components. This keeps all 12-section `DeepTopicGuide` essays, project briefs, tables, and related links 100% inside Server Component HTML.

---

## 2. Route Rendering Strategies

| Route | Strategy | Details |
|---|---|---|
| `/` | Dynamic Streaming (`ƒ` + `<Suspense>`) | Static header and `DashboardCurriculumModules` stream immediately alongside async `<Suspense fallback={<DashboardProgressSkeleton />}><DashboardUserProgressStream /></Suspense>` + `<ShellSessionStream />`. |
| `/roadmap/[week]/[topic]` | Static Site Generation (`●` SSG) | Pre-renders all 19 Week 1 pages via `generateStaticParams()`. Uses `<WorkspaceShell staticShell>` so no `cookies()` call runs during build/render, preserving CDN-cacheable HTML. Client `LearningSyncBridge` hydrates overlay state via `GET /api/session` only when needed. |
| `/projects` & `/projects/[id]` | Static / SSG (`○` / `●`) | Pre-renders all 7 project briefs, requirements, constraints, and behavior tables on the server with `generateStaticParams()`. Only `ProjectWorkbenchClient` + `ExtensionTasksClient` ship interactive code/checklist controls. |
| `/revision` | Dynamic Personalized (`ƒ` + `<Suspense>`) | Reads active session cookie via `getRevisionPageDataForSession()` to compute due spaced-repetition candidates (`1d → 3d → 7d → 14d`) on the server and mounts `RevisionDrillClient`. Marked `noindex, nofollow`. |
| `/settings` | Dynamic Personalized (`ƒ` + `<Suspense>`) | Reads initial session preferences via `getServerLearningStateForRead()` into `SettingsClientForm`. Marked `noindex, nofollow`. |

---

## 3. Data Boundaries & `server-only` Rules

- **Strict import guard:** Every file under `src/server/` starts with `import 'server-only';`. Client Components must NEVER import `@/server/*` (shared DTO types live cleanly in `src/types/nav.ts`, `src/types/practice.ts`, `src/types/progress.ts`, `src/types/curriculum.ts`).
- **Session & Storage Repository (`src/server/`):**
  - `src/server/repositories/file-progress.repository.ts`: Atomic per-owner JSON storage in `.fml-data/` (`process.env.FML_DATA_DIR`).
  - `src/server/services/auth.service.ts`: HMAC-SHA256 signed `HttpOnly` cookie (`fml_session`) + salted `scrypt` password hashing with timing-safe verification. Never mutates cookies inside passive Server Component reads; anonymous session cookies are minted on write actions or `/api/practice/sessions`.
  - `src/server/services/curriculum.service.ts`: Request-memoized (`React.cache`) public navigation metadata vs full server-only question banks (`getServerTopicContentBundle`).
- **Quiz Answer Key Isolation:** Practice session generation and grading NEVER send `correctOptionIndex`, `optionExplanations`, `explanation`, or `executionSequence` to client components before submission. `sanitizePracticeQuestionForClient()` strips grading keys on the server.

---

## 4. Server Actions vs. Route Handlers & Caching

- **Server Actions (`src/app/actions/`):** Used for authenticated/cookie-scoped state mutations (`progress.actions.ts`, `auth.actions.ts`). Every Server Action validates inputs with **Zod**, obtains owner context via `ensureWritableServerSession()`, persists atomically, and calls `revalidatePath(...)` to update server routes.
  - Optimistic UI state in `useLearningStore` triggers Server Action persistence automatically via `LearningSyncBridge`, ensuring zero conflict with standalone Vitest store tests.
- **Route Handlers (`src/app/api/`):**
  - `POST /api/practice/sessions` — Generates randomized non-repeating 5Q sessions and returns **sanitized** questions (`Cache-Control: no-store`).
  - `POST /api/practice/sessions/[sessionId]/check` — Verifies session ownership (`403` cross-user isolation), grades option answers server-side (or records Web Worker result for `code`/`code-fix`), and unlocks explanations post-submission.
  - `POST /api/practice/sessions/[sessionId]/complete` — Computes score/accuracy/weak concepts, persists spaced schedule, and calls `revalidatePath`.
  - `GET /api/curriculum` — Public JSON summary endpoint cached via HTTP `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`.
  - `GET /api/session` — Hydrates client overlay on `staticShell` SSG pages (`Cache-Control: no-store`).
- **Next `16.5.0` Caching Notes:**
  - Use `React.cache()` for per-request deduplication between `generateMetadata()` and `page.tsx`.
  - Note: In Next.js `16.5.0`, `revalidateTag(tag, profile)` accepts 2 arguments, and `updateTag(tag)` handles immediate Server Action read-your-own-writes expiration.

---

## 5. Code Splitting & Performance Optimization

- **Heavy Dependencies Split with `next/dynamic`:**
  - `CodePlayground` lazy-loads `@monaco-editor/react` with `ssr: false` and explicit fixed height skeletons (`CLS = 0`).
  - `TopicWorkspaceLabSlot` lazy-loads `ExecutionContextSimulator` (`acorn` + `framer-motion`), `MemoryVisualizerLab`, and all 6 Module C labs (`ssr: false`).
  - `PracticeSessionLazy` and `ChallengeRunnerLazy` split practice/challenge tabs out of initial Concept Guide bundles.
- **Safety:** User-written JavaScript (code challenges, `code` practice questions, Real-World projects) executes ONLY inside ephemeral browser **Web Workers** (`src/lib/sandbox/worker-runner.ts`), never via Node `eval`/`vm` in Server Actions or Route Handlers.
- **Package Optimization:** `next.config.ts` enables `images: { formats: ['image/avif', 'image/webp'] }` and `experimental.optimizePackageImports: ['lucide-react', 'radix-ui']`.

---

## 6. SEO Infrastructure

- **Metadata API:** Root `src/app/layout.tsx` configures `metadataBase`, `title.template` (`%s | Frontend Mastery Lab`), OpenGraph, Twitter summary cards, and default indexable `robots`.
- **Canonical & Private Routes:** Public pages (`/`, `/roadmap/[week]/[topic]`, `/projects`, `/projects/[id]`) declare `alternates.canonical`, OpenGraph, and Twitter metadata. Personalized workspace routes (`/revision`, `/settings`) enforce `robots: { index: false, follow: false }`.
- **Crawling & Structured Data:** `src/app/sitemap.ts` enumerates `/`, `/projects`, all 7 projects, and all 19 topic pages; `src/app/robots.ts` blocks `/api/`, `/revision`, and `/settings`. `src/components/shared/JsonLd.tsx` emits escaped factual JSON-LD (`WebSite`, `Course`, `BreadcrumbList`, `LearningResource`, `CollectionPage`).

---

## 7. Common Pitfalls to Avoid

1. **Do NOT add `"use client"` at `page.tsx` level.** Split out only the interactive control/form/tab into a leaf client component.
2. **Do NOT call `cookies()` inside shared wrappers on SSG routes.** Use `staticShell` on public educational routes so `generateStaticParams()` emits `●` SSG HTML cleanly.
3. **Do NOT import `@/content/week-1` or `@/config/curriculum` inside client UI chrome.** Pass slim DTO objects (`SidebarModuleNav[]`, `PublicTopicPagePayload`) from Server Components.
4. **Do NOT send raw `PracticeQuestion` objects over `/api/` or RSC props to clients.** Always go through `sanitizePracticeQuestionForClient()`.
