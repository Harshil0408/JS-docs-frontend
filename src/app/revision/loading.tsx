import { RevisionQueueSkeleton } from '@/features/revision/components/RevisionQueueSkeleton';

export default function RevisionLoading() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      <RevisionQueueSkeleton />
    </div>
  );
}
