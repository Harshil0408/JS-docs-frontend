export default function SettingsLoading() {
  return (
    <div
      className="mx-auto w-full max-w-5xl space-y-5 px-4 py-6 sm:px-6 animate-pulse"
      role="status"
      aria-live="polite"
    >
      <div className="h-14 rounded-md border border-border bg-surface p-4" />
      <div className="h-44 rounded-md border border-border bg-surface p-4" />
      <div className="h-36 rounded-md border border-border bg-surface p-4" />
    </div>
  );
}
