# Frontend Mastery Lab — 2-Tier Navigation & Layout Architecture

## Overview
Frontend Mastery Lab uses a scalable **two-level navigation architecture** backed by a centralized configuration registry (`src/config/navigation.ts`).

### Level 1: Global Primary Navigation Rail (`PrimaryNavRail.tsx`)
- Mounted once in `src/app/(workspace)/layout.tsx` via `WorkspaceShell` → `ShellFrameClient`.
- Desktop widths: **220px** expanded / **64px** collapsed (persisted in `localStorage` under `fml_primary_rail_collapsed_v1`).
- Mobile (`< md`): Dedicated left `<Sheet>` drawer.
- Contains only top-level workspace sections:
  - **Overview:** Dashboard (`/dashboard`)
  - **Learn:** JavaScript (`/javascript`)
  - **Practice:** Daily JS (`/daily`), Quick Feed (`/feed`), Bug Lab (`/bug-lab`), Revision (`/revision`)
  - **Build & Lab:** Real-World Builds (`/projects`), Playground (`/playground`)
  - **Progress:** Milestones (`/milestones`)
  - **Footer:** Account switcher (`ProfileAccountDialog`), Settings (`/settings`), and legal links.

### Level 2: Contextual Secondary Navigation (`LearningSidebar.tsx`)
- Mounted **only** inside `src/app/(workspace)/javascript/layout.tsx` (`LearningWorkspaceFrame`).
- Non-learning tools (`/playground`, `/bug-lab`, `/feed`, `/daily`, `/dashboard`, `/projects`, `/milestones`, `/settings`) never serialize or render the 124-lesson curriculum tree.
- Features:
  - **Learning Path Selector** (`LEARNING_PATHS` in `src/config/navigation.ts`, prepared for TypeScript, React, and Next.js).
  - Single-pass memoized lesson filter + `All / Done / Saved` tabs.
  - Clickable Stage Hub (`/javascript/stages/[stage]`) and Concept Group Hub (`/javascript/groups/[group]`) links.
  - Persistent accordion state (`fml_js_sidebar_collapsed_v1` in `localStorage`) with automatic expansion of the active lesson's group.

### Route-Aware Contextual Panel & Breadcrumbs
- `resolveWorkspaceRouteMeta(pathname)` drives clickable `<WorkspaceBreadcrumbs />` across all routes and enables the right-side `<ContextualPanel />` **only** on lesson routes (`/javascript/[slug]`).
- `TopicSearchDialog` (`Ctrl+K` / `⌘K`) combines instant workspace destination search with debounced server-side `/api/search` across all 124 lessons, groups, and 11 projects.
