import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { currentStaff } from '@/server/admin/session';
import { signOutAction } from './actions';
import './admin.css';

export const metadata: Metadata = {
  title: { default: 'Orders · Boardstory admin', template: '%s · Boardstory admin' },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div className="ad">
      <header className="ad-top">
        <Link href="/admin" className="ad-brand">
          Boardstory <span>Orders</span>
        </Link>
        <Suspense fallback={null}>
          <StaffMenu />
        </Suspense>
      </header>
      <main className="ad-main">{children}</main>
    </div>
  );
}

async function StaffMenu() {
  const staff = await currentStaff();
  if (!staff) return null;
  return (
    <form action={signOutAction} className="ad-staff">
      <span>{staff}</span>
      <button type="submit" className="ad-link-btn">
        Sign out
      </button>
    </form>
  );
}
