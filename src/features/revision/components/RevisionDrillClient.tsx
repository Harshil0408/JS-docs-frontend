'use client';

import { useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { PaginationBar } from '@/components/shared/PaginationBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { QuestionDistributionConfig } from '@/content/types';
import { ChallengeRunnerLazy } from '@/features/challenges/components/ChallengeRunnerLazy';
import { PracticeSessionLazy } from '@/features/practice/components/PracticeSessionLazy';
import type { RevisionReason } from '@/features/revision/lib/revision-scheduler';
import { useUrlParamState } from '@/hooks/useUrlTabState';
import { useLearningStore } from '@/stores/useLearningStore';
import type { ChallengeDefinition } from '@/types/curriculum';
import { cn } from '@/lib/utils/cn';

export interface RevisionQueueItemPayload {
  topicId: string;
  topicTitle: string;
  topicHref: string;
  moduleCode: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  shortProblem: string;
  internalMechanism: string;
  reason: RevisionReason;
  missedQuestionIds: string[];
  missedConcepts: string[];
  nextDueAt: string | null;
  intervalDays: number;
  lastPracticePct: number | null;
  challenges: ChallengeDefinition[];
  practiceBankMeta: {
    totalQuestions: number;
    distribution: QuestionDistributionConfig;
  };
}

type ReasonFilter = 'all' | RevisionReason;
type DifficultyFilter = 'all' | 'beginner' | 'intermediate' | 'advanced';
type SortOption =
  | 'priority'
  | 'lowest_score'
  | 'due_soonest'
  | 'most_missed'
  | 'title_asc';

const QUEUE_PAGE_SIZE = 6;

function reasonBadge(reason: RevisionReason) {
  switch (reason) {
    case 'weak_practice':
      return { label: 'Low Quiz Score', variant: 'danger' as const };
    case 'recall_due':
      return { label: 'Spaced Review Due', variant: 'warning' as const };
    case 'flagged':
      return { label: 'Flagged for Review', variant: 'info' as const };
    case 'unsolved_challenge':
      return { label: 'Unsolved Challenge', variant: 'accent' as const };
    case 'mastered':
      return { label: 'Mastered', variant: 'success' as const };
  }
}

export function RevisionDrillClient({
  candidates,
}: {
  candidates: RevisionQueueItemPayload[];
}) {
  const router = useRouter();
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const recordRevisionPass = useLearningStore((s) => s.recordRevisionPass);
  const toggleNeedsRevision = useLearningStore((s) => s.toggleNeedsRevision);

  const isValidReason = useCallback(
    (v: string): v is ReasonFilter =>
      v === 'all' ||
      v === 'weak_practice' ||
      v === 'recall_due' ||
      v === 'flagged' ||
      v === 'unsolved_challenge' ||
      v === 'mastered',
    []
  );
  const isValidDiff = useCallback(
    (v: string): v is DifficultyFilter =>
      v === 'all' || v === 'beginner' || v === 'intermediate' || v === 'advanced',
    []
  );
  const isValidSort = useCallback(
    (v: string): v is SortOption =>
      v === 'priority' ||
      v === 'lowest_score' ||
      v === 'due_soonest' ||
      v === 'most_missed' ||
      v === 'title_asc',
    []
  );
  const isValidDrill = useCallback(
    (v: string): v is 'questions' | 'challenge' =>
      v === 'questions' || v === 'challenge',
    []
  );

  // URL-persisted filters, sorting, active topic, drill mode & pagination
  const [searchQuery, setSearchQuery] = useUrlParamState<string>('q', '');
  const [reasonFilter, setReasonFilter] = useUrlParamState<ReasonFilter>(
    'reason',
    'all',
    isValidReason
  );
  const [difficultyFilter, setDifficultyFilter] =
    useUrlParamState<DifficultyFilter>('diff', 'all', isValidDiff);
  const [groupFilter, setGroupFilter] = useUrlParamState<string>('group', 'all');
  const [sortBy, setSortBy] = useUrlParamState<SortOption>(
    'sort',
    'priority',
    isValidSort
  );
  const [showAdvanced, setShowAdvanced] = useUrlParamState<'0' | '1'>(
    'adv',
    '0',
    useCallback((v: string): v is '0' | '1' => v === '0' || v === '1', [])
  );
  const [queuePageRaw, setQueuePageRaw] = useUrlParamState<string>('qPage', '1');
  const [selectedTopicId, setSelectedTopicId] = useUrlParamState<string>(
    'topic',
    ''
  );
  const [drillMode, setDrillMode] = useUrlParamState<'questions' | 'challenge'>(
    'drill',
    'questions',
    isValidDrill
  );

  const availableGroups = useMemo(() => {
    const set = new Set<string>();
    for (const c of candidates) {
      if (c.moduleCode) set.add(c.moduleCode);
    }
    return Array.from(set).sort();
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = candidates.filter((item) => {
      if (reasonFilter !== 'all' && item.reason !== reasonFilter) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) {
        return false;
      }
      if (groupFilter !== 'all' && item.moduleCode !== groupFilter) return false;
      if (q) {
        const hay =
          `${item.topicTitle} ${item.moduleCode} ${item.shortProblem} ${item.missedConcepts.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'priority') return list;

    return [...list].sort((a, b) => {
      if (sortBy === 'lowest_score') {
        const aScore = a.lastPracticePct ?? 999;
        const bScore = b.lastPracticePct ?? 999;
        return aScore - bScore;
      }
      if (sortBy === 'due_soonest') {
        const aTime = a.nextDueAt ? new Date(a.nextDueAt).getTime() : Number.MAX_SAFE_INTEGER;
        const bTime = b.nextDueAt ? new Date(b.nextDueAt).getTime() : Number.MAX_SAFE_INTEGER;
        return aTime - bTime;
      }
      if (sortBy === 'most_missed') {
        return b.missedQuestionIds.length - a.missedQuestionIds.length;
      }
      return a.topicTitle.localeCompare(b.topicTitle);
    });
  }, [candidates, difficultyFilter, groupFilter, reasonFilter, searchQuery, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCandidates.length / QUEUE_PAGE_SIZE)
  );
  const parsedPage = Number.parseInt(queuePageRaw, 10);
  const currentPage = Number.isFinite(parsedPage)
    ? Math.min(Math.max(1, parsedPage), totalPages)
    : 1;

  const paginatedCandidates = useMemo(() => {
    const start = (currentPage - 1) * QUEUE_PAGE_SIZE;
    return filteredCandidates.slice(start, start + QUEUE_PAGE_SIZE);
  }, [currentPage, filteredCandidates]);

  const activeCandidate =
    filteredCandidates.find((c) => c.topicId === selectedTopicId) ??
    paginatedCandidates[0] ??
    filteredCandidates[0] ??
    null;

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (reasonFilter !== 'all' ? 1 : 0) +
    (difficultyFilter !== 'all' ? 1 : 0) +
    (groupFilter !== 'all' ? 1 : 0) +
    (sortBy !== 'priority' ? 1 : 0);

  const resetAllFilters = () => {
    setSearchQuery('', { replace: true });
    setReasonFilter('all', { replace: true });
    setDifficultyFilter('all', { replace: true });
    setGroupFilter('all', { replace: true });
    setSortBy('priority', { replace: true });
    setQueuePageRaw('1', { replace: true });
  };

  const dueCount = candidates.filter((c) => c.reason !== 'mastered').length;
  const scheduledUpcoming = candidates.filter(
    (c) => Boolean(c.nextDueAt) && c.reason === 'mastered'
  ).length;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 shrink-0 text-amber-500" />
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Spaced Revision Queue
            </h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Intervals auto-schedule (`1d → 3d → 7d → 14d`) based on your randomized
            practice accuracy and unsolved challenges.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Badge variant={dueCount > 0 ? 'warning' : 'success'}>
            {dueCount} due now
          </Badge>
          <Badge variant="outline">{scheduledUpcoming} scheduled</Badge>
        </div>
      </header>

      {candidates.length === 0 ? (
        <section className="rounded-md border border-border bg-surface p-8 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
          <h2 className="text-sm font-semibold text-foreground">
            Your revision queue is clear
          </h2>
          <p className="mx-auto max-w-md text-xs text-muted-foreground">
            Topics appear here when you flag them for revision, miss practice quiz
            concepts, leave coding challenges unsolved, or hit their spaced-repetition date.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface-subtle px-3 text-xs font-medium text-foreground hover:bg-surface"
          >
            Browse Curriculum Roadmap →
          </Link>
        </section>
      ) : (
        <div className="space-y-4">
          {/* End-to-End Basic & Advanced Filter Bar (URL-Persisted) */}
          <section
            aria-label="Filter revision queue"
            className="rounded-md border border-border bg-surface p-3 space-y-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value, { replace: true });
                    setQueuePageRaw('1', { replace: true });
                  }}
                  placeholder="Search revision topics, groups, or missed concepts…"
                  aria-label="Search revision queue"
                  className="h-8 w-full rounded-sm border border-border bg-background pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/80 focus:border-accent focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('', { replace: true });
                      setQueuePageRaw('1', { replace: true });
                    }}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              <Button
                type="button"
                size="sm"
                variant={
                  showAdvanced === '1' ||
                  difficultyFilter !== 'all' ||
                  groupFilter !== 'all' ||
                  sortBy !== 'priority'
                    ? 'secondary'
                    : 'outline'
                }
                onClick={() =>
                  setShowAdvanced(showAdvanced === '1' ? '0' : '1', {
                    replace: true,
                  })
                }
                className="h-8 gap-1.5 text-xs"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Advanced Filters</span>
              </Button>

              {activeFilterCount > 0 ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={resetAllFilters}
                  className="h-8 gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset ({activeFilterCount})</span>
                </Button>
              ) : null}
            </div>

            {/* Basic Reason Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${candidates.length})` },
                  { id: 'weak_practice', label: 'Low Quiz Score' },
                  { id: 'recall_due', label: 'Spaced Review Due' },
                  { id: 'flagged', label: 'Flagged' },
                  { id: 'unsolved_challenge', label: 'Unsolved Challenge' },
                  { id: 'mastered', label: 'Mastered' },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => {
                    setReasonFilter(pill.id);
                    setQueuePageRaw('1', { replace: true });
                  }}
                  className={cn(
                    'cursor-pointer rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors',
                    reasonFilter === pill.id
                      ? 'border-accent bg-accent/12 text-accent'
                      : 'border-border bg-surface-subtle/40 text-muted-foreground hover:text-foreground'
                  )}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {/* Advanced Filters Row (Difficulty, Group, Sort) */}
            {showAdvanced === '1' ? (
              <div className="grid gap-2.5 border-t border-border pt-3 sm:grid-cols-3">
                <label className="space-y-1 text-[11px]">
                  <span className="block font-mono uppercase tracking-wider text-muted-foreground">
                    Difficulty
                  </span>
                  <select
                    value={difficultyFilter}
                    onChange={(e) => {
                      setDifficultyFilter(e.target.value as DifficultyFilter);
                      setQueuePageRaw('1', { replace: true });
                    }}
                    className="h-8 w-full cursor-pointer rounded-sm border border-border bg-background px-2 text-xs text-foreground focus:border-accent focus:outline-none"
                  >
                    <option value="all">All difficulties</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </label>

                <label className="space-y-1 text-[11px]">
                  <span className="block font-mono uppercase tracking-wider text-muted-foreground">
                    Concept Group
                  </span>
                  <select
                    value={groupFilter}
                    onChange={(e) => {
                      setGroupFilter(e.target.value);
                      setQueuePageRaw('1', { replace: true });
                    }}
                    className="h-8 w-full cursor-pointer rounded-sm border border-border bg-background px-2 text-xs text-foreground focus:border-accent focus:outline-none"
                  >
                    <option value="all">All groups ({availableGroups.length})</option>
                    {availableGroups.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-[11px]">
                  <span className="block font-mono uppercase tracking-wider text-muted-foreground">
                    Sort By
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as SortOption);
                      setQueuePageRaw('1', { replace: true });
                    }}
                    className="h-8 w-full cursor-pointer rounded-sm border border-border bg-background px-2 text-xs text-foreground focus:border-accent focus:outline-none"
                  >
                    <option value="priority">Revision Priority (Default)</option>
                    <option value="lowest_score">Lowest Quiz Score First</option>
                    <option value="due_soonest">Due Soonest</option>
                    <option value="most_missed">Most Missed Questions</option>
                    <option value="title_asc">Title (A → Z)</option>
                  </select>
                </label>
              </div>
            ) : null}
          </section>

          {filteredCandidates.length === 0 ? (
            <div className="rounded-md border border-border bg-surface p-8 text-center space-y-2.5">
              <p className="text-sm font-medium text-foreground">
                No revision topics match your current filters.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={resetAllFilters}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-[350px_minmax(0,1fr)] lg:items-start">
              {/* Left Priority Queue (Paginated + Bounded Scroll) */}
              <div className="min-w-0 space-y-2.5">
                <div className="space-y-2.5 lg:max-h-[calc(100vh-16rem)] lg:overflow-y-auto lg:pr-1">
                  {paginatedCandidates.map((item) => {
                    const badge = reasonBadge(item.reason);
                    const rec = topicProgress[item.topicId];
                    const isSelected = activeCandidate?.topicId === item.topicId;

                    return (
                      <div
                        key={item.topicId}
                        className={cn(
                          'rounded-md border p-3 space-y-2 transition-colors',
                          isSelected
                            ? 'border-accent bg-accent/5'
                            : 'border-border bg-surface hover:bg-surface-subtle/40'
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="outline" className="text-[10px]">
                              {item.moduleCode}
                            </Badge>
                            <Badge
                              variant={badge.variant}
                              className="text-[10px]"
                            >
                              {badge.label}
                            </Badge>
                            <Badge
                              variant="outline"
                              className="capitalize text-[10px]"
                            >
                              {item.difficulty}
                            </Badge>
                          </div>
                          <Link
                            href={item.topicHref}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                          >
                            <span>Open Lab</span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedTopicId(item.topicId)}
                          className="w-full cursor-pointer space-y-1 text-left"
                        >
                          <p className="text-xs font-semibold text-foreground">
                            {item.topicTitle}
                          </p>
                          <p className="line-clamp-2 text-[11px] text-muted-foreground">
                            {item.shortProblem}
                          </p>
                        </button>

                        {item.nextDueAt ? (
                          <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                            <CalendarClock className="h-3 w-3 shrink-0" />
                            <span>
                              Interval {item.intervalDays}d · Last score{' '}
                              {item.lastPracticePct ?? '—'}%
                            </span>
                          </div>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant={isSelected ? 'default' : 'outline'}
                            onClick={() => setSelectedTopicId(item.topicId)}
                            className="h-7 px-2.5 text-[11px]"
                          >
                            Recall Drill
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              recordRevisionPass(item.topicId, 100);
                              router.refresh();
                            }}
                            className="h-7 px-2.5 text-[11px]"
                          >
                            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                            Mark Reviewed
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => toggleNeedsRevision(item.topicId)}
                            className="ml-auto h-7 px-2 text-[11px]"
                          >
                            {rec?.needsRevision ? 'Unflag' : 'Flag'}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <PaginationBar
                  compact
                  currentPage={currentPage}
                  totalItems={filteredCandidates.length}
                  pageSize={QUEUE_PAGE_SIZE}
                  onPageChange={(p) => setQueuePageRaw(String(p))}
                  className="border-t border-border pt-2.5"
                />
              </div>

              {/* Right Targeted Recall Panel */}
              <div className="min-w-0 space-y-4 lg:sticky lg:top-0">
                {activeCandidate ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface p-3.5">
                      <div className="min-w-0 space-y-0.5">
                        <span className="font-mono text-[10px] uppercase text-accent">
                          Targeted Active Recall Drill
                        </span>
                        <h2 className="break-words text-sm font-semibold text-foreground">
                          {activeCandidate.topicTitle}
                        </h2>
                        <p className="break-words text-xs text-muted-foreground">
                          {activeCandidate.missedConcepts.length > 0
                            ? `Focusing on missed concepts: ${activeCandidate.missedConcepts.join(', ')}`
                            : activeCandidate.internalMechanism}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant={
                            drillMode === 'questions' ? 'default' : 'outline'
                          }
                          onClick={() => setDrillMode('questions')}
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Question Drill (5Q)</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={
                            drillMode === 'challenge' ? 'default' : 'outline'
                          }
                          onClick={() => setDrillMode('challenge')}
                        >
                          <FlaskConical className="h-3.5 w-3.5" />
                          <span>Code Challenge</span>
                        </Button>
                      </div>
                    </div>

                    {drillMode === 'questions' ? (
                      <PracticeSessionLazy
                        key={`drill-q-${activeCandidate.topicId}`}
                        topicId={activeCandidate.topicId}
                        topicTitle={activeCandidate.topicTitle}
                        totalBankQuestions={
                          activeCandidate.practiceBankMeta.totalQuestions
                        }
                        distribution={
                          activeCandidate.practiceBankMeta.distribution
                        }
                        preferredQuestionIds={activeCandidate.missedQuestionIds}
                        onSessionCompleted={(scorePct) => {
                          recordRevisionPass(activeCandidate.topicId, scorePct);
                          router.refresh();
                        }}
                      />
                    ) : (
                      <ChallengeRunnerLazy
                        key={`drill-ch-${activeCandidate.topicId}`}
                        topicId={activeCandidate.topicId}
                        challenges={activeCandidate.challenges}
                      />
                    )}
                  </>
                ) : null}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
