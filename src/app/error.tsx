'use client';

import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
      <div className="w-full max-w-md space-y-4 rounded-md border border-border bg-surface p-6 text-xs">
        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <h1 className="text-sm font-semibold text-foreground">
            Something interrupted this workspace view
          </h1>
        </div>
        <p className="leading-relaxed text-muted-foreground">
          {error.message || 'An unexpected rendering error occurred.'}
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button type="button" size="sm" onClick={reset}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </Button>
          <Link
            href="/"
            className="inline-flex h-8 items-center rounded-md border border-border bg-surface px-3 font-medium text-foreground hover:bg-surface-subtle"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
