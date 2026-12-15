'use client';

import type { BlitzAttemptRecord } from '@/features/engagement/components/BlitzSummaryReport';
import type { RemoteBlitzReport } from '@/lib/api/backend-client';

export interface StoredBlitzReport {
  id: string;
  sessionId: string;
  createdAt: string;
  filterMode: string;
  blitzScore: number;
  personalBest: number;
  isNewPersonalBest: boolean;
  peakCombo: number;
  attempts: BlitzAttemptRecord[];
}

const LOCAL_REPORTS_KEY = 'fml_blitz_reports_v1';

export function loadLocalBlitzReports(): StoredBlitzReport[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredBlitzReport[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalBlitzReport(report: StoredBlitzReport): StoredBlitzReport[] {
  const existing = loadLocalBlitzReports().filter((r) => r.id !== report.id);
  const next = [report, ...existing].slice(0, 50);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOCAL_REPORTS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function mapRemoteReportToStored(
  remote: RemoteBlitzReport
): StoredBlitzReport {
  return {
    id: remote.id,
    sessionId: remote.sessionId,
    createdAt: remote.createdAt,
    filterMode: 'all',
    blitzScore: remote.summary.score,
    personalBest: remote.summary.personalBestAtCompletion,
    isNewPersonalBest: remote.summary.isNewPersonalBest,
    peakCombo: remote.summary.peakCombo,
    attempts: remote.answers.map((a) => ({
      card: {
        id: a.questionId,
        topicId: a.topicId,
        topicTitle: a.topicTitle,
        topicHref: a.topicHref,
        conceptTag: a.conceptTag,
        type: a.questionType as 'mcq' | 'predict-output' | 'find-bug' | 'scenario',
        difficulty: a.difficulty,
        prompt: a.prompt,
        codeSnippet: a.codeSnippet ?? undefined,
        options: a.options,
        correctOptionIndex: a.correctOptionIndex,
        explanation: a.explanation,
        optionExplanations: a.optionExplanations ?? undefined,
        isWeakSpot: !a.isCorrect,
      },
      selectedIndex: a.selectedOptionIndex,
      correct: a.isCorrect,
      secondsSpent: a.secondsSpent,
    })),
  };
}
