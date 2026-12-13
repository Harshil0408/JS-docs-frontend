import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  BookmarkCheck,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  ExternalLink,
  Layers,
  ListChecks,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { CopyableCodeBlock } from '@/components/shared/CopyableCodeBlock';
import {
  InlineDocsPlayground,
  type PlaygroundPreset,
} from '@/components/shared/InlineDocsPlayground';
import { InlineMarkdown } from '@/components/shared/InlineMarkdown';
import { MistakeFixToggle } from '@/components/shared/MistakeFixToggle';
import { OpenLabTabButton } from '@/components/shared/OpenLabTabButton';
import { RunnableCodeBlock } from '@/components/shared/RunnableCodeBlock';
import { StoryLessonView } from '@/components/shared/StoryLessonView';
import { Badge } from '@/components/ui/badge';
import type { DeepTopicGuide } from '@/content/types';
import type { SpecOrigin } from '@/types/curriculum';
import type { ResolvedRelatedTopic } from '@/types/nav';

interface TopicGuideSectionProps {
  topicId?: string;
  guide: DeepTopicGuide;
  relatedTopics: ResolvedRelatedTopic[];
  prerequisiteTopics?: ResolvedRelatedTopic[];
  previousTopic?: { title: string; href: string } | null;
  nextTopic?: { title: string; href: string } | null;
  defaultPresetId?: string;
  topicTitle?: string;
  technology?: 'javascript' | 'react' | 'nextjs';
  specOrigin?: SpecOrigin;
  hasLab?: boolean;
}

const SPEC_ORIGIN_LABELS: Record<SpecOrigin, string> = {
  ecmascript: 'Core ECMAScript (JS Language)',
  'browser-web-api': 'Browser Web API (DOM / BOM)',
  'nodejs-api': 'Node.js Host API',
  'whatwg-web': 'Browser Web Platform (WHATWG / W3C)',
  'tooling-foundations': 'Tooling & Foundations',
  'host-comparison': 'Browser vs Node.js Host',
  engineering: 'Frontend Engineering Architecture',
};

function isJsRunnableFile(fileName?: string): boolean {
  if (!fileName) return true;
  const lower = fileName.toLowerCase();
  return !lower.endsWith('.html') && !lower.endsWith('.sh') && !lower.endsWith('.json') && !lower.endsWith('.txt');
}

export function TopicGuideSection({
  topicId = '',
  guide,
  relatedTopics,
  prerequisiteTopics,
  previousTopic,
  nextTopic,
  defaultPresetId,
  topicTitle = 'JavaScript Concept',
  technology = 'javascript',
  specOrigin,
  hasLab = true,
}: TopicGuideSectionProps) {
  if (guide.story) {
    return (
      <StoryLessonView
        topicId={topicId}
        topicTitle={topicTitle}
        story={guide.story}
        guide={guide}
        defaultPresetId={defaultPresetId}
        prerequisiteTopics={prerequisiteTopics}
        previousTopic={previousTopic}
        nextTopic={nextTopic}
      />
    );
  }

  const introHeading =
    guide.sectionHeadings?.intro ??
    (technology === 'react'
      ? 'Core Problem & React Internals'
      : technology === 'nextjs'
        ? 'Core Problem & Next.js Internals'
        : 'The Big Picture');
  const internalsHeading =
    guide.sectionHeadings?.internals ?? 'Behind the Scenes in JavaScript';
  const fitTitle =
    guide.sectionHeadings?.fitTitle ?? 'Good Situations for This';
  const avoidTitle =
    guide.sectionHeadings?.avoidTitle ?? 'Better Alternatives Apply When';

  const hasExecutionSection = Boolean(guide.stepByStepExecution);
  const hasVisualSection = Boolean(guide.visualExplanation);
  const realWorldUseCases = guide.realWorldUseCases ?? [];
  const whenToUse = guide.whenToUse ?? [];
  const whenToAvoid = guide.whenToAvoid ?? [];
  const furtherExperimentation = guide.furtherExperimentation ?? [];
  const hasExperiments = furtherExperimentation.length > 0;

  // Build switchable live-editor presets directly from this topic's syntax, examples, and edge cases
  const playgroundPresets: PlaygroundPreset[] = [];
  if (guide.basicSyntax?.code && technology === 'javascript') {
    playgroundPresets.push({
      id: 'preset-syntax',
      label: 'Syntax',
      description: guide.basicSyntax.title,
      code: guide.basicSyntax.code,
      expectedOutput: guide.basicSyntax.output,
    });
  }
  if (technology === 'javascript') {
    guide.practicalExamples.forEach((ex, idx) => {
      if (isJsRunnableFile(ex.fileName)) {
        playgroundPresets.push({
          id: `preset-ex-${idx}`,
          label: `Example ${idx + 1}`,
          description: ex.title,
          code: ex.code,
          expectedOutput: ex.output,
        });
      }
    });
    realWorldUseCases.slice(0, 4).forEach((uc, idx) => {
      if (uc.exampleCode) {
        playgroundPresets.push({
          id: `preset-uc-${idx}`,
          label: `Case ${idx + 1}`,
          description: uc.title,
          code: uc.exampleCode,
          expectedOutput: uc.output,
        });
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Official Specification Definition & Key Terms */}
      {guide.officialDefinition ||
      (guide.keyTerms && guide.keyTerms.length > 0) ? (
        <section className="rounded-md border border-accent/25 bg-accent/5 p-5 space-y-4">
          {guide.officialDefinition ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Standard Definition &amp; Mental Model</span>
                </h2>
                {guide.officialDefinition.specOrigin ?? specOrigin ? (
                  <Badge variant="outline" className="text-[10px]">
                    {SPEC_ORIGIN_LABELS[
                      guide.officialDefinition.specOrigin ?? specOrigin!
                    ]}
                  </Badge>
                ) : null}
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed text-foreground">
                <InlineMarkdown text={guide.officialDefinition.definition} />
              </p>
              <p className="text-xs sm:text-[13px] leading-relaxed text-muted-foreground">
                <InlineMarkdown
                  text={guide.officialDefinition.simpleExplanation}
                />
              </p>
              {guide.officialDefinition.specNote ? (
                <p className="text-[11px] leading-relaxed text-accent">
                  <InlineMarkdown text={guide.officialDefinition.specNote} />
                </p>
              ) : null}
            </div>
          ) : null}

          {guide.keyTerms && guide.keyTerms.length > 0 ? (
            <div className="space-y-2 border-t border-border/60 pt-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Key Terms Introduced Here
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {guide.keyTerms.map((item) => (
                  <div
                    key={item.term}
                    className="rounded-sm border border-border bg-surface p-2.5 space-y-1"
                  >
                    <p className="font-mono text-xs font-semibold text-foreground">
                      {item.term}
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      <InlineMarkdown text={item.explanation} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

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

        {hasLab ? (
          <div className="pt-1">
            <OpenLabTabButton variant="primary" />
          </div>
        ) : null}
      </section>

      {/* Basic Syntax Walkthrough */}
      {guide.basicSyntax ? (
        <section className="rounded-md border border-border bg-surface p-5 space-y-3">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <Code2 className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              {guide.basicSyntax.title}
            </h2>
          </div>
          <RunnableCodeBlock
            code={guide.basicSyntax.code}
            label="syntax.js"
            output={guide.basicSyntax.output}
            runnable={technology === 'javascript'}
          />
          {guide.basicSyntax.parts.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {guide.basicSyntax.parts.map((part) => (
                <div
                  key={part.token}
                  className="rounded-sm border border-border bg-surface-subtle/40 p-2.5 space-y-1 text-xs"
                >
                  <code className="font-mono font-semibold text-accent">
                    {part.token}
                  </code>
                  <p className="text-muted-foreground leading-relaxed">
                    <InlineMarkdown text={part.meaning} />
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* MDN-Style Interactive "Try It Live" Code Playground */}
      {playgroundPresets.length > 0 ? (
        <InlineDocsPlayground
          topicTitle={topicTitle}
          presets={playgroundPresets}
        />
      ) : null}

      {/* Practical Examples (Structured naturally from core usage to deeper patterns) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Code in Action
          </h2>
          <span className="font-mono text-[11px] text-muted-foreground">
            Click Run or Edit on any snippet to test live
          </span>
        </div>
        <div className="space-y-4">
          {guide.practicalExamples.map((ex, idx) => (
            <div
              key={ex.title}
              className="rounded-md border border-border bg-surface p-4 space-y-2.5"
            >
              <div className="space-y-0.5">
                <h3 className="text-xs font-semibold text-foreground sm:text-[13px]">
                  <span className="mr-1.5 font-mono text-accent">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <InlineMarkdown text={ex.title} />
                </h3>
                <p className="text-xs text-muted-foreground">
                  <InlineMarkdown text={ex.context} />
                </p>
              </div>
              <RunnableCodeBlock
                code={ex.code}
                label={ex.fileName ?? `example-${idx + 1}.js`}
                output={ex.output}
                runnable={technology === 'javascript' && isJsRunnableFile(ex.fileName)}
              />
              {ex.howToRun ? (
                <p className="rounded-xs border border-border bg-surface-subtle/50 px-2.5 py-1.5 text-[11px] text-muted-foreground">
                  <strong className="font-medium text-foreground">
                    How to run:{' '}
                  </strong>
                  <InlineMarkdown text={ex.howToRun} />
                </p>
              ) : null}
              <p className="text-xs leading-relaxed text-muted-foreground">
                <InlineMarkdown text={ex.explanation} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Execution Walkthrough & Visual Mental Model (rendered when applicable) */}
      {hasExecutionSection || hasVisualSection ? (
        <div
          className={
            hasExecutionSection && hasVisualSection
              ? 'grid gap-4 lg:grid-cols-2'
              : 'grid gap-4'
          }
        >
          {guide.stepByStepExecution ? (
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
          ) : null}

          {guide.visualExplanation ? (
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
          ) : null}
        </div>
      ) : null}

      {/* Use Cases, Variations & Edge Cases (A to Z) */}
      {realWorldUseCases.length > 0 ? (
        <section className="rounded-md border border-border bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Use Cases, Variations &amp; Edge Cases (A to Z)
              </h2>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              {realWorldUseCases.length}{' '}
              {realWorldUseCases.length === 1 ? 'case' : 'cases'}
            </span>
          </div>

          <div className="space-y-4">
            {realWorldUseCases.map((uc, idx) => (
              <div
                key={uc.title}
                className="space-y-2 rounded-sm border border-border/80 bg-surface-subtle/20 p-3.5"
              >
                <h3 className="text-xs font-semibold text-foreground sm:text-[13px]">
                  <span className="mr-1.5 font-mono text-accent">
                    #{idx + 1}
                  </span>
                  <InlineMarkdown text={uc.title} />
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  <InlineMarkdown text={uc.scenario} />
                </p>
                {uc.exampleCode ? (
                  <RunnableCodeBlock
                    code={uc.exampleCode}
                    label={`use-case-${idx + 1}.js`}
                    output={uc.output}
                    runnable={technology === 'javascript'}
                  />
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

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
              <MistakeFixToggle
                fix={mistake.fix}
                errorMessage={mistake.errorMessage}
                fixedCode={mistake.fixedCode}
                whyFixWorks={mistake.whyFixWorks}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Choosing the Right Fit & Tradeoffs */}
      {whenToUse.length > 0 || whenToAvoid.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {whenToUse.length > 0 ? (
            <section className="rounded-md border border-emerald-500/30 bg-surface p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <h2 className="text-sm font-semibold text-foreground">
                  {fitTitle}
                </h2>
              </div>
              <ul className="space-y-2">
                {whenToUse.map((item) => (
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
          ) : null}

          {whenToAvoid.length > 0 ? (
            <section className="rounded-md border border-amber-500/30 bg-surface p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-semibold text-foreground">
                  {avoidTitle}
                </h2>
              </div>
              <ul className="space-y-2">
                {whenToAvoid.map((item) => (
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
          ) : null}
        </div>
      ) : null}

      {/* Key Takeaways & Optional Interactive Lab Experiments */}
      <div className={hasExperiments ? 'grid gap-4 lg:grid-cols-2' : 'grid gap-4'}>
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

        {hasExperiments ? (
          <section className="rounded-md border border-border bg-surface p-4 space-y-2.5">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" />
                <h2 className="text-sm font-semibold text-foreground">
                  Try It in the Lab
                </h2>
              </div>
              {hasLab ? <OpenLabTabButton variant="link" /> : null}
            </div>

            <div className="space-y-2.5">
              {furtherExperimentation.map((exp) => (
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
        ) : null}
      </div>

      {/* Before You Code Bridge (when challenges or practice follow) */}
      {guide.beforeYouCode ? (
        <section className="rounded-md border border-accent/25 bg-accent/5 p-4 space-y-2.5 text-xs">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
            Before You Write Code
          </h3>
          <p className="leading-relaxed text-foreground">
            <strong className="font-semibold">Goal: </strong>
            <InlineMarkdown text={guide.beforeYouCode.expectedTask} />
          </p>
          <p className="leading-relaxed text-muted-foreground">
            <strong className="font-semibold text-foreground">Starter context: </strong>
            <InlineMarkdown text={guide.beforeYouCode.starterExplanation} />
          </p>
          {guide.beforeYouCode.newSyntax.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium text-foreground">New syntax used:</span>
              {guide.beforeYouCode.newSyntax.map((syntax) => (
                <Badge key={syntax} variant="outline" className="font-mono text-[10px]">
                  {syntax}
                </Badge>
              ))}
            </div>
          ) : null}
          {guide.beforeYouCode.prerequisites.length > 0 ? (
            <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
              {guide.beforeYouCode.prerequisites.map((step) => (
                <li key={step}>
                  <InlineMarkdown text={step} />
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {/* Authoritative Documentation Links */}
      {guide.documentationLinks && guide.documentationLinks.length > 0 ? (
        <section className="rounded-md border border-border bg-surface p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Official Reference Documentation
          </h3>
          <div className="flex flex-wrap gap-2">
            {guide.documentationLinks.map((doc) => (
              <a
                key={doc.url}
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface-subtle px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50"
              >
                <Badge variant="outline" className="text-[10px]">
                  {doc.source}
                </Badge>
                <span>{doc.label}</span>
                <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </a>
            ))}
          </div>
        </section>
      ) : null}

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
