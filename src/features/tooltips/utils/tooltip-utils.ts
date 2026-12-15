export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';
export type TooltipAlign = 'start' | 'center' | 'end';

export type TooltipPlacement =
  | TooltipSide
  | 'start'
  | 'end'
  | `${TooltipSide}-start`
  | `${TooltipSide}-end`;

export const TOOLTIP_DEFAULTS = {
  /** Delay before opening on hover (ms) to avoid accidental popups. */
  openDelayMs: 360,
  /** Short grace window when moving between adjacent tooltips (ms). */
  skipDelayMs: 120,
  /** Gap between trigger element and tooltip content (px). */
  sideOffset: 6,
  /** Minimum viewport margin for Radix collision detection (px). */
  collisionPadding: 10,
} as const;

/**
 * Resolves a human-friendly placement string (e.g. "top", "bottom-start", "end")
 * into Radix UI Tooltip `side` and `align` props.
 */
export function resolveTooltipPlacement(placement: TooltipPlacement = 'top'): {
  side: TooltipSide;
  align: TooltipAlign;
} {
  if (placement === 'start') {
    return { side: 'top', align: 'start' };
  }
  if (placement === 'end') {
    return { side: 'top', align: 'end' };
  }

  if (placement.includes('-')) {
    const [side, align] = placement.split('-') as [TooltipSide, TooltipAlign];
    return { side, align };
  }

  return { side: placement as TooltipSide, align: 'center' };
}

/**
 * Checks whether a DOM element's text is visibly clipped horizontally
 * (single-line `truncate`) or vertically (multi-line `line-clamp-*`).
 * Uses a 1px tolerance to prevent subpixel scaling false positives.
 */
export function isElementTruncated(element: HTMLElement | null): boolean {
  if (!element) return false;
  const horizontalOverflow = element.scrollWidth - element.clientWidth > 1;
  const verticalOverflow = element.scrollHeight - element.clientHeight > 1;
  return horizontalOverflow || verticalOverflow;
}
