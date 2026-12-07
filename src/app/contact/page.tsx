import Link from 'next/link';
import { Mail, ShieldAlert } from 'lucide-react';
import type { Metadata } from 'next';
import { ContactFormClient } from '@/components/marketing/ContactFormClient';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { Badge } from '@/components/ui/badge';
import { hasConfiguredOwnerContact, LEGAL_CONFIG } from '@/config/legal';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';

export const metadata: Metadata = {
  title: 'Contact & Grievance Channel',
  description:
    'Contact Frontend Mastery Lab for support, curriculum feedback, or privacy/grievance redressal.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    type: 'website',
    title: `Contact — ${SITE_NAME}`,
    description:
      'Support questions, bug reports, and authorized privacy grievance contact details.',
    url: canonicalUrl('/contact'),
  },
};

export default function ContactPage() {
  const configured = hasConfiguredOwnerContact();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-8 px-5 py-12 sm:px-8 lg:px-12">
        <header className="space-y-3 border-b border-border pb-6">
          <Badge variant="outline">Support &amp; Redressal</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Contact &amp; Privacy Grievance Channel
          </h1>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Reach out about curriculum issues, platform bugs, or personal data
            requests and grievances. Signed-in learners can also track requests
            and delete their accounts directly inside{' '}
            <Link href="/privacy-rights" className="text-accent underline">
              Privacy Rights
            </Link>
            .
          </p>
        </header>

        {!configured ? (
          <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <p className="flex items-center gap-1.5 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Owner Configuration Pending</span>
            </p>
            <p>
              Real operator name, postal location, and monitored external email
              addresses must be supplied via environment configuration before
              public launch ({LEGAL_CONFIG.legalReviewStatus}).
            </p>
          </div>
        ) : null}

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-surface p-4 space-y-1.5 text-xs">
            <h2 className="flex items-center gap-1.5 font-semibold text-foreground">
              <Mail className="h-3.5 w-3.5 text-accent" />
              <span>General Support &amp; Operator</span>
            </h2>
            <p className="text-muted-foreground">
              <strong className="text-foreground">Operator:</strong>{' '}
              {LEGAL_CONFIG.operatorEntity}
            </p>
            <p className="text-muted-foreground">
              <strong className="text-foreground">Location:</strong>{' '}
              {LEGAL_CONFIG.registeredLocation}
            </p>
            <p className="text-muted-foreground">
              <strong className="text-foreground">Support Contact:</strong>{' '}
              {LEGAL_CONFIG.supportEmail}
            </p>
          </div>

          <div className="rounded-md border border-border bg-surface p-4 space-y-1.5 text-xs">
            <h2 className="flex items-center gap-1.5 font-semibold text-foreground">
              <ShieldAlert className="h-3.5 w-3.5 text-accent" />
              <span>Authorized Privacy &amp; Grievance Contact</span>
            </h2>
            <p className="text-muted-foreground">
              <strong className="text-foreground">Contact Name:</strong>{' '}
              {LEGAL_CONFIG.privacyGrievanceContactName}
            </p>
            <p className="text-muted-foreground">
              <strong className="text-foreground">Grievance Channel:</strong>{' '}
              {LEGAL_CONFIG.privacyGrievanceEmail}
            </p>
            <p className="text-muted-foreground">
              {LEGAL_CONFIG.grievanceAckTargetNote}
            </p>
          </div>
        </section>

        <ContactFormClient />
      </main>

      <PublicFooter />
    </div>
  );
}
