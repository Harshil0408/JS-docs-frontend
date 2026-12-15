'use client';

import { useWinterEffects } from '../hooks/useWinterEffects';
import { Snowfall } from './Snowfall';

/**
 * Global route-aware Winter Effects mount rendered once inside AppProviders.
 * Automatically disables on `/playground`, minimizes on lesson pages,
 * pauses when the tab is hidden, and respects Settings + prefers-reduced-motion.
 */
export function WinterEffects() {
  const { enabled, mode, isMobile, isPaused } = useWinterEffects();

  if (!enabled) return null;

  return <Snowfall mode={mode} isMobile={isMobile} isPaused={isPaused} />;
}
