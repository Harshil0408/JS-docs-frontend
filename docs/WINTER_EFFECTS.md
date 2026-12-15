# Lightweight Winter Effects Architecture

Frontend Mastery Lab includes a subtle, performance-first **Winter Edition** visual layer that adds seasonal atmosphere without altering the core color palette, typography, layout, spacing, or dark/light themes.

---

## 1. Architecture & Files

All winter effects are centralized under `src/features/winter-effects/`:

| File | Responsibility |
| --- | --- |
| `config/winter-effects.config.ts` | Deterministic snow/sparkle particle specs, per-route intensity mapping (`getWinterModeForPath`), and desktop/mobile particle counts. |
| `styles/winter-effects.css` | GPU-composited `@keyframes` (`transform: translate3d(...)` + `opacity` only), light/dark CSS color tokens, frosted corners, footer snow edge, hover micro-interactions, tab-pause rule, and `prefers-reduced-motion` overrides. |
| `hooks/useReducedMotion.ts` | Subscribes to `(prefers-reduced-motion: reduce)` via `useSyncExternalStore` (zero hydration mismatch). |
| `hooks/useWinterEffects.ts` | Combines user setting (`preferences.winterEffects`), reduced-motion detection, viewport width (`max-width: 767px`), and `document.visibilityState` tab pausing. |
| `components/WinterEffects.tsx` | Single global route-aware mount rendered once in `AppProviders.tsx`. |
| `components/Snowfall.tsx` | Pure-CSS snowfall overlay (`pointer-events: none`, `aria-hidden="true"`, `contain: layout style paint`). |
| `components/WinterSparkles.tsx` | Low-count (4–6) decorative sparkles for Hero and Dashboard headers. |
| `components/FrostedCorners.tsx` | Subtle CSS radial-gradient frost corners (no `backdrop-filter`). |
| `components/SnowflakeLoader.tsx` | Small gently rotating snowflake indicator for compact loading slots. |
| `components/LessonCompletionEffect.tsx` | Short non-blocking 1.05s sparkle/snowflake burst triggered only on genuine `Understood` completion in `TopicProgressActions.tsx`. |

---

## 2. Route-by-Route Intensity

| Route | Snowfall Mode | Desktop / Mobile Particles | Decorative Accents |
| --- | --- | --- | --- |
| `/` (Homepage) | `gentle` | 28 / 14 | Frosted Hero corners, 4 Hero sparkles, footer snow edge |
| `/dashboard` | `gentle` | 28 / 14 | Frosted Welcome corners, 4 Welcome sparkles |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | `gentle` | 28 / 14 | Frosted page corners |
| `/javascript`, `/javascript/stage/*`, `/javascript/group/*`, `/projects`, `/settings` | `subtle` | 20 / 11 | Snowfall at 72% opacity scale |
| `/javascript/[slug]` (Lesson pages) | `minimal` | 12 / 8 | Snowfall at 48% opacity scale + completion sparkle on `Understood` |
| `/revision` | `minimal` | 12 / 8 | Subtle snowflake empty-state detail |
| `/playground` | `off` | 0 / 0 | Minimal icy hover highlight on action buttons only |

---

## 3. Performance & Accessibility Guarantees

- **Zero new dependencies:** Pure CSS animations + existing `lucide-react` `Snowflake` icon.
- **Zero per-frame JavaScript:** No `requestAnimationFrame` loops, no per-frame React state updates, no runtime `Math.random()`.
- **GPU-composited only:** Animations modify only `transform` and `opacity` inside a `contain: layout style paint` layer. No `backdrop-filter` is used.
- **Background tab pause:** Listening to `visibilitychange` sets `data-winter-paused="true"`, immediately pausing all CSS animations when the tab is hidden.
- **Reduced motion:** Both CSS `@media (prefers-reduced-motion: reduce)` and `useReducedMotion()` completely disable continuous snowfall, sparkles, and completion bursts.
- **Non-intrusive:** `pointer-events: none` and `aria-hidden="true"` guarantee zero interference with clicks, scrolling, text selection, keyboard shortcuts, or Monaco Editor.

---

## 4. How Users & Developers Configure It

- **Users:** Toggle **Winter Effects** anytime in `/settings` under **Appearance & Editor Preferences**. Persists cleanly in the existing `EditorPreferences` record (`preferences.winterEffects`, default `true`) in both SQLite and IndexedDB.
- **Developers:** Adjust particle counts, speeds, or route mappings in `src/features/winter-effects/config/winter-effects.config.ts` (`WINTER_MODE_CONFIG` and `getWinterModeForPath`).
