'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { PolicyBody } from './PolicyContent';

const Ctx = createContext<{ open: (trigger?: HTMLElement | null) => void }>({ open: () => {} });

export function usePolicy() {
  return useContext(Ctx);
}

export function PolicyProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);

  const open = useCallback((el?: HTMLElement | null) => {
    trigger.current = el ?? (document.activeElement as HTMLElement | null);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    const el = trigger.current;
    if (el) requestAnimationFrame(() => el.focus());
  }, []);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {isOpen && <PolicyOverlay onClose={close} />}
    </Ctx.Provider>
  );
}

function PolicyOverlay({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Lock body scroll (keep the scrollbar gutter so the page doesn't jump).
    const { body, documentElement } = document;
    const prevOverflow = body.style.overflow;
    const prevPad = body.style.paddingRight;
    const gap = window.innerWidth - documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (gap > 0) body.style.paddingRight = gap + 'px';
    closeBtn.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panel.current) return;
      const els = Array.from(
        panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      );
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!panel.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPad;
    };
  }, [onClose]);

  return (
    <div className="pol-overlay">
      <div className="pol-backdrop" aria-hidden="true" onClick={onClose} />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="bp-h" className="pol-panel">
        <div className="pol-bar">
          <span className="pol-logo">boardstory.</span>
          <button ref={closeBtn} type="button" className="pol-close" onClick={onClose}>
            Close ✕
          </button>
        </div>
        <PolicyBody titleId="bp-h" />
      </div>
    </div>
  );
}

/** A link-styled button that opens the Shipping & returns overlay. */
export function PolicyLink({ className, children }: { className?: string; children: ReactNode }) {
  const { open } = usePolicy();
  return (
    <button type="button" className={className} onClick={(e) => open(e.currentTarget)}>
      {children}
    </button>
  );
}
