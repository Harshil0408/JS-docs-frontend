export type WinterMode = 'gentle' | 'subtle' | 'minimal' | 'off';

export interface SnowParticleSpec {
  id: string;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  opacity: number;
  icy: boolean;
  sparkle: boolean;
}

export interface SparkleSpec {
  id: string;
  topPct: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  icy: boolean;
}

/**
 * Deterministic snow particle distribution (28 desktop / up to 14 mobile).
 * Precomputed to guarantee zero hydration mismatch and zero runtime RNG churn.
 */
export const DESKTOP_SNOW_PARTICLES: readonly SnowParticleSpec[] = [
  { id: 'sn-01', leftPct: 3, sizePx: 3.0, durationSec: 13.5, delaySec: -2.1, driftPx: 22, opacity: 0.55, icy: false, sparkle: false },
  { id: 'sn-02', leftPct: 7, sizePx: 4.5, durationSec: 17.0, delaySec: -9.4, driftPx: -26, opacity: 0.42, icy: true, sparkle: false },
  { id: 'sn-03', leftPct: 11, sizePx: 2.5, durationSec: 11.8, delaySec: -5.2, driftPx: 18, opacity: 0.62, icy: false, sparkle: true },
  { id: 'sn-04', leftPct: 15, sizePx: 3.5, durationSec: 15.2, delaySec: -12.7, driftPx: -20, opacity: 0.48, icy: false, sparkle: false },
  { id: 'sn-05', leftPct: 19, sizePx: 5.0, durationSec: 19.6, delaySec: -3.8, driftPx: 28, opacity: 0.36, icy: true, sparkle: false },
  { id: 'sn-06', leftPct: 23, sizePx: 2.8, durationSec: 12.6, delaySec: -10.5, driftPx: -16, opacity: 0.58, icy: false, sparkle: false },
  { id: 'sn-07', leftPct: 27, sizePx: 4.0, durationSec: 16.4, delaySec: -6.9, driftPx: 24, opacity: 0.46, icy: false, sparkle: true },
  { id: 'sn-08', leftPct: 31, sizePx: 3.2, durationSec: 14.1, delaySec: -14.2, driftPx: -22, opacity: 0.52, icy: true, sparkle: false },
  { id: 'sn-09', leftPct: 35, sizePx: 2.6, durationSec: 11.4, delaySec: -1.6, driftPx: 15, opacity: 0.60, icy: false, sparkle: false },
  { id: 'sn-10', leftPct: 39, sizePx: 4.6, durationSec: 18.2, delaySec: -8.3, driftPx: -28, opacity: 0.38, icy: false, sparkle: false },
  { id: 'sn-11', leftPct: 43, sizePx: 3.4, durationSec: 14.8, delaySec: -13.1, driftPx: 20, opacity: 0.50, icy: true, sparkle: true },
  { id: 'sn-12', leftPct: 47, sizePx: 2.5, durationSec: 12.2, delaySec: -4.4, driftPx: -14, opacity: 0.56, icy: false, sparkle: false },
  { id: 'sn-13', leftPct: 51, sizePx: 4.2, durationSec: 16.9, delaySec: -11.0, driftPx: 25, opacity: 0.44, icy: false, sparkle: false },
  { id: 'sn-14', leftPct: 55, sizePx: 3.0, durationSec: 13.7, delaySec: -7.5, driftPx: -19, opacity: 0.54, icy: true, sparkle: false },
  { id: 'sn-15', leftPct: 59, sizePx: 5.2, durationSec: 20.4, delaySec: -15.8, driftPx: 30, opacity: 0.34, icy: false, sparkle: false },
  { id: 'sn-16', leftPct: 63, sizePx: 2.8, durationSec: 12.0, delaySec: -2.9, driftPx: -17, opacity: 0.62, icy: false, sparkle: true },
  { id: 'sn-17', leftPct: 67, sizePx: 3.8, durationSec: 15.6, delaySec: -9.8, driftPx: 21, opacity: 0.48, icy: true, sparkle: false },
  { id: 'sn-18', leftPct: 71, sizePx: 3.0, durationSec: 13.3, delaySec: -6.1, driftPx: -23, opacity: 0.55, icy: false, sparkle: false },
  { id: 'sn-19', leftPct: 75, sizePx: 4.4, durationSec: 17.5, delaySec: -14.6, driftPx: 26, opacity: 0.40, icy: false, sparkle: false },
  { id: 'sn-20', leftPct: 79, sizePx: 2.6, durationSec: 11.9, delaySec: -3.4, driftPx: -15, opacity: 0.58, icy: true, sparkle: true },
  { id: 'sn-21', leftPct: 83, sizePx: 3.6, durationSec: 14.9, delaySec: -11.7, driftPx: 19, opacity: 0.49, icy: false, sparkle: false },
  { id: 'sn-22', leftPct: 87, sizePx: 4.8, durationSec: 19.0, delaySec: -7.2, driftPx: -27, opacity: 0.36, icy: false, sparkle: false },
  { id: 'sn-23', leftPct: 91, sizePx: 2.9, durationSec: 12.8, delaySec: -1.9, driftPx: 16, opacity: 0.57, icy: true, sparkle: false },
  { id: 'sn-24', leftPct: 95, sizePx: 3.5, durationSec: 15.4, delaySec: -10.3, driftPx: -21, opacity: 0.47, icy: false, sparkle: true },
  { id: 'sn-25', leftPct: 13, sizePx: 3.1, durationSec: 16.0, delaySec: -16.4, driftPx: 23, opacity: 0.45, icy: false, sparkle: false },
  { id: 'sn-26', leftPct: 41, sizePx: 3.7, durationSec: 17.8, delaySec: -5.7, driftPx: -24, opacity: 0.42, icy: true, sparkle: false },
  { id: 'sn-27', leftPct: 69, sizePx: 2.7, durationSec: 13.1, delaySec: -13.9, driftPx: 17, opacity: 0.56, icy: false, sparkle: false },
  { id: 'sn-28', leftPct: 89, sizePx: 4.1, durationSec: 18.5, delaySec: -8.8, driftPx: -22, opacity: 0.41, icy: false, sparkle: false },
] as const;

export const DECORATIVE_SPARKLES: readonly SparkleSpec[] = [
  { id: 'sp-1', topPct: 14, leftPct: 8, sizePx: 7, durationSec: 5.4, delaySec: -0.8, icy: true },
  { id: 'sp-2', topPct: 22, leftPct: 88, sizePx: 6, durationSec: 6.2, delaySec: -2.4, icy: false },
  { id: 'sp-3', topPct: 74, leftPct: 12, sizePx: 5, durationSec: 7.0, delaySec: -4.1, icy: false },
  { id: 'sp-4', topPct: 68, leftPct: 92, sizePx: 7, durationSec: 5.8, delaySec: -1.6, icy: true },
  { id: 'sp-5', topPct: 10, leftPct: 52, sizePx: 5, durationSec: 6.8, delaySec: -3.2, icy: true },
  { id: 'sp-6', topPct: 82, leftPct: 78, sizePx: 6, durationSec: 6.0, delaySec: -5.0, icy: false },
] as const;

export const WINTER_MODE_CONFIG: Record<
  WinterMode,
  { desktopCount: number; mobileCount: number; opacityScale: number }
> = {
  gentle: { desktopCount: 28, mobileCount: 14, opacityScale: 1 },
  subtle: { desktopCount: 20, mobileCount: 11, opacityScale: 0.72 },
  minimal: { desktopCount: 12, mobileCount: 8, opacityScale: 0.48 },
  off: { desktopCount: 0, mobileCount: 0, opacityScale: 0 },
};

/**
 * Maps each route to its intended winter effect intensity so learning,
 * coding, and reading screens remain calm and distraction-free.
 */
export function getWinterModeForPath(pathname: string | null): WinterMode {
  if (!pathname) return 'gentle';

  if (
    pathname === '/' ||
    pathname === '/playground' ||
    pathname.startsWith('/playground/') ||
    pathname === '/bug-lab' ||
    pathname.startsWith('/bug-lab/')
  ) {
    return 'off';
  }

  if (pathname === '/revision' || pathname.startsWith('/revision/')) {
    return 'minimal';
  }

  // Individual lesson pages (/javascript/<slug>) get lowest-intensity snowfall
  if (pathname.startsWith('/javascript/')) {
    const rest = pathname.slice('/javascript/'.length);
    const isHubSubroute =
      rest.startsWith('stage/') ||
      rest.startsWith('group/') ||
      rest.startsWith('week/');
    return isHubSubroute ? 'subtle' : 'minimal';
  }

  if (
    pathname === '/javascript' ||
    pathname.startsWith('/projects') ||
    pathname.startsWith('/practice') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/privacy') ||
    pathname.startsWith('/daily') ||
    pathname.startsWith('/feed') ||
    pathname.startsWith('/milestones')
  ) {
    return 'subtle';
  }

  // Homepage, dashboard, auth pages, marketing pages
  return 'gentle';
}

export function getActiveSnowParticles(
  mode: WinterMode,
  isMobile: boolean
): readonly SnowParticleSpec[] {
  const cfg = WINTER_MODE_CONFIG[mode];
  const count = isMobile ? cfg.mobileCount : cfg.desktopCount;
  if (count <= 0) return [];
  return DESKTOP_SNOW_PARTICLES.slice(0, count);
}
