'use client';

import {
  FastForward,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ExecutionPreset } from '@/lib/interpreter/presets';

interface ExecutionControlsBarProps {
  presets: ExecutionPreset[];
  selectedPresetId: string;
  onSelectPreset: (preset: ExecutionPreset) => void;
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speedMs: number;
  onSpeedChange: (speedMs: number) => void;
  onRun: () => void;
  onStepBackward: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onTogglePlay: () => void;
}

export function ExecutionControlsBar({
  presets,
  selectedPresetId,
  onSelectPreset,
  stepIndex,
  totalSteps,
  isPlaying,
  speedMs,
  onSpeedChange,
  onRun,
  onStepBackward,
  onStepForward,
  onReset,
  onTogglePlay,
}: ExecutionControlsBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface p-2.5">
      {/* Preset Picker */}
      <div className="flex min-w-[210px] flex-1 items-center gap-2">
        <span className="hidden text-[11px] font-medium text-muted-foreground sm:inline">
          Preset:
        </span>
        <Select
          value={selectedPresetId}
          onValueChange={(id) => {
            const found = presets.find((p) => p.id === id);
            if (found) onSelectPreset(found);
          }}
        >
          <SelectTrigger className="h-8 max-w-xs">
            <SelectValue placeholder="Choose example…" />
          </SelectTrigger>
          <SelectContent>
            {presets.map((preset) => (
              <SelectItem key={preset.id} value={preset.id}>
                {preset.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Step & Playback Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant="default"
          onClick={onRun}
          disabled={totalSteps === 0}
          title="Execute to final step"
        >
          <FastForward className="h-3.5 w-3.5" />
          <span>Run</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onTogglePlay}
          disabled={totalSteps <= 1}
          title={isPlaying ? 'Pause auto-play' : 'Auto-play step by step'}
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 text-accent" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span>Auto Play</span>
            </>
          )}
        </Button>

        <div className="flex items-center rounded-md border border-border bg-surface-subtle/50 p-0.5">
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            onClick={onStepBackward}
            disabled={stepIndex <= 0}
            aria-label="Step Backward"
            title="Step Backward"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </Button>

          <span className="px-2 font-mono text-[11px] text-foreground tabular-nums">
            {totalSteps > 0 ? `${stepIndex + 1}/${totalSteps}` : '0/0'}
          </span>

          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            onClick={onStepForward}
            disabled={stepIndex >= totalSteps - 1 || totalSteps === 0}
            aria-label="Step Forward"
            title="Step Forward"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </Button>
        </div>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onReset}
          disabled={stepIndex === 0 && !isPlaying}
          title="Reset to Step 1"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </Button>

        <Select
          value={String(speedMs)}
          onValueChange={(val) => onSpeedChange(Number(val))}
        >
          <SelectTrigger className="h-7 w-24 text-[11px]" aria-label="Execution speed">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="300">Fast (0.3s)</SelectItem>
            <SelectItem value="700">Normal (0.7s)</SelectItem>
            <SelectItem value="1200">Slow (1.2s)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
