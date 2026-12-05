import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WEEK_1_REAL_WORLD_PROJECTS } from '@/content/week-1/real-world-projects';
import { RealWorldProjectsView } from '@/features/real-world/components/RealWorldProjectsView';

export function generateStaticParams() {
  return WEEK_1_REAL_WORLD_PROJECTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = WEEK_1_REAL_WORLD_PROJECTS.find((p) => p.id === id);
  if (!project) return { title: 'Real-World Build — Frontend Mastery Lab' };
  return {
    title: `${project.title} — Frontend Mastery Lab`,
    description: project.realWorldProblem,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = WEEK_1_REAL_WORLD_PROJECTS.find((p) => p.id === id);
  if (!project) notFound();

  return <RealWorldProjectsView initialProjectId={project.id} />;
}
