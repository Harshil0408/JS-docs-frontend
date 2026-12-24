'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, LayoutDashboard, RefreshCw } from 'lucide-react';
import { useLearningStore } from '@/stores/useLearningStore';

const NOOP_SUBSCRIBE = () => () => {};

export function LandingAuthCtaClient({
  variant,
}: {
  variant: 'hero' | 'footer';
}) {
  const hydratedClient = useSyncExternalStore(
    NOOP_SUBSCRIBE,
    () => true,
    () => false
  );
  const serverProfile = useLearningStore((s) => s.serverProfile);
  const activeProfile = hydratedClient ? serverProfile : null;

  if (variant === 'hero') {
    if (activeProfile) {
      return (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-5 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Continue to Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="#playground"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-5 text-xs font-medium text-foreground transition-colors hover:bg-surface-subtle"
            >
              <Compass className="h-3.5 w-3.5 text-accent" />
              <span>Try Live Playground</span>
            </Link>
          </div>
          <p className="text-xs text-muted-foreground">
            Signed in as{' '}
            <span className="font-medium text-foreground">
              {activeProfile.displayName}
            </span>
            {activeProfile.email ? ` (${activeProfile.email})` : ''}. Your
            progress and code solutions sync automatically.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/register"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-5 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
          >
            <span>Start Learning Free</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="#playground"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-5 text-xs font-medium text-foreground transition-colors hover:bg-surface-subtle"
          >
            <Compass className="h-3.5 w-3.5 text-accent" />
            <span>Try Live Playground</span>
          </Link>
        </div>
        <p className="text-xs text-muted-foreground">
          Want to inspect the workspace first?{' '}
          <Link
            href="/dashboard"
            className="font-medium text-foreground underline underline-offset-2 hover:text-accent"
          >
            Open immediately as Guest
          </Link>{' '}
          — no account required.
        </p>
      </div>
    );
  }

  if (activeProfile) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <Link
          href="/dashboard"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-6 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          <span>Open Your Dashboard</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/revision"
          className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface-subtle px-5 text-xs font-medium text-foreground transition-colors hover:bg-surface"
        >
          <RefreshCw className="h-3.5 w-3.5 text-accent" />
          <span>Review Weak Concepts</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
      <Link
        href="/register"
        className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-6 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
      >
        <span>Create Free Account</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
      <Link
        href="/login"
        className="inline-flex h-10 items-center rounded-md border border-border bg-surface-subtle px-5 text-xs font-medium text-foreground transition-colors hover:bg-surface"
      >
        Sign In
      </Link>
      <Link
        href="/dashboard"
        className="inline-flex h-10 items-center rounded-md px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        Try Guest Workspace →
      </Link>
    </div>
  );
}

export function FooterAccountLinksClient() {
  const hydratedClient = useSyncExternalStore(
    NOOP_SUBSCRIBE,
    () => true,
    () => false
  );
  const serverProfile = useLearningStore((s) => s.serverProfile);
  const activeProfile = hydratedClient ? serverProfile : null;

  if (activeProfile) {
    return (
      <>
        <li>
          <Link
            href="/dashboard"
            className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
          >
            Your Dashboard
          </Link>
        </li>
        <li>
          <Link
            href="/settings"
            className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
          >
            Workspace Settings
          </Link>
        </li>
      </>
    );
  }

  return (
    <>
      <li>
        <Link
          href="/register"
          className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
        >
          Create Account
        </Link>
      </li>
      <li>
        <Link
          href="/login"
          className="inline-flex min-h-7 items-center py-0.5 hover:text-foreground hover:underline"
        >
          Sign In
        </Link>
      </li>
    </>
  );
}
