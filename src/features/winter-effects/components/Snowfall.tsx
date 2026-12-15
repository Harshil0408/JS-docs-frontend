'use client';

import type { CSSProperties } from 'react';
import {
  getActiveSnowParticles,
  WINTER_MODE_CONFIG,
  type WinterMode,
} from '../config/winter-effects.config';

interface SnowfallProps {
  mode: WinterMode;
  isMobile: boolean;
  isPaused: boolean;
}

type SnowParticleStyle = CSSProperties & {
  '--fml-drift': string;
  '--fml-opacity': number;
};

/**
 * Pure-CSS GPU-composited snowfall overlay.
 * Zero per-frame JS work, zero React state updates during animation,
 * pointer-events: none, aria-hidden: true.
 */
export function Snowfall({ mode, isMobile, isPaused }: SnowfallProps) {
  const particles = getActiveSnowParticles(mode, isMobile);
  if (particles.length === 0) return null;

  const opacityScale = WINTER_MODE_CONFIG[mode].opacityScale;

  return (
    <div
      className="fml-snowfall-layer"
      aria-hidden="true"
      data-winter-snowfall={mode}
      data-winter-paused={isPaused ? 'true' : 'false'}
    >
      {particles.map((particle) => {
        const style: SnowParticleStyle = {
          left: `${particle.leftPct}%`,
          width: `${particle.sizePx}px`,
          height: `${particle.sizePx}px`,
          animationDuration: `${particle.durationSec}s`,
          animationDelay: `${particle.delaySec}s`,
          '--fml-drift': `${particle.driftPx}px`,
          '--fml-opacity': Number((particle.opacity * opacityScale).toFixed(2)),
        };

        return (
          <span
            key={particle.id}
            className={[
              'fml-snow-particle',
              particle.icy ? 'fml-snow-particle--icy' : '',
              particle.sparkle ? 'fml-snow-particle--sparkle' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={style}
          />
        );
      })}
    </div>
  );
}
