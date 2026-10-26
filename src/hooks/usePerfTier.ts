import { useMemo } from 'react';

export type PerfTier = 'high' | 'low' | 'static';

export interface PerfProfile {
  tier: PerfTier;
  lines: number;
  particles: number;
  dpr: [number, number];
  reduced: boolean;
}

/** Picks a 3D quality level once, from motion preference and device capability. */
export function usePerfTier(): PerfProfile {
  return useMemo(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return { tier: 'static', lines: 60, particles: 300, dpr: [1, 1.5], reduced: true };

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
    const cores = navigator.hardwareConcurrency ?? 8;
    const low = coarse || window.innerWidth < 768 || memory <= 4 || cores <= 4;

    return low
      ? { tier: 'low', lines: 120, particles: 600, dpr: [1, 1.5], reduced: false }
      : { tier: 'high', lines: 240, particles: 1200, dpr: [1, 2], reduced: false };
  }, []);
}
