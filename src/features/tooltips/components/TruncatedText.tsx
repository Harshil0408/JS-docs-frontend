'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';
import { AppTooltip } from '@/features/tooltips/components/AppTooltip';
import { useIsTruncated } from '@/features/tooltips/hooks/useIsTruncated';
import type { TooltipPlacement } from '@/features/tooltips/utils/tooltip-utils';

export interface TruncatedTextProps {
  /** Full string to display and reveal in tooltip only if clipped. */
  text: string;
  /** Semantic element to render. Defaults to "span". */
  as?: 'span' | 'p' | 'div' | 'h3' | 'h4';
  /** Number of visible lines before clamping. 1 uses `truncate`, 2/3 use `line-clamp-*`. */
  lines?: 1 | 2 | 3;
  /** Extra classes preserving existing typography and layout. */
  className?: string;
  /** Tooltip placement when clipped. Defaults to "top". */
  placement?: TooltipPlacement;
  /**
   * Set true only when this element is NOT inside an already-focusable control
   * (like a button or link) and needs keyboard focus to reveal its full text.
   */
  focusableWhenTruncated?: boolean;
}

const LINE_CLASSES: Record<1 | 2 | 3, string> = {
  1: 'block truncate',
  2: 'line-clamp-2',
  3: 'line-clamp-3',
};

export function TruncatedText({
  text,
  as: Component = 'span',
  lines = 1,
  className,
  placement = 'top',
  focusableWhenTruncated = false,
}: TruncatedTextProps) {
  const textRef = React.useRef<HTMLElement | null>(null);
  const isTruncated = useIsTruncated(textRef, text);

  const element = (
    <Component
      ref={textRef as React.RefObject<never>}
      tabIndex={isTruncated && focusableWhenTruncated ? 0 : undefined}
      className={cn(
        LINE_CLASSES[lines],
        isTruncated && focusableWhenTruncated
          ? 'rounded-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent'
          : null,
        className
      )}
    >
      {text}
    </Component>
  );

  if (!isTruncated) {
    return element;
  }

  return (
    <AppTooltip
      content={text}
      placement={placement}
      contentClassName="max-w-[300px] break-words"
    >
      {element}
    </AppTooltip>
  );
}
