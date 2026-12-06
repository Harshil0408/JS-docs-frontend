'use client';

import { RouteErrorFallback } from '@/components/shared/RouteErrorFallback';

export default function SettingsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorFallback contextLabel="workspace settings" error={error} reset={reset} />
  );
}
