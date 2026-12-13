'use client';

import { RouteErrorFallback } from '@/components/shared/RouteErrorFallback';

export default function RevisionError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorFallback contextLabel="revision queue" error={error} reset={reset} />
  );
}
