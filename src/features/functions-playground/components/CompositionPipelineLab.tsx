'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  RotateCcw,
  Workflow,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { cn } from '@/lib/utils/cn';

interface CompositionPipelineLabProps {
  topicId: string;
  labTitle: string;
}

type StageId = 'normalizeName' | 'validateEmail' | 'calculateAge' | 'buildFinalUser';

interface EditableStage {
  id: StageId;
  label: string;
  enabled: boolean;
  customTagPrefix: string;
}

const DEFAULT_STAGES: EditableStage[] = [
  { id: 'normalizeName', label: 'normalizeName', enabled: true, customTagPrefix: '' },
  { id: 'validateEmail', label: 'validateEmail', enabled: true, customTagPrefix: '' },
  { id: 'calculateAge', label: 'calculateAge', enabled: true, customTagPrefix: '' },
  { id: 'buildFinalUser', label: 'buildFinalUser', enabled: true, customTagPrefix: 'USR-' },
];

export function CompositionPipelineLab({
  topicId,
  labTitle,
}: CompositionPipelineLabProps) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [rawName, setRawName] = useState('  asha   patel ');
  const [email, setEmail] = useState('ASHA.PATEL@EXAMPLE.COM ');
  const [birthYear, setBirthYear] = useState(1999);
  const [mode, setMode] = useState<'pipe' | 'compose'>('pipe');
  const [stagesConfig, setStagesConfig] = useState<EditableStage[]>(DEFAULT_STAGES);

  const moveStage = (idx: number, delta: -1 | 1) => {
    setStagesConfig((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const item = copy[idx]!;
      copy[idx] = copy[target]!;
      copy[target] = item;
      return copy;
    });
  };

  const toggleStage = (id: StageId) => {
    setStagesConfig((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const updatePrefix = (id: StageId, customTagPrefix: string) => {
    setStagesConfig((prev) =>
      prev.map((s) => (s.id === id ? { ...s, customTagPrefix } : s))
    );
  };

  const pipelineResult = useMemo(() => {
    const active = stagesConfig.filter((s) => s.enabled);
    const executionList = mode === 'pipe' ? active : [...active].reverse();

    let state: Record<string, unknown> = { rawName, email, birthYear };
    const stageOutputs: Array<{
      stage: string;
      description: string;
      output: Record<string, unknown>;
    }> = [];

    executionList.forEach((cfg, index) => {
      if (cfg.id === 'normalizeName') {
        const cleaned = String(state.rawName ?? '')
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((p) => p[0]!.toUpperCase() + p.slice(1).toLowerCase())
          .join(' ');
        state = { ...state, normalizedName: cleaned };
        stageOutputs.push({
          stage: `${index + 1}. normalizeName`,
          description: 'Trim outer whitespace & apply Title Case',
          output: state,
        });
      } else if (cfg.id === 'validateEmail') {
        const norm = String(state.email ?? '').trim().toLowerCase();
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm);
        state = { ...state, email: norm, emailValid };
        stageOutputs.push({
          stage: `${index + 1}. validateEmail`,
          description: 'Lowercase & verify email syntax',
          output: state,
        });
      } else if (cfg.id === 'calculateAge') {
        const age = Math.max(0, 2026 - Number(state.birthYear ?? 2026));
        state = { ...state, age };
        stageOutputs.push({
          stage: `${index + 1}. calculateAge`,
          description: 'Derive age relative to 2026',
          output: state,
        });
      } else if (cfg.id === 'buildFinalUser') {
        const hasNormalized = typeof state.normalizedName === 'string';
        state = {
          badge: `${cfg.customTagPrefix}${hasNormalized ? state.normalizedName : String(state.rawName ?? '').trim()}`,
          fullName: state.normalizedName ?? '(normalizeName skipped/ran after!)',
          email: state.email,
          emailStatus:
            state.emailValid === undefined
              ? 'unvalidated (validateEmail skipped/ran after!)'
              : state.emailValid
                ? 'verified-syntax'
                : 'invalid-syntax',
          age: state.age ?? '(calculateAge skipped/ran after!)',
        };
        stageOutputs.push({
          stage: `${index + 1}. buildFinalUser`,
          description: `Shape domain DTO (depends on prior stages in ${mode} order)`,
          output: state,
        });
      }
    });

    return { stages: stageOutputs, executionNames: executionList.map((e) => e.label) };
  }, [birthYear, email, mode, rawName, stagesConfig]);

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: pipelineResult.stages.length - 1,
      totalSteps: pipelineResult.stages.length,
      phase: 'complete',
      activeLine: null,
      activeFrameName: 'pipe(normalize, validate, age, build)',
      callStackDepth: 1,
      heapObjectCount: 5,
      reachableHeapCount: 5,
      statusNote: `Pipeline transformed "${rawName.trim()}" across ${pipelineResult.stages.length} pure stages.`,
    });
  }, [labTitle, pipelineResult.stages.length, rawName, setTelemetry, topicId]);

  return (
    <div className="space-y-4">
      {/* Raw Input Editor */}
      <div className="rounded-md border border-border bg-surface p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
          <div className="flex items-center gap-2">
            <Workflow className="h-4 w-4 text-accent" />
            <h3 className="text-xs font-semibold text-foreground">
              Raw User Input Payload
            </h3>
          </div>
          <div className="flex gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setRawName('  asha   patel ');
                setEmail('ASHA.PATEL@EXAMPLE.COM ');
                setBirthYear(1999);
              }}
            >
              Valid Sample
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setRawName('  rohit  sharma');
                setEmail('invalid-email-address');
                setBirthYear(2002);
              }}
            >
              Invalid Email Sample
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              rawName
            </label>
            <Input
              value={rawName}
              onChange={(e) => setRawName(e.target.value)}
              className="font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              email
            </label>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              birthYear
            </label>
            <Input
              type="number"
              min={1920}
              max={2026}
              value={birthYear}
              onChange={(e) => setBirthYear(Number(e.target.value) || 2000)}
              className="font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-surface-subtle/50 px-3 py-2 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-muted-foreground">{mode}(</span>
            {stagesConfig
              .filter((s) => s.enabled)
              .map((s, idx, arr) => (
                <span key={s.id} className="inline-flex items-center gap-1.5">
                  <span className="text-accent">{s.label}</span>
                  {idx < arr.length - 1 ? (
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  ) : null}
                </span>
              ))}
            <span className="text-muted-foreground">)(rawInput)</span>
          </div>

          <div className="flex items-center gap-1.5">
            {(['pipe', 'compose'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  'rounded-xs border px-2 py-0.5 text-[10px] cursor-pointer',
                  mode === m
                    ? 'border-accent bg-accent/15 text-accent font-semibold'
                    : 'border-border bg-surface text-muted-foreground'
                )}
              >
                {m === 'pipe' ? 'pipe (L→R)' : 'compose (R→L)'}
              </button>
            ))}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setMode('pipe');
                setStagesConfig(DEFAULT_STAGES);
              }}
              className="h-6 px-2 text-[10px]"
            >
              <RotateCcw className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Stage Reorder & Transform Controls */}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {stagesConfig.map((stage, idx) => (
            <div
              key={stage.id}
              className={cn(
                'rounded-sm border p-2 text-[11px] space-y-1.5',
                stage.enabled
                  ? 'border-border bg-surface-subtle/40'
                  : 'border-border/50 bg-surface-subtle/15 opacity-60'
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => toggleStage(stage.id)}
                  className="font-mono font-semibold text-foreground hover:text-accent cursor-pointer"
                >
                  {stage.enabled ? '✓ ' : '○ '}
                  {stage.label}
                </button>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveStage(idx, -1)}
                    aria-label={`Move ${stage.label} left/up`}
                    className="rounded-xs border border-border px-1 py-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === stagesConfig.length - 1}
                    onClick={() => moveStage(idx, 1)}
                    aria-label={`Move ${stage.label} right/down`}
                    className="rounded-xs border border-border px-1 py-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                </div>
              </div>
              {stage.id === 'buildFinalUser' ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-muted-foreground">Prefix:</span>
                  <Input
                    value={stage.customTagPrefix}
                    onChange={(e) => updatePrefix(stage.id, e.target.value)}
                    className="h-6 px-1.5 font-mono text-[10px]"
                  />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {/* Stage-by-Stage Pipeline Trace */}
      <div className="space-y-2">
        {pipelineResult.stages.map((stage, idx) => {
          const isFinal = idx === pipelineResult.stages.length - 1;
          return (
            <div key={stage.stage} className="space-y-2">
              <div
                className={
                  isFinal
                    ? 'rounded-md border border-emerald-500/40 bg-emerald-500/5 p-3'
                    : 'rounded-md border border-border bg-surface p-3'
                }
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {isFinal ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    ) : null}
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {stage.stage}
                    </span>
                  </div>
                  <Badge variant={isFinal ? 'success' : 'outline'}>
                    {stage.description}
                  </Badge>
                </div>

                <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] text-foreground">
                  <code>{JSON.stringify(stage.output, null, 2)}</code>
                </pre>
              </div>

              {!isFinal ? (
                <div className="flex justify-center">
                  <ArrowDown className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
