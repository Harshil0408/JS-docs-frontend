export default function RootLoading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground"
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-md space-y-3 rounded-md border border-border bg-surface p-5">
        <div className="h-4 w-40 animate-pulse rounded-sm bg-surface-subtle" />
        <div className="h-3 w-full animate-pulse rounded-sm bg-surface-subtle" />
        <div className="h-3 w-4/5 animate-pulse rounded-sm bg-surface-subtle" />
      </div>
    </div>
  );
}
