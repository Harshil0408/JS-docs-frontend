'use client';

import { useEffect, useState, type RefObject } from 'react';
import { isElementTruncated } from '@/features/tooltips/utils/tooltip-utils';

/**
 * Observes a text element and reports whether its rendered content is currently
 * clipped horizontally (`truncate`) or vertically (`line-clamp-*`).
 *
 * Uses `ResizeObserver` and `requestAnimationFrame` to avoid unnecessary layout
 * reads on every React render and cleans up cleanly on unmount.
 */
export function useIsTruncated(
  ref: RefObject<HTMLElement | null>,
  contentKey?: string | number
): boolean {
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frameId: number | null = null;

    const measure = () => {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
      frameId = requestAnimationFrame(() => {
        frameId = null;
        const next = isElementTruncated(ref.current);
        setTruncated((prev) => (prev === next ? prev : next));
      });
    };

    measure();

    if (typeof ResizeObserver === 'undefined') {
      return () => {
        if (frameId !== null) cancelAnimationFrame(frameId);
      };
    }

    const observer = new ResizeObserver(measure);
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [ref, contentKey]);

  return truncated;
}
