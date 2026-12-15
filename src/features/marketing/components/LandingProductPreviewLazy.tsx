'use client';

import dynamic from 'next/dynamic';

const LandingProductPreviewClient = dynamic(
  () =>
    import(
      '@/features/marketing/components/LandingProductPreviewClient'
    ).then((m) => m.LandingProductPreviewClient),
  {
    ssr: false,
    loading: () => (
      <div className="h-[360px] w-full rounded-lg border border-border bg-surface p-6">
        <div className="h-4 w-40 rounded bg-surface-subtle" />
        <div className="mt-4 h-64 w-full rounded bg-surface-subtle/60" />
      </div>
    ),
  }
);

interface LandingProductPreviewLazyProps {
  totalTopics: number;
  totalQuestions: number;
  totalProjects: number;
}

export function LandingProductPreviewLazy(
  props: LandingProductPreviewLazyProps
) {
  return <LandingProductPreviewClient {...props} />;
}
