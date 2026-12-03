import type { ReactNode } from 'react';

/** Responsive copy: desktop and mobile wording from the approved design, switched in CSS. */
export function R({ d, m }: { d: ReactNode; m: ReactNode }) {
  return (
    <>
      <span className="only-d">{d}</span>
      <span className="only-m">{m}</span>
    </>
  );
}
