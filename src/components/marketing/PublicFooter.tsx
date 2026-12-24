import Link from 'next/link';
import { BrandLogo } from '@/components/shared/BrandLogo';
import {
  getConfiguredFooterLegalFields,
  LEGAL_CONFIG,
} from '@/config/legal';
import { FooterAccountLinksClient } from '@/features/marketing/components/LandingAuthCtaClient';

export function PublicFooter() {
  const configured = getConfiguredFooterLegalFields();
  const hasOperatorBlock = Boolean(
    configured.operatorEntity ||
      configured.grievanceContactName ||
      configured.grievanceEmail ||
      configured.supportEmail
  );

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-[1760px] px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo size="sm" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Practical frontend engineering platform built to help developers
              understand execution internals, memory models, async mechanics, and
              real architecture instead of surface memorization.
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              Jurisdiction: {LEGAL_CONFIG.jurisdiction}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <h2 className="font-semibold text-foreground">Platform</h2>
            <ul className="space-y-0.5 text-muted-foreground">
              <li>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Learning Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/#journey"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Curriculum Milestones
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Engineering Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/features"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Real-World Builds
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <h2 className="font-semibold text-foreground">Account &amp; Support</h2>
            <ul className="space-y-0.5 text-muted-foreground">
              <FooterAccountLinksClient />
              <li>
                <Link
                  href="/contact"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Contact &amp; Grievance Intake
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-rights"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Privacy Rights Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <h2 className="font-semibold text-foreground">Legal &amp; Privacy</h2>
            <ul className="space-y-0.5 text-muted-foreground">
              <li>
                <Link
                  href="/privacy-policy"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/cookie-policy"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-rights"
                  className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
                >
                  Data Export, Deletion &amp; Consent
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {hasOperatorBlock ? (
          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border pt-6 text-[11px] text-muted-foreground">
            {configured.operatorEntity ? (
              <span>
                <strong className="text-foreground">Operator:</strong>{' '}
                {configured.operatorEntity}
              </span>
            ) : null}
            {configured.grievanceContactName || configured.grievanceEmail ? (
              <span>
                <strong className="text-foreground">
                  Privacy &amp; Grievance Contact:
                </strong>{' '}
                {[configured.grievanceContactName, configured.grievanceEmail]
                  .filter(Boolean)
                  .join(' — ')}
              </span>
            ) : null}
            {configured.supportEmail ? (
              <span>
                <strong className="text-foreground">Support:</strong>{' '}
                {configured.supportEmail}
              </span>
            ) : null}
          </div>
        ) : (
          <div className="mt-10 border-t border-border pt-6 text-[11px] text-muted-foreground">
            <span>{LEGAL_CONFIG.productName} · JavaScript Engineering Docs &amp; Practice</span>
          </div>
        )}
      </div>
    </footer>
  );
}
