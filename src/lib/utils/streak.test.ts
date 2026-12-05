import { describe, expect, it } from 'vitest';
import { calculateLearningStreak, toLocalDateKey } from '@/lib/utils/streak';

describe('calculateLearningStreak', () => {
  it('returns zero streaks when no activity days exist', () => {
    expect(calculateLearningStreak([], new Date('2026-12-04T12:00:00'))).toEqual({
      currentStreak: 0,
      longestStreak: 0,
      activeToday: false,
    });
  });

  it('computes active streak ending today and longest historical streak', () => {
    const ref = new Date('2026-12-04T12:00:00');
    const days = [
      '2026-11-10',
      '2026-11-11',
      '2026-11-12',
      '2026-11-13',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
    ];
    expect(calculateLearningStreak(days, ref)).toEqual({
      currentStreak: 3,
      longestStreak: 4,
      activeToday: true,
    });
  });

  it('keeps current streak alive if user was active yesterday', () => {
    const ref = new Date('2026-12-04T12:00:00');
    const days = ['2026-12-02', '2026-12-03'];
    expect(calculateLearningStreak(days, ref)).toEqual({
      currentStreak: 2,
      longestStreak: 2,
      activeToday: false,
    });
  });

  it('resets current streak when gap is larger than 1 day', () => {
    const ref = new Date('2026-12-04T12:00:00');
    const days = ['2026-12-01', '2026-12-02'];
    expect(calculateLearningStreak(days, ref)).toEqual({
      currentStreak: 0,
      longestStreak: 2,
      activeToday: false,
    });
  });

  it('formats local date keys with zero-padded month and day', () => {
    expect(toLocalDateKey(new Date('2026-01-05T09:00:00'))).toBe('2026-01-05');
  });
});
