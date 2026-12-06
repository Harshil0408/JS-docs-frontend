'use client';

import { RouteErrorFallback } from '@/components/shared/RouteErrorFallback';

export default function ProjectsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorFallback contextLabel="real-world project builds" error={error} reset={reset} />
  );
}
