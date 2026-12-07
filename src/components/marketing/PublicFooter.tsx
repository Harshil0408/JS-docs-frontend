import Link from 'next/link';
import { Layers } from 'lucide-react';
import { LEGAL_CONFIG } from '@/config/legal';

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-[1760px] px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-foreground">
              <div className="flex h-6 w-6 items-center justify-center rounded-sm border border-accent/40 bg-accent/10 text-accent">
                <Layers className="h-3.5 w-3.5" />
              </div>
              <span className="text-xs font-semibold tracking-tight">
                {LEGAL_CONFIG.productName}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Practical frontend engineering platform built to help developers
              understand execution internals, memory models, async mechanics, and
              real architecture instead of surface memorization.
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              Jurisdiction: {LEGAL_CONFIG.jurisdiction}
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <h2 className="font-semibold text-foreground">Platform</h2>
            <ul className="space-y-1.5 text-muted-foreground">
              <li>
                <Link href="/dashboard" className="hover:text-foreground hover:underline">
                  Learning Dashboard
                </Link>
              </li>
              <li>
                <Link href="/#roadmap" className="hover:text-foreground hover:underline">
                  Learning Roadmap
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-foreground hover:underline">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-foreground hover:underline">
                  Real-World Builds
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-foreground hover:underline">
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs">
            <h2 className="font-semibold text-foreground">Account &amp; Support</h2>
            <ul className="space-y-1.5 text-muted-foreground">
              <li>
                <Link href="/register" className="hover:text-foreground hover:underline">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground hover:underline">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground hover:underline">
                  Contact &amp; Grievance Intake
                </Link>
              </li>
              <li>
                <Link href="/privacy-rights" className="hover:text-foreground hover:underline">
                  Privacy Rights Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs">
            <h2 className="font-semibold text-foreground">Legal &amp; Privacy</h2>
            <ul className="space-y-1.5 text-muted-foreground">
              <li>
                <Link href="/privacy-policy" className="hover:text-foreground hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground hover:underline">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="hover:text-foreground hover:underline">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-rights" className="hover:text-foreground hover:underline">
                  Data Export, Deletion &amp; Consent
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 space-y-1.5 border-t border-border pt-6 text-[11px] text-muted-foreground">
          <p>
            <strong className="text-foreground">Operator:</strong>{' '}
            {LEGAL_CONFIG.operatorEntity} ·{' '}
            <strong className="text-foreground">Privacy &amp; Grievance Contact:</strong>{' '}
            {LEGAL_CONFIG.privacyGrievanceContactName} ({LEGAL_CONFIG.privacyGrievanceEmail})
          </p>
          <p>{LEGAL_CONFIG.legalReviewStatus}</p>
        </div>
      </div>
    </footer>
  );
}
