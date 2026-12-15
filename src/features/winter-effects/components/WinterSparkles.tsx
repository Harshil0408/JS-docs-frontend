'use client';

import { DECORATIVE_SPARKLES } from '../config/winter-effects.config';
import { useWinterEffects } from '../hooks/useWinterEffects';

interface WinterSparklesProps {
  /** Number of subtle sparkles to render (default 4, max 6). */
  count?: number;
}

/**
 * Low-count decorative winter sparkles intended only for open decorative
 * containers (hero header, milestone summary). Never placed over body text or code.
 */
export function WinterSparkles({ count = 4 }: WinterSparklesProps) {
  const { mounted, decorativeEnabled, reducedMotion, isPaused } =
    useWinterEffects();

  if (!mounted || !decorativeEnabled || reducedMotion) return null;

  const sparkles = DECORATIVE_SPARKLES.slice(
    0,
    Math.max(1, Math.min(count, DECORATIVE_SPARKLES.length))
  );

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
      data-winter-paused={isPaused ? 'true' : 'false'}
    >
      {sparkles.map((sp) => (
        <span
          key={sp.id}
          className="fml-sparkle-dot"
          style={{
            top: `${sp.topPct}%`,
            left: `${sp.leftPct}%`,
            width: `${sp.sizePx}px`,
            height: `${sp.sizePx}px`,
            animationDuration: `${sp.durationSec}s`,
            animationDelay: `${sp.delaySec}s`,
          }}
        />
      ))}
    </div>
  );
}
