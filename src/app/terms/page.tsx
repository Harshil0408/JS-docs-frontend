import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { Badge } from '@/components/ui/badge';
import { LEGAL_CONFIG } from '@/config/legal';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms of Service governing use of Frontend Mastery Lab, educational content scope, code sandbox usage, account responsibilities, and disclaimers.',
  alternates: {
    canonical: '/terms',
  },
  openGraph: {
    type: 'article',
    title: `Terms of Service — ${SITE_NAME}`,
    description:
      'Clear usage terms, educational limitations, and user-submitted code boundaries for Frontend Mastery Lab.',
    url: canonicalUrl('/terms'),
  },
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-8 px-5 py-12 text-xs leading-relaxed text-muted-foreground sm:px-8 sm:text-sm lg:px-12">
        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">Legal &amp; Usage Rules</Badge>
            <span className="font-mono text-[11px] text-muted-foreground">
              Terms Version: {LEGAL_CONFIG.termsVersion}
            </span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Terms of Service
          </h1>
          <p>
            These Terms govern your access to and use of{' '}
            <strong className="text-foreground">{LEGAL_CONFIG.productName}</strong>,
            operated by {LEGAL_CONFIG.operatorEntity}.
          </p>
        </header>

        <section className="rounded-md border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <p className="flex items-center gap-1.5 font-semibold">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>Draft Terms Requiring Owner Details &amp; Counsel Review</span>
          </p>
          <p>{LEGAL_CONFIG.legalReviewStatus}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            1. Eligibility &amp; Account Responsibilities
          </h2>
          <p>
            Registered learner accounts are currently restricted to users aged{' '}
            <strong className="text-foreground">18 years or older</strong>.
            You are responsible for keeping your account password confidential
            and for activity carried out under your account. Choose a unique
            username you have permission to use and avoid placing sensitive
            personal secrets inside challenge code editors or public inquiry
            text.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            2. Educational Purpose &amp; No Career or Outcome Guarantees
          </h2>
          <p>
            Frontend Mastery Lab provides interactive software engineering
            explanations, visualizations, recall questions, and coding exercises
            strictly for <strong className="text-foreground">educational purposes</strong>.
            Using this platform does not guarantee job placement, salary
            increases, hiring outcomes, certifications, or passing technical
            interviews. You remain solely responsible for evaluating code
            patterns before deploying them into production software.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            3. Acceptable Use &amp; Code Sandbox Boundaries
          </h2>
          <p>You agree not to:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Attempt to bypass server authentication, access another learner’s
              session or practice data, or flood auth/privacy endpoints beyond
              normal usage.
            </li>
            <li>
              Submit malicious scripts designed to harm infrastructure, exploit
              browsers, or abuse Web Worker execution environments.
            </li>
            <li>
              Scrape or redistribute the platform’s question banks or full
              curriculum guides commercially without permission.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            4. User-Submitted Code &amp; Platform Intellectual Property
          </h2>
          <p>
            You retain ownership of code solutions you write inside exercises
            and real-world utility builds. By submitting solutions inside your
            account workspace, you permit the platform to store and evaluate them
            in browser Web Workers or server practice checks solely to provide
            feedback and persist your personal progress. All curriculum text,
            UI software, and interactive visualizers remain the intellectual
            property of {LEGAL_CONFIG.operatorEntity} (or respective open-source
            library authors where applicable).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            5. Availability, Account Suspension &amp; Erasure
          </h2>
          <p>
            The platform is provided on an “as-available” educational basis; we
            may update or pause modules cleanly during maintenance. We may
            suspend accounts engaged in security abuse or automated attacks.
            You may export your progress or permanently delete your account
            anytime via{' '}
            <Link href="/privacy-rights" className="text-accent underline">
              /privacy-rights
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            6. Open-Source Components, Liability &amp; Governing Law
          </h2>
          <p>
            This workspace runs client-side dependencies (including Next.js,
            React, Monaco Editor, and Acorn) locally in your browser without
            ad/marketing trackers. To the maximum extent permitted under
            applicable Indian law (and without limiting mandatory statutory
            consumer or data protection rights), {LEGAL_CONFIG.operatorEntity}{' '}
            is not liable for indirect losses arising from educational exercises.
          </p>
          <p>
            These Terms are intended to be governed by the laws of India, with
            specific city jurisdiction to be designated by the owner prior to
            launch ({LEGAL_CONFIG.registeredLocation}).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            7. Changes &amp; Contact
          </h2>
          <p>
            Material updates to these Terms will carry an updated version date.
            Questions or complaints may be sent via{' '}
            <Link href="/contact" className="text-accent underline">
              /contact
            </Link>{' '}
            or to {LEGAL_CONFIG.supportEmail}.
          </p>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
