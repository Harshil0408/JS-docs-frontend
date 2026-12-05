'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  Cpu,
  FlaskConical,
  Layers,
  ListChecks,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { CopyableCodeBlock } from '@/components/shared/CopyableCodeBlock';
import { InlineMarkdown } from '@/components/shared/InlineMarkdown';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTopicById, getTopicHref } from '@/config/curriculum';
import type { DeepTopicGuide } from '@/content/types';

interface TopicGuideSectionProps {
  guide: DeepTopicGuide;
  onOpenLab?: () => void;
}

export function TopicGuideSection({
  guide,
  onOpenLab,
}: TopicGuideSectionProps) {
  const [revealedFixes, setRevealedFixes] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-6">
      {/* 1. What problem does this concept solve? & 2. Understanding the concept */}
      <section className="rounded-md border border-border bg-surface p-5 space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            1. What problem does this concept solve?
          </h2>
          <p className="text-xs sm:text-[13px] leading-relaxed text-muted-foreground">
            <InlineMarkdown text={guide.problemSolved} />
          </p>
        </div>

        <div className="border-t border-border pt-4 space-y-2.5">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            2. Understanding the concept
          </h2>
          <div className="space-y-2.5">
            {guide.understanding.map((para, idx) => (
              <p
                key={idx}
                className="text-xs sm:text-[13px] leading-relaxed text-foreground/90"
              >
                <InlineMarkdown text={para} />
              </p>
            ))}
          </div>
        </div>

        <div className="border-t border-border pt-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              3. How it works internally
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

        {onOpenLab ? (
          <div className="pt-1">
            <Button type="button" size="sm" onClick={onOpenLab}>
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Experiment in Interactive Lab</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : null}
      </section>

      {/* 4. Practical code examples */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          4. Practical code examples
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

      {/* 5. Step-by-step code execution & 6. Visual explanation */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-md border border-border bg-surface p-4 space-y-3">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <ListChecks className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              5. Step-by-step code execution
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
              6. Visual explanation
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

      {/* 7. Real-world use cases */}
      <section className="rounded-md border border-border bg-surface p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-border pb-2">
          <Compass className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            7. Real-world use cases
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

      {/* 8. Common mistakes */}
      <section className="rounded-md border border-border bg-surface p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-border pb-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            8. Common mistakes
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {guide.commonMistakes.map((mistake, idx) => {
            const showFix = Boolean(revealedFixes[idx]);
            return (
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
                <button
                  type="button"
                  onClick={() =>
                    setRevealedFixes((prev) => ({
                      ...prev,
                      [idx]: !prev[idx],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-accent hover:underline cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {showFix ? 'Hide engineering fix' : 'Show engineering fix'}
                </button>
                {showFix ? (
                  <p className="rounded-sm border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-2 text-xs text-emerald-800 dark:text-emerald-300">
                    <InlineMarkdown text={mistake.fix} />
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. When to use & 10. When to avoid */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-md border border-emerald-500/30 bg-surface p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-foreground">
              9. When should you use it?
            </h2>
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
              10. When should you avoid it?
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

      {/* 11. Things worth remembering & 12. Further experimentation */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-md border border-border bg-surface p-4 space-y-2.5">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <BookmarkCheck className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              11. Things worth remembering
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
                12. Further experimentation
              </h2>
            </div>
            {onOpenLab ? (
              <button
                type="button"
                onClick={onOpenLab}
                className="text-xs font-medium text-accent hover:underline cursor-pointer"
              >
                Open Lab →
              </button>
            ) : null}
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
      {guide.relatedTopicIds.length > 0 ? (
        <section className="rounded-md border border-border bg-surface p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Related concepts
          </h3>
          <div className="flex flex-wrap gap-2">
            {guide.relatedTopicIds.map((relId) => {
              const related = getTopicById(relId);
              if (!related) return null;
              return (
                <Link
                  key={related.id}
                  href={getTopicHref(related)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface-subtle px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50"
                >
                  <Badge variant="outline">{related.slug}</Badge>
                  <span>{related.title}</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
