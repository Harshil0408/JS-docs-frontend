"use client";

import { useState } from "react";
import {
  CheckCircle2,
  FlaskConical,
  Lightbulb,
  Play,
  Terminal,
  XCircle,
} from "lucide-react";
import { CodePlayground } from "@/components/shared/CodePlayground";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  evaluateChallengeCode,
  runCodeSnippetInWorker,
  type ChallengeEvaluationResult,
  type CodeSnippetRunResult,
} from "@/features/challenges/lib/challenge-evaluator";
import {
  getLanguageAdapter,
  type SupportedLanguage,
} from "@/lib/sandbox/language-adapter";
import { useLearningStore } from "@/stores/useLearningStore";
import type { ChallengeDefinition } from "@/types/curriculum";
import { cn } from "@/lib/utils/cn";

interface ChallengeRunnerProps {
  topicId: string;
  challenges: ChallengeDefinition[];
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
      <p
        key={`text-${index}`}
        className="text-xs leading-relaxed text-foreground"
      >
        {segment.trim()}
      </p>
    ) : null;
  });
}

function difficultyBadgeVariant(diff: ChallengeDefinition["difficulty"]) {
  if (diff === "beginner") return "success";
  if (diff === "intermediate") return "warning";
  return "info";
}

export function ChallengeRunner({ topicId, challenges }: ChallengeRunnerProps) {
  const [selectedId, setSelectedId] = useState<string>(challenges[0]?.id ?? "");
  const activeChallenge =
    challenges.find((c) => c.id === selectedId) ?? challenges[0];

  const challengeAttempts = useLearningStore((s) => s.challengeAttempts);
  const recordChallengeAttempt = useLearningStore(
    (s) => s.recordChallengeAttempt,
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
  const [snippetResultMap, setSnippetResultMap] = useState<
    Record<string, CodeSnippetRunResult>
  >({});
  const [language, setLanguage] = useState<SupportedLanguage>("javascript");
  const [running, setRunning] = useState(false);
  const [runningSnippet, setRunningSnippet] = useState(false);

  if (!activeChallenge) {
    return null;
  }

  const currentCode =
    draftCodeMap[activeChallenge.id] ??
    attempt?.lastCode ??
    activeChallenge.starterCode ??
    "";

  const selectedOption =
    selectedOptionMap[activeChallenge.id] ??
    attempt?.selectedOptionIndex ??
    null;

  const hintsRevealed = attempt?.hintsRevealed ?? 0;
  const visibleHints = activeChallenge.hints.slice(0, hintsRevealed);
  const evalResult = evalResultMap[activeChallenge.id];
  const snippetResult = snippetResultMap[activeChallenge.id];
  const predFeedback = predictionFeedback[activeChallenge.id];
  const isSolved = Boolean(attempt?.solved);
  const adapter = getLanguageAdapter(language);

  const handleRunSnippet = async () => {
    if (activeChallenge.kind !== "code") return;
    setRunningSnippet(true);
    const res = await runCodeSnippetInWorker(
      currentCode,
      activeChallenge.preludeCode,
      language,
    );
    setRunningSnippet(false);
    setSnippetResultMap((prev) => ({ ...prev, [activeChallenge.id]: res }));
  };

  const handleRunTests = async () => {
    if (activeChallenge.kind !== "code") return;
    setRunning(true);
    const result = await evaluateChallengeCode(
      currentCode,
      activeChallenge,
      language,
    );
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
    if (activeChallenge.kind !== "prediction" || selectedOption === null)
      return;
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
              "Correct! Your execution model matched actual JavaScript semantics.",
          }
        : {
            correct: false,
            message:
              "Not quite. Re-check the Creation Phase / reference behavior or reveal a progressive hint below before retrying.",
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
                  "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "border-accent/60 bg-accent/10 text-foreground"
                    : "border-border bg-surface-subtle/50 text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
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
        {activeChallenge.kind === "prediction" && activeChallenge.options ? (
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
                      "flex w-full items-center gap-2.5 rounded-sm border px-3 py-2 text-left font-mono text-xs transition-colors cursor-pointer",
                      chosen
                        ? "border-accent bg-accent/10 text-foreground"
                        : "border-border bg-surface-subtle/40 text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px]",
                        chosen
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border",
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
                  "rounded-sm border p-3 text-xs",
                  predFeedback.correct
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                    : "border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-300",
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
              language={language}
              onChange={(next) =>
                setDraftCodeMap((prev) => ({
                  ...prev,
                  [activeChallenge.id]: next,
                }))
              }
              onReset={() => {
                setDraftCodeMap((prev) => ({
                  ...prev,
                  [activeChallenge.id]: activeChallenge.starterCode ?? "",
                }));
                setSnippetResultMap((prev) => {
                  const next = { ...prev };
                  delete next[activeChallenge.id];
                  return next;
                });
              }}
              height="250px"
              label={adapter.fileName}
              headerActions={
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setLanguage((l) =>
                        l === "javascript" ? "typescript" : "javascript",
                      )
                    }
                    className="rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Switch language adapter (JS native or experimental TS strip)"
                  >
                    {adapter.shortLabel}
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleRunSnippet()}
                    disabled={runningSnippet || running}
                    className="h-6 px-2.5 text-[11px]"
                  >
                    <Terminal className="h-3 w-3" />
                    {runningSnippet ? "Running…" : "Run Code"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleRunTests()}
                    disabled={running || runningSnippet}
                    className="h-6 px-2.5 text-[11px]"
                  >
                    <Play className="h-3 w-3" />
                    {running ? "Grading…" : "Submit & Test"}
                  </Button>
                </div>
              }
            />

            {activeChallenge.testCases &&
            activeChallenge.testCases.length > 0 ? (
              <div className="rounded-sm border border-border bg-surface-subtle/30 p-3 space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Verification Contract ({activeChallenge.testCases.length}{" "}
                  checks)
                </span>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {activeChallenge.testCases.map((tc) => (
                    <li key={tc.id} className="flex items-start gap-1.5">
                      <span className="text-accent">•</span>
                      <span>{tc.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Free-Run Console Output (without grading submission) */}
            {snippetResult ? (
              <div className="rounded-md border border-border bg-surface-subtle/40 p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-semibold text-foreground">
                    <Terminal className="h-3.5 w-3.5 text-accent" />
                    <span>Worker Run Preview (not graded)</span>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {snippetResult.durationMs}ms
                  </span>
                </div>
                {snippetResult.warnings && snippetResult.warnings.length > 0 ? (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400">
                    {snippetResult.warnings.join(" ")}
                  </p>
                ) : null}
                {snippetResult.error ? (
                  <div className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-2 font-mono text-[11px] text-rose-700 dark:text-rose-300">
                    {snippetResult.error}
                  </div>
                ) : snippetResult.logs.length > 0 ? (
                  <div className="rounded-sm border border-border bg-surface p-2 font-mono text-[11px] space-y-0.5">
                    {snippetResult.logs.map((line, i) => (
                      <div key={`snip-${i}`}>{line}</div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    Ran cleanly with no console output. Add `console.log(...)`
                    to inspect values or click{" "}
                    <strong>Submit &amp; Test</strong>.
                  </p>
                )}
              </div>
            ) : null}

            {/* Automated Test Results */}
            {evalResult ? (
              <div className="space-y-2 rounded-md border border-border bg-surface-subtle/40 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">
                    Submission Grading (
                    {evalResult.results.filter((r) => r.passed).length}/
                    {evalResult.results.length} passed)
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {evalResult.durationMs}ms
                  </span>
                </div>

                {evalResult.warnings && evalResult.warnings.length > 0 ? (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400">
                    {evalResult.warnings.join(" ")}
                  </p>
                ) : null}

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
                        "space-y-2 rounded-sm border px-2.5 py-2 text-xs",
                        tc.passed
                          ? "border-emerald-500/30 bg-emerald-500/5 text-foreground"
                          : "border-rose-500/30 bg-rose-500/5 text-foreground",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          {tc.passed ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          ) : (
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                          )}
                          <div>
                            <p className="font-medium">{tc.description}</p>
                            {tc.error && !(tc.expected && tc.actual) ? (
                              <p className="mt-0.5 font-mono text-[11px] text-rose-600 dark:text-rose-400">
                                {tc.error}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <Badge variant={tc.passed ? "success" : "danger"}>
                          {tc.passed ? "PASS" : "FAIL"}
                        </Badge>
                      </div>

                      {!tc.passed &&
                      tc.expected !== undefined &&
                      tc.actual !== undefined ? (
                        <div className="grid gap-1.5 rounded-sm border border-rose-500/20 bg-surface p-2 font-mono text-[11px] sm:grid-cols-2">
                          <div>
                            <span className="block text-[10px] font-sans uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              Expected
                            </span>
                            <code className="break-all text-foreground">
                              {tc.expected}
                            </code>
                          </div>
                          <div>
                            <span className="block text-[10px] font-sans uppercase tracking-wider text-rose-600 dark:text-rose-400">
                              Actual
                            </span>
                            <code className="break-all text-foreground">
                              {tc.actual}
                            </code>
                          </div>
                        </div>
                      ) : null}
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
                Progressive Hints ({hintsRevealed}/
                {activeChallenge.hints.length})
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
                    activeChallenge.hints.length,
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
              Attempt the challenge first. Reveal hints one by one only if
              blocked.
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
