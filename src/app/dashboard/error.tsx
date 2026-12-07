'use client';

import { RouteErrorFallback } from '@/components/shared/RouteErrorFallback';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorFallback
      contextLabel="learning dashboard"
      error={error}
      reset={reset}
    />
  );
}
