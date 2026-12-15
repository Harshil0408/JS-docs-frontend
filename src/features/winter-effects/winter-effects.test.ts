import { describe, expect, it } from 'vitest';
import {
  DESKTOP_SNOW_PARTICLES,
  WINTER_MODE_CONFIG,
  getActiveSnowParticles,
  getWinterModeForPath,
} from './config/winter-effects.config';

describe('Winter Effects Configuration & Route Intensity', () => {
  it('disables continuous snowfall on landing page and /playground routes', () => {
    expect(getWinterModeForPath('/')).toBe('off');
    expect(getWinterModeForPath('/playground')).toBe('off');
    expect(getWinterModeForPath('/playground/embed')).toBe('off');
    expect(getActiveSnowParticles('off', false)).toHaveLength(0);
    expect(getActiveSnowParticles('off', true)).toHaveLength(0);
  });

  it('uses minimal intensity on individual lesson pages and /revision', () => {
    expect(getWinterModeForPath('/javascript/closures')).toBe('minimal');
    expect(getWinterModeForPath('/javascript/for-loop')).toBe('minimal');
    expect(getWinterModeForPath('/revision')).toBe('minimal');
  });

  it('uses subtle intensity on hub, projects, practice, and settings routes', () => {
    expect(getWinterModeForPath('/javascript')).toBe('subtle');
    expect(getWinterModeForPath('/javascript/stage/1')).toBe('subtle');
    expect(getWinterModeForPath('/javascript/group/variables')).toBe('subtle');
    expect(getWinterModeForPath('/projects')).toBe('subtle');
    expect(getWinterModeForPath('/settings')).toBe('subtle');
  });

  it('uses gentle intensity on dashboard and auth pages', () => {
    expect(getWinterModeForPath('/dashboard')).toBe('gentle');
    expect(getWinterModeForPath('/login')).toBe('gentle');
    expect(getWinterModeForPath('/register')).toBe('gentle');
    expect(getWinterModeForPath('/forgot-password')).toBe('gentle');
  });

  it('keeps particle budgets strictly within lightweight desktop (20-35) and mobile (10-18) targets', () => {
    const gentleDesktop = getActiveSnowParticles('gentle', false);
    const gentleMobile = getActiveSnowParticles('gentle', true);
    const subtleDesktop = getActiveSnowParticles('subtle', false);
    const minimalDesktop = getActiveSnowParticles('minimal', false);

    expect(DESKTOP_SNOW_PARTICLES.length).toBeGreaterThanOrEqual(20);
    expect(DESKTOP_SNOW_PARTICLES.length).toBeLessThanOrEqual(35);

    expect(gentleDesktop.length).toBeGreaterThanOrEqual(20);
    expect(gentleDesktop.length).toBeLessThanOrEqual(35);

    expect(gentleMobile.length).toBeGreaterThanOrEqual(10);
    expect(gentleMobile.length).toBeLessThanOrEqual(18);

    expect(subtleDesktop.length).toBeLessThan(gentleDesktop.length);
    expect(minimalDesktop.length).toBeLessThan(subtleDesktop.length);

    expect(WINTER_MODE_CONFIG.minimal.opacityScale).toBeLessThan(
      WINTER_MODE_CONFIG.subtle.opacityScale
    );
    expect(WINTER_MODE_CONFIG.subtle.opacityScale).toBeLessThan(
      WINTER_MODE_CONFIG.gentle.opacityScale
    );
  });

  it('uses deterministic, non-overlapping particle IDs and valid ranges', () => {
    const ids = new Set(DESKTOP_SNOW_PARTICLES.map((p) => p.id));
    expect(ids.size).toBe(DESKTOP_SNOW_PARTICLES.length);

    for (const p of DESKTOP_SNOW_PARTICLES) {
      expect(p.leftPct).toBeGreaterThan(0);
      expect(p.leftPct).toBeLessThan(100);
      expect(p.sizePx).toBeGreaterThanOrEqual(2);
      expect(p.sizePx).toBeLessThanOrEqual(6);
      expect(p.durationSec).toBeGreaterThanOrEqual(10);
      expect(p.delaySec).toBeLessThanOrEqual(0);
      expect(p.opacity).toBeGreaterThan(0);
      expect(p.opacity).toBeLessThanOrEqual(0.8);
    }
  });
});
