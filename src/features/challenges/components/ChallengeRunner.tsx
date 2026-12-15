"use client";

import { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  FlaskConical,
  Lightbulb,
  Play,
  Terminal,
  XCircle,
} from "lucide-react";
import {
  getChallengeHiddenTestsAction,
  revealChallengeSolutionAction,
} from "@/app/actions/challenge.actions";
import { CodePlayground } from "@/components/shared/CodePlayground";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AppTooltip } from "@/features/tooltips";
import { shuffleMcqOptions } from "@/lib/utils/shuffle-options";
import {
  evaluateChallengeCode,
  runCodeSnippetInWorker,
  type ChallengeEvaluationResult,
  type CodeSnippetRunResult,
} from "@/features/challenges/lib/challenge-evaluator";
import { explainJsErrorForBeginner } from "@/lib/errors/explain-js-error";
import {
  getLanguageAdapter,
  type SupportedLanguage,
} from "@/lib/sandbox/language-adapter";
import { useLearningStore } from "@/stores/useLearningStore";
import type {
  ChallengeDefinition,
  ChallengeTestCase,
} from "@/types/curriculum";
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

function ladderBadgeLabel(tier?: ChallengeDefinition["ladderTier"]): string | null {
  if (tier === "warm-up") return "1 · Warm-up";
  if (tier === "fix") return "2 · Fix";
  if (tier === "build") return "3 · Build";
  if (tier === "stretch") return "4 · Stretch";
  return null;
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
  const [hiddenTestsCache, setHiddenTestsCache] = useState<
    Record<string, ChallengeTestCase[]>
  >({});
  const [revealedSolutionMap, setRevealedSolutionMap] = useState<
    Record<
      string,
      {
        referenceSolution: string;
        solutionExplanation: string[];
        complexityNote: string | null;
      }
    >
  >({});
  const [revealingSolution, setRevealingSolution] = useState(false);
  const [solutionError, setSolutionError] = useState<string | null>(null);
  const [showSolutionMap, setShowSolutionMap] = useState<
    Record<string, boolean>
  >({});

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

  const revealedSolution = revealedSolutionMap[activeChallenge.id];
  const isSolutionShown = Boolean(showSolutionMap[activeChallenge.id]);
  const hasAttemptedCurrent = Boolean(
    attempt?.attempts || evalResult || snippetResult || predFeedback
  );

  const handleRunSnippet = async () => {
    if (activeChallenge.kind !== "code") return;
    setRunningSnippet(true);
    setSolutionError(null);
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
    setSolutionError(null);

    let hiddenCases = hiddenTestsCache[activeChallenge.id] ?? [];
    if (
      hiddenCases.length === 0 &&
      (activeChallenge.hiddenChecksCount ?? 0) > 0
    ) {
      hiddenCases = await getChallengeHiddenTestsAction({
        challengeId: activeChallenge.id,
      })
        .then((res) => (res.ok ? res.hiddenTestCases : []))
        .catch(() => [] as ChallengeTestCase[]);

      if (hiddenCases.length > 0) {
        setHiddenTestsCache((prev) => ({
          ...prev,
          [activeChallenge.id]: hiddenCases,
        }));
      }
    }

    const challengeWithHidden: ChallengeDefinition =
      hiddenCases.length > 0
        ? {
            ...activeChallenge,
            testCases: [...(activeChallenge.testCases ?? []), ...hiddenCases],
          }
        : activeChallenge;

    const result = await evaluateChallengeCode(
      currentCode,
      challengeWithHidden,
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

  const handleRevealSolution = async () => {
    if (!activeChallenge) return;
    if (revealedSolution) {
      setShowSolutionMap((prev) => ({
        ...prev,
        [activeChallenge.id]: !prev[activeChallenge.id],
      }));
      return;
    }

    setRevealingSolution(true);
    setSolutionError(null);
    try {
      const res = await revealChallengeSolutionAction({
        challengeId: activeChallenge.id,
        hasAttemptedLocally: hasAttemptedCurrent,
      });
      if (!res.ok) {
        setSolutionError(res.error);
        return;
      }
      if (!res.referenceSolution) {
        setSolutionError(
          "No worked reference solution is attached to this challenge yet."
        );
        return;
      }
      setRevealedSolutionMap((prev) => ({
        ...prev,
        [activeChallenge.id]: {
          referenceSolution: res.referenceSolution!,
          solutionExplanation: res.solutionExplanation,
          complexityNote: res.complexityNote,
        },
      }));
      setShowSolutionMap((prev) => ({
        ...prev,
        [activeChallenge.id]: true,
      }));
    } catch {
      setSolutionError("Unable to load reference solution right now.");
    } finally {
      setRevealingSolution(false);
    }
  };

  const shuffledPrediction =
    activeChallenge.kind === "prediction" &&
    activeChallenge.options &&
    activeChallenge.correctOptionIndex !== undefined
      ? shuffleMcqOptions({
          options: activeChallenge.options,
          correctOptionIndex: activeChallenge.correctOptionIndex,
          seed: `challenge:${activeChallenge.id}`,
        })
      : null;

  const handleCheckPrediction = () => {
    if (
      activeChallenge.kind !== "prediction" ||
      selectedOption === null ||
      !shuffledPrediction
    )
      return;
    const correct = selectedOption === shuffledPrediction.correctOptionIndex;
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
            {challenges.some((c) => c.ladderTier)
              ? "Practice Ladder"
              : "Practical Engineering Challenges"}
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {challenges.map((ch) => {
            const solved = Boolean(challengeAttempts[ch.id]?.solved);
            const active = ch.id === activeChallenge.id;
            const ladderLabel = ladderBadgeLabel(ch.ladderTier);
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
                  variant={
                    ch.ladderTier ? "accent" : difficultyBadgeVariant(ch.difficulty)
                  }
                  className={ch.ladderTier ? "" : "capitalize"}
                >
                  {ladderLabel ?? ch.difficulty}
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
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              {activeChallenge.title}
            </h3>
            <Badge
              variant={difficultyBadgeVariant(activeChallenge.difficulty)}
              className="capitalize"
            >
              {activeChallenge.difficulty}
            </Badge>
            {activeChallenge.skillTier &&
            activeChallenge.skillTier !== activeChallenge.difficulty ? (
              <Badge variant="outline" className="capitalize">
                {activeChallenge.skillTier}
              </Badge>
            ) : null}
          </div>
          {isSolved ? (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" />
              Challenge Passed
            </Badge>
          ) : null}
        </div>

        <div className="space-y-2">{renderChallengePrompt(activeChallenge.prompt)}</div>

        {activeChallenge.whyMatters ? (
          <div className="rounded-sm border border-accent/25 bg-accent/5 px-3 py-2 text-xs text-foreground">
            <strong className="font-semibold text-accent">
              Why this matters:{' '}
            </strong>
            <span className="text-muted-foreground">
              {activeChallenge.whyMatters}
            </span>
          </div>
        ) : null}

        {activeChallenge.requiredConcepts &&
        activeChallenge.requiredConcepts.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="font-medium text-muted-foreground">
              Concepts used:
            </span>
            {activeChallenge.requiredConcepts.map((concept) => (
              <Badge key={concept} variant="outline">
                {concept}
              </Badge>
            ))}
          </div>
        ) : null}

        {activeChallenge.examples && activeChallenge.examples.length > 0 ? (
          <div className="rounded-sm border border-border bg-surface-subtle/30 p-3 space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Input / Output Examples
            </span>
            <div className="grid gap-2 sm:grid-cols-2">
              {activeChallenge.examples.map((ex, i) => (
                <div
                  key={`${activeChallenge.id}-ex-${i}`}
                  className="rounded-xs border border-border bg-surface p-2 font-mono text-[11px] space-y-1"
                >
                  <div>
                    <span className="text-muted-foreground">Input: </span>
                    <span className="text-foreground">{ex.input}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Output: </span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {ex.output}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeChallenge.constraints &&
        activeChallenge.constraints.length > 0 ? (
          <div className="rounded-sm border border-border bg-surface-subtle/20 px-3 py-2 text-xs space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Constraints &amp; Rules
            </span>
            <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
              {activeChallenge.constraints.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {activeChallenge.beforeYouCode ? (
          <div className="rounded-sm border border-border bg-surface-subtle/30 px-3 py-2 text-xs space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
              Plan Before Writing Code
            </span>
            <p className="text-foreground">
              <strong>Task: </strong>
              {activeChallenge.beforeYouCode.expectedTask}
            </p>
            <p className="text-muted-foreground">
              {activeChallenge.beforeYouCode.starterExplanation}
            </p>
            {activeChallenge.beforeYouCode.prerequisites.length > 0 ? (
              <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                {activeChallenge.beforeYouCode.prerequisites.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {/* Prediction Mode vs Code Mode */}
        {activeChallenge.kind === "prediction" && shuffledPrediction ? (
          <div className="space-y-3">
            <div className="space-y-1.5">
              {shuffledPrediction.options.map((opt, idx) => {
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
                  <AppTooltip
                    content="Switch language mode"
                    description="Toggle between native JavaScript and experimental TypeScript type-stripping."
                    placement="top"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setLanguage((l) =>
                          l === "javascript" ? "typescript" : "javascript",
                        )
                      }
                      aria-label={`Switch language mode (currently ${adapter.shortLabel})`}
                      className="rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      {adapter.shortLabel}
                    </button>
                  </AppTooltip>
                  <AppTooltip content="Run your code and inspect console output" placement="top">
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
                  </AppTooltip>
                  <AppTooltip content="Run all public and hidden automated tests" placement="top">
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
                  </AppTooltip>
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
                  (() => {
                    const explained = explainJsErrorForBeginner(snippetResult.error);
                    return (
                      <div className="space-y-2 rounded-sm border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs">
                        <div className="font-mono text-[11px] text-rose-700 dark:text-rose-300">
                          {snippetResult.error}
                        </div>
                        <div className="rounded-xs border border-rose-500/20 bg-surface p-2 space-y-1">
                          <p className="flex items-center gap-1.5 font-semibold text-foreground">
                            <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                            <span>{explained.title}</span>
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {explained.beginnerExplanation}
                          </p>
                          <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-muted-foreground">
                            {explained.checklist.map((tip) => (
                              <li key={tip}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  })()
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
                  (() => {
                    const explained = explainJsErrorForBeginner(
                      evalResult.runtimeError,
                    );
                    return (
                      <div className="space-y-2 rounded-sm border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs">
                        <div className="font-mono text-xs text-rose-700 dark:text-rose-300">
                          {evalResult.runtimeError}
                        </div>
                        <div className="rounded-xs border border-rose-500/20 bg-surface p-2 space-y-1">
                          <p className="flex items-center gap-1.5 font-semibold text-foreground">
                            <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                            <span>{explained.title}</span>
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {explained.beginnerExplanation}
                          </p>
                          <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-muted-foreground">
                            {explained.checklist.map((tip) => (
                              <li key={tip}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  })()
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
                              <div className="mt-1 space-y-1">
                                <p className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                                  {tc.error}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  Tip:{' '}
                                  {
                                    explainJsErrorForBeginner(tc.error)
                                      .beginnerExplanation
                                  }
                                </p>
                              </div>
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

        {/* Server-Gated Reference Solution (revealed only after an attempt) */}
        {activeChallenge.hasReferenceSolution || revealedSolution ? (
          <div className="rounded-md border border-border bg-surface-subtle/35 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <BookOpen className="h-3.5 w-3.5 text-accent" />
                <span>Worked Reference Solution</span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={revealingSolution}
                onClick={() => void handleRevealSolution()}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>
                  {revealingSolution
                    ? "Loading…"
                    : revealedSolution
                      ? isSolutionShown
                        ? "Hide Solution"
                        : "Show Solution"
                      : "Reveal Reference Solution"}
                </span>
                {revealedSolution ? (
                  isSolutionShown ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )
                ) : null}
              </Button>
            </div>

            {solutionError ? (
              <p className="text-[11px] text-amber-600 dark:text-amber-400">
                {solutionError}
              </p>
            ) : !revealedSolution ? (
              <p className="text-[11px] text-muted-foreground">
                {hasAttemptedCurrent
                  ? "Attempt recorded — you can inspect a reference solution if needed."
                  : "Submit or run your own code first to unlock the reference walkthrough."}
              </p>
            ) : isSolutionShown ? (
              <div className="space-y-2.5 pt-1">
                <pre className="overflow-x-auto rounded-sm border border-border bg-surface p-3 font-mono text-xs leading-relaxed text-foreground">
                  <code>{revealedSolution.referenceSolution.trimEnd()}</code>
                </pre>
                {revealedSolution.solutionExplanation.length > 0 ? (
                  <div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
                    <strong className="text-foreground">Walkthrough:</strong>
                    <ol className="list-decimal pl-4 space-y-0.5">
                      {revealedSolution.solutionExplanation.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ol>
                  </div>
                ) : null}
                {revealedSolution.complexityNote ? (
                  <p className="font-mono text-[11px] text-accent">
                    Complexity: {revealedSolution.complexityNote}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
