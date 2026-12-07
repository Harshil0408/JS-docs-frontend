import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { PrivacyRightsClient } from '@/components/legal/PrivacyRightsClient';
import { Badge } from '@/components/ui/badge';
import { LEGAL_CONFIG } from '@/config/legal';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';
import { getPrivacyPortalSnapshotForSession } from '@/server/services/privacy.service';

export const metadata: Metadata = {
  title: 'Privacy Rights & Data Controls',
  description:
    'Exercise your personal data rights on Frontend Mastery Lab: export account data, correct display name, withdraw optional consent, submit privacy grievances, or permanently delete your account.',
  alternates: {
    canonical: '/privacy-rights',
  },
  openGraph: {
    type: 'website',
    title: `Privacy Rights Portal — ${SITE_NAME}`,
    description:
      'Self-service data export, consent withdrawal, correction, grievance tracking, and permanent account erasure.',
    url: canonicalUrl('/privacy-rights'),
  },
};

async function PrivacyRightsStream() {
  const snapshot = await getPrivacyPortalSnapshotForSession();
  return (
    <PrivacyRightsClient
      initialProfile={snapshot.profile}
      initialPrivacyRecord={snapshot.privacyRecord}
    />
  );
}

export default function PrivacyRightsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-5 py-12 sm:px-8 lg:px-12">
        <header className="space-y-2 border-b border-border pb-6">
          <Badge variant="outline">Data Principal Rights</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Privacy Rights &amp; Data Controls
          </h1>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Manage optional consents, export your data in JSON format, submit
            corrections or grievances, or permanently erase your account. Grievance
            contact: {LEGAL_CONFIG.privacyGrievanceContactName} (
            {LEGAL_CONFIG.privacyGrievanceEmail}).
          </p>
        </header>

        <Suspense
          fallback={
            <div className="space-y-4 animate-pulse">
              <div className="h-28 rounded-md border border-border bg-surface p-5" />
              <div className="h-36 rounded-md border border-border bg-surface p-5" />
            </div>
          }
        >
          <PrivacyRightsStream />
        </Suspense>
      </main>

      <PublicFooter />
    </div>
  );
}
