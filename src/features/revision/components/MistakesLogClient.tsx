'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  NotebookPen,
  RotateCcw,
  Search,
  Snowflake,
  X,
} from 'lucide-react';
import { PaginationBar } from '@/components/shared/PaginationBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTopicById, getTopicHref } from '@/config/curriculum';
import { TruncatedText } from '@/features/tooltips';
import { useUrlParamState } from '@/hooks/useUrlTabState';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

const DEFAULT_PAGE_SIZE = 8;

type MissedStatusFilter = 'all' | 'due' | 'upcoming';
type MissedSortOption = 'due_soonest' | 'most_missed' | 'concept_asc';
type MistakeStatusFilter = 'open' | 'all' | 'resolved';
type MistakeSortOption = 'newest' | 'oldest' | 'concept_asc';

export function MistakesLogClient() {
  const mistakesLog = useLearningStore((s) => s.mistakesLog ?? []);
  const questionReviewQueue = useLearningStore(
    (s) => s.questionReviewQueue ?? {}
  );
  const updateMistakeNote = useLearningStore((s) => s.updateMistakeNote);
  const resolveMistakeEntry = useLearningStore((s) => s.resolveMistakeEntry);

  const [nowMs] = useState(() => Date.now());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // URL-persisted filters & pagination for Missed Questions Queue
  const [mqQuery, setMqQuery] = useUrlParamState<string>('mqQ', '');
  const [mqStatus, setMqStatus] = useUrlParamState<MissedStatusFilter>(
    'mqStatus',
    'all',
    useCallback(
      (v: string): v is MissedStatusFilter =>
        v === 'all' || v === 'due' || v === 'upcoming',
      []
    )
  );
  const [mqSort, setMqSort] = useUrlParamState<MissedSortOption>(
    'mqSort',
    'due_soonest',
    useCallback(
      (v: string): v is MissedSortOption =>
        v === 'due_soonest' || v === 'most_missed' || v === 'concept_asc',
      []
    )
  );
  const [mqPageRaw, setMqPageRaw] = useUrlParamState<string>('mqPage', '1');
  const [mqSizeRaw, setMqSizeRaw] = useUrlParamState<string>(
    'mqSize',
    String(DEFAULT_PAGE_SIZE)
  );

  // URL-persisted filters & pagination for Personal Mistakes Log
  const [mlQuery, setMlQuery] = useUrlParamState<string>('mlQ', '');
  const [mlStatus, setMlStatus] = useUrlParamState<MistakeStatusFilter>(
    'mlStatus',
    'open',
    useCallback(
      (v: string): v is MistakeStatusFilter =>
        v === 'open' || v === 'all' || v === 'resolved',
      []
    )
  );
  const [mlTag, setMlTag] = useUrlParamState<string>('mlTag', 'all');
  const [mlSort, setMlSort] = useUrlParamState<MistakeSortOption>(
    'mlSort',
    'newest',
    useCallback(
      (v: string): v is MistakeSortOption =>
        v === 'newest' || v === 'oldest' || v === 'concept_asc',
      []
    )
  );
  const [mlPageRaw, setMlPageRaw] = useUrlParamState<string>('mlPage', '1');
  const [mlSizeRaw, setMlSizeRaw] = useUrlParamState<string>(
    'mlSize',
    String(DEFAULT_PAGE_SIZE)
  );

  const mqPageSize = Math.max(4, Number.parseInt(mqSizeRaw, 10) || DEFAULT_PAGE_SIZE);
  const mlPageSize = Math.max(4, Number.parseInt(mlSizeRaw, 10) || DEFAULT_PAGE_SIZE);

  // Filter & sort Missed Questions Scheduled for Return
  const filteredQueuedQuestions = useMemo(() => {
    const q = mqQuery.trim().toLowerCase();
    const all = Object.values(questionReviewQueue).filter((entry) => {
      const isDue = new Date(entry.nextReviewAt).getTime() <= nowMs;
      if (mqStatus === 'due' && !isDue) return false;
      if (mqStatus === 'upcoming' && isDue) return false;
      if (q) {
        const topic = getTopicById(entry.topicId);
        const hay =
          `${entry.conceptTag} ${topic?.title ?? entry.topicId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return all.sort((a, b) => {
      if (mqSort === 'most_missed') return b.missCount - a.missCount;
      if (mqSort === 'concept_asc') {
        return a.conceptTag.localeCompare(b.conceptTag);
      }
      return a.nextReviewAt.localeCompare(b.nextReviewAt);
    });
  }, [mqQuery, mqSort, mqStatus, nowMs, questionReviewQueue]);

  const mqTotalPages = Math.max(
    1,
    Math.ceil(filteredQueuedQuestions.length / mqPageSize)
  );
  const mqPage = Math.min(
    Math.max(1, Number.parseInt(mqPageRaw, 10) || 1),
    mqTotalPages
  );
  const paginatedQueuedQuestions = useMemo(() => {
    const start = (mqPage - 1) * mqPageSize;
    return filteredQueuedQuestions.slice(start, start + mqPageSize);
  }, [filteredQueuedQuestions, mqPage, mqPageSize]);

  // Filter & sort Personal Mistakes Log
  const availableMistakeTags = useMemo(() => {
    const set = new Set<string>();
    for (const m of mistakesLog) {
      if (m.conceptTag) set.add(m.conceptTag);
    }
    return Array.from(set).sort();
  }, [mistakesLog]);

  const filteredMistakes = useMemo(() => {
    const q = mlQuery.trim().toLowerCase();
    const list = mistakesLog.filter((m) => {
      if (mlStatus === 'open' && m.resolvedAt) return false;
      if (mlStatus === 'resolved' && !m.resolvedAt) return false;
      if (mlTag !== 'all' && m.conceptTag !== mlTag) return false;
      if (q) {
        const topic = getTopicById(m.topicId);
        const hay =
          `${m.conceptTag} ${m.summary} ${m.note} ${topic?.title ?? m.topicId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (mlSort === 'oldest') return a.createdAt.localeCompare(b.createdAt);
      if (mlSort === 'concept_asc') {
        return a.conceptTag.localeCompare(b.conceptTag);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [mistakesLog, mlQuery, mlSort, mlStatus, mlTag]);

  const mlTotalPages = Math.max(
    1,
    Math.ceil(filteredMistakes.length / mlPageSize)
  );
  const mlPage = Math.min(
    Math.max(1, Number.parseInt(mlPageRaw, 10) || 1),
    mlTotalPages
  );
  const paginatedMistakes = useMemo(() => {
    const start = (mlPage - 1) * mlPageSize;
    return filteredMistakes.slice(start, start + mlPageSize);
  }, [filteredMistakes, mlPage, mlPageSize]);

  const totalQueuedRaw = Object.keys(questionReviewQueue).length;
  const openMistakesCount = mistakesLog.filter((m) => !m.resolvedAt).length;

  return (
    <div className="mt-6 space-y-6">
      {/* Question-Level Spaced Review Queue */}
      <section className="rounded-md border border-border bg-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              Missed Questions Scheduled for Return ({totalQueuedRaw})
            </h2>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground">
            Automatically surfaces missed quiz questions after 1–2 days
          </span>
        </div>

        {totalQueuedRaw === 0 ? (
          <div className="fml-snow-edge flex items-start gap-2 rounded-sm border border-border/60 bg-surface-subtle/30 px-3 py-2.5">
            <Snowflake className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500/75 dark:text-sky-300/75 fml-winter-icon-hover" />
            <p className="text-xs text-muted-foreground">
              No missed questions queued right now. Any question you miss in a
              lesson quiz appears here so you can revisit it until it sticks.
            </p>
          </div>
        ) : (
          <>
            {/* Missed Questions Filter Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[180px] flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={mqQuery}
                  onChange={(e) => {
                    setMqQuery(e.target.value, { replace: true });
                    setMqPageRaw('1', { replace: true });
                  }}
                  placeholder="Filter by concept tag or lesson…"
                  aria-label="Filter missed questions"
                  className="h-8 w-full rounded-sm border border-border bg-background pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/80 focus:border-accent focus:outline-none"
                />
                {mqQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMqQuery('', { replace: true });
                      setMqPageRaw('1', { replace: true });
                    }}
                    aria-label="Clear missed questions search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              <div className="inline-flex rounded-sm border border-border bg-surface-subtle p-0.5 text-[11px]">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'due', label: 'Due Now' },
                    { id: 'upcoming', label: 'Upcoming' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMqStatus(opt.id);
                      setMqPageRaw('1', { replace: true });
                    }}
                    className={cn(
                      'cursor-pointer rounded-xs px-2 py-1 font-medium transition-colors',
                      mqStatus === opt.id
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <select
                aria-label="Sort missed questions"
                value={mqSort}
                onChange={(e) => {
                  setMqSort(e.target.value as MissedSortOption);
                  setMqPageRaw('1', { replace: true });
                }}
                className="h-8 cursor-pointer rounded-sm border border-border bg-background px-2 text-xs text-foreground focus:border-accent focus:outline-none"
              >
                <option value="due_soonest">Due Soonest</option>
                <option value="most_missed">Most Missed</option>
                <option value="concept_asc">Concept (A → Z)</option>
              </select>
            </div>

            {filteredQueuedQuestions.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                No missed questions match your filters.
              </p>
            ) : (
              <>
                <div className="grid gap-2 sm:grid-cols-2">
                  {paginatedQueuedQuestions.map((entry) => {
                    const topic = getTopicById(entry.topicId);
                    const dueDate = new Date(entry.nextReviewAt);
                    const isDueNow = dueDate.getTime() <= nowMs;
                    return (
                      <div
                        key={entry.questionId}
                        className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface-subtle/40 px-3 py-2.5 text-xs"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <TruncatedText
                            text={entry.conceptTag}
                            as="p"
                            lines={1}
                            placement="top-start"
                            className="font-medium text-foreground"
                          />
                          <TruncatedText
                            text={`${topic?.title ?? entry.topicId} · missed ${entry.missCount}×`}
                            as="p"
                            lines={1}
                            placement="bottom-start"
                            className="text-[11px] text-muted-foreground"
                          />
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <Badge variant={isDueNow ? 'warning' : 'outline'}>
                            {isDueNow ? 'Due now' : dueDate.toLocaleDateString()}
                          </Badge>
                          {topic ? (
                            <Link
                              href={getTopicHref(topic)}
                              className="font-medium text-accent hover:underline"
                            >
                              Retry →
                            </Link>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <PaginationBar
                  currentPage={mqPage}
                  totalItems={filteredQueuedQuestions.length}
                  pageSize={mqPageSize}
                  pageSizeOptions={[8, 12, 24]}
                  onPageChange={(p) => setMqPageRaw(String(p))}
                  onPageSizeChange={(sz) => {
                    setMqSizeRaw(String(sz), { replace: true });
                    setMqPageRaw('1', { replace: true });
                  }}
                  className="border-t border-border/70 pt-2.5"
                />
              </>
            )}
          </>
        )}
      </section>

      {/* Personal Mistakes Log */}
      <section className="rounded-md border border-border bg-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
          <div className="flex items-center gap-2">
            <NotebookPen className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              Personal Mistakes Log ({openMistakesCount} open)
            </h2>
          </div>

          <div className="inline-flex rounded-sm border border-border bg-surface-subtle p-0.5 text-[11px]">
            {(
              [
                { id: 'open', label: `Open (${openMistakesCount})` },
                { id: 'all', label: `All (${mistakesLog.length})` },
                {
                  id: 'resolved',
                  label: `Resolved (${mistakesLog.length - openMistakesCount})`,
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMlStatus(opt.id);
                  setMlPageRaw('1', { replace: true });
                }}
                className={cn(
                  'cursor-pointer rounded-xs px-2 py-1 font-medium transition-colors',
                  mlStatus === opt.id
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {mistakesLog.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Your mistakes log is clean. Missed practice questions are logged
            here automatically so you can jot down what tripped you up.
          </p>
        ) : (
          <>
            {/* Personal Mistakes Filter Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[180px] flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={mlQuery}
                  onChange={(e) => {
                    setMlQuery(e.target.value, { replace: true });
                    setMlPageRaw('1', { replace: true });
                  }}
                  placeholder="Search mistake summaries, notes, or concepts…"
                  aria-label="Search personal mistakes log"
                  className="h-8 w-full rounded-sm border border-border bg-background pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/80 focus:border-accent focus:outline-none"
                />
                {mlQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMlQuery('', { replace: true });
                      setMlPageRaw('1', { replace: true });
                    }}
                    aria-label="Clear mistakes log search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              {availableMistakeTags.length > 0 ? (
                <select
                  aria-label="Filter mistakes by concept tag"
                  value={mlTag}
                  onChange={(e) => {
                    setMlTag(e.target.value);
                    setMlPageRaw('1', { replace: true });
                  }}
                  className="h-8 max-w-[200px] cursor-pointer rounded-sm border border-border bg-background px-2 text-xs text-foreground focus:border-accent focus:outline-none"
                >
                  <option value="all">
                    All concepts ({availableMistakeTags.length})
                  </option>
                  {availableMistakeTags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              ) : null}

              <select
                aria-label="Sort mistakes log"
                value={mlSort}
                onChange={(e) => {
                  setMlSort(e.target.value as MistakeSortOption);
                  setMlPageRaw('1', { replace: true });
                }}
                className="h-8 cursor-pointer rounded-sm border border-border bg-background px-2 text-xs text-foreground focus:border-accent focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="concept_asc">Concept (A → Z)</option>
              </select>
            </div>

            {filteredMistakes.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                No mistakes match your current filter.
              </p>
            ) : (
              <>
                <div className="space-y-2.5">
                  {paginatedMistakes.map((entry) => {
                    const topic = getTopicById(entry.topicId);
                    const isEditing = editingId === entry.id;
                    return (
                      <div
                        key={entry.id}
                        className={cn(
                          'rounded-sm border p-3 space-y-2 text-xs',
                          entry.resolvedAt
                            ? 'border-emerald-500/25 bg-emerald-500/5'
                            : 'border-border bg-surface-subtle/35'
                        )}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant="outline" className="text-[10px]">
                                {entry.conceptTag}
                              </Badge>
                              {topic ? (
                                <Link
                                  href={getTopicHref(topic)}
                                  className="text-[11px] font-medium text-accent hover:underline"
                                >
                                  {topic.title}
                                </Link>
                              ) : null}
                            </div>
                            <p className="text-foreground">{entry.summary}</p>
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => resolveMistakeEntry(entry.id)}
                            className="h-7 gap-1 px-2 text-[11px]"
                          >
                            {entry.resolvedAt ? (
                              <>
                                <RotateCcw className="h-3 w-3" />
                                <span>Reopen</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                                <span>Mark Resolved</span>
                              </>
                            )}
                          </Button>
                        </div>

                        {isEditing ? (
                          <div className="space-y-2">
                            <textarea
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              rows={2}
                              placeholder="Write what misconception caused this mistake and how to spot it next time..."
                              className="w-full rounded-sm border border-border bg-background p-2 text-xs text-foreground focus:border-accent focus:outline-none"
                            />
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                  updateMistakeNote(entry.id, noteDraft);
                                  setEditingId(null);
                                }}
                                className="h-7 px-2.5 text-[11px]"
                              >
                                Save Note
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingId(null)}
                                className="h-7 px-2.5 text-[11px]"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                            <span>
                              {entry.note
                                ? `Note: ${entry.note}`
                                : 'No personal note added yet.'}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(entry.id);
                                setNoteDraft(entry.note);
                              }}
                              className="cursor-pointer font-medium text-accent hover:underline"
                            >
                              {entry.note ? 'Edit note' : 'Add note'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <PaginationBar
                  currentPage={mlPage}
                  totalItems={filteredMistakes.length}
                  pageSize={mlPageSize}
                  pageSizeOptions={[8, 12, 24]}
                  onPageChange={(p) => setMlPageRaw(String(p))}
                  onPageSizeChange={(sz) => {
                    setMlSizeRaw(String(sz), { replace: true });
                    setMlPageRaw('1', { replace: true });
                  }}
                  className="border-t border-border/70 pt-2.5"
                />
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}
