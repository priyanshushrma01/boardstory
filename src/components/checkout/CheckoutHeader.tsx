import Link from 'next/link';

export function CheckoutHeader({ back }: { back?: boolean }) {
  return (
    <header className="ck-head">
      <div className="ck-head-inner">
        <Link href="/" className="ck-logo">
          boardstory.
        </Link>
        {back && (
          <Link href="/#studio" className="ck-back">
            ← Back to your board
          </Link>
        )}
      </div>
    </header>
  );
}
