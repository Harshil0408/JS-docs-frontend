'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Layers, LogOut, Menu } from 'lucide-react';
import { signOutProfileAction } from '@/app/actions/auth.actions';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useLearningStore } from '@/stores/useLearningStore';

const NOOP_SUBSCRIBE = () => () => {};

const NAV_LINKS = [
  { href: '/javascript', label: 'JavaScript Docs' },
  { href: '/#how-it-works', label: 'How It Works' },
  { href: '/#playground', label: 'Playground' },
  { href: '/features', label: 'Features' },
  { href: '/about', label: 'About' },
] as const;

export function PublicNavbar() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const hydratedClient = useSyncExternalStore(
    NOOP_SUBSCRIBE,
    () => true,
    () => false
  );
  const serverProfile = useLearningStore((s) => s.serverProfile);
  const switchProfile = useLearningStore((s) => s.switchProfile);
  const activeProfile = hydratedClient ? serverProfile : null;

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOutProfileAction();
    await switchProfile('anon');
    setSigningOut(false);
    setMobileOpen(false);
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full max-w-[1760px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-foreground transition-opacity hover:opacity-90"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-sm border border-accent/40 bg-accent/10 text-accent">
              <Layers className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">
              Frontend Mastery Lab
            </span>
          </Link>

          <nav
            aria-label="Primary site navigation"
            className="hidden items-center gap-5 md:flex"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <div className="hidden items-center gap-2 sm:flex">
            {activeProfile ? (
              <>
                <Link
                  href="/dashboard"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-accent px-3.5 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={() => void handleSignOut()}
                  title={`Signed in as ${activeProfile.email ?? activeProfile.displayName}`}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-subtle hover:text-foreground"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{signingOut ? 'Signing out…' : 'Sign Out'}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-8 items-center rounded-md border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-subtle"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-accent px-3.5 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="w-72 p-5">
          <SheetTitle className="text-sm font-semibold text-foreground">
            Frontend Mastery Lab
          </SheetTitle>

          <nav
            aria-label="Mobile site navigation"
            className="mt-5 flex flex-col gap-1"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-sm px-2.5 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/projects"
              onClick={() => setMobileOpen(false)}
              className="rounded-sm px-2.5 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle"
            >
              Real-World Builds
            </Link>
          </nav>

          <div className="mt-6 flex flex-col gap-2 border-t border-border pt-4">
            {activeProfile ? (
              <>
                <div className="rounded-sm border border-border bg-surface-subtle/40 px-2.5 py-2">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {activeProfile.displayName}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {activeProfile.email ?? `@${activeProfile.username}`}
                  </p>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-accent px-3 text-xs font-semibold text-accent-foreground"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={() => void handleSignOut()}
                  className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-subtle"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{signingOut ? 'Signing out…' : 'Sign Out'}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-accent px-3 text-xs font-semibold text-accent-foreground"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-surface px-3 text-xs font-medium text-foreground"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
