import type { Metadata } from 'next';
import { RevisionLabView } from '@/features/revision/components/RevisionLabView';

export const metadata: Metadata = {
  title: 'Spaced-Repetition & Active Recall — Frontend Mastery Lab',
  description:
    'Reinforce weak concepts, missed questions, and incomplete coding challenges using adaptive spaced-repetition drills.',
};

export default function RevisionPage() {
  return <RevisionLabView />;
}
