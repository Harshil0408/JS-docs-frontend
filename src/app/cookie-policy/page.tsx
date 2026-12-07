import Link from 'next/link';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { Badge } from '@/components/ui/badge';
import { LEGAL_CONFIG } from '@/config/legal';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';

export const metadata: Metadata = {
  title: 'Cookie & Browser Storage Policy',
  description:
    'Honest disclosure of exact cookies and local browser storage used by Frontend Mastery Lab — zero ad or analytics trackers installed.',
  alternates: {
    canonical: '/cookie-policy',
  },
  openGraph: {
    type: 'article',
    title: `Cookie Policy — ${SITE_NAME}`,
    description:
      'Breakdown of strictly necessary session cookies and local workspace storage.',
    url: canonicalUrl('/cookie-policy'),
  },
};

export default function CookiePolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-8 px-5 py-12 text-xs leading-relaxed text-muted-foreground sm:px-8 sm:text-sm lg:px-12">
        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">Cookies &amp; Local Storage</Badge>
            <span className="font-mono text-[11px] text-muted-foreground">
              Version: {LEGAL_CONFIG.cookiePolicyVersion}
            </span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Cookie &amp; Browser Storage Policy
          </h1>
          <p>
            This policy documents only the cookies and local browser storage
            actually implemented in Frontend Mastery Lab today.
          </p>
        </header>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            1. Cookies Actually Used
          </h2>
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle/60 text-foreground">
                <tr>
                  <th className="p-3 font-semibold">Cookie Name</th>
                  <th className="p-3 font-semibold">Category</th>
                  <th className="p-3 font-semibold">Attributes</th>
                  <th className="p-3 font-semibold">Purpose &amp; Lifespan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                <tr>
                  <td className="p-3 font-mono text-foreground">fml_session</td>
                  <td className="p-3">Strictly Necessary / Authentication</td>
                  <td className="p-3 font-mono">
                    HttpOnly · SameSite=Lax · Path=/ · Secure when{' '}
                    <code>FML_COOKIE_SECURE=true</code>
                  </td>
                  <td className="p-3">
                    HMAC-SHA256 signed session cookie created when you sign in,
                    register, or save progress. Isolates your workspace session
                    and practice quizzes. Expires after 30 days or clears/rotates
                    on sign-out/deletion.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            2. Browser-Local Storage (IndexedDB &amp; localStorage)
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-foreground">Theme preference (`next-themes` in localStorage):</strong>{' '}
              remembers whether you chose Light, Dark, or System color theme. It
              is not sent to third parties.
            </li>
            <li>
              <strong className="text-foreground">Offline workspace cache (`IndexedDB` `frontend-mastery-lab-db`):</strong>{' '}
              caches your current progress snapshot locally so the lab UI stays
              fast across page transitions. Account deletion via{' '}
              <Link href="/privacy-rights" className="text-accent underline">
                /privacy-rights
              </Link>{' '}
              and explicit workspace resets clear these local entries.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            3. Analytics &amp; Marketing Cookies
          </h2>
          <p>
            <strong className="text-foreground">None installed.</strong> Frontend
            Mastery Lab does not include Google Analytics, Meta Pixel, Hotjar, ad
            retargeting cookies, or third-party behavioral tracking scripts.
            Because zero optional tracking cookies exist today, we do not show a
            misleading consent pop-up banner on landing page visits. If optional
            analytics are ever added later, they will stay blocked until
            explicit opt-in consent is captured.
          </p>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
