'use client';

import { useEffect, useState } from 'react';
import { Play, Terminal } from 'lucide-react';
import { CodePlayground } from '@/components/shared/CodePlayground';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  buildHofWorkerScript,
  HOF_METHOD_INFO,
  myMap,
  type HofExecutionSummary,
  type HofMethodName,
} from '@/features/functions-playground/lib/hof-implementations';
import { runInWorkerSandbox } from '@/lib/sandbox/worker-runner';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { cn } from '@/lib/utils/cn';

interface HofPlaygroundLabProps {
  topicId: string;
  labTitle: string;
}

const METHODS: HofMethodName[] = [
  'map',
  'filter',
  'reduce',
  'forEach',
  'find',
  'some',
  'every',
];

export function HofPlaygroundLab({ topicId, labTitle }: HofPlaygroundLabProps) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [activeMethod, setActiveMethod] = useState<HofMethodName>('map');
  const [inputArrayStr, setInputArrayStr] = useState('[4, 9, 12, 18, 25]');
  const [callbackCode, setCallbackCode] = useState(
    HOF_METHOD_INFO.map.defaultCallback
  );
  const [initialAccStr, setInitialAccStr] = useState('0');
  const [running, setRunning] = useState(false);
  const [summary, setSummary] = useState<HofExecutionSummary | null>(() => {
    const initialInput = [4, 9, 12, 18, 25];
    const outputs: unknown[] = [];
    const steps = myMap(initialInput, (item, index) => {
      const val = item * 2 + index;
      outputs.push(val);
      return {
        iteration: index + 1,
        index,
        inputValue: item,
        callbackOutput: val,
        accumulatorOrResult: [...outputs],
      };
    });
    return {
      method: 'map',
      inputArray: initialInput,
      finalResult: outputs,
      nativeResult: outputs,
      nativeMatches: true,
      steps,
      logs: [],
    };
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const executeHof = async (
    method: HofMethodName,
    arrLiteral: string,
    cbCode: string,
    initVal: string
  ) => {
    setRunning(true);
    setErrorMsg(null);

    const script = buildHofWorkerScript({
      method,
      inputArrayLiteral: arrLiteral,
      callbackCode: cbCode,
      initialValueLiteral: initVal,
    });

    const res = await runInWorkerSandbox<{
      method: HofMethodName;
      inputArray: unknown[];
      finalResult: unknown;
      nativeResult?: unknown;
      nativeMatches?: boolean;
      steps: HofExecutionSummary['steps'];
    }>(script, 1500);

    setRunning(false);

    if (!res.ok || !res.result) {
      setErrorMsg(res.error ?? 'Failed to execute callback.');
      setSummary(null);
      return;
    }

    setSummary({
      ...res.result,
      logs: res.logs,
    });
  };

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'web-worker-sandbox',
      stepIndex: summary ? Math.max(0, summary.steps.length - 1) : 0,
      totalSteps: summary ? Math.max(1, summary.steps.length) : 1,
      phase: running ? 'executing' : errorMsg ? 'error' : 'complete',
      activeLine: null,
      activeFrameName: HOF_METHOD_INFO[activeMethod].label,
      callStackDepth: 2,
      heapObjectCount: 2,
      reachableHeapCount: 2,
      statusNote: errorMsg
        ? errorMsg
        : `${HOF_METHOD_INFO[activeMethod].label} ran ${summary?.steps.length ?? 0} callback step(s).`,
    });
  }, [activeMethod, errorMsg, labTitle, running, setTelemetry, summary, topicId]);

  const handleSwitchMethod = (method: HofMethodName) => {
    setActiveMethod(method);
    const nextCb = HOF_METHOD_INFO[method].defaultCallback;
    setCallbackCode(nextCb);
    void executeHof(method, inputArrayStr, nextCb, initialAccStr);
  };

  const info = HOF_METHOD_INFO[activeMethod];

  return (
    <div className="space-y-4">
      {/* Method Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-md border border-border bg-surface p-2">
        {METHODS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => handleSwitchMethod(m)}
            className={cn(
              'rounded-sm border px-2.5 py-1 font-mono text-xs font-medium transition-colors cursor-pointer',
              activeMethod === m
                ? 'border-accent/60 bg-accent/10 text-accent'
                : 'border-border bg-surface-subtle/50 text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
            )}
          >
            {HOF_METHOD_INFO[m].label}
          </button>
        ))}
      </div>

      {/* Custom Implementation Reference + Editable Callback */}
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-md border border-border bg-surface p-3 space-y-2">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <span className="text-xs font-semibold text-foreground">
              Under the Hood ({info.label})
            </span>
            <Badge variant="outline">Custom JS</Badge>
          </div>
          <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
            <code>{info.implementationSource}</code>
          </pre>
          <p className="font-mono text-[11px] text-muted-foreground">
            Signature: {info.signature}
          </p>
        </div>

        <div className="lg:col-span-7 space-y-2.5">
          <div className="grid gap-2 sm:grid-cols-12 rounded-md border border-border bg-surface p-2.5">
            <div className={activeMethod === 'reduce' ? 'sm:col-span-8' : 'sm:col-span-12'}>
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                Input Array Literal
              </label>
              <Input
                value={inputArrayStr}
                onChange={(e) => setInputArrayStr(e.target.value)}
                className="font-mono"
                aria-label="Input array literal"
              />
            </div>
            {activeMethod === 'reduce' ? (
              <div className="sm:col-span-4">
                <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                  Initial Value
                </label>
                <Input
                  value={initialAccStr}
                  onChange={(e) => setInitialAccStr(e.target.value)}
                  className="font-mono"
                  aria-label="Initial accumulator value"
                />
              </div>
            ) : null}
          </div>

          <CodePlayground
            code={callbackCode}
            onChange={setCallbackCode}
            onReset={() => setCallbackCode(info.defaultCallback)}
            height="135px"
            label="callback.js (executed in Web Worker)"
            headerActions={
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  void executeHof(
                    activeMethod,
                    inputArrayStr,
                    callbackCode,
                    initialAccStr
                  )
                }
                disabled={running}
                className="h-6 px-2.5 text-[11px]"
              >
                <Play className="h-3 w-3" />
                {running ? 'Running…' : 'Run Callback'}
              </Button>
            }
          />
        </div>
      </div>

      {/* Error or Per-Iteration Callback Execution Trace */}
      {errorMsg ? (
        <div className="rounded-md border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      ) : null}

      {summary ? (
        <div className="rounded-md border border-border bg-surface p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <h3 className="text-xs font-semibold text-foreground">
              Callback Invocation Trace
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-muted-foreground">Custom:</span>
              <code className="rounded-sm border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-xs font-semibold text-accent">
                {JSON.stringify(summary.finalResult)}
              </code>
              {summary.nativeResult !== undefined ? (
                <>
                  <span className="text-[11px] text-muted-foreground">Native JS:</span>
                  <code className="rounded-sm border border-border bg-surface-subtle px-2 py-0.5 font-mono text-xs text-foreground">
                    {JSON.stringify(summary.nativeResult)}
                  </code>
                  <Badge variant={summary.nativeMatches ? 'success' : 'warning'}>
                    {summary.nativeMatches ? 'Exact Match ✓' : 'Differs'}
                  </Badge>
                </>
              ) : null}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-[11px]">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-1.5 pr-3">Step</th>
                  <th className="py-1.5 pr-3">Index</th>
                  <th className="py-1.5 pr-3">Item</th>
                  <th className="py-1.5 pr-3">Callback Returned</th>
                  <th className="py-1.5">State / Accumulator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {summary.steps.map((step) => (
                  <tr key={step.iteration}>
                    <td className="py-1.5 pr-3 text-muted-foreground">
                      #{step.iteration}
                    </td>
                    <td className="py-1.5 pr-3">{step.index}</td>
                    <td className="py-1.5 pr-3 font-semibold text-foreground">
                      {JSON.stringify(step.inputValue)}
                    </td>
                    <td className="py-1.5 pr-3 text-indigo-600 dark:text-indigo-400">
                      {JSON.stringify(step.callbackOutput)}
                      {step.shortCircuited ? (
                        <Badge variant="warning" className="ml-2">
                          Short-circuited
                        </Badge>
                      ) : null}
                    </td>
                    <td className="py-1.5 text-foreground">
                      {JSON.stringify(step.accumulatorOrResult)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {summary.logs.length > 0 ? (
            <div className="rounded-sm border border-border bg-surface-subtle/50 p-2.5 font-mono text-[11px]">
              <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
                <Terminal className="h-3 w-3" />
                <span>Callback Console Output</span>
              </div>
              {summary.logs.map((line, idx) => (
                <div key={`${line}-${idx}`} className="text-foreground">
                  {line}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
