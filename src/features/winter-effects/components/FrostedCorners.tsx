'use client';

import { useWinterEffects } from '../hooks/useWinterEffects';

/**
 * Subtle CSS-gradient frosted corner accents for Hero, Auth cards, and selected empty states.
 * Zero backdrop-filter cost; fades naturally into the existing light/dark surface.
 */
export function FrostedCorners() {
  const { decorativeEnabled } = useWinterEffects();

  if (!decorativeEnabled) return null;

  return <div className="fml-frost-corners" aria-hidden="true" />;
}
