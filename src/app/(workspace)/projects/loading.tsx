export default function ProjectsLoading() {
  return (
    <div
      className="mx-auto w-full max-w-5xl space-y-5 px-4 py-6 sm:px-6 animate-pulse"
      role="status"
      aria-live="polite"
    >
      <div className="h-14 rounded-md border border-border bg-surface p-4" />
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-20 rounded-md border border-border bg-surface p-3" />
        <div className="h-20 rounded-md border border-border bg-surface p-3" />
        <div className="h-20 rounded-md border border-border bg-surface p-3" />
        <div className="h-20 rounded-md border border-border bg-surface p-3" />
      </div>
      <div className="h-[360px] rounded-md border border-border bg-surface p-5" />
    </div>
  );
}
