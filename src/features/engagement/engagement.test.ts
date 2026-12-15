import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import {
  DAILY_JS_PUZZLES,
  getDailyPuzzleForDate,
  getRecentDailyDates,
} from '@/features/engagement/data/daily-puzzles';
import { LIVE_BUG_SCENARIOS } from '@/features/engagement/data/live-bugs';
import { computeMilestones } from '@/features/engagement/lib/milestones-calculator';
import { createDefaultLearningState } from '@/lib/storage/learning-storage';
import { feedService } from '@/server/services/feed.service';

async function runBugVerification(
  code: string,
  verificationCode: string
): Promise<boolean> {
  const wrapped = `
    (async () => {
      ${code}
      ${verificationCode}
    })()
  `;
  const context = vm.createContext({
    setTimeout,
    clearTimeout,
    Promise,
    Math,
    JSON,
    Array,
    Object,
    Error,
    Number,
    String,
    console,
  });
  try {
    await vm.runInContext(wrapped, context, { timeout: 2000 });
    return true;
  } catch {
    return false;
  }
}

describe('Engagement Engines — Daily JS, Quick Feed, Live Bug Lab & Milestones', () => {
  it('validates all Daily JS puzzles and deterministic date selection', () => {
    expect(DAILY_JS_PUZZLES.length).toBeGreaterThanOrEqual(15);
    const p1 = getDailyPuzzleForDate('2026-12-13');
    const p2 = getDailyPuzzleForDate('2026-12-13');
    expect(p1.id).toBe(p2.id);

    const recent = getRecentDailyDates(7);
    expect(recent).toHaveLength(7);

    for (const puzzle of DAILY_JS_PUZZLES) {
      expect(puzzle.options).toHaveLength(4);
      expect(puzzle.correctIndex).toBeGreaterThanOrEqual(0);
      expect(puzzle.correctIndex).toBeLessThan(4);
      expect(() => new vm.Script(puzzle.code)).not.toThrow();
    }
  });

  it('serves real dynamically filtered decks from the 124-lesson question bank', () => {
    const poolSize = feedService.getTotalFeedPoolSize();
    expect(poolSize).toBeGreaterThan(200);

    const allDeck = feedService.getDeck({ filter: 'all', limit: 20, seed: 42 });
    expect(allDeck).toHaveLength(20);

    const predictDeck = feedService.getDeck({
      filter: 'predict-output',
      limit: 10,
      seed: 42,
    });
    expect(predictDeck.length).toBeGreaterThan(0);
    expect(predictDeck.every((c) => c.type === 'predict-output')).toBe(true);

    const bugDeck = feedService.getDeck({
      filter: 'find-bug',
      limit: 10,
      seed: 42,
    });
    expect(bugDeck.length).toBeGreaterThan(0);
    expect(bugDeck.every((c) => c.type === 'find-bug')).toBe(true);
  });

  it('verifies every Live Bug Lab scenario fails on buggyCode and passes on solutionCode', async () => {
    expect(LIVE_BUG_SCENARIOS.length).toBe(6);
    for (const bug of LIVE_BUG_SCENARIOS) {
      const buggyPasses = await runBugVerification(
        bug.buggyCode,
        bug.verificationCode
      );
      const solutionPasses = await runBugVerification(
        bug.solutionCode,
        bug.verificationCode
      );
      expect(buggyPasses, `${bug.id} buggyCode should fail`).toBe(false);
      expect(solutionPasses, `${bug.id} solutionCode should pass`).toBe(true);
    }
  });

  it('computes real milestones and badges from persisted LearningState', () => {
    const state = createDefaultLearningState();
    state.dailyPuzzleHistory = {
      '2026-12-13': {
        dateKey: '2026-12-13',
        puzzleId: 'daily-01-microtask-order',
        selectedIndex: 1,
        correct: true,
        solvedAt: new Date().toISOString(),
        timeSpentSec: 12,
      },
    };
    state.feedStats = {
      totalAnswered: 12,
      totalCorrect: 10,
      bestCombo: 6,
      bestBlitzScore: 7,
      lastPlayedAt: new Date().toISOString(),
    };
    state.solvedBugIds = [
      'bug-stale-closure',
      'bug-broken-debounce',
      'bug-cart-mutation',
    ];

    const snap = computeMilestones(state);
    expect(snap.dailySolvedCount).toBe(1);
    expect(snap.bugsSolved).toBe(3);
    expect(snap.badges.find((b) => b.id === 'daily-first')?.earned).toBe(true);
    expect(snap.badges.find((b) => b.id === 'feed-combo-5')?.earned).toBe(true);
    expect(snap.badges.find((b) => b.id === 'feed-blitz-5')?.earned).toBe(true);
    expect(snap.badges.find((b) => b.id === 'bug-lab-3')?.earned).toBe(true);
    expect(snap.badges.find((b) => b.id === 'bug-lab-all')?.earned).toBe(false);
  });
});
