# AGENTS.md — Repository Engineering Standards

All contributors and coding agents working in this repository MUST follow these rules strictly.

## 1. Strict Next.js Server-First Architecture
- **Server Components by default:** Every new route (`page.tsx`, `layout.tsx`), guide renderer, table, and card container MUST remain a Server Component without `"use client"`.
- **Minimal Client Islands:** Add `"use client"` ONLY at leaf components that genuinely require `useState`, `useEffect`, `useRef`, Zustand stores, DOM/Web Worker events, or interactive primitives (Radix UI, Monaco Editor, AST Simulator).
- **Use the Donut Pattern for wrapping Server content:** Pass server-rendered JSX into client wrappers via React `children` or named `*Slot` props. Never import heavy prose bundles (`@/content/week-1`) or full curriculum registries (`@/config/curriculum`) inside Client Components.
- **Respect the `server-only` boundary:** Never import modules from `src/server/` inside any `"use client"` file. Put shared DTO types under `src/types/`.

## 2. Practice Quiz & Security Boundaries
- **Never leak answer keys to clients:** Option indices (`correctOptionIndex`), `optionExplanations`, `explanation`, and `executionSequence` MUST remain on the server until graded via `POST /api/practice/sessions/[sessionId]/check` or `/complete`.
- **Sanitize outputs:** Always transform `PracticeQuestion` objects through `sanitizePracticeQuestionForClient()` before serializing to client components or API responses.
- **No arbitrary code execution in Node.js:** User-submitted JS code MUST run exclusively in browser Web Workers (`src/lib/sandbox/worker-runner.ts`), never in Server Actions or Route Handlers.
- **Validate all mutations:** Every Server Action (`src/app/actions/`) and API Route Handler (`src/app/api/`) MUST validate payloads with Zod and derive the active owner from the signed `HttpOnly` session cookie (`auth.service.ts`).

## 3. Rendering, Caching & Lazy Loading
- **Preserve SSG (`●`) on public learning routes:** Keep `WorkspaceShell staticShell` on `/roadmap/[week]/[topic]`, `/projects`, and `/projects/[id]` so they do not invoke `cookies()` during render.
- **Stream personalized SSR via `<Suspense>`:** Wrap dynamic session-backed sections (like `/` progress stats, `/revision`, `/settings`) inside explicit `<Suspense fallback={...}>` boundaries paired with route `loading.tsx` and `error.tsx`.
- **Lazy-load heavy client dependencies:** Wrap `@monaco-editor/react` and interactive simulator/lab widgets with `next/dynamic` and layout-matching skeletons (`CLS = 0`).
- **Next `16.5.0` cache rules:** Use `React.cache()` for request memoization, `revalidatePath(...)` or 1-arg `updateTag(...)` inside Server Actions, and remember `revalidateTag(tag, profile)` takes 2 arguments in Next `16.5`.

## 4. Verification Before Finishing Any Change
Always verify changes cleanly before completing a task:
- `.\node_modules\.bin\tsc.cmd --noEmit` (zero errors)
- `.\node_modules\.bin\eslint.cmd .` (zero errors/warnings, including React Compiler ESLint rules — avoid synchronous `setState` in `useEffect`)
- `.\node_modules\.bin\vitest.cmd run` (all unit & integration suites pass)
- `.\node_modules\.bin\next.cmd build` (confirm route rendering modes `○`/`●`/`ƒ`)
- When modifying UI or routes, start a non-3000 verification server cleanly, verify rendered HTML, interactive controls, and responsiveness across desktop & mobile, and stop the temporary server before ending.
- **Scope constraint:** Only modify files inside `d:\frontend-roadmap learning`; never edit sibling reference snapshots.
