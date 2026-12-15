'use client';

import * as React from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';
import {
  resolveTooltipPlacement,
  TOOLTIP_DEFAULTS,
  type TooltipPlacement,
} from '@/features/tooltips/utils/tooltip-utils';

export interface AppTooltipProps {
  /** Primary tooltip message (concise label or one-sentence explanation). */
  content: React.ReactNode;
  /** Optional secondary line providing extra context. */
  description?: React.ReactNode;
  /** Optional keyboard shortcut badge (e.g. "Ctrl+K" or "Enter"). */
  shortcut?: string;
  /** Tooltip position relative to the trigger. Defaults to "top". */
  placement?: TooltipPlacement;
  /** Override the global open delay (ms). */
  delayDuration?: number;
  /** Offset distance from the trigger element (px). */
  sideOffset?: number;
  /** Disable tooltip rendering without changing the trigger DOM. */
  disabled?: boolean;
  /** Show subtle directional arrow. Defaults to true. */
  showArrow?: boolean;
  /** Additional classes for TooltipContent. */
  contentClassName?: string;
  /** Trigger element (must accept ref/props when using asChild). */
  children: React.ReactElement;
}

export function AppTooltip({
  content,
  description,
  shortcut,
  placement = 'top',
  delayDuration,
  sideOffset = TOOLTIP_DEFAULTS.sideOffset,
  disabled = false,
  showArrow = true,
  contentClassName,
  children,
}: AppTooltipProps) {
  if (disabled || content === null || content === undefined || content === '') {
    return children;
  }

  const { side, align } = resolveTooltipPlacement(placement);
  const isRich = Boolean(description);

  return (
    <Tooltip delayDuration={delayDuration}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        showArrow={showArrow}
        className={cn(isRich ? 'max-w-[280px] py-2' : 'max-w-[240px]', contentClassName)}
      >
        <div className="space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                isRich
                  ? 'font-medium text-foreground'
                  : 'font-normal text-foreground'
              )}
            >
              {content}
            </span>
            {shortcut ? (
              <kbd className="shrink-0 rounded-xs border border-border bg-surface-subtle px-1 py-0.5 font-mono text-[10px] leading-none text-muted-foreground dark:bg-background">
                {shortcut}
              </kbd>
            ) : null}
          </div>
          {description ? (
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
