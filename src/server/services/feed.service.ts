import 'server-only';

import { ALL_CONTENT_BUNDLES } from '@/content';
import { getTopicById, getTopicHref } from '@/config/curriculum';
import type { PracticeQuestion } from '@/content/types';
import type { FeedCardItem, FeedFilter } from '@/features/engagement/types';
import { shuffleMcqOptions } from '@/lib/utils/shuffle-options';
import type { LearningState } from '@/types/progress';

type EligibleFeedQuestion = PracticeQuestion & {
  options: string[];
  correctOptionIndex: number;
};

function isFeedEligible(q: PracticeQuestion): q is EligibleFeedQuestion {
  return (
    'options' in q &&
    Array.isArray(q.options) &&
    q.options.length >= 2 &&
    'correctOptionIndex' in q &&
    typeof q.correctOptionIndex === 'number'
  );
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

const ASYNC_CLOSURE_REGEX =
  /closure|async|promise|event-loop|microtask|callback|hoist|scope|this|timer|generator/i;

export const feedService = {
  getDeck(params: {
    filter: FeedFilter;
    limit?: number;
    seed?: number;
    state?: LearningState | null;
  }): FeedCardItem[] {
    const { filter, limit = 30, seed = Date.now(), state } = params;
    const questionHistory = state?.questionHistory ?? {};
    const reviewQueue = state?.questionReviewQueue ?? {};

    const allCards: FeedCardItem[] = [];
    const seenIds = new Set<string>();

    for (const bundle of ALL_CONTENT_BUNDLES) {
      const topic = getTopicById(bundle.topicId);
      const topicTitle = topic?.title ?? bundle.topicId;
      const topicHref = topic ? getTopicHref(topic) : '/javascript';

      for (const q of bundle.questions) {
        if (!isFeedEligible(q) || seenIds.has(q.id)) continue;
        seenIds.add(q.id);

        const hist = questionHistory[q.id];
        const isWeakSpot =
          Boolean(reviewQueue[q.id]) ||
          (hist !== undefined && !hist.lastCorrect);

        if (filter === 'predict-output' && q.type !== 'predict-output') {
          continue;
        }
        if (filter === 'find-bug' && q.type !== 'find-bug') {
          continue;
        }
        if (
          filter === 'async-closures' &&
          !ASYNC_CLOSURE_REGEX.test(
            `${bundle.topicId} ${q.conceptTag} ${topicTitle}`
          )
        ) {
          continue;
        }
        if (filter === 'weak-spots' && !isWeakSpot) {
          continue;
        }

        const shuffled = shuffleMcqOptions({
          options: q.options,
          correctOptionIndex: q.correctOptionIndex,
          optionExplanations:
            'optionExplanations' in q ? q.optionExplanations : undefined,
          seed: `${seed}:${q.id}`,
        });

        allCards.push({
          id: q.id,
          topicId: bundle.topicId,
          topicTitle,
          topicHref,
          conceptTag: q.conceptTag,
          type: q.type,
          difficulty: q.difficulty,
          prompt: q.prompt,
          codeSnippet: 'codeSnippet' in q ? q.codeSnippet : undefined,
          options: shuffled.options,
          correctOptionIndex: shuffled.correctOptionIndex,
          explanation: q.explanation,
          optionExplanations: shuffled.optionExplanations,
          isWeakSpot,
        });
      }
    }

    // Prioritize weak spots and unseen cards while keeping variety via shuffle
    const weak = deterministicShuffle(
      allCards.filter((c) => c.isWeakSpot),
      seed + 11
    );
    const unseen = deterministicShuffle(
      allCards.filter((c) => !c.isWeakSpot && !questionHistory[c.id]),
      seed + 29
    );
    const seen = deterministicShuffle(
      allCards.filter((c) => !c.isWeakSpot && Boolean(questionHistory[c.id])),
      seed + 47
    );

    return [...weak, ...unseen, ...seen].slice(0, limit);
  },

  getTotalFeedPoolSize(): number {
    let count = 0;
    const seen = new Set<string>();
    for (const b of ALL_CONTENT_BUNDLES) {
      for (const q of b.questions) {
        if (isFeedEligible(q) && !seen.has(q.id)) {
          seen.add(q.id);
          count += 1;
        }
      }
    }
    return count;
  },
};
