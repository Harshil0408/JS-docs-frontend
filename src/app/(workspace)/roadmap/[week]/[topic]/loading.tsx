export default function TopicLoading() {
  return (
    <div
      className="mx-auto w-full max-w-5xl space-y-5 px-4 py-6 sm:px-6 animate-pulse"
      role="status"
      aria-live="polite"
    >
      <div className="space-y-3 border-b border-border pb-4">
        <div className="flex gap-2">
          <div className="h-5 w-20 rounded-sm bg-surface-subtle" />
          <div className="h-5 w-16 rounded-sm bg-surface-subtle" />
        </div>
        <div className="h-7 w-72 rounded-sm bg-surface-subtle" />
      </div>
      <div className="h-9 w-full max-w-md rounded-md bg-surface-subtle" />
      <div className="h-[440px] rounded-md border border-border bg-surface p-5" />
    </div>
  );
}
