'use client';

import { useSyncExternalStore } from 'react';
import { DEFAULT_ENGRAVING, type Engraving, type Side } from './engraving';

/**
 * Engraving Desk state, persisted to sessionStorage so a refresh or back-navigation
 * never loses what the customer typed. Shared by the home page and /checkout.
 */
export interface DeskState extends Engraving {
  side: Side;
  /** Has the customer typed or tapped anything in the Desk? (drives the mobile sticky bar) */
  touched: boolean;
}

const KEY = 'bs:desk:v1';
const DEFAULT: DeskState = { ...DEFAULT_ENGRAVING, side: 'engrave', touched: false };

let state: DeskState = DEFAULT;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    // Keep every field as typed; ignore anything malformed.
    if (parsed && typeof parsed === 'object') state = { ...DEFAULT, ...pick(parsed) };
  } catch {
    /* storage unavailable — fall back to defaults */
  }
}

function pick(p: Record<string, unknown>): Partial<DeskState> {
  const out: Partial<DeskState> = {};
  const str = ['line1', 'line2', 'names', 'date', 'rtitle', 'rbody'] as const;
  for (const k of str) if (typeof p[k] === 'string') out[k] = p[k] as string;
  if (['message', 'wedding', 'recipe', 'none'].includes(p.mode as string)) out.mode = p.mode as DeskState['mode'];
  if (['classic', 'modern', 'elegant'].includes(p.font as string)) out.font = p.font as DeskState['font'];
  if (p.side === 'engrave' || p.side === 'chop') out.side = p.side;
  if (typeof p.touched === 'boolean') out.touched = p.touched;
  return out;
}

function persist() {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export const deskStore = {
  get(): DeskState {
    load();
    return state;
  },
  set(patch: Partial<DeskState>) {
    load();
    state = { ...state, ...patch };
    persist();
    listeners.forEach((l) => l());
  },
  reset() {
    state = { ...DEFAULT };
    persist();
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

const getServer = () => DEFAULT;

export function useDesk(): DeskState {
  return useSyncExternalStore(deskStore.subscribe, deskStore.get, getServer);
}

export function toEngraving(s: DeskState): Engraving {
  const { mode, font, line1, line2, names, date, rtitle, rbody } = s;
  return { mode, font, line1, line2, names, date, rtitle, rbody };
}
