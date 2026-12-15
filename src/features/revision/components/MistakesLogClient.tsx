'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, NotebookPen, RotateCcw, Snowflake } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTopicById, getTopicHref } from '@/config/curriculum';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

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
  const [showResolved, setShowResolved] = useState(false);

  const queuedQuestions = Object.values(questionReviewQueue).sort((a, b) =>
    a.nextReviewAt.localeCompare(b.nextReviewAt)
  );
  const visibleMistakes = mistakesLog.filter((m) =>
    showResolved ? true : !m.resolvedAt
  );

  return (
    <div className="mt-6 space-y-6">
      {/* Question-Level Spaced Review Queue */}
      <section className="rounded-md border border-border bg-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              Missed Questions Scheduled for Return ({queuedQuestions.length})
            </h2>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground">
            Automatically surfaces missed quiz questions after 1–2 days
          </span>
        </div>

        {queuedQuestions.length === 0 ? (
          <div className="fml-snow-edge flex items-start gap-2 rounded-sm border border-border/60 bg-surface-subtle/30 px-3 py-2.5">
            <Snowflake className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500/75 dark:text-sky-300/75 fml-winter-icon-hover" />
            <p className="text-xs text-muted-foreground">
              No missed questions queued right now. Any question you miss in a
              lesson quiz appears here so you can revisit it until it sticks.
            </p>
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {queuedQuestions.map((entry) => {
              const topic = getTopicById(entry.topicId);
              const dueDate = new Date(entry.nextReviewAt);
              const isDueNow = dueDate.getTime() <= nowMs;
              return (
                <div
                  key={entry.questionId}
                  className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface-subtle/40 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate font-medium text-foreground">
                      {entry.conceptTag}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {topic?.title ?? entry.topicId} · missed {entry.missCount}×
                    </p>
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
        )}
      </section>

      {/* Personal Mistakes Log */}
      <section className="rounded-md border border-border bg-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
          <div className="flex items-center gap-2">
            <NotebookPen className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              Personal Mistakes Log ({mistakesLog.filter((m) => !m.resolvedAt).length}{' '}
              open)
            </h2>
          </div>
          {mistakesLog.some((m) => m.resolvedAt) ? (
            <button
              type="button"
              onClick={() => setShowResolved((v) => !v)}
              className="cursor-pointer text-xs font-medium text-accent hover:underline"
            >
              {showResolved ? 'Hide resolved' : 'Show resolved'}
            </button>
          ) : null}
        </div>

        {visibleMistakes.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Your mistakes log is clean. Missed practice questions are logged
            here automatically so you can jot down what tripped you up.
          </p>
        ) : (
          <div className="space-y-2.5">
            {visibleMistakes.map((entry) => {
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
        )}
      </section>
    </div>
  );
}
