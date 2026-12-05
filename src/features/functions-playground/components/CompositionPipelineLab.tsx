'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, CheckCircle2, Workflow } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { runUserCompositionPipeline } from '@/features/functions-playground/lib/functional-engines';
import { useLabSessionStore } from '@/stores/useLabSessionStore';

interface CompositionPipelineLabProps {
  topicId: string;
  labTitle: string;
}

export function CompositionPipelineLab({
  topicId,
  labTitle,
}: CompositionPipelineLabProps) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [rawName, setRawName] = useState('  asha   patel ');
  const [email, setEmail] = useState('ASHA.PATEL@EXAMPLE.COM ');
  const [birthYear, setBirthYear] = useState(1999);

  const pipelineResult = useMemo(
    () => runUserCompositionPipeline({ rawName, email, birthYear }, 2026),
    [birthYear, email, rawName]
  );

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

        <div className="flex flex-wrap items-center gap-2 rounded-sm border border-border bg-surface-subtle/50 px-3 py-2 font-mono text-[11px]">
          <span className="text-muted-foreground">pipe(</span>
          <span className="text-accent">normalizeName</span>
          <ArrowRight className="h-3 w-3 text-muted-foreground" />
          <span className="text-accent">validateEmail</span>
          <ArrowRight className="h-3 w-3 text-muted-foreground" />
          <span className="text-accent">calculateAge</span>
          <ArrowRight className="h-3 w-3 text-muted-foreground" />
          <span className="text-accent">buildFinalUser</span>
          <span className="text-muted-foreground">)(rawInput)</span>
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
