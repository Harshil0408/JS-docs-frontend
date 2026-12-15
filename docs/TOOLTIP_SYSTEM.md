# Frontend Mastery Lab — Centralized Tooltip System

## Architecture

The tooltip system builds on Radix UI (`radix-ui` `TooltipPrimitive`) styled with the existing Frontend Mastery Lab design tokens and mounted once via `TooltipProvider` in `src/components/providers/AppProviders.tsx`.

```text
src/
  components/
    ui/tooltip.tsx                      # Styled Radix primitive (arrow, collision detection, reduced-motion)
  features/
    tooltips/
      components/
        AppTooltip.tsx                  # Primary reusable tooltip wrapper (simple + rich + shortcut)
        TruncatedText.tsx               # Automatic overflow-aware tooltip for truncated/clamped text
      hooks/
        useIsTruncated.ts               # ResizeObserver + rAF overflow detector (1px subpixel tolerance)
      utils/
        tooltip-utils.ts                # Central timing defaults & placement resolver
      index.ts                          # Barrel export
```

## Timing & Animation Defaults

Configured centrally in `TOOLTIP_DEFAULTS` (`src/features/tooltips/utils/tooltip-utils.ts`):

- **Open delay:** `360ms` (prevents accidental popups while scanning)
- **Skip delay:** `120ms` (smooth movement between adjacent controls)
- **Animation:** `150ms` enter / `100ms` exit (`opacity` + `scale`/`translate`), automatically disabled under `prefers-reduced-motion: reduce`.

## Usage Examples

### 1. Simple or Icon-Only Action Tooltip

Always keep a real `aria-label` on icon-only buttons — tooltips supplement accessible names rather than replacing them.

```tsx
import { AppTooltip } from '@/features/tooltips';

<AppTooltip content="Copy code to clipboard" placement="top">
  <button type="button" aria-label="Copy code">
    <Copy className="h-3.5 w-3.5" />
  </button>
</AppTooltip>
```

### 2. Rich Contextual Tooltip (with Description and/or Shortcut)

```tsx
<AppTooltip
  content="Search all lessons"
  description="Jump to any JavaScript concept, group, or project."
  shortcut="Ctrl+K"
  placement="bottom-end"
>
  <button type="button" aria-label="Open search">
    ⌘K
  </button>
</AppTooltip>
```

### 3. Automatic Truncated Text Tooltip

`TruncatedText` only mounts a tooltip when the text is actually clipped (`scrollWidth > clientWidth + 1` or `scrollHeight > clientHeight + 1`).

```tsx
import { TruncatedText } from '@/features/tooltips';

<TruncatedText
  text={topic.title}
  lines={1}
  placement="right"
  className="min-w-0 flex-1 text-xs"
/>
```

Set `focusableWhenTruncated` only when the text is **not** already inside a focusable button or link.

## Guidelines: When NOT to Use a Tooltip

- Do not add tooltips to buttons whose visible text is already self-explanatory (e.g., "Submit", "Next", "Sign In").
- Do not wrap Monaco Editor code text or syntax tokens.
- Do not nest tooltips or attach duplicate tooltips to the same trigger.
- Use a popover or dialog instead of a tooltip for interactive content, links, or multi-paragraph instructions.
