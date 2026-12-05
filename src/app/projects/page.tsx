import type { Metadata } from 'next';
import { RealWorldProjectsView } from '@/features/real-world/components/RealWorldProjectsView';

export const metadata: Metadata = {
  title: 'Build It in Real Life — Frontend Mastery Lab',
  description:
    'Seven hands-on JavaScript utility builds tested in isolated Web Workers: state store, cycle-safe deep clone, event emitter, LRU memoizer, data pipeline, composition kit, and functional array helpers.',
};

export default function ProjectsPage() {
  return <RealWorldProjectsView />;
}
