'use client';

const RAW_API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;
export const API_BASE_URL =
  RAW_API_BASE === undefined
    ? 'http://localhost:4000'
    : RAW_API_BASE.trim() === '' || RAW_API_BASE.trim() === 'same-origin'
      ? ''
      : RAW_API_BASE.trim().replace(/\/+$/, '');

export type SaveSyncState =
  | 'idle'
  | 'saving'
  | 'saved'
  | 'offline-queued'
  | 'error';

interface QueuedMutation {
  id: string;
  path: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  idempotencyKey: string;
  createdAt: string;
}

const OFFLINE_QUEUE_KEY = 'fml_offline_mutation_queue_v1';

type SyncListener = (state: SaveSyncState, pendingCount: number) => void;
const listeners = new Set<SyncListener>();
let currentSyncState: SaveSyncState = 'idle';

function readQueue(): QueuedMutation[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueuedMutation[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: QueuedMutation[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function emitSyncState(next: SaveSyncState): void {
  currentSyncState = next;
  const count = readQueue().length;
  for (const listener of listeners) {
    listener(next, count);
  }
}

export function subscribeToSyncState(listener: SyncListener): () => void {
  listeners.add(listener);
  listener(currentSyncState, readQueue().length);
  return () => {
    listeners.delete(listener);
  };
}

export class BackendApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'BackendApiError';
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    idempotencyKey?: string;
    queueIfOffline?: boolean;
  } = {}
): Promise<T> {
  const method = options.method ?? 'GET';
  const isMutation = method !== 'GET';
  const idempotencyKey =
    options.idempotencyKey ??
    (isMutation ? `idem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}` : undefined);

  if (isMutation) {
    emitSyncState('saving');
  }

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: 'include',
      headers: {
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
    });

    if (!res.ok) {
      const errData = (await res.json().catch(() => null)) as {
        error?: { code?: string; message?: string };
      } | null;
      if (isMutation && res.status >= 500 && options.queueIfOffline && idempotencyKey) {
        enqueueMutation({ path, method, body: options.body, idempotencyKey });
        emitSyncState('offline-queued');
      } else if (isMutation) {
        emitSyncState('error');
      }
      throw new BackendApiError(
        res.status,
        errData?.error?.code ?? 'API_ERROR',
        errData?.error?.message ?? `Request failed with status ${res.status}`
      );
    }

    const data = (await res.json()) as T;
    if (isMutation) {
      emitSyncState('saved');
    }
    return data;
  } catch (err) {
    if (err instanceof BackendApiError) {
      throw err;
    }
    if (isMutation && options.queueIfOffline && idempotencyKey) {
      enqueueMutation({ path, method, body: options.body, idempotencyKey });
      emitSyncState('offline-queued');
    } else if (isMutation) {
      emitSyncState('error');
    }
    throw err;
  }
}

function enqueueMutation(item: Omit<QueuedMutation, 'id' | 'createdAt'>): void {
  const queue = readQueue();
  if (queue.some((q) => q.idempotencyKey === item.idempotencyKey)) return;
  queue.push({
    ...item,
    id: item.idempotencyKey,
    createdAt: new Date().toISOString(),
  });
  writeQueue(queue.slice(-100));
}

export async function flushOfflineMutationQueue(): Promise<number> {
  const queue = readQueue();
  if (queue.length === 0) return 0;

  let flushed = 0;
  const remaining: QueuedMutation[] = [];

  for (const item of queue) {
    try {
      const res = await fetch(`${API_BASE_URL}${item.path}`, {
        method: item.method,
        credentials: 'include',
        headers: {
          ...(item.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          'Idempotency-Key': item.idempotencyKey,
        },
        body: item.body !== undefined ? JSON.stringify(item.body) : undefined,
      });
      if (res.ok || (res.status >= 400 && res.status < 500)) {
        flushed += 1;
      } else {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }

  writeQueue(remaining);
  emitSyncState(remaining.length === 0 ? 'saved' : 'offline-queued');
  return flushed;
}

// ============================================================================
// Typed Backend API Endpoints
// ============================================================================
export interface RemoteBlitzReport {
  id: string;
  sessionId: string;
  userId: string;
  version: number;
  status: 'GENERATING' | 'READY' | 'FAILED';
  summary: {
    totalAnswered: number;
    correctCount: number;
    incorrectCount: number;
    accuracyPct: number;
    score: number;
    peakCombo: number;
    avgSecondsPerCard: number | null;
    fastestSeconds: number | null;
    isNewPersonalBest: boolean;
    personalBestAtCompletion: number;
    difficultyBreakdown: Array<{
      tier: 'beginner' | 'intermediate' | 'advanced';
      total: number;
      correct: number;
      accuracyPct: number;
    }>;
    missedConceptTags: Array<{ tag: string; count: number }>;
    strongConceptTags: string[];
  };
  answers: Array<{
    id: string;
    sessionId: string;
    questionId: string;
    topicId: string;
    topicTitle: string;
    topicHref: string;
    conceptTag: string;
    questionType: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    prompt: string;
    codeSnippet: string | null;
    options: string[];
    selectedOptionIndex: number;
    correctOptionIndex: number;
    isCorrect: boolean;
    explanation: string;
    optionExplanations: string[] | null;
    secondsSpent: number;
    answeredAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface RemoteBlitzSession {
  id: string;
  userId: string;
  filterMode: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED' | 'EXPIRED';
  durationSec: number;
  totalAnswered: number;
  correctCount: number;
  incorrectCount: number;
  score: number;
  accuracyPct: number;
  peakCombo: number;
  latestReportId: string | null;
  startedAt: string;
  endedAt: string | null;
  updatedAt: string;
}

export const backendApi = {
  health: () => apiRequest<{ ok: boolean; storage: string }>('/api/v1/health'),

  // Blitz & Persistent Reports
  createBlitzSession: (filterMode: string, durationSec = 60) =>
    apiRequest<{ session: RemoteBlitzSession }>('/api/v1/blitz/sessions', {
      method: 'POST',
      body: { filterMode, durationSec },
    }),

  saveBlitzAnswer: (
    sessionId: string,
    questionId: string,
    payload: {
      topicId: string;
      topicTitle: string;
      topicHref: string;
      conceptTag: string;
      questionType: string;
      difficulty: 'beginner' | 'intermediate' | 'advanced';
      prompt: string;
      codeSnippet?: string | null;
      options: string[];
      selectedOptionIndex: number;
      correctOptionIndex: number;
      isCorrect: boolean;
      explanation: string;
      optionExplanations?: string[];
      secondsSpent: number;
    },
    idempotencyKey?: string
  ) =>
    apiRequest<{ session: RemoteBlitzSession }>(
      `/api/v1/blitz/sessions/${encodeURIComponent(sessionId)}/answers/${encodeURIComponent(questionId)}`,
      {
        method: 'PUT',
        body: payload,
        idempotencyKey,
        queueIfOffline: true,
      }
    ),

  completeBlitzSession: (sessionId: string, durationSec = 60) =>
    apiRequest<{ session: RemoteBlitzSession; report: RemoteBlitzReport }>(
      `/api/v1/blitz/sessions/${encodeURIComponent(sessionId)}/complete`,
      {
        method: 'POST',
        body: { durationSec, status: 'COMPLETED' },
        queueIfOffline: true,
      }
    ),

  listBlitzReports: (limit = 25) =>
    apiRequest<{ items: RemoteBlitzReport[]; total: number }>(
      `/api/v1/blitz/reports?limit=${limit}`
    ),

  getBlitzReport: (reportId: string) =>
    apiRequest<{ report: RemoteBlitzReport }>(
      `/api/v1/blitz/reports/${encodeURIComponent(reportId)}`
    ),

  // Quiz Attempts (Resumable)
  listQuizAttempts: (params?: { topicId?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.topicId) qs.set('topicId', params.topicId);
    if (params?.status) qs.set('status', params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<{ items: Array<Record<string, unknown>>; total: number }>(
      `/api/v1/quizzes/attempts${suffix}`
    );
  },

  // Analytics
  getAnalyticsOverview: () =>
    apiRequest<Record<string, unknown>>('/api/v1/analytics/overview'),
};
