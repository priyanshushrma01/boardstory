'use client';

import { track } from '@/lib/analytics';
import { deskStore, type DeskState } from '@/lib/engraving-store';

/** Any edit, chip or idea: apply it, flip to the engraving side, mark the Desk as touched. */
export function editDesk(patch: Partial<DeskState>) {
  const before = deskStore.get();
  deskStore.set({ ...patch, side: 'engrave', touched: true });
  if (!before.touched) {
    const s = deskStore.get();
    track('personalization_started', { mode: s.mode, font: s.font });
  }
}

/** Called when the customer heads to checkout from any Order button. */
export function markPersonalizationCompleted() {
  const s = deskStore.get();
  if (s.touched) track('personalization_completed', { mode: s.mode, font: s.font });
}
