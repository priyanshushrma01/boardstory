import Link from 'next/link';
import type { ReactNode } from 'react';
import { Footer } from '@/components/home/Sections';

export function LegalShell({ children }: { children: ReactNode }) {
  return (
    <div className="page">
      <header className="legal-head">
        <div className="wrap">
          <Link href="/" className="wordmark">
            boardstory.
          </Link>
          <Link href="/" className="back">
            ← Back to the board
          </Link>
        </div>
      </header>
      {children}
      <Footer />
    </div>
  );
}
