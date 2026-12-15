'use client';

import type { CSSProperties } from 'react';
import { Snowflake } from 'lucide-react';
import { useWinterEffects } from '../hooks/useWinterEffects';

interface BurstSpec {
  id: string;
  bx: number;
  by: number;
  delayMs: number;
  size: number;
  isFlake: boolean;
}

const BURST_PARTICLES: readonly BurstSpec[] = [
  { id: 'b1', bx: -26, by: -22, delayMs: 0, size: 10, isFlake: true },
  { id: 'b2', bx: 24, by: -26, delayMs: 40, size: 9, isFlake: true },
  { id: 'b3', bx: -34, by: -4, delayMs: 70, size: 5, isFlake: false },
  { id: 'b4', bx: 32, by: -6, delayMs: 25, size: 5, isFlake: false },
  { id: 'b5', bx: -12, by: -34, delayMs: 90, size: 4, isFlake: false },
  { id: 'b6', bx: 14, by: -32, delayMs: 60, size: 10, isFlake: true },
  { id: 'b7', bx: -20, by: 12, delayMs: 110, size: 4, isFlake: false },
  { id: 'b8', bx: 22, by: 10, delayMs: 85, size: 4, isFlake: false },
];

type BurstStyle = CSSProperties & {
  '--fml-bx': string;
  '--fml-by': string;
};

interface LessonCompletionEffectProps {
  /** Incrementing trigger key emitted ONLY when a lesson genuinely transitions to Understood. */
  triggerKey: number;
}

/**
 * Small, non-blocking seasonal sparkle burst anchored near the completion button.
 * No overlay, no sound, no blocking interaction; respects reduced motion & user setting.
 */
export function LessonCompletionEffect({
  triggerKey,
}: LessonCompletionEffectProps) {
  const { mounted, decorativeEnabled, reducedMotion } = useWinterEffects();

  if (!mounted || !decorativeEnabled || reducedMotion || triggerKey <= 0) {
    return null;
  }

  return (
    <span
      key={triggerKey}
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
    >
      {BURST_PARTICLES.map((p) => {
        const style: BurstStyle = {
          '--fml-bx': `${p.bx}px`,
          '--fml-by': `${p.by}px`,
          animationDelay: `${p.delayMs}ms`,
        };

        return p.isFlake ? (
          <Snowflake
            key={p.id}
            style={{ ...style, width: p.size, height: p.size }}
            className="fml-completion-burst-particle text-sky-500 dark:text-sky-300"
          />
        ) : (
          <span
            key={p.id}
            style={{ ...style, width: p.size, height: p.size }}
            className="fml-completion-burst-particle rounded-full bg-sky-400/90 dark:bg-sky-200/90"
          />
        );
      })}
    </span>
  );
}
