'use client';

import { RouteErrorFallback } from '@/components/shared/RouteErrorFallback';

export default function TopicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorFallback contextLabel="topic workspace" error={error} reset={reset} />
  );
}
