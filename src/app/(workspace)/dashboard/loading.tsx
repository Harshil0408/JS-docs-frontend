import { DashboardProgressSkeleton } from '@/features/progress/components/DashboardProgressSkeleton';

export default function DashboardLoading() {
  return (
    <div className="w-full space-y-6 p-4 sm:p-6">
      <DashboardProgressSkeleton />
    </div>
  );
}
