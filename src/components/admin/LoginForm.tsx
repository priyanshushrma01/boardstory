'use client';

import { useActionState } from 'react';
import { signInAction } from '@/app/admin/actions';

export function LoginForm() {
  const [state, run, pending] = useActionState(signInAction, null);
  return (
    <form action={run} className="ad-login-form">
      <label className="ad-label" htmlFor="ad-user">
        Username
      </label>
      <input id="ad-user" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
      <label className="ad-label" htmlFor="ad-pass">
        Password
      </label>
      <input id="ad-pass" name="password" type="password" autoComplete="current-password" required />
      <button type="submit" className="ad-btn ad-btn-primary" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
      <p role="alert" className="ad-msg ad-msg-err">
        {state && !state.ok ? state.error : ''}
      </p>
    </form>
  );
}
