import { useSyncExternalStore } from 'react';

export type SwarmPhase = 'boot' | 'building' | 'complete' | 'off';

export interface SwarmState {
  phase: SwarmPhase;
  total: number;
  built: number;
  agents: number;
  paused: boolean;
  speed: 1 | 2 | 4;
  tour: boolean;
  cursors: boolean;
}

let state: SwarmState = {
  phase: 'boot',
  total: 0,
  built: 0,
  agents: 0,
  paused: false,
  speed: 1,
  tour: false,
  cursors: true,
};

const listeners = new Set<() => void>();

/** Tiny external store: the engine writes, the HUD reads. No React re-render per frame. */
export const swarmStore = {
  get: () => state,
  set(patch: Partial<SwarmState>) {
    let changed = false;
    for (const k in patch) {
      const key = k as keyof SwarmState;
      if (state[key] !== patch[key]) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export function useSwarm() {
  return useSyncExternalStore(swarmStore.subscribe, swarmStore.get, swarmStore.get);
}
