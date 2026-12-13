import { DashboardProgressSkeleton } from '@/features/progress/components/DashboardProgressSkeleton';

export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <DashboardProgressSkeleton />
    </div>
  );
}
