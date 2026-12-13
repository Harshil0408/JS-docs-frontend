'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Cpu, Pause, Play, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { cn } from '@/lib/utils/cn';

interface LoopStep {
  line: number;
  note: string;
  callStack: string[];
  webApis: string[];
  microtasks: string[];
  macrotasks: string[];
  logs: string[];
}

interface LoopPreset {
  id: string;
  label: string;
  code: string;
  steps: LoopStep[];
}

const LOOP_PRESETS: LoopPreset[] = [
  {
    id: 'sync-micro-macro',
    label: 'Sync vs Microtask vs Timeout',
    code: `console.log("1. Start");

setTimeout(() => console.log("2. Timeout"), 0);

Promise.resolve().then(() => console.log("3. Promise"));

console.log("4. End");`,
    steps: [
      {
        line: 1,
        note: 'Synchronous code runs immediately on the Call Stack.',
        callStack: ['Global', 'console.log("1. Start")'],
        webApis: [],
        microtasks: [],
        macrotasks: [],
        logs: ['1. Start'],
      },
      {
        line: 3,
        note: 'setTimeout hands the 0ms timer to Web APIs and returns right away. Even at 0ms, its callback goes to the Task/Macrotask Queue.',
        callStack: ['Global', 'setTimeout(cb, 0)'],
        webApis: ['Timer(0ms) -> Task cb'],
        microtasks: [],
        macrotasks: ['() => console.log("2. Timeout")'],
        logs: ['1. Start'],
      },
      {
        line: 5,
        note: 'Promise.resolve().then(...) schedules its callback in the high-priority Microtask Queue.',
        callStack: ['Global', 'Promise.then(cb)'],
        webApis: [],
        microtasks: ['() => console.log("3. Promise")'],
        macrotasks: ['() => console.log("2. Timeout")'],
        logs: ['1. Start'],
      },
      {
        line: 7,
        note: 'Last synchronous line runs and Global finishes.',
        callStack: ['Global', 'console.log("4. End")'],
        webApis: [],
        microtasks: ['() => console.log("3. Promise")'],
        macrotasks: ['() => console.log("2. Timeout")'],
        logs: ['1. Start', '4. End'],
      },
      {
        line: 5,
        note: 'Call Stack is now empty! The Event Loop ALWAYS clears all Microtasks before checking the Macrotask Queue.',
        callStack: ['Microtask: () => log("3")'],
        webApis: [],
        microtasks: [],
        macrotasks: ['() => console.log("2. Timeout")'],
        logs: ['1. Start', '4. End', '3. Promise'],
      },
      {
        line: 3,
        note: 'Microtask Queue is empty, so the Event Loop takes the Timeout callback from the Macrotask Queue.',
        callStack: ['Macrotask: () => log("2")'],
        webApis: [],
        microtasks: [],
        macrotasks: [],
        logs: ['1. Start', '4. End', '3. Promise', '2. Timeout'],
      },
    ],
  },
  {
    id: 'async-await-pause',
    label: 'async / await Resume',
    code: `async function load() {
  console.log("A: before await");
  await Promise.resolve();
  console.log("B: after await");
}
console.log("1: before load");
load();
console.log("2: after load");`,
    steps: [
      {
        line: 6,
        note: 'First synchronous log runs.',
        callStack: ['Global', 'log("1: before load")'],
        webApis: [],
        microtasks: [],
        macrotasks: [],
        logs: ['1: before load'],
      },
      {
        line: 2,
        note: 'Code BEFORE the first `await` inside an async function runs synchronously right away.',
        callStack: ['Global', 'load()', 'log("A: before await")'],
        webApis: [],
        microtasks: [],
        macrotasks: [],
        logs: ['1: before load', 'A: before await'],
      },
      {
        line: 3,
        note: 'Hitting `await` pauses `load()`, returns control to Global, and queues the rest of `load()` as a microtask.',
        callStack: ['Global'],
        webApis: [],
        microtasks: ['Resume load() -> line 4'],
        macrotasks: [],
        logs: ['1: before load', 'A: before await'],
      },
      {
        line: 8,
        note: 'Global continues immediately to line 8 (`2: after load`).',
        callStack: ['Global', 'log("2: after load")'],
        webApis: [],
        microtasks: ['Resume load() -> line 4'],
        macrotasks: [],
        logs: ['1: before load', 'A: before await', '2: after load'],
      },
      {
        line: 4,
        note: 'Now Call Stack empties and the microtask resumes `load()` at line 4 (`B: after await`).',
        callStack: ['load() resumed'],
        webApis: [],
        microtasks: [],
        macrotasks: [],
        logs: ['1: before load', 'A: before await', '2: after load', 'B: after await'],
      },
    ],
  },
  {
    id: 'nested-microtasks',
    label: 'Nested Microtasks Drain',
    code: `setTimeout(() => console.log("T1: timeout"), 0);

Promise.resolve().then(() => {
  console.log("M1: outer promise");
  Promise.resolve().then(() => console.log("M2: nested microtask"));
});

console.log("S1: synchronous");`,
    steps: [
      {
        line: 1,
        note: 'setTimeout registers Timer(0ms) in Web APIs, which moves T1 into Macrotasks.',
        callStack: ['Global', 'setTimeout(cb, 0)'],
        webApis: ['Timer(0ms) -> Task cb'],
        microtasks: [],
        macrotasks: ['() => log("T1: timeout")'],
        logs: [],
      },
      {
        line: 3,
        note: 'First Promise resolves and schedules M1 in the Microtask Queue.',
        callStack: ['Global', 'Promise.then(M1)'],
        webApis: [],
        microtasks: ['M1: outer promise handler'],
        macrotasks: ['() => log("T1: timeout")'],
        logs: [],
      },
      {
        line: 8,
        note: 'Synchronous script finishes with log("S1: synchronous").',
        callStack: ['Global', 'log("S1: synchronous")'],
        webApis: [],
        microtasks: ['M1: outer promise handler'],
        macrotasks: ['() => log("T1: timeout")'],
        logs: ['S1: synchronous'],
      },
      {
        line: 4,
        note: 'Event Loop drains Microtask M1, which schedules ANOTHER Microtask (M2)!',
        callStack: ['Microtask M1'],
        webApis: [],
        microtasks: ['M2: nested microtask'],
        macrotasks: ['() => log("T1: timeout")'],
        logs: ['S1: synchronous', 'M1: outer promise'],
      },
      {
        line: 5,
        note: 'Crucial rule: newly added Microtask M2 ALSO runs BEFORE Macrotask T1!',
        callStack: ['Microtask M2'],
        webApis: [],
        microtasks: [],
        macrotasks: ['() => log("T1: timeout")'],
        logs: ['S1: synchronous', 'M1: outer promise', 'M2: nested microtask'],
      },
      {
        line: 1,
        note: 'Only after the entire Microtask Queue is empty does T1 execute from Macrotasks.',
        callStack: ['Macrotask T1'],
        webApis: [],
        microtasks: [],
        macrotasks: [],
        logs: ['S1: synchronous', 'M1: outer promise', 'M2: nested microtask', 'T1: timeout'],
      },
    ],
  },
];

export function EventLoopSimulatorLab({
  topicId,
  labTitle,
}: {
  topicId: string;
  labTitle: string;
}) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [presetId, setPresetId] = useState(LOOP_PRESETS[0]!.id);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const preset = LOOP_PRESETS.find((p) => p.id === presetId) ?? LOOP_PRESETS[0]!;
  const safeIdx = Math.min(stepIdx, preset.steps.length - 1);
  const step = preset.steps[safeIdx]!;
  const codeLines = preset.code.split('\n');

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: safeIdx,
      totalSteps: preset.steps.length,
      phase: playing ? 'auto-stepping' : 'paused',
      activeLine: step.line,
      activeFrameName: step.callStack[step.callStack.length - 1] ?? 'Idle',
      callStackDepth: step.callStack.length,
      heapObjectCount: step.microtasks.length + step.macrotasks.length,
      reachableHeapCount: step.microtasks.length + step.macrotasks.length,
      statusNote: step.note,
    });
  }, [labTitle, playing, preset.steps.length, safeIdx, setTelemetry, step, topicId]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (safeIdx >= preset.steps.length - 1) {
        setPlaying(false);
      } else {
        setStepIdx((i) => i + 1);
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [playing, preset.steps.length, safeIdx]);

  const selectPreset = (id: string) => {
    setPlaying(false);
    setPresetId(id);
    setStepIdx(0);
  };

  return (
    <section className="rounded-md border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold text-foreground">
            Visual Event Loop &amp; Queue Simulator
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {LOOP_PRESETS.map((p) => (
            <Button
              key={p.id}
              type="button"
              size="sm"
              variant={presetId === p.id ? 'default' : 'outline'}
              onClick={() => selectPreset(p.id)}
              className="h-7 text-[11px]"
            >
              {p.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-surface-subtle/40 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={safeIdx === 0}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            className="h-7"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setPlaying((p) => !p)}
            className="h-7"
          >
            {playing ? (
              <>
                <Pause className="h-3 w-3" /> Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" /> Play
              </>
            )}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={safeIdx >= preset.steps.length - 1}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(preset.steps.length - 1, i + 1));
            }}
            className="h-7"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            className="h-7"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </Button>
        </div>

        <Badge variant="outline">
          Tick {safeIdx + 1} / {preset.steps.length}
        </Badge>
      </div>

      <div className="rounded-sm border border-accent/30 bg-accent/10 px-3 py-2 text-xs text-foreground">
        <strong>Step Explanation:</strong> {step.note}
      </div>

      {/* Code + Runtime Queues */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-sm border border-border bg-surface-subtle/50 p-3 font-mono text-xs overflow-x-auto">
          {codeLines.map((lineText, idx) => {
            const lineNum = idx + 1;
            const active = lineNum === step.line;
            return (
              <div
                key={lineNum}
                className={cn(
                  'flex gap-2.5 rounded-xs px-2 py-0.5',
                  active ? 'bg-accent/20 text-foreground font-semibold' : 'text-muted-foreground'
                )}
              >
                <span className="w-4 shrink-0 text-right opacity-60">{lineNum}</span>
                <span className="whitespace-pre">{lineText || ' '}</span>
              </div>
            );
          })}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
          <div className="rounded-sm border border-border bg-surface-subtle/35 p-2.5 space-y-1.5">
            <span className="font-mono text-[10px] font-semibold uppercase text-accent">
              Call Stack
            </span>
            {step.callStack.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">(Empty — ready for queues)</p>
            ) : (
              <ul className="space-y-1">
                {[...step.callStack].reverse().map((frame, idx) => (
                  <li
                    key={`${frame}-${idx}`}
                    className="rounded-xs border border-border bg-surface px-2 py-1 font-mono text-[11px]"
                  >
                    {frame}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/35 p-2.5 space-y-1.5">
            <span className="font-mono text-[10px] font-semibold uppercase text-emerald-600 dark:text-emerald-400">
              Microtask Queue (Runs First!)
            </span>
            {step.microtasks.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">(Empty)</p>
            ) : (
              <ul className="space-y-1">
                {step.microtasks.map((item, idx) => (
                  <li
                    key={`mic-${idx}`}
                    className="rounded-xs border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 font-mono text-[11px]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/35 p-2.5 space-y-1.5">
            <span className="font-mono text-[10px] font-semibold uppercase text-amber-600 dark:text-amber-400">
              Macrotask / Task Queue
            </span>
            {step.macrotasks.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">(Empty)</p>
            ) : (
              <ul className="space-y-1">
                {step.macrotasks.map((item, idx) => (
                  <li
                    key={`mac-${idx}`}
                    className="rounded-xs border border-amber-500/40 bg-amber-500/10 px-2 py-1 font-mono text-[11px]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-sm border border-sky-500/30 bg-sky-500/5 p-2.5 space-y-1.5 sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase text-sky-600 dark:text-sky-400">
                Web APIs (Browser Host Environment — Async Timers &amp; Fetch)
              </span>
              <span className="text-[10px] text-muted-foreground">
                Not part of core JS engine
              </span>
            </div>
            {step.webApis.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">
                (No active host timers or network handles at this tick)
              </p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {step.webApis.map((api, idx) => (
                  <li
                    key={`api-${idx}`}
                    className="rounded-xs border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] text-foreground"
                  >
                    {api}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/35 p-2.5 space-y-1.5">
            <span className="font-mono text-[10px] font-semibold uppercase text-muted-foreground">
              Console Output
            </span>
            {step.logs.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">(No output yet)</p>
            ) : (
              <div className="space-y-1 font-mono text-[11px] text-foreground">
                {step.logs.map((log, idx) => (
                  <div key={`log-${idx}`}>{log}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
