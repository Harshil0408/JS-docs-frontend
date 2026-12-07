'use client';

import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function RouteErrorFallback({
  contextLabel,
  error,
  reset,
}: {
  contextLabel: string;
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto my-12 w-full max-w-lg rounded-md border border-border bg-surface p-6 text-xs space-y-4">
      <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <h2 className="text-sm font-semibold text-foreground">
          Unable to load {contextLabel}
        </h2>
      </div>
      <p className="leading-relaxed text-muted-foreground">
        {error.message || 'An unexpected rendering issue interrupted this route.'}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Retry</span>
        </Button>
        <Link
          href="/dashboard"
          className="inline-flex h-8 items-center rounded-md border border-border bg-surface-subtle px-3 font-medium text-foreground hover:bg-surface"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
