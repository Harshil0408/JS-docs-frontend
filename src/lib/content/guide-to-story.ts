import type { DeepTopicGuide, StoryLessonContent } from '@/content/types';
import type { LabKind } from '@/types/curriculum';

function isJsRunnableFile(fileName?: string): boolean {
  if (!fileName) return true;
  const lower = fileName.toLowerCase();
  return (
    !lower.endsWith('.html') &&
    !lower.endsWith('.sh') &&
    !lower.endsWith('.json') &&
    !lower.endsWith('.txt')
  );
}

/**
 * Resolves any `DeepTopicGuide` into a unified `StoryLessonContent` so all 124
 * JavaScript lessons share the exact same calm, 100%-SSR Essentials/Deep Dive
 * reading experience, scroll-spy TOC, and runnable code blocks.
 *
 * Lessons with a handcrafted `guide.story` are returned directly.
 */
export function resolveStoryLesson(
  guide: DeepTopicGuide,
  labKind?: LabKind | null
): StoryLessonContent {
  if (guide.story) {
    return guide.story;
  }

  const keyTakeaways = (guide.keyTerms ?? []).map(
    (t) => `**${t.term}:** ${t.explanation}`
  );

  const story: StoryLessonContent = {
    whyItExists: {
      headline: guide.sectionHeadings?.intro ?? 'Why This Concept Matters',
      scenario: [guide.problemSolved].filter(Boolean),
    },

    mentalModel: {
      headline: 'How to Think About It',
      summary:
        guide.officialDefinition?.simpleExplanation ??
        guide.officialDefinition?.definition ??
        guide.understanding[0] ??
        guide.problemSolved,
      paragraphs:
        guide.understanding.length > 0
          ? guide.understanding
          : [guide.officialDefinition?.definition ?? guide.problemSolved],
      keyTakeaways: keyTakeaways.length > 0 ? keyTakeaways : undefined,
      diagram: guide.visualExplanation
        ? {
            caption: guide.visualExplanation.caption,
            ascii: guide.visualExplanation.diagram,
          }
        : undefined,
      inlineLabKind: labKind ?? undefined,
    },
  };

  if (guide.basicSyntax) {
    story.syntaxAnatomy = {
      headline: guide.basicSyntax.title,
      example: {
        label: 'syntax.js',
        code: guide.basicSyntax.code,
        output: guide.basicSyntax.output ?? '',
        runnable: true,
      },
      parts: guide.basicSyntax.parts,
    };
  }

  if (guide.practicalExamples.length > 0) {
    story.progression = guide.practicalExamples.map((ex, idx) => ({
      id: `example-${idx + 1}`,
      title: ex.title,
      addsConcept:
        ex.level === 'syntax'
          ? 'Core syntax'
          : ex.level === 'behavior'
            ? 'Runtime behaviour'
            : ex.level === 'engineering'
              ? 'Production pattern'
              : 'Practical usage',
      tier: idx < 2 ? 'essentials' : 'deep-dive',
      explanation: [ex.context].filter(Boolean),
      example: {
        label: ex.fileName ?? `example-${idx + 1}.js`,
        code: ex.code,
        output: ex.output,
        runnable: isJsRunnableFile(ex.fileName),
      },
      whyOutput: ex.explanation,
    }));
  }

  if (guide.howItWorks.length > 0 || guide.stepByStepExecution) {
    story.underTheHood = {
      headline:
        guide.sectionHeadings?.internals ?? 'What JavaScript Does Behind the Scenes',
      tier: 'deep-dive',
      paragraphs:
        guide.howItWorks.length > 0
          ? guide.howItWorks
          : [guide.officialDefinition?.definition ?? ''],
      trace: guide.stepByStepExecution,
      specNote:
        guide.officialDefinition?.specNote ??
        guide.officialDefinition?.definition,
    };
  }

  if (guide.commonMistakes.length > 0) {
    story.commonMistakes = guide.commonMistakes.map((m, idx) => ({
      id: `mistake-${idx + 1}`,
      title: m.title,
      tier: idx === 0 ? 'essentials' : 'deep-dive',
      brokenCode: m.brokenCode,
      brokenOutput: m.errorMessage,
      whyItBreaks: m.explanation,
      fixedCode: m.fixedCode ?? `// Fix: ${m.fix}\n${m.brokenCode}`,
      whyFixWorks: m.whyFixWorks ?? m.fix,
    }));
  }

  const runnableRealWorld = (guide.realWorldUseCases ?? []).filter((u) =>
    Boolean(u.exampleCode)
  );
  if (runnableRealWorld.length > 0) {
    story.realWorldUsage = runnableRealWorld.map((u, idx) => ({
      id: `rw-${idx + 1}`,
      domain: 'shared',
      title: u.title,
      scenario: u.scenario,
      example: {
        label: `real-world-${idx + 1}.js`,
        code: u.exampleCode!,
        output: u.output ?? '',
        runnable: true,
      },
    }));
  }

  if (
    guide.whenToUse &&
    guide.whenToUse.length > 0 &&
    guide.whenToAvoid &&
    guide.whenToAvoid.length > 0
  ) {
    const maxLen = Math.max(guide.whenToUse.length, guide.whenToAvoid.length);
    story.comparisons = {
      headline: 'When to Use It vs. When to Choose Another Approach',
      tier: 'deep-dive',
      columns: [
        guide.sectionHeadings?.fitTitle ?? 'Good Situations',
        guide.sectionHeadings?.avoidTitle ?? 'Avoid / Better Alternative',
      ],
      rows: Array.from({ length: maxLen }, (_, i) => ({
        criterion: `Guideline ${i + 1}`,
        values: [guide.whenToUse![i] ?? '—', guide.whenToAvoid![i] ?? '—'],
      })),
    };
  }

  if (guide.thingsWorthRemembering.length > 0) {
    story.cheatSheet = {
      rules: guide.thingsWorthRemembering,
    };
  }

  return story;
}
