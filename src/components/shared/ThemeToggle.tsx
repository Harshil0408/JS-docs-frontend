'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { Monitor, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

const emptySubscribe = () => () => {};

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div
        className={cn(
          'h-8 rounded-md border border-border bg-surface-subtle/50',
          compact ? 'w-8' : 'w-[104px]'
        )}
      />
    );
  }

  if (compact) {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark';
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Switch to ${next} theme`}
        onClick={() => setTheme(next)}
        title={`Switch to ${next} theme`}
      >
        {resolvedTheme === 'dark' ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </Button>
    );
  }

  const options = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ] as const;

  return (
    <div
      role="group"
      aria-label="Theme selection"
      className="inline-flex items-center rounded-md border border-border bg-surface-subtle p-0.5"
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setTheme(opt.value)}
            className={cn(
              'inline-flex items-center gap-1 rounded-sm px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer',
              active
                ? 'bg-surface text-foreground border border-border'
                : 'text-muted-foreground hover:text-foreground border border-transparent'
            )}
            aria-pressed={active}
          >
            <Icon className="h-3 w-3" />
            <span className="hidden sm:inline">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
