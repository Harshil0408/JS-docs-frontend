export function DashboardProgressSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Welcome Hero */}
      <div className="h-[108px] rounded-md border border-border bg-surface p-5" />

      {/* Daily JS + 3 Quick-Launch Cards */}
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="h-[348px] rounded-md border border-border bg-surface p-5" />
        <div className="grid gap-3">
          <div className="h-[108px] rounded-md border border-border bg-surface p-4" />
          <div className="h-[108px] rounded-md border border-border bg-surface p-4" />
          <div className="h-[108px] rounded-md border border-border bg-surface p-4" />
        </div>
      </div>

      {/* 4 Telemetry Stat Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-[92px] rounded-md border border-border bg-surface p-3.5" />
        <div className="h-[92px] rounded-md border border-border bg-surface p-3.5" />
        <div className="h-[92px] rounded-md border border-border bg-surface p-3.5" />
        <div className="h-[92px] rounded-md border border-border bg-surface p-3.5" />
      </div>

      {/* 3 Personal Engagement Cards */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="h-[116px] rounded-md border border-border bg-surface p-4" />
        <div className="h-[116px] rounded-md border border-border bg-surface p-4" />
        <div className="h-[116px] rounded-md border border-border bg-surface p-4" />
      </div>

      {/* 2 Spotlight Cards */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="h-[88px] rounded-md border border-border bg-surface p-4" />
        <div className="h-[88px] rounded-md border border-border bg-surface p-4" />
      </div>
    </div>
  );
}
