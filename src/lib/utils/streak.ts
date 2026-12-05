/**
 * Format a Date as a local calendar day key (YYYY-MM-DD).
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Compute consecutive active learning days ending today or yesterday.
 * Returns 0 if there is no recent activity; never fabricates streaks.
 */
export function calculateLearningStreak(activeDays: string[], referenceDate: Date = new Date()): {
  currentStreak: number;
  longestStreak: number;
  activeToday: boolean;
} {
  if (activeDays.length === 0) {
    return { currentStreak: 0, longestStreak: 0, activeToday: false };
  }

  const uniqueSorted = Array.from(new Set(activeDays)).sort();
  const daySet = new Set(uniqueSorted);

  const todayKey = toLocalDateKey(referenceDate);
  const yesterday = new Date(referenceDate);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);

  const activeToday = daySet.has(todayKey);

  // Current streak starts from today if active today, else yesterday if active yesterday
  let currentStreak = 0;
  if (activeToday || daySet.has(yesterdayKey)) {
    const cursor = new Date(referenceDate);
    if (!activeToday) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (daySet.has(toLocalDateKey(cursor))) {
      currentStreak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  // Compute longest consecutive streak across all recorded days
  let longestStreak = 0;
  let running = 0;
  let previousTimestamp: number | null = null;
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  for (const dayKey of uniqueSorted) {
    const [y, m, d] = dayKey.split('-').map(Number);
    if (!y || !m || !d) continue;
    const utcTimestamp = Date.UTC(y, m - 1, d);
    if (previousTimestamp !== null && utcTimestamp - previousTimestamp === ONE_DAY_MS) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) {
      longestStreak = running;
    }
    previousTimestamp = utcTimestamp;
  }

  return { currentStreak, longestStreak, activeToday };
}
