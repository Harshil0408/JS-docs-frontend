import Link from 'next/link';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { Badge } from '@/components/ui/badge';
import {
  DPDP_COMMENCEMENT_PHASES,
  hasConfiguredOwnerContact,
  LEGAL_CONFIG,
} from '@/config/legal';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Understand what personal data Frontend Mastery Lab actually collects, why it is processed, retention and erasure practices, India DPDP Act 2023 alignment notes, and your rights.',
  alternates: {
    canonical: '/privacy-policy',
  },
  openGraph: {
    type: 'article',
    title: `Privacy Policy — ${SITE_NAME}`,
    description:
      'Transparent Privacy Policy detailing data minimization, session security, retention rules, and user rights.',
    url: canonicalUrl('/privacy-policy'),
  },
};

export default function PrivacyPolicyPage() {
  const configured = hasConfiguredOwnerContact();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-8 px-5 py-12 text-xs leading-relaxed text-muted-foreground sm:px-8 sm:text-sm lg:px-12">
        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">Legal &amp; Privacy</Badge>
            <span className="font-mono text-[11px] text-muted-foreground">
              Notice Version: {LEGAL_CONFIG.noticeVersion}
            </span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Privacy Policy
          </h1>
          <p>
            This policy describes what personal data{' '}
            <strong className="text-foreground">{LEGAL_CONFIG.productName}</strong>{' '}
            actually collects in its current codebase, how that data is handled
            and deleted, and how it approaches India’s Digital Personal Data
            Protection (DPDP) Act, 2023 and DPDP Rules, 2025.
          </p>
        </header>

        <section
          aria-label="Pre-launch legal disclaimer"
          className="rounded-md border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200 space-y-1.5"
        >
          <p className="flex items-center gap-1.5 font-semibold">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>Pre-Launch Status &amp; Legal Review Notice</span>
          </p>
          <p>{LEGAL_CONFIG.legalReviewStatus}</p>
          {!configured ? (
            <p>
              Owner identity and designated contact email values currently show
              configuration placeholders until supplied by the product owner.
              Publishing privacy documents alone does not constitute full
              regulatory compliance.
            </p>
          ) : null}
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            1. Who Operates This Platform &amp; Contact Details
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong className="text-foreground">Operator / Data Fiduciary:</strong>{' '}
              {LEGAL_CONFIG.operatorEntity}
            </li>
            <li>
              <strong className="text-foreground">Jurisdiction &amp; Seat:</strong>{' '}
              {LEGAL_CONFIG.registeredLocation} ({LEGAL_CONFIG.jurisdiction})
            </li>
            <li>
              <strong className="text-foreground">Privacy / Grievance Contact:</strong>{' '}
              {LEGAL_CONFIG.privacyGrievanceContactName} —{' '}
              {LEGAL_CONFIG.privacyGrievanceEmail} (or{' '}
              <Link href="/contact" className="text-accent underline">
                online Contact &amp; Grievance form
              </Link>
              )
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            2. Information We Actually Collect (Data Minimization)
          </h2>
          <p>
            Frontend Mastery Lab follows strict data minimization. We do{' '}
            <strong className="text-foreground">not</strong> ask for your email
            address during account registration, and we do{' '}
            <strong className="text-foreground">not</strong> collect phone
            numbers, government IDs, physical addresses, dates of birth, or
            third-party social logins.
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-foreground">Account profile details (if you register):</strong>{' '}
              chosen lowercase username, optional display name, account creation
              timestamp, and a salted <code className="font-mono">scrypt</code>{' '}
              cryptographic password hash (we never store raw passwords).
            </li>
            <li>
              <strong className="text-foreground">Session identifier cookie:</strong>{' '}
              an HMAC-SHA256 signed <code className="font-mono">HttpOnly</code>{' '}
              cookie (<code className="font-mono">fml_session</code>) assigning
              either an anonymous guest session ID (<code className="font-mono">anon_*</code>)
              when saving workspace changes, or your signed-in account ID.
            </li>
            <li>
              <strong className="text-foreground">Learning workspace data:</strong>{' '}
              topic statuses, bookmarks, revision queue schedules, active study
              dates, challenge and build code submissions, practice quiz
              session records, and UI preferences (font size, line numbers,
              auto-play pace).
            </li>
            <li>
              <strong className="text-foreground">Consent &amp; age attestation records:</strong>{' '}
              18+ registration eligibility timestamp, notice version, optional
              pre-unchecked consent toggles (and withdrawals), and self-service
              privacy rights / grievance request logs.
            </li>
            <li>
              <strong className="text-foreground">Voluntary support inquiries:</strong>{' '}
              category, subject, message, and any reply handle you choose to
              submit via <Link href="/contact" className="text-accent underline">/contact</Link>.
            </li>
            <li>
              <strong className="text-foreground">Standard runtime infrastructure metadata:</strong>{' '}
              request headers such as forwarded IP address used transiently in
              memory for rate limiting authentication and privacy endpoints; no
              analytics tracking profile is built from them by this application.
              Infrastructure hosting logs depend on the owner’s chosen deployment
              provider (to be finalized prior to launch).
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            3. Why We Collect Information &amp; Ground for Processing
          </h2>
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle/60 text-foreground">
                <tr>
                  <th className="p-3 font-semibold">Purpose</th>
                  <th className="p-3 font-semibold">Data Used</th>
                  <th className="p-3 font-semibold">Processing Ground</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                <tr>
                  <td className="p-3 font-medium text-foreground">
                    Authentication &amp; account security
                  </td>
                  <td className="p-3">
                    Username, salted scrypt hash, HttpOnly session cookie, in-memory rate limits
                  </td>
                  <td className="p-3">
                    Requested account service delivery &amp; legitimate security safeguards
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-foreground">
                    Saving learning progress &amp; code challenges
                  </td>
                  <td className="p-3">
                    Topic progress, quiz attempts, revision schedule, submitted code
                  </td>
                  <td className="p-3">
                    Requested workspace functionality requested directly by the learner
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-foreground">
                    Support &amp; privacy grievance handling
                  </td>
                  <td className="p-3">
                    Inquiry category, message, optional reply handle, rights requests
                  </td>
                  <td className="p-3">
                    Voluntary submission with explicit Privacy Notice acknowledgment / statutory redressal duties
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-foreground">
                    Optional updates &amp; curriculum research
                  </td>
                  <td className="p-3">
                    Separate opt-in preference records (off by default)
                  </td>
                  <td className="p-3">
                    Explicit, unbundled, revocable affirmative consent
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            4. Data Sharing &amp; Storage Location
          </h2>
          <p>
            Currently, application account, learning, practice session, and
            privacy files persist locally on the application server under the
            configured <code className="font-mono">.fml-data</code> directory,
            paired with browser-local cache inside IndexedDB (for responsive
            workspace continuity). No Google Analytics, Meta Pixel, advertising
            SDKs, or third-party data brokers are integrated in this repository.
          </p>
          <p>
            When deployed publicly, underlying hosting or database vendors
            selected by the owner may process traffic or store server volumes as
            infrastructure processors. Those finalized third-party processor
            names and regions must be added here and in{' '}
            <code className="font-mono">docs/PRIVACY_DATA_INVENTORY.md</code>{' '}
            before production launch.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            5. Retention &amp; Account Deletion
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-foreground">Active registered accounts:</strong>{' '}
              retained until you trigger immediate self-service deletion inside{' '}
              <Link href="/privacy-rights" className="text-accent underline">
                /privacy-rights
              </Link>
              , or until formal inactivity/retention schedules configured by the
              owner expire (see{' '}
              <code className="font-mono">docs/PRIVACY_DATA_INVENTORY.md</code>).
            </li>
            <li>
              <strong className="text-foreground">Immediate deletion workflow:</strong>{' '}
              confirming account erasure deletes your profile entry, progress
              JSON, all practice session records owned by your ID, and your
              privacy/consent file on the server, rotates your browser session
              cookie, and clears browser IndexedDB &amp; local storage caches. Only a
              non-personal cryptographic deletion receipt ID + timestamp is
              retained to demonstrate erasure completion.
            </li>
            <li>
              <strong className="text-foreground">Public contact inquiries:</strong>{' '}
              retained only as long as needed to review and close support or
              grievance handling, subject to owner retention schedules.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            6. Your Privacy Rights &amp; How to Exercise Them
          </h2>
          <p>
            Signed-in users (and learners interacting with privacy notices) have
            access to practical tools directly in the{' '}
            <Link href="/privacy-rights" className="text-accent underline">
              Privacy Rights Portal
            </Link>
            :
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong className="text-foreground">Access &amp; Export:</strong>{' '}
              download a structured JSON copy of your profile summary (excluding
              password secrets), learning records, and consent log.
            </li>
            <li>
              <strong className="text-foreground">Correction &amp; Updating:</strong>{' '}
              update your display name directly with an immediate audit entry.
            </li>
            <li>
              <strong className="text-foreground">Erasure:</strong> permanently
              delete your account and associated server &amp; client workspace files.
            </li>
            <li>
              <strong className="text-foreground">Consent Withdrawal:</strong>{' '}
              revoke optional consent toggles cleanly anytime without losing core
              learning access.
            </li>
            <li>
              <strong className="text-foreground">Grievance Redressal &amp; Nomination:</strong>{' '}
              log privacy grievances via <Link href="/privacy-rights" className="text-accent underline">/privacy-rights</Link>{' '}
              or <Link href="/contact" className="text-accent underline">/contact</Link>.
              Where nomination under the DPDP Act (Section 14) applies upon
              commencement, requests regarding authorized nominees can be routed
              through our grievance workflow pending finalized legal procedures.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            7. Children’s Privacy &amp; Minimum Age (Under 18 Policy)
          </h2>
          <p>
            Under India’s DPDP Act, 2023, an individual under{' '}
            <strong className="text-foreground">18 years of age</strong> is a
            child requiring verifiable parental consent and additional child-safety
            controls (once Section 9 &amp; corresponding rules take effect).{' '}
            Frontend Mastery Lab restricts account registration to individuals
            aged <strong className="text-foreground">18 years or older</strong>{' '}
            and does not run behavioral tracking or targeted advertising. An
            under-18 learning flow is not offered at this stage.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            8. Security Safeguards
          </h2>
          <p className="flex items-start gap-2 rounded-md border border-border bg-surface p-3.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <span>
              We hash passwords with unique per-user salts using Node’s{' '}
              <code className="font-mono">crypto.scryptSync</code> and verify
              hashes and HMAC session tokens via{' '}
              <code className="font-mono">crypto.timingSafeEqual</code>, serve
              sessions over <code className="font-mono">HttpOnly</code>{' '}
              <code className="font-mono">SameSite=Lax</code> cookies, validate
              all Server Action &amp; API inputs with Zod, execute user challenge
              code inside restricted browser Web Workers, and enforce rate
              limits on auth and privacy submissions. No internet system can
              guarantee absolute immunity against every risk, so report security
              concerns promptly via <Link href="/contact" className="text-accent underline">/contact</Link>.
            </span>
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            9. India DPDP Act 2023 &amp; Rules 2025 — Phased Commencement Context
          </h2>
          <p>
            The DPDP Act, 2023 and DPDP Rules, 2025 follow phased statutory
            commencement notified by MeitY on 13 November 2025 (subject to future
            official notifications):
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            {DPDP_COMMENCEMENT_PHASES.map((p) => (
              <li key={p.phase}>
                <strong className="text-foreground">{p.phase}:</strong>{' '}
                {p.scope}
              </li>
            ))}
          </ul>
          <p>
            Privacy notice, export, deletion, and consent controls built today
            prepare clean product engineering ahead of full Phase 3 enforcement,
            while existing Indian IT Act safeguards remain relevant in the
            interim. Qualified Indian legal review is required before launch.
          </p>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
