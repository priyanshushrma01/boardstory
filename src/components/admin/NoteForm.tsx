'use client';

import { useActionState } from 'react';
import { saveNoteAction } from '@/app/admin/actions';
import { NOTE_MAX } from '@/server/admin/workflow';

export function NoteForm({ orderRef, note }: { orderRef: string; note: string }) {
  const [state, run, pending] = useActionState(saveNoteAction, null);
  return (
    <form action={run} className="ad-note">
      <input type="hidden" name="ref" value={orderRef} />
      <label htmlFor="ad-note" className="ad-label">
        Internal note <span className="ad-hint">(staff only; never shown to the customer)</span>
      </label>
      <textarea id="ad-note" name="note" rows={4} maxLength={NOTE_MAX} defaultValue={note} />
      <div className="ad-act">
        <button type="submit" className="ad-btn ad-btn-secondary" disabled={pending}>
          {pending ? 'Saving…' : 'Save note'}
        </button>
        <span role="status" className={state && !state.ok ? 'ad-msg ad-msg-err' : 'ad-msg'}>
          {state ? (state.ok ? state.message : state.error) : ''}
        </span>
      </div>
    </form>
  );
}
