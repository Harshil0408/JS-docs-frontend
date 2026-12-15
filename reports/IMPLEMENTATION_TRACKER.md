# Frontend Mastery Lab — Autonomous Transformation Implementation Tracker

| Task ID | Phase | Description | Priority | Status | Affected Files |
| :--- | :---: | :--- | :---: | :--- | :--- |
| `T-01` | B | Fix lesson `Understood` deadlock when a topic has 0 quizzes & 0 challenges | P0 | In Progress | `TopicProgressActions.tsx`, `progress.actions.ts`, `javascript/[slug]/page.tsx` |
| `T-02` | B | Fix stale copy & legacy `/roadmap/` links on `/features` and `/about` | P0 | In Progress | `src/app/features/page.tsx`, `src/app/about/page.tsx` |
| `T-03` | B | Fix `Tab` keyboard trap in `RunnableCodeBlock.tsx` (add `Escape` hatch + hint) | P0 | In Progress | `src/components/shared/RunnableCodeBlock.tsx` |
| `T-04` | C | Unify all 124 lessons on 100%-SSR `StoryLessonView` via lossless adapter + plain-English upgrades | P1 | Pending | `src/lib/content/guide-to-story.ts`, `TopicGuideSection.tsx`, `src/content/**` |
| `T-05` | D | Eliminate all `questions: []` empty quiz banks across Stage 1–2 beginner topics | P1 | Pending | `src/content/js-foundations/`, `js-runtime/`, `js-syntax/`, `js-variables/`, `js-types/` |
| `T-06` | D | Implement Mistake-Driven Micro-Drill on `/dashboard` & `/revision` | P1 | Pending | `src/features/revision/`, `src/features/progress/` |
| `T-07` | E | Build secure sandboxed `<iframe sandbox="allow-scripts">` DOM Playground & integrate in `/playground` + Stage 8 DOM lessons | P1 | Pending | `src/components/shared/DomPlayground.tsx`, `PlaygroundWorkbenchClient.tsx`, `StoryLessonView.tsx` |
| `T-08` | F | Upgrade global `Cmd+K` search to full-content search (titles, prose, errors, mistakes, code) | P1 | Pending | `src/app/api/search/route.ts`, `src/features/roadmap/TopicSearchDialog.tsx` |
| `T-09` | G | Build 9 Stage-End Mixed Capstone Challenges (automated Web Worker tests) + surface on Stage Hubs & Dashboard | P1 | Pending | `src/config/challenges/stage-capstones.ts`, `stages/[stage]/page.tsx`, `DashboardUserProgressStream.tsx` |
| `T-10` | H | Complete Auth Lifecycle: Forgot Password, Reset Password, Change Password, Email Verification + Email Adapter | P1 | Pending | `sqlite.ts`, `prisma/schema.prisma`, `email.service.ts`, `auth.service.ts`, `/forgot-password`, `/reset-password`, `/verify-email`, `/settings` |
| `T-11` | I-J | Document PostgreSQL migration, deployment, env vars, testing & pre-launch legal checklist | P1 | Pending | `docs/DEPLOYMENT_GUIDE.md`, `docs/ENVIRONMENT_SETUP.md`, `docs/TESTING_GUIDE.md` |
| `T-12` | O-P | Full `tsc`, `eslint`, `vitest`, `next build`, 175-URL SEO/No-JS/301/404 audit, and final reports | P0 | Pending | `reports/FINAL_IMPLEMENTATION_REPORT.md`, `reports/REMAINING_ISSUES.md` |
