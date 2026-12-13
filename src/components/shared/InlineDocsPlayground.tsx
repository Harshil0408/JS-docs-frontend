'use client';

import { useState } from 'react';
import { Code2, Play, RotateCcw, Sparkles, Terminal } from 'lucide-react';
import {
  prepareDocSnippetForWorker,
  RunnableCodeBlock,
} from '@/components/shared/RunnableCodeBlock';
import { cn } from '@/lib/utils/cn';

export interface PlaygroundPreset {
  id: string;
  label: string;
  description?: string;
  code: string;
  expectedOutput?: string;
}

interface InlineDocsPlaygroundProps {
  topicTitle: string;
  presets: PlaygroundPreset[];
}

/**
 * MDN-style "Try It Live" interactive JavaScript playground embedded directly
 * inside every topic's Concept Guide. Learners can switch presets (syntax,
 * core examples, edge cases), edit code in place, and run safely in a Web Worker.
 */
export function InlineDocsPlayground({
  topicTitle,
  presets,
}: InlineDocsPlaygroundProps) {
  const [selectedId, setSelectedId] = useState<string>(presets[0]?.id ?? '');

  if (presets.length === 0) return null;

  const active = presets.find((p) => p.id === selectedId) ?? presets[0]!;

  return (
    <section
      aria-label={`Interactive JavaScript playground for ${topicTitle}`}
      className="rounded-md border border-accent/30 bg-surface p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Try It Live — Interactive Playground
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Edit any snippet below and click <strong>Run</strong> (or press{' '}
            <kbd className="rounded-xs border border-border bg-surface-subtle px-1 py-0.5 font-mono text-[10px]">
              Ctrl+Enter
            </kbd>
            ) to test behavior &amp; edge cases immediately in an isolated worker.
          </p>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
          <Sparkles className="h-3 w-3" />
          <span>Live JS Sandbox</span>
        </span>
      </div>

      {/* Preset selector pills */}
      {presets.length > 1 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((preset) => {
            const isActive = preset.id === active.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedId(preset.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  isActive
                    ? 'border-accent bg-accent/12 text-accent'
                    : 'border-border bg-surface-subtle/40 text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                )}
              >
                <Code2 className="h-3 w-3 shrink-0" />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {active.description ? (
        <p className="text-xs text-muted-foreground">{active.description}</p>
      ) : null}

      <RunnableCodeBlock
        key={active.id}
        code={prepareDocSnippetForWorker(active.code)}
        label={`${active.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.js`}
        output={active.expectedOutput}
        defaultEditable
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Play className="h-3 w-3 text-emerald-500" />
          <span>Infinite loops automatically stop after 2 seconds so your tab stays safe.</span>
        </span>
        <span className="flex items-center gap-1">
          <RotateCcw className="h-3 w-3" />
          <span>Experiment freely — Reset restores the original snippet anytime.</span>
        </span>
      </div>
    </section>
  );
}
