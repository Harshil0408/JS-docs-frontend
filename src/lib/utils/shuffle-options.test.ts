import { describe, expect, it } from 'vitest';
import { shuffleMcqOptions } from '@/lib/utils/shuffle-options';
import { feedService } from '@/server/services/feed.service';
import { getDailyPuzzleForDate } from '@/features/engagement/data/daily-puzzles';

describe('shuffleMcqOptions', () => {
  it('preserves exact correct answer text and aligned option explanations across seeds', () => {
    const options = ['Right answer', 'Wrong 1', 'Wrong 2', 'Wrong 3'] as const;
    const explanations = [
      'Why right is correct',
      'Why wrong 1 fails',
      'Why wrong 2 fails',
      'Why wrong 3 fails',
    ] as const;

    const seenPositions = new Set<number>();

    for (let i = 0; i < 60; i += 1) {
      const res = shuffleMcqOptions({
        options,
        correctOptionIndex: 0,
        optionExplanations: explanations,
        seed: `session-${i}:q-1`,
      });

      expect(res.options).toHaveLength(4);
      expect(res.options[res.correctOptionIndex]).toBe('Right answer');
      expect(res.optionExplanations?.[res.correctOptionIndex]).toBe(
        'Why right is correct'
      );
      seenPositions.add(res.correctOptionIndex);
    }

    // Must hit all 4 positions across 60 seeds (never stuck at index 0)
    expect(seenPositions.size).toBe(4);
  });

  it('skips shuffling when positional options like "All of the above" exist', () => {
    const options = ['Alpha', 'Beta', 'Gamma', 'All of the above'] as const;
    const res = shuffleMcqOptions({
      options,
      correctOptionIndex: 3,
      seed: 'positional-test',
    });

    expect(res.options).toEqual([...options]);
    expect(res.correctOptionIndex).toBe(3);
  });

  it('distributes correct answers across A/B/C/D in Quick-Fire Feed decks', () => {
    const deck = feedService.getDeck({
      filter: 'all',
      limit: 40,
      seed: 20261215,
    });

    expect(deck.length).toBe(40);
    const counts = [0, 0, 0, 0];
    for (const card of deck) {
      counts[card.correctOptionIndex] = (counts[card.correctOptionIndex] ?? 0) + 1;
    }

    // Every option slot 0..3 should be represented and no single slot should dominate (>60%)
    expect(counts.every((c) => c > 0)).toBe(true);
    expect(Math.max(...counts)).toBeLessThan(24);
  });

  it('distributes correct answers across multiple slots in Daily JS puzzles', () => {
    const positions = new Set<number>();
    for (let day = 1; day <= 15; day += 1) {
      const dateKey = `2026-12-${String(day).padStart(2, '0')}`;
      const puzzle = getDailyPuzzleForDate(dateKey);
      positions.add(puzzle.correctIndex);
    }
    expect(positions.size).toBeGreaterThanOrEqual(3);
  });
});
