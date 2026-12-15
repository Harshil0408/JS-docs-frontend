'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cpu,
  FileCode2,
  HelpCircle,
  Layers,
  ListTree,
  Scale,
  Sparkles,
} from 'lucide-react';
import { CopyableCodeBlock } from '@/components/shared/CopyableCodeBlock';
import { DomPlayground } from '@/components/shared/DomPlayground';
import { InlineMarkdown } from '@/components/shared/InlineMarkdown';
import { RunnableCodeBlock } from '@/components/shared/RunnableCodeBlock';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AppTooltip } from '@/features/tooltips';
import { useUrlParamState } from '@/hooks/useUrlTabState';
import type {
  DeepTopicGuide,
  ReadingDepthTier,
  StoryLessonContent,
} from '@/content/types';
import { TopicWorkspaceLabSlot } from '@/features/roadmap/components/TopicWorkspaceLabSlot';
import type { ResolvedRelatedTopic } from '@/types/nav';
import { cn } from '@/lib/utils/cn';

interface StoryLessonViewProps {
  topicId: string;
  topicTitle: string;
  story: StoryLessonContent;
  guide: DeepTopicGuide;
  defaultPresetId?: string;
  prerequisiteTopics?: ResolvedRelatedTopic[];
  previousTopic?: { title: string; href: string } | null;
  nextTopic?: { title: string; href: string } | null;
}

interface TocEntry {
  id: string;
  label: string;
}

export function StoryLessonView({
  topicId,
  topicTitle,
  story,
  guide,
  defaultPresetId = '',
  prerequisiteTopics = [],
  previousTopic,
  nextTopic,
}: StoryLessonViewProps) {
  const router = useRouter();
  const isValidDepth = useCallback(
    (v: string): v is ReadingDepthTier => v === 'essentials' || v === 'deep-dive',
    []
  );
  const [mode, setMode] = useUrlParamState<ReadingDepthTier>(
    'depth',
    'essentials',
    isValidDepth
  );
  const [activeSectionId, setActiveSectionId] = useState<string>('');

  const isDeepDive = mode === 'deep-dive';

  const allProgression = story.progression ?? [];
  const allVariations = story.variationsAndEdgeCases ?? [];
  const allMistakes = story.commonMistakes ?? [];

  const hasVisibleProgression = allProgression.some(
    (step) => isDeepDive || step.tier === 'essentials'
  );
  const hasVisibleVariations = allVariations.some(
    (item) => isDeepDive || item.tier === 'essentials'
  );
  const hasVisibleMistakes = allMistakes.some(
    (item) => isDeepDive || item.tier === 'essentials'
  );
  const showUnderTheHood = Boolean(
    story.underTheHood &&
      (isDeepDive || (story.underTheHood.tier ?? 'essentials') === 'essentials')
  );
  const showComparisons = Boolean(
    story.comparisons &&
      (isDeepDive || (story.comparisons.tier ?? 'essentials') === 'essentials')
  );

  const deepDiveHiddenCount = useMemo(() => {
    let count = 0;
    count += (story.progression ?? []).filter((s) => s.tier === 'deep-dive').length;
    count += (story.variationsAndEdgeCases ?? []).filter((v) => v.tier === 'deep-dive').length;
    count += (story.commonMistakes ?? []).filter((m) => m.tier === 'deep-dive').length;
    if (story.underTheHood?.tier === 'deep-dive') count += 1;
    if (story.comparisons?.tier === 'deep-dive') count += 1;
    if ((story.interviewQuestions?.length ?? 0) > 0) count += 1;
    return count;
  }, [story]);

  const tocEntries = useMemo<TocEntry[]>(() => {
    const items: TocEntry[] = [];
    if (story.whyItExists) items.push({ id: 'sec-why', label: '1. Why It Exists' });
    if (story.mentalModel) items.push({ id: 'sec-mental-model', label: '2. Mental Model' });
    if (story.syntaxAnatomy) items.push({ id: 'sec-syntax', label: '3. Syntax & Anatomy' });
    if (hasVisibleProgression)
      items.push({ id: 'sec-progression', label: '4. Step by Step' });
    if (showUnderTheHood)
      items.push({ id: 'sec-under-the-hood', label: '5. Under the Hood' });
    if (hasVisibleVariations)
      items.push({ id: 'sec-variations', label: '6. Edge Cases' });
    if (hasVisibleMistakes)
      items.push({ id: 'sec-mistakes', label: '7. Common Mistakes' });
    if ((story.realWorldUsage?.length ?? 0) > 0)
      items.push({ id: 'sec-real-world', label: '8. Real-World Usage' });
    if (showComparisons)
      items.push({ id: 'sec-comparisons', label: '9. Comparisons' });
    if (isDeepDive && (story.interviewQuestions?.length ?? 0) > 0)
      items.push({ id: 'sec-interview', label: '10. Interview Q&A' });
    if (story.cheatSheet)
      items.push({ id: 'sec-cheatsheet', label: 'Cheat Sheet' });
    return items;
  }, [
    story,
    hasVisibleProgression,
    showUnderTheHood,
    hasVisibleVariations,
    hasVisibleMistakes,
    showComparisons,
    isDeepDive,
  ]);

  // Scroll-spy for Table of Contents
  useEffect(() => {
    if (tocEntries.length === 0) return;
    const elements = tocEntries
      .map((entry) => document.getElementById(entry.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { rootMargin: '-12% 0px -70% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [tocEntries]);

  // Calm keyboard shortcuts: [ prev lesson, ] next lesson
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.key === '[' && previousTopic) {
        router.push(previousTopic.href);
      } else if (e.key === ']' && nextTopic) {
        router.push(nextTopic.href);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previousTopic, nextTopic, router]);

  return (
    <div className="space-y-5">
      {/* Calm Essentials / Deep Dive Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <BookOpen className="h-3.5 w-3.5 text-accent shrink-0" />
          <span>
            {isDeepDive
              ? 'Deep Dive view — showing all internals, edge cases, comparisons & interview questions.'
              : 'Essentials view — focused on core intuition, syntax, and practical usage.'}
          </span>
        </div>

        <div
          role="group"
          aria-label="Lesson reading depth"
          className="inline-flex rounded-md border border-border bg-surface-subtle/60 p-0.5 text-xs"
        >
          <AppTooltip
            content="Essentials view"
            description="Learn the core concept with simple explanations and practical examples."
            placement="top"
          >
            <button
              type="button"
              onClick={() => setMode('essentials')}
              className={cn(
                'cursor-pointer rounded-sm px-2.5 py-1 font-medium transition-colors',
                !isDeepDive
                  ? 'bg-surface text-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Essentials
            </button>
          </AppTooltip>
          <AppTooltip
            content="Deep Dive view"
            description="Explore internal engine behavior, edge cases, comparisons, and interview Q&A."
            placement="top"
          >
            <button
              type="button"
              onClick={() => setMode('deep-dive')}
              className={cn(
                'cursor-pointer rounded-sm px-2.5 py-1 font-medium transition-colors',
                isDeepDive
                  ? 'bg-surface text-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Deep Dive
              {deepDiveHiddenCount > 0 && !isDeepDive ? (
                <span className="ml-1 font-mono text-[10px] text-accent">
                  +{deepDiveHiddenCount}
                </span>
              ) : null}
            </button>
          </AppTooltip>
        </div>
      </div>

      {/* Main Narrative + Sticky Scroll-Spy Table of Contents */}
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_210px] xl:items-start">
        <article className="min-w-0 space-y-8">
          {/* 1. Why It Exists */}
          {story.whyItExists ? (
            <section id="sec-why" className="scroll-mt-16 space-y-3">
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Why It Exists
                </p>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  {story.whyItExists.headline}
                </h2>
              </div>
              <div className="max-w-3xl space-y-2.5 text-xs sm:text-[13.5px] leading-relaxed text-foreground/90">
                {story.whyItExists.scenario.map((p, i) => (
                  <p key={i}>
                    <InlineMarkdown text={p} />
                  </p>
                ))}
              </div>
              {story.whyItExists.brokenWithoutIt ? (
                <div className="space-y-1.5 pt-1">
                  {story.whyItExists.brokenWithoutIt.caption ? (
                    <p className="text-xs font-medium text-muted-foreground">
                      <InlineMarkdown
                        text={story.whyItExists.brokenWithoutIt.caption}
                      />
                    </p>
                  ) : null}
                  <RunnableCodeBlock
                    code={story.whyItExists.brokenWithoutIt.code}
                    label={
                      story.whyItExists.brokenWithoutIt.label ?? 'without-it.js'
                    }
                    output={story.whyItExists.brokenWithoutIt.output}
                    runnable={story.whyItExists.brokenWithoutIt.runnable ?? true}
                    predictPrompt={
                      story.whyItExists.brokenWithoutIt.predictPrompt
                    }
                    tryChanging={story.whyItExists.brokenWithoutIt.tryChanging}
                    topicId={topicId}
                    snippetTitle={`${topicTitle} — Problem`}
                  />
                </div>
              ) : null}
            </section>
          ) : null}

          {/* 2. Mental Model (+ Optional Inline Step Visualiser) */}
          {story.mentalModel ? (
            <section
              id="sec-mental-model"
              className="scroll-mt-16 space-y-3.5 border-t border-border pt-7"
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Mental Model
                </p>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  {story.mentalModel.headline}
                </h2>
              </div>
              <p className="rounded-md border border-accent/25 bg-accent/5 p-3.5 text-xs sm:text-[13.5px] font-medium leading-relaxed text-foreground">
                <InlineMarkdown text={story.mentalModel.summary} />
              </p>
              <div className="space-y-2.5 text-xs sm:text-[13.5px] leading-relaxed text-muted-foreground">
                {story.mentalModel.paragraphs.map((p, i) => (
                  <p key={i}>
                    <InlineMarkdown text={p} />
                  </p>
                ))}
              </div>

              {story.mentalModel.keyTakeaways &&
              story.mentalModel.keyTakeaways.length > 0 ? (
                <ul className="space-y-1.5 rounded-md border border-border bg-surface p-3.5 text-xs text-foreground">
                  {story.mentalModel.keyTakeaways.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>
                        <InlineMarkdown text={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {story.mentalModel.diagram ? (
                <div className="space-y-2 rounded-md border border-border bg-surface p-4">
                  <p className="text-xs text-muted-foreground">
                    <InlineMarkdown text={story.mentalModel.diagram.caption} />
                  </p>
                  <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle/60 p-3 font-mono text-[11px] leading-relaxed text-foreground">
                    <code>{story.mentalModel.diagram.ascii}</code>
                  </pre>
                </div>
              ) : null}

              {story.mentalModel.inlineLabKind ? (
                <div className="pt-1">
                  <TopicWorkspaceLabSlot
                    topicId={topicId}
                    labKind={story.mentalModel.inlineLabKind}
                    labTitle={`${topicTitle} — Interactive Visualiser`}
                    defaultPresetId={defaultPresetId}
                  />
                </div>
              ) : null}
            </section>
          ) : null}

          {/* 3. Syntax & Anatomy */}
          {story.syntaxAnatomy ? (
            <section
              id="sec-syntax"
              className="scroll-mt-16 space-y-3.5 border-t border-border pt-7"
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Syntax &amp; Anatomy
                </p>
                <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
                  <Code2 className="h-4 w-4 text-accent" />
                  <span>{story.syntaxAnatomy.headline}</span>
                </h2>
              </div>
              {story.syntaxAnatomy.intro ? (
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-muted-foreground">
                  <InlineMarkdown text={story.syntaxAnatomy.intro} />
                </p>
              ) : null}
              <RunnableCodeBlock
                code={story.syntaxAnatomy.example.code}
                label={story.syntaxAnatomy.example.label ?? 'anatomy.js'}
                output={story.syntaxAnatomy.example.output}
                runnable={story.syntaxAnatomy.example.runnable ?? true}
                predictPrompt={story.syntaxAnatomy.example.predictPrompt}
                tryChanging={story.syntaxAnatomy.example.tryChanging}
                topicId={topicId}
                snippetTitle={`${topicTitle} — Anatomy`}
              />
              <div className="grid gap-2 sm:grid-cols-2">
                {story.syntaxAnatomy.parts.map((part) => (
                  <div
                    key={part.token}
                    className="rounded-sm border border-border bg-surface p-3 space-y-1 text-xs"
                  >
                    <code className="font-mono font-semibold text-accent">
                      {part.token}
                    </code>
                    <p className="leading-relaxed text-muted-foreground">
                      <InlineMarkdown text={part.meaning} />
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* 4. Basic to Advanced Progression (all steps kept in SSR HTML; Deep Dive toggled via CSS) */}
          {allProgression.length > 0 ? (
            <section
              id="sec-progression"
              className={cn(
                'scroll-mt-16 space-y-5 border-t border-border pt-7',
                !hasVisibleProgression && 'hidden'
              )}
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Step-by-Step Progression
                </p>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  From First Working Example to Deeper Behaviour
                </h2>
              </div>

              <div className="space-y-5">
                {allProgression.map((step, index) => (
                  <div
                    key={step.id}
                    id={step.id}
                    className={cn(
                      'rounded-md border border-border bg-surface p-4 sm:p-5 space-y-3',
                      !isDeepDive && step.tier === 'deep-dive' && 'hidden'
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-foreground">
                        <span className="mr-1.5 font-mono text-accent">
                          {String(index + 1).padStart(2, '0')}.
                        </span>
                        {step.title}
                      </h3>
                      <span className="rounded-sm border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                        Adds: {step.addsConcept}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs sm:text-[13px] leading-relaxed text-muted-foreground">
                      {step.explanation.map((p, i) => (
                        <p key={i}>
                          <InlineMarkdown text={p} />
                        </p>
                      ))}
                    </div>

                    <RunnableCodeBlock
                      code={step.example.code}
                      label={step.example.label ?? `${step.id}.js`}
                      output={step.example.output}
                      runnable={step.example.runnable ?? true}
                      predictPrompt={step.example.predictPrompt}
                      tryChanging={step.example.tryChanging}
                      topicId={topicId}
                      snippetTitle={`${topicTitle} — ${step.title}`}
                    />

                    {step.whyOutput ? (
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        <strong className="font-medium text-foreground">
                          Why this happens:{' '}
                        </strong>
                        <InlineMarkdown text={step.whyOutput} />
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* 5. Under the Hood (kept in SSR HTML; toggled via CSS in Essentials mode) */}
          {story.underTheHood ? (
            <section
              id="sec-under-the-hood"
              className={cn(
                'scroll-mt-16 space-y-3.5 border-t border-border pt-7',
                !showUnderTheHood && 'hidden'
              )}
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Under the Hood
                </p>
                <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
                  <Cpu className="h-4 w-4 text-accent" />
                  <span>{story.underTheHood.headline}</span>
                </h2>
              </div>

              <div className="space-y-2.5 text-xs sm:text-[13.5px] leading-relaxed text-muted-foreground">
                {story.underTheHood.paragraphs.map((p, i) => (
                  <p key={i}>
                    <InlineMarkdown text={p} />
                  </p>
                ))}
              </div>

              {story.underTheHood.trace ? (
                <div className="rounded-md border border-border bg-surface p-4 space-y-3">
                  <RunnableCodeBlock
                    code={story.underTheHood.trace.codeSnippet}
                    label="engine-trace.js"
                    topicId={topicId}
                    snippetTitle={`${topicTitle} — Engine Trace`}
                  />
                  <ol className="space-y-2">
                    {story.underTheHood.trace.steps.map((st, idx) => (
                      <li
                        key={st.label}
                        className="flex items-start gap-2.5 text-xs leading-relaxed"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/10 font-mono text-[10px] font-semibold text-accent">
                          {idx + 1}
                        </span>
                        <div>
                          <span className="font-semibold text-foreground">
                            {st.label}:{' '}
                          </span>
                          <span className="text-muted-foreground">
                            <InlineMarkdown text={st.detail} />
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}

              {story.underTheHood.specNote ? (
                <p className="rounded-sm border border-border bg-surface-subtle/50 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
                  <strong className="font-semibold text-foreground">
                    ECMA-262 Spec Note:{' '}
                  </strong>
                  <InlineMarkdown text={story.underTheHood.specNote} />
                </p>
              ) : null}
            </section>
          ) : null}

          {/* 6. Variations & Edge Cases (kept in SSR HTML; Deep Dive toggled via CSS) */}
          {allVariations.length > 0 ? (
            <section
              id="sec-variations"
              className={cn(
                'scroll-mt-16 space-y-4 border-t border-border pt-7',
                !hasVisibleVariations && 'hidden'
              )}
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Variations &amp; Edge Cases
                </p>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  Behaviours That Surprise Developers in Production
                </h2>
              </div>

              <div className="space-y-4">
                {allVariations.map((item) => (
                  <div
                    key={item.id}
                    id={item.id}
                    className={cn(
                      'rounded-md border border-border bg-surface p-4 space-y-2.5',
                      !isDeepDive && item.tier === 'deep-dive' && 'hidden'
                    )}
                  >
                    <h3 className="text-sm font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-muted-foreground">
                      <InlineMarkdown text={item.explanation} />
                    </p>
                    <RunnableCodeBlock
                      code={item.example.code}
                      label={item.example.label ?? `${item.id}.js`}
                      output={item.example.output}
                      runnable={item.example.runnable ?? true}
                      predictPrompt={item.example.predictPrompt}
                      tryChanging={item.example.tryChanging}
                      topicId={topicId}
                      snippetTitle={`${topicTitle} — ${item.title}`}
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* 7. Common Mistakes (kept in SSR HTML; Deep Dive toggled via CSS) */}
          {allMistakes.length > 0 ? (
            <section
              id="sec-mistakes"
              className={cn(
                'scroll-mt-16 space-y-4 border-t border-border pt-7',
                !hasVisibleMistakes && 'hidden'
              )}
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-500">
                  Common Mistakes
                </p>
                <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
                  <AlertTriangle className="h-4 w-4 text-rose-500" />
                  <span>Broken Code, Why It Breaks, and the Fix</span>
                </h2>
              </div>

              <div className="space-y-4">
                {allMistakes.map((m) => (
                  <div
                    key={m.id}
                    id={m.id}
                    className={cn(
                      'rounded-md border border-border bg-surface p-4 space-y-3',
                      !isDeepDive && m.tier === 'deep-dive' && 'hidden'
                    )}
                  >
                    <h3 className="text-sm font-semibold text-foreground">
                      {m.title}
                    </h3>
                    <div className="grid gap-3 lg:grid-cols-2">
                      <div className="space-y-1.5">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-500">
                          Broken
                        </span>
                        <RunnableCodeBlock
                          code={m.brokenCode}
                          label="broken.js"
                          output={m.brokenOutput}
                          topicId={topicId}
                          snippetTitle={`${m.title} (Broken)`}
                        />
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          <strong className="text-foreground">
                            Why it breaks:{' '}
                          </strong>
                          <InlineMarkdown text={m.whyItBreaks} />
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          Fixed
                        </span>
                        <RunnableCodeBlock
                          code={m.fixedCode}
                          label="fixed.js"
                          output={m.fixedOutput}
                          topicId={topicId}
                          snippetTitle={`${m.title} (Fixed)`}
                        />
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          <strong className="text-foreground">
                            Why the fix works:{' '}
                          </strong>
                          <InlineMarkdown text={m.whyFixWorks} />
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* 8. Real-World Usage */}
          {story.realWorldUsage && story.realWorldUsage.length > 0 ? (
            <section
              id="sec-real-world"
              className="scroll-mt-16 space-y-4 border-t border-border pt-7"
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Real-World Usage
                </p>
                <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
                  <Layers className="h-4 w-4 text-accent" />
                  <span>Where You Use This in Production</span>
                </h2>
              </div>

              <div className="space-y-4">
                {story.realWorldUsage.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-md border border-border bg-surface p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {item.domain}
                      </Badge>
                    </div>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-muted-foreground">
                      <InlineMarkdown text={item.scenario} />
                    </p>
                    <RunnableCodeBlock
                      code={item.example.code}
                      label={item.example.label ?? `${item.id}.js`}
                      output={item.example.output}
                      runnable={item.example.runnable ?? true}
                      tryChanging={item.example.tryChanging}
                      topicId={topicId}
                      snippetTitle={`${topicTitle} — ${item.title}`}
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* 9. Comparisons (kept in SSR HTML; toggled via CSS in Essentials mode) */}
          {story.comparisons ? (
            <section
              id="sec-comparisons"
              className={cn(
                'scroll-mt-16 space-y-3.5 border-t border-border pt-7',
                !showComparisons && 'hidden'
              )}
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Comparisons
                </p>
                <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
                  <Scale className="h-4 w-4 text-accent" />
                  <span>{story.comparisons.headline}</span>
                </h2>
              </div>
              {story.comparisons.intro ? (
                <p className="text-xs sm:text-[13px] leading-relaxed text-muted-foreground">
                  <InlineMarkdown text={story.comparisons.intro} />
                </p>
              ) : null}
              <div className="overflow-x-auto rounded-md border border-border bg-surface">
                <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-surface-subtle/60">
                      <th className="px-3.5 py-2.5 font-mono text-[11px] font-semibold text-muted-foreground">
                        Criterion
                      </th>
                      {story.comparisons.columns.map((col) => (
                        <th
                          key={col}
                          className="px-3.5 py-2.5 font-mono text-[11px] font-semibold text-foreground"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {story.comparisons.rows.map((row) => (
                      <tr key={row.criterion}>
                        <td className="px-3.5 py-2.5 font-medium text-foreground">
                          {row.criterion}
                        </td>
                        {row.values.map((val, i) => (
                          <td
                            key={i}
                            className="px-3.5 py-2.5 text-muted-foreground"
                          >
                            <InlineMarkdown text={val} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {story.comparisons.guidance ? (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  <strong className="text-foreground">Rule of thumb: </strong>
                  <InlineMarkdown text={story.comparisons.guidance} />
                </p>
              ) : null}
            </section>
          ) : null}

          {/* 10. Interview Questions (always in SSR HTML; toggled via CSS in Essentials mode) */}
          {story.interviewQuestions && story.interviewQuestions.length > 0 ? (
            <section
              id="sec-interview"
              className={cn(
                'scroll-mt-16 space-y-3.5 border-t border-border pt-7',
                !isDeepDive && 'hidden'
              )}
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Interview Check
                </p>
                <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
                  <HelpCircle className="h-4 w-4 text-accent" />
                  <span>Questions You Should Be Ready to Answer</span>
                </h2>
              </div>
              <div className="space-y-2">
                {story.interviewQuestions.map((iq) => (
                  <details
                    key={iq.id}
                    className="group rounded-md border border-border bg-surface p-3.5"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs sm:text-[13px] font-medium text-foreground [&::-webkit-details-marker]:hidden">
                      <span>
                        <InlineMarkdown text={iq.question} />
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="mt-3 space-y-2.5 border-t border-border/60 pt-3 text-xs leading-relaxed text-muted-foreground">
                      <p>
                        <InlineMarkdown text={iq.answer} />
                      </p>
                      {iq.codeSnippet ? (
                        <CopyableCodeBlock
                          code={iq.codeSnippet}
                          label="answer.js"
                        />
                      ) : null}
                      {iq.followUp ? (
                        <p className="text-[11px] text-accent">
                          <strong>Likely follow-up: </strong>
                          <InlineMarkdown text={iq.followUp} />
                        </p>
                      ) : null}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ) : null}

          {/* 11. Cheat Sheet & Connected Navigation */}
          {story.cheatSheet ? (
            <section
              id="sec-cheatsheet"
              className="scroll-mt-16 space-y-4 border-t border-border pt-7"
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Cheat Sheet
                </p>
                <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
                  <FileCode2 className="h-4 w-4 text-accent" />
                  <span>Quick Reference &amp; Patterns</span>
                </h2>
              </div>

              <div className="rounded-md border border-border bg-surface p-4 space-y-3">
                <ul className="space-y-1.5 text-xs leading-relaxed text-foreground">
                  {story.cheatSheet.rules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>
                        <InlineMarkdown text={rule} />
                      </span>
                    </li>
                  ))}
                </ul>

                {story.cheatSheet.quickPatterns &&
                story.cheatSheet.quickPatterns.length > 0 ? (
                  <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
                    {story.cheatSheet.quickPatterns.map((pat) => (
                      <div key={pat.label} className="space-y-1">
                        <p className="font-mono text-[11px] font-medium text-muted-foreground">
                          {pat.label}
                        </p>
                        <CopyableCodeBlock code={pat.code} label="pattern.js" />
                      </div>
                    ))}
                  </div>
                ) : null}

                {(prerequisiteTopics.length > 0 || nextTopic) ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                    {prerequisiteTopics.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-muted-foreground">
                          Prerequisites:
                        </span>
                        {prerequisiteTopics.map((pre) => (
                          <Link
                            key={pre.id}
                            href={pre.href}
                            className="rounded-sm border border-border bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-foreground hover:border-accent/50 hover:text-accent"
                          >
                            {pre.title}
                          </Link>
                        ))}
                      </div>
                    ) : <span />}

                    {nextTopic ? (
                      <Link
                        href={nextTopic.href}
                        className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                      >
                        <span>Next: {nextTopic.title}</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          {/* Official Docs Links (if present) */}
          {guide.documentationLinks && guide.documentationLinks.length > 0 ? (
            <section className="space-y-2 border-t border-border pt-5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Official References
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {guide.documentationLinks.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-sm border border-border bg-surface p-2.5 text-xs transition-colors hover:border-accent/50"
                  >
                    <p className="font-medium text-foreground">
                      {ref.source}: {ref.label}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {ref.note}
                    </p>
                  </a>
                ))}
              </div>
            </section>
          ) : null}

          {/* Interactive DOM Sandbox automatically available on Stage 8 DOM lessons */}
          {topicId.startsWith('js-dom/') ? (
            <section
              id="sec-dom-sandbox"
              className="scroll-mt-16 border-t border-border pt-7"
            >
              <DomPlayground title={`Live DOM Sandbox — ${topicTitle}`} />
            </section>
          ) : null}

          {/* Single Calm Next Action */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-accent/30 bg-accent/5 p-4">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-foreground">
                Ready to test your understanding?
              </p>
              <p className="text-xs text-muted-foreground">
                Complete the 5-question quiz or the Warm-up → Fix → Build ladder
                to earn Understood.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent('fml:switch-topic-tab', {
                    detail: 'practice',
                  })
                )
              }
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Start Practice Quiz</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </article>

        {/* Sticky Scroll-Spy Table of Contents */}
        {tocEntries.length > 0 ? (
          <aside className="hidden xl:block sticky top-4 space-y-3 rounded-md border border-border bg-surface p-3.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <ListTree className="h-3.5 w-3.5 text-accent" />
              <span>On This Page</span>
            </div>
            <nav aria-label="Lesson sections" className="space-y-1">
              {tocEntries.map((entry) => {
                const active = activeSectionId === entry.id;
                return (
                  <a
                    key={entry.id}
                    href={`#${entry.id}`}
                    className={cn(
                      'block rounded-xs px-2 py-1 text-[11px] transition-colors',
                      active
                        ? 'bg-accent/12 font-medium text-accent'
                        : 'text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                    )}
                  >
                    {entry.label}
                  </a>
                );
              })}
            </nav>
            <div className="border-t border-border pt-2.5 text-[10px] text-muted-foreground space-y-1">
              <p>
                <kbd className="rounded-xs border border-border px-1 font-mono">
                  [
                </kbd>{' '}
                /{' '}
                <kbd className="rounded-xs border border-border px-1 font-mono">
                  ]
                </kbd>{' '}
                Prev / Next lesson
              </p>
              <p>
                <kbd className="rounded-xs border border-border px-1 font-mono">
                  Ctrl+K
                </kbd>{' '}
                Search lessons
              </p>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
