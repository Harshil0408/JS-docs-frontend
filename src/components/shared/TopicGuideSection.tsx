import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  ListChecks,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { CopyableCodeBlock } from '@/components/shared/CopyableCodeBlock';
import { InlineMarkdown } from '@/components/shared/InlineMarkdown';
import { MistakeFixToggle } from '@/components/shared/MistakeFixToggle';
import { OpenLabTabButton } from '@/components/shared/OpenLabTabButton';
import { Badge } from '@/components/ui/badge';
import type { DeepTopicGuide } from '@/content/types';
import type { ResolvedRelatedTopic } from '@/types/nav';

interface TopicGuideSectionProps {
  guide: DeepTopicGuide;
  relatedTopics: ResolvedRelatedTopic[];
}

export function TopicGuideSection({
  guide,
  relatedTopics,
}: TopicGuideSectionProps) {
  const introHeading = guide.sectionHeadings?.intro ?? 'The Big Picture';
  const internalsHeading =
    guide.sectionHeadings?.internals ?? 'Behind the Scenes in JavaScript';
  const fitTitle =
    guide.sectionHeadings?.fitTitle ?? 'Good Situations for This';
  const avoidTitle =
    guide.sectionHeadings?.avoidTitle ?? 'Better Alternatives Apply When';

  return (
    <div className="space-y-6">
      {/* Opening Story, Core Idea & Internal Mechanics */}
      <section className="rounded-md border border-border bg-surface p-5 space-y-4">
        <div className="space-y-2.5">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            {introHeading}
          </h2>
          <p className="text-xs sm:text-[13px] leading-relaxed text-foreground/90">
            <InlineMarkdown text={guide.problemSolved} />
          </p>
          {guide.understanding.map((para, idx) => (
            <p
              key={idx}
              className="text-xs sm:text-[13px] leading-relaxed text-muted-foreground"
            >
              <InlineMarkdown text={para} />
            </p>
          ))}
        </div>

        <div className="border-t border-border pt-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              {internalsHeading}
            </h2>
          </div>
          <div className="space-y-2">
            {guide.howItWorks.map((para, idx) => (
              <p
                key={idx}
                className="text-xs sm:text-[13px] leading-relaxed text-muted-foreground"
              >
                <InlineMarkdown text={para} />
              </p>
            ))}
          </div>
        </div>

        <div className="pt-1">
          <OpenLabTabButton variant="primary" />
        </div>
      </section>

      {/* Practical Examples */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          Code in Action
        </h2>
        <div className="space-y-4">
          {guide.practicalExamples.map((ex) => (
            <div
              key={ex.title}
              className="rounded-md border border-border bg-surface p-4 space-y-2.5"
            >
              <div>
                <h3 className="text-xs font-semibold text-foreground">
                  <InlineMarkdown text={ex.title} />
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  <InlineMarkdown text={ex.context} />
                </p>
              </div>
              <CopyableCodeBlock
                code={ex.code}
                label="example.js"
                output={ex.output}
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                <InlineMarkdown text={ex.explanation} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Execution Walkthrough & Visual Mental Model */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="min-w-0 rounded-md border border-border bg-surface p-4 space-y-3">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <ListChecks className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Following Every Step
            </h2>
          </div>

          <CopyableCodeBlock
            code={guide.stepByStepExecution.codeSnippet}
            label="trace.js"
          />

          <ol className="space-y-2 pt-1">
            {guide.stepByStepExecution.steps.map((st, idx) => (
              <li
                key={st.label}
                className="rounded-sm border border-border bg-surface-subtle/40 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-foreground">
                  {idx + 1}. {st.label}:{' '}
                </span>
                <span className="text-muted-foreground">
                  <InlineMarkdown text={st.detail} />
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="min-w-0 rounded-md border border-border bg-surface p-4 space-y-3">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <Layers className="h-4 w-4 text-indigo-500" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Visual Picture
            </h2>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            <InlineMarkdown text={guide.visualExplanation.caption} />
          </p>

          <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-3 font-mono text-[11px] leading-relaxed text-foreground">
            <code>{guide.visualExplanation.diagram}</code>
          </pre>
        </section>
      </div>

      {/* Real-World Scenarios */}
      <section className="rounded-md border border-border bg-surface p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-border pb-2">
          <Compass className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Where You See This in Real Apps
          </h2>
        </div>

        <div className="space-y-3">
          {guide.realWorldUseCases.map((uc) => (
            <div key={uc.title} className="space-y-2">
              <h3 className="text-xs font-semibold text-foreground">
                <InlineMarkdown text={uc.title} />
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                <InlineMarkdown text={uc.scenario} />
              </p>
              {uc.exampleCode ? (
                <CopyableCodeBlock code={uc.exampleCode} label="real-world.js" />
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* Pitfalls & How to Fix Them */}
      <section className="rounded-md border border-border bg-surface p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-border pb-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Mistakes That Trip Developers Up
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {guide.commonMistakes.map((mistake) => (
            <div
              key={mistake.title}
              className="space-y-2 rounded-sm border border-border bg-surface-subtle/25 p-3"
            >
              <p className="text-xs font-semibold text-foreground">
                <InlineMarkdown text={mistake.title} />
              </p>
              <CopyableCodeBlock code={mistake.brokenCode} label="pitfall.js" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                <InlineMarkdown text={mistake.explanation} />
              </p>
              <MistakeFixToggle fix={mistake.fix} />
            </div>
          ))}
        </div>
      </section>

      {/* Choosing the Right Fit & Tradeoffs */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-md border border-emerald-500/30 bg-surface p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-foreground">{fitTitle}</h2>
          </div>
          <ul className="space-y-2">
            {guide.whenToUse.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>
                  <InlineMarkdown text={item} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-md border border-amber-500/30 bg-surface p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-semibold text-foreground">
              {avoidTitle}
            </h2>
          </div>
          <ul className="space-y-2">
            {guide.whenToAvoid.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>
                  <InlineMarkdown text={item} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Key Takeaways & Interactive Lab Experiments */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-md border border-border bg-surface p-4 space-y-2.5">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <BookmarkCheck className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              Quick Takeaways
            </h2>
          </div>
          <ul className="space-y-2">
            {guide.thingsWorthRemembering.map((note) => (
              <li
                key={note}
                className="flex items-start gap-2 text-xs leading-relaxed text-foreground/90"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>
                  <InlineMarkdown text={note} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-md border border-border bg-surface p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold text-foreground">
                Try It in the Lab
              </h2>
            </div>
            <OpenLabTabButton variant="link" />
          </div>

          <div className="space-y-2.5">
            {guide.furtherExperimentation.map((exp) => (
              <div
                key={exp.title}
                className="rounded-sm border border-border bg-surface-subtle/40 p-2.5 space-y-1 text-xs"
              >
                <p className="font-semibold text-foreground">
                  <InlineMarkdown text={exp.title} />
                </p>
                <p className="text-muted-foreground">
                  <InlineMarkdown text={exp.instruction} />
                </p>
                <p className="text-[11px] text-accent">
                  Watch for: <InlineMarkdown text={exp.whatToWatch} />
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Related Concepts */}
      {relatedTopics.length > 0 ? (
        <section className="rounded-md border border-border bg-surface p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Related chapters
          </h3>
          <div className="flex flex-wrap gap-2">
            {relatedTopics.map((related) => (
              <Link
                key={related.id}
                href={related.href}
                className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface-subtle px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50"
              >
                <Badge variant="outline">{related.slug}</Badge>
                <span>{related.title}</span>
                <ArrowRight className="h-3 w-3 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
