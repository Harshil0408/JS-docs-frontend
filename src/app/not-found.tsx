import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
      <div className="w-full max-w-md space-y-3 rounded-md border border-border bg-surface p-6 text-xs">
        <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
          404 · Not Found
        </span>
        <h1 className="text-base font-semibold text-foreground">
          That lab route could not be found
        </h1>
        <p className="text-muted-foreground">
          Check the curriculum roadmap or return to your learning dashboard.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            href="/dashboard"
            className="inline-flex h-8 items-center rounded-md bg-accent px-3 font-medium text-accent-foreground hover:bg-accent/90"
          >
            Back to Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex h-8 items-center rounded-md border border-border bg-surface-subtle px-3 font-medium text-foreground hover:bg-surface"
          >
            Landing Page
          </Link>
        </div>
      </div>
    </div>
  );
}
