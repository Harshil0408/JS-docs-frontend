import Link from 'next/link';
import { Hammer, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { WorkspaceShell } from '@/components/layout/WorkspaceShell';
import { Badge } from '@/components/ui/badge';
import {
  ProjectCardSolvedIcon,
  ProjectProductionPassedBadge,
  ProjectsSummaryBadge,
} from '@/features/real-world/components/ProjectStatusChipsClient';
import {
  ExtensionTasksClient,
  ProjectWorkbenchClient,
} from '@/features/real-world/components/ProjectWorkbenchClient';
import {
  getPublicProjectDetail,
  getPublicProjectSummaries,
} from '@/server/services/project.service';
import { cn } from '@/lib/utils/cn';

function diffVariant(diff: 'beginner' | 'intermediate' | 'advanced') {
  if (diff === 'beginner') return 'success';
  if (diff === 'intermediate') return 'warning';
  return 'info';
}

export function RealWorldProjectServerView({
  projectId,
}: {
  projectId?: string;
}) {
  const summaries = getPublicProjectSummaries();
  const detail = getPublicProjectDetail(projectId);

  if (!detail) return null;

  const { project: activeProject, relatedTopicLinks } = detail;

  return (
    <WorkspaceShell
      staticShell
      breadcrumb={`Workspace › Build It in Real Life${projectId ? ` › ${activeProject.title}` : ''}`}
    >
      <div className="space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Hammer className="h-4 w-4 text-accent" />
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Build It in Real Life
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Translate core JavaScript runtime mechanics into production-grade utilities verified directly inside an isolated Web Worker.
            </p>
          </div>
          <ProjectsSummaryBadge projectIds={summaries.map((p) => p.id)} />
        </header>

        {/* Project Selector Strip */}
        <nav
          aria-label="Production JavaScript utility builds"
          className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
        >
          {summaries.map((proj) => {
            const isSelected = proj.id === activeProject.id;
            return (
              <Link
                key={proj.id}
                href={`/projects/${proj.id}`}
                className={cn(
                  'flex flex-col justify-between gap-1.5 rounded-md border p-3 text-left transition-colors',
                  isSelected
                    ? 'border-accent bg-accent/10 text-foreground'
                    : 'border-border bg-surface text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <Badge
                    variant={diffVariant(proj.difficulty)}
                    className="capitalize text-[10px]"
                  >
                    {proj.difficulty}
                  </Badge>
                  <ProjectCardSolvedIcon projectId={proj.id} />
                </div>
                <p className="text-xs font-semibold leading-snug text-foreground">
                  {proj.title}
                </p>
              </Link>
            );
          })}
        </nav>

        {/* Active Project Specification */}
        <div className="space-y-4">
          <div className="rounded-md border border-border bg-surface p-4 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-foreground">
                    {activeProject.title}
                  </h2>
                  <Badge
                    variant={diffVariant(activeProject.difficulty)}
                    className="capitalize"
                  >
                    {activeProject.difficulty}
                  </Badge>
                  <ProjectProductionPassedBadge projectId={activeProject.id} />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {relatedTopicLinks.map((topic) => (
                    <Link
                      key={topic.id}
                      href={topic.href}
                      className="rounded-xs border border-border bg-surface-subtle px-2 py-0.5 text-[11px] text-accent hover:border-accent/50"
                    >
                      {topic.title} →
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 text-xs">
              <div className="space-y-1.5">
                <h3 className="flex items-center gap-1.5 font-semibold text-foreground">
                  <Layers className="h-3.5 w-3.5 text-accent" />
                  <span>Real-World Problem</span>
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {activeProject.realWorldProblem}
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="flex items-center gap-1.5 font-semibold text-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  <span>Why Useful in Practice</span>
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {activeProject.whyUseful}
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 text-xs">
              <div className="rounded-sm border border-border bg-surface-subtle/35 p-3 space-y-1.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Functional Requirements
                </h3>
                <ul className="list-disc list-inside space-y-1 text-foreground">
                  {activeProject.functionalRequirements.map((req, idx) => (
                    <li key={`rw-req-${idx}`}>{req}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-sm border border-border bg-surface-subtle/35 p-3 space-y-1.5">
                <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                  <span>Technical Constraints</span>
                </h3>
                <ul className="list-disc list-inside space-y-1 text-foreground">
                  {activeProject.technicalConstraints.map((con, idx) => (
                    <li key={`rw-con-${idx}`}>{con}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Expected Behavior
              </h3>
              <div className="overflow-x-auto rounded-sm border border-border">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-surface-subtle/50 text-muted-foreground">
                      <th className="px-3 py-2 font-medium">Scenario</th>
                      <th className="px-3 py-2 font-medium">Expected Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {activeProject.expectedBehavior.map((row, idx) => (
                      <tr key={`beh-${idx}`}>
                        <td className="px-3 py-2 font-mono text-[11px] text-accent">
                          {row.scenario}
                        </td>
                        <td className="px-3 py-2 text-foreground">
                          {row.result}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <ProjectWorkbenchClient
            projectId={activeProject.id}
            title={activeProject.title}
            difficulty={activeProject.difficulty}
            primaryTopicId={
              activeProject.relatedTopicIds[0] ?? 'week-1/closures-lexical-env'
            }
            realWorldProblem={activeProject.realWorldProblem}
            whyUseful={activeProject.whyUseful}
            starterCode={activeProject.starterCode}
            testCases={activeProject.testCases}
            technicalConstraints={activeProject.technicalConstraints}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-md border border-border bg-surface p-4 space-y-2 text-xs">
              <h3 className="font-semibold text-foreground">
                Production Polish &amp; Additional Improvements
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-muted-foreground">
                {activeProject.additionalImprovements.map((imp, i) => (
                  <li key={`imp-${i}`}>{imp}</li>
                ))}
              </ul>
            </div>

            <ExtensionTasksClient
              projectId={activeProject.id}
              tasks={activeProject.extensionTasks}
            />
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
