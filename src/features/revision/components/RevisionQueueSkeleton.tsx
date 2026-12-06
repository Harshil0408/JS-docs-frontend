export function RevisionQueueSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-2">
          <div className="h-5 w-52 rounded-sm bg-surface-subtle" />
          <div className="h-3 w-80 rounded-sm bg-surface-subtle" />
        </div>
        <div className="flex gap-2">
          <div className="h-6 w-20 rounded-sm bg-surface-subtle" />
          <div className="h-6 w-20 rounded-sm bg-surface-subtle" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[330px_minmax(0,1fr)]">
        <div className="space-y-2">
          <div className="h-24 rounded-md border border-border bg-surface p-3" />
          <div className="h-24 rounded-md border border-border bg-surface p-3" />
        </div>
        <div className="h-[420px] rounded-md border border-border bg-surface p-5" />
      </div>
    </div>
  );
}
