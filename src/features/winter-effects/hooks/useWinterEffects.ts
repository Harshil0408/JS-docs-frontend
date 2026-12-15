'use client';

import { useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { useLearningStore } from '@/stores/useLearningStore';
import {
  getWinterModeForPath,
  type WinterMode,
} from '../config/winter-effects.config';
import { useReducedMotion } from './useReducedMotion';

const MOBILE_QUERY = '(max-width: 767px)';

function subscribeMobile(callback: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getMobileSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia(MOBILE_QUERY).matches;
}

function subscribeVisibility(callback: () => void): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }
  document.addEventListener('visibilitychange', callback);
  return () => document.removeEventListener('visibilitychange', callback);
}

function getHiddenSnapshot(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  return document.visibilityState === 'hidden';
}

function subscribeClientMount(): () => void {
  return () => {};
}

function getClientMounted(): boolean {
  return true;
}

function getServerMounted(): boolean {
  return false;
}

export interface WinterEffectsState {
  mounted: boolean;
  enabled: boolean;
  decorativeEnabled: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  isPaused: boolean;
  mode: WinterMode;
}

/**
 * Centralized hook controlling winter animations and decorative accents:
 * - Respects user Settings toggle (`preferences.winterEffects`)
 * - Respects OS `prefers-reduced-motion: reduce`
 * - Pauses continuous motion when the browser tab is hidden
 * - Adjusts intensity automatically per route and viewport width
 */
export function useWinterEffects(overrideMode?: WinterMode): WinterEffectsState {
  const pathname = usePathname();
  const winterPref = useLearningStore((s) => s.preferences.winterEffects);
  const reducedMotion = useReducedMotion();
  const isMobile = useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    () => false
  );
  const isPaused = useSyncExternalStore(
    subscribeVisibility,
    getHiddenSnapshot,
    () => false
  );
  const mounted = useSyncExternalStore(
    subscribeClientMount,
    getClientMounted,
    getServerMounted
  );

  const userEnabled = winterPref !== false;
  const mode = overrideMode ?? getWinterModeForPath(pathname);

  return {
    mounted,
    enabled: mounted && userEnabled && !reducedMotion && mode !== 'off',
    decorativeEnabled: userEnabled,
    reducedMotion,
    isMobile,
    isPaused,
    mode,
  };
}
