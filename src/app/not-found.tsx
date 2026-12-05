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
          Check the Week 1 roadmap or browse interactive labs from the overview.
        </p>
        <div className="pt-1">
          <Link
            href="/"
            className="inline-flex h-8 items-center rounded-md bg-accent px-3 font-medium text-accent-foreground hover:bg-accent/90"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
