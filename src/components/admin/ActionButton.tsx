'use client';

import { useActionState } from 'react';
import type { FormState } from '@/app/admin/actions';

type Action = (prev: FormState, fd: FormData) => Promise<FormState>;

/**
 * One server action behind one button. Shows pending state and the result inline.
 * `confirm` asks before irreversible moves (cancel, return).
 */
export function ActionButton({
  action,
  fields,
  label,
  variant = 'secondary',
  confirm,
  disabledReason,
}: {
  action: Action;
  fields: Record<string, string>;
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  confirm?: string;
  disabledReason?: string | null;
}) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form
      action={run}
      className="ad-act"
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button type="submit" className={`ad-btn ad-btn-${variant}`} disabled={pending || Boolean(disabledReason)} aria-busy={pending || undefined}>
        {pending ? 'Saving…' : label}
      </button>
      {disabledReason && <span className="ad-why">{disabledReason}</span>}
      <span role="status" className={state && !state.ok ? 'ad-msg ad-msg-err' : 'ad-msg'}>
        {state ? (state.ok ? state.message : state.error) : ''}
      </span>
    </form>
  );
}
