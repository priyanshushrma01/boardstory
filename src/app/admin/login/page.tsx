import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { LoginForm } from '@/components/admin/LoginForm';
import { adminConfig, currentStaff } from '@/server/admin/session';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <section className="ad-login">
      <h1 className="ad-h1">Staff sign-in</h1>
      <Suspense fallback={<div className="ad-login-form" aria-busy="true" />}>
        <LoginBody />
      </Suspense>
    </section>
  );
}

async function LoginBody() {
  if (await currentStaff()) redirect('/admin');
  const cfg = adminConfig();
  if (!cfg.ok) {
    return (
      <p className="ad-empty">
        Admin sign-in isn’t configured on this server. {cfg.reason} See README, “Admin dashboard”.
      </p>
    );
  }
  return <LoginForm />;
}
