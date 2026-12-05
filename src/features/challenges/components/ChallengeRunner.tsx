'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  Lightbulb,
  Play,
  Terminal,
  XCircle,
} from 'lucide-react';
import { CodePlayground } from '@/components/shared/CodePlayground';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getChallengeById } from '@/config/challenges/week-1-challenges';
import {
  evaluateChallengeCode,
  type ChallengeEvaluationResult,
} from '@/features/challenges/lib/challenge-evaluator';
import { useLearningStore } from '@/stores/useLearningStore';
import type { ChallengeDefinition } from '@/types/curriculum';
import { cn } from '@/lib/utils/cn';

interface ChallengeRunnerProps {
  topicId: string;
  challengeIds: string[];
}

function renderChallengePrompt(prompt: string) {
  const parts = prompt.split(/```js\n([\s\S]*?)```/g);
  return parts.map((segment, index) => {
    if (index % 2 === 1) {
      return (
        <pre
          key={`code-${index}`}
          className="my-2 overflow-x-auto rounded-sm border border-border bg-surface-subtle p-3 font-mono text-xs leading-relaxed text-foreground"
        >
          <code>{segment.trimEnd()}</code>
        </pre>
      );
    }
    return segment.trim() ? (
      <p key={`text-${index}`} className="text-xs leading-relaxed text-foreground">
        {segment.trim()}
      </p>
    ) : null;
  });
}

function difficultyBadgeVariant(diff: ChallengeDefinition['difficulty']) {
  if (diff === 'beginner') return 'success';
  if (diff === 'intermediate') return 'warning';
  return 'info';
}

export function ChallengeRunner({ topicId, challengeIds }: ChallengeRunnerProps) {
  const challenges = useMemo(
    () =>
      challengeIds
        .map((id) => getChallengeById(id))
        .filter((c): c is ChallengeDefinition => Boolean(c)),
    [challengeIds]
  );

  const [selectedId, setSelectedId] = useState<string>(challenges[0]?.id ?? '');
  const activeChallenge =
    challenges.find((c) => c.id === selectedId) ?? challenges[0];

  const challengeAttempts = useLearningStore((s) => s.challengeAttempts);
  const recordChallengeAttempt = useLearningStore(
    (s) => s.recordChallengeAttempt
  );
  const revealHint = useLearningStore((s) => s.revealHint);

  const attempt = activeChallenge
    ? challengeAttempts[activeChallenge.id]
    : undefined;

  const [draftCodeMap, setDraftCodeMap] = useState<Record<string, string>>({});
  const [selectedOptionMap, setSelectedOptionMap] = useState<
    Record<string, number>
  >({});
  const [predictionFeedback, setPredictionFeedback] = useState<
    Record<string, { correct: boolean; message: string }>
  >({});
  const [evalResultMap, setEvalResultMap] = useState<
    Record<string, ChallengeEvaluationResult>
  >({});
  const [running, setRunning] = useState(false);

  if (!activeChallenge) {
    return null;
  }

  const currentCode =
    draftCodeMap[activeChallenge.id] ??
    attempt?.lastCode ??
    activeChallenge.starterCode ??
    '';

  const selectedOption =
    selectedOptionMap[activeChallenge.id] ?? attempt?.selectedOptionIndex ?? null;

  const hintsRevealed = attempt?.hintsRevealed ?? 0;
  const visibleHints = activeChallenge.hints.slice(0, hintsRevealed);
  const evalResult = evalResultMap[activeChallenge.id];
  const predFeedback = predictionFeedback[activeChallenge.id];
  const isSolved = Boolean(attempt?.solved);

  const handleRunTests = async () => {
    if (activeChallenge.kind !== 'code') return;
    setRunning(true);
    const result = await evaluateChallengeCode(currentCode, activeChallenge);
    setRunning(false);
    setEvalResultMap((prev) => ({ ...prev, [activeChallenge.id]: result }));
    recordChallengeAttempt({
      challengeId: activeChallenge.id,
      topicId,
      solved: result.allPassed,
      lastCode: currentCode,
    });
  };

  const handleCheckPrediction = () => {
    if (activeChallenge.kind !== 'prediction' || selectedOption === null) return;
    const correct = selectedOption === activeChallenge.correctOptionIndex;
    recordChallengeAttempt({
      challengeId: activeChallenge.id,
      topicId,
      solved: correct,
      selectedOptionIndex: selectedOption,
    });
    setPredictionFeedback((prev) => ({
      ...prev,
      [activeChallenge.id]: correct
        ? {
            correct: true,
            message:
              activeChallenge.predictionExplanation ??
              'Correct! Your execution model matched actual JavaScript semantics.',
          }
        : {
            correct: false,
            message:
              'Not quite. Re-check the Creation Phase / reference behavior or reveal a progressive hint below before retrying.',
          },
    }));
  };

  return (
    <section
      id="topic-challenges"
      aria-label="Practical Engineering Challenges"
      className="rounded-md border border-border bg-surface p-4 space-y-4"
    >
      {/* Header + Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Practical Engineering Challenges
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {challenges.map((ch) => {
            const solved = Boolean(challengeAttempts[ch.id]?.solved);
            const active = ch.id === activeChallenge.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedId(ch.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-accent/60 bg-accent/10 text-foreground'
                    : 'border-border bg-surface-subtle/50 text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                )}
              >
                <Badge
                  variant={difficultyBadgeVariant(ch.difficulty)}
                  className="capitalize"
                >
                  {ch.difficulty}
                </Badge>
                <span className="max-w-[160px] truncate">{ch.title}</span>
                {solved ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Challenge Details */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              {activeChallenge.title}
            </h3>
            <Badge
              variant={difficultyBadgeVariant(activeChallenge.difficulty)}
              className="capitalize"
            >
              {activeChallenge.difficulty}
            </Badge>
          </div>
          {isSolved ? (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" />
              Challenge Passed
            </Badge>
          ) : null}
        </div>

        <div>{renderChallengePrompt(activeChallenge.prompt)}</div>

        {/* Prediction Mode vs Code Mode */}
        {activeChallenge.kind === 'prediction' && activeChallenge.options ? (
          <div className="space-y-3">
            <div className="space-y-1.5">
              {activeChallenge.options.map((opt, idx) => {
                const chosen = selectedOption === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setSelectedOptionMap((prev) => ({
                        ...prev,
                        [activeChallenge.id]: idx,
                      }))
                    }
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-sm border px-3 py-2 text-left font-mono text-xs transition-colors cursor-pointer',
                      chosen
                        ? 'border-accent bg-accent/10 text-foreground'
                        : 'border-border bg-surface-subtle/40 text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px]',
                        chosen
                          ? 'border-accent bg-accent text-accent-foreground'
                          : 'border-border'
                      )}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            <Button
              type="button"
              size="sm"
              disabled={selectedOption === null}
              onClick={handleCheckPrediction}
            >
              Verify Prediction
            </Button>

            {predFeedback ? (
              <div
                className={cn(
                  'rounded-sm border p-3 text-xs',
                  predFeedback.correct
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-300'
                )}
              >
                {predFeedback.message}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            <CodePlayground
              code={currentCode}
              onChange={(next) =>
                setDraftCodeMap((prev) => ({
                  ...prev,
                  [activeChallenge.id]: next,
                }))
              }
              onReset={() =>
                setDraftCodeMap((prev) => ({
                  ...prev,
                  [activeChallenge.id]: activeChallenge.starterCode ?? '',
                }))
              }
              height="240px"
              label="challenge-solution.js"
              headerActions={
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void handleRunTests()}
                  disabled={running}
                  className="h-6 px-2.5 text-[11px]"
                >
                  <Play className="h-3 w-3" />
                  {running ? 'Running in Worker…' : 'Run Automated Tests'}
                </Button>
              }
            />

            {/* Automated Test Results */}
            {evalResult ? (
              <div className="space-y-2 rounded-md border border-border bg-surface-subtle/40 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">
                    Automated Worker Verification
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {evalResult.durationMs}ms
                  </span>
                </div>

                {evalResult.runtimeError ? (
                  <div className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-2.5 font-mono text-xs text-rose-700 dark:text-rose-300">
                    {evalResult.runtimeError}
                  </div>
                ) : null}

                <ul className="space-y-1.5">
                  {evalResult.results.map((tc) => (
                    <li
                      key={tc.id}
                      className={cn(
                        'flex items-start justify-between gap-2 rounded-sm border px-2.5 py-2 text-xs',
                        tc.passed
                          ? 'border-emerald-500/30 bg-emerald-500/5 text-foreground'
                          : 'border-rose-500/30 bg-rose-500/5 text-foreground'
                      )}
                    >
                      <div className="flex items-start gap-2">
                        {tc.passed ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        ) : (
                          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                        )}
                        <div>
                          <p className="font-medium">{tc.description}</p>
                          {tc.error ? (
                            <p className="mt-0.5 font-mono text-[11px] text-rose-600 dark:text-rose-400">
                              {tc.error}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <Badge variant={tc.passed ? 'success' : 'danger'}>
                        {tc.passed ? 'PASS' : 'FAIL'}
                      </Badge>
                    </li>
                  ))}
                </ul>

                {evalResult.logs.length > 0 ? (
                  <div className="rounded-sm border border-border bg-surface p-2 font-mono text-[11px]">
                    <div className="mb-1 flex items-center gap-1 text-muted-foreground">
                      <Terminal className="h-3 w-3" />
                      <span>Worker Console</span>
                    </div>
                    {evalResult.logs.map((line, i) => (
                      <div key={`${line}-${i}`}>{line}</div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        )}

        {/* Progressive Hints (never reveals solution immediately) */}
        <div className="rounded-md border border-border bg-surface-subtle/35 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              <span>
                Progressive Hints ({hintsRevealed}/{activeChallenge.hints.length})
              </span>
            </div>
            {hintsRevealed < activeChallenge.hints.length ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  revealHint(
                    activeChallenge.id,
                    topicId,
                    activeChallenge.hints.length
                  )
                }
              >
                Reveal Next Hint
              </Button>
            ) : null}
          </div>

          {visibleHints.length > 0 ? (
            <ol className="list-decimal space-y-1 pl-4 text-xs text-muted-foreground">
              {visibleHints.map((hint, idx) => (
                <li key={idx}>{hint}</li>
              ))}
            </ol>
          ) : (
            <p className="text-[11px] text-muted-foreground">
              Attempt the challenge first. Reveal hints one by one only if blocked.
            </p>
          )}
        </div>

        {/* Key Insight revealed only after passing */}
        {isSolved ? (
          <div className="rounded-sm border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-300">
            <span className="font-semibold">Takeaway: </span>
            {activeChallenge.referenceInsight}
          </div>
        ) : null}
      </div>
    </section>
  );
}
