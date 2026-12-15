'use client';

import { useRef, useSyncExternalStore, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { useTheme } from 'next-themes';
import { Monitor, Moon, Sun } from 'lucide-react';
import { AppTooltip } from '@/features/tooltips';
import { cn } from '@/lib/utils/cn';

const emptySubscribe = () => () => {};

export function ThemeToggle({
  compact = false,
  showSystemReset = false,
}: {
  compact?: boolean;
  showSystemReset?: boolean;
}) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const applyThemeWithSpread = (
    targetTheme: 'light' | 'dark' | 'system',
    event?: MouseEvent<HTMLButtonElement>
  ) => {
    const root = document.documentElement;
    const resolvedNext =
      targetTheme === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : targetTheme;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const canViewTransition =
      typeof document.startViewTransition === 'function' &&
      !prefersReducedMotion;

    if (!canViewTransition) {
      setTheme(targetTheme);
      return;
    }

    const rect =
      event?.currentTarget.getBoundingClientRect() ??
      triggerRef.current?.getBoundingClientRect();
    const originX = rect ? rect.left + rect.width / 2 : window.innerWidth;
    const originY = rect ? rect.top + rect.height / 2 : 0;
    const maxRadius = Math.hypot(
      Math.max(originX, window.innerWidth - originX),
      Math.max(originY, window.innerHeight - originY)
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(targetTheme);
      });
      root.classList.remove('light', 'dark');
      root.classList.add(resolvedNext);
      root.style.colorScheme = resolvedNext;
    });

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${originX}px ${originY}px)`,
              `circle(${maxRadius}px at ${originX}px ${originY}px)`,
            ],
          },
          {
            duration: 420,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        // Ignore harmless AbortError if user switches rapidly mid-animation
      });
  };

  if (!mounted) {
    return (
      <div
        className={cn(
          'rounded-full border border-border bg-surface-subtle/60',
          compact ? 'h-8 w-8' : 'h-8 w-[62px]'
        )}
      />
    );
  }

  const isDark = resolvedTheme === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';

  if (compact) {
    return (
      <AppTooltip content={`Switch to ${nextTheme} theme`} placement="bottom">
        <button
          ref={triggerRef}
          type="button"
          onClick={(e) => applyThemeWithSpread(nextTheme, e)}
          aria-label={`Switch to ${nextTheme} theme`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-surface-subtle cursor-pointer"
        >
          {isDark ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-accent" />
          )}
        </button>
      </AppTooltip>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <AppTooltip
        content={`Switch to ${nextTheme} theme`}
        description={`Currently using ${isDark ? 'Dark' : 'Light'} mode.`}
        placement="bottom"
      >
        <button
          ref={triggerRef}
          type="button"
          role="switch"
          aria-checked={isDark}
          aria-label={`Switch to ${nextTheme} theme`}
          onClick={(e) => applyThemeWithSpread(nextTheme, e)}
          className="relative inline-flex h-8 w-[62px] shrink-0 items-center justify-between rounded-full border border-border bg-surface-subtle/90 px-1.5 shadow-inner hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
        >
          <Sun
            className={cn(
              'h-3.5 w-3.5 transition-opacity duration-200',
              isDark ? 'text-muted-foreground/50 opacity-70' : 'opacity-0'
            )}
          />
          <Moon
            className={cn(
              'h-3.5 w-3.5 transition-opacity duration-200',
              isDark ? 'opacity-0' : 'text-muted-foreground/55 opacity-75'
            )}
          />

          <span
            className={cn(
              'pointer-events-none absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface shadow-xs transition-transform duration-300 ease-out',
              isDark ? 'translate-x-[28px]' : 'translate-x-0'
            )}
          >
            {isDark ? (
              <Moon className="h-3.5 w-3.5 text-accent" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-500" />
            )}
          </span>
        </button>
      </AppTooltip>

      {showSystemReset ? (
        <AppTooltip
          content="Match system theme"
          description="Automatically follow your device light or dark preference."
          placement="bottom"
        >
          <button
            type="button"
            onClick={(e) => applyThemeWithSpread('system', e)}
            aria-label="Match operating system theme"
            className={cn(
              'inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors cursor-pointer',
              theme === 'system'
                ? 'border-accent/50 bg-accent/10 text-accent'
                : 'border-border bg-surface text-muted-foreground hover:text-foreground'
            )}
          >
            <Monitor className="h-3 w-3" />
            <span>Auto</span>
          </button>
        </AppTooltip>
      ) : null}
    </div>
  );
}
