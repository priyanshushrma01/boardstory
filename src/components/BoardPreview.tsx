'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import engraveTop from '@/assets/engrave-top.jpg';
import chopTop from '@/assets/chop-top.jpg';
import type { Font, Mode, Side } from '@/lib/engraving';

/**
 * Live engraving preview on the top-down board photo (HANDOFF §6).
 *
 * Photos are cover-fitted around the board centre in pure CSS (container query units),
 * so they are correct before hydration. The text layer is a fixed 350×250 box mapped
 * onto the board face with a matrix3d homography computed from the measured size.
 */

// Source photo 758 × 396; board centre ≈ (400, 182). Re-measure if the photo changes.
const IW = 758;
const IH = 396;
const CX = 400;
const CY = 182;
/** Top face of the engraving side, photo px: TL, TR, BR, BL. */
const FACE: [number, number][] = [
  [153, 36],
  [637, 36],
  [672, 318],
  [129, 319],
];

const SERIF = 'var(--font-cormorant), var(--font-tiro), serif';
const SANS = 'var(--font-jost), var(--font-mukta), sans-serif';
const SCRIPT = 'var(--font-pinyon), var(--font-kalam), cursive';

interface FontSpec {
  ff: string; fw: number; tt: 'none' | 'uppercase'; ls: string; cw: number; max: number;
  small: string; smallStyle: 'italic' | 'normal'; smallTt: 'none' | 'uppercase'; smallLs: string; body: string;
}
const FONT_SPECS: Record<Font, FontSpec> = {
  classic: { ff: SERIF, fw: 600, tt: 'none', ls: '0.01em', cw: 0.5, max: 52, small: SERIF, smallStyle: 'italic', smallTt: 'none', smallLs: '0.05em', body: SERIF },
  modern: { ff: SANS, fw: 500, tt: 'uppercase', ls: '0.2em', cw: 0.92, max: 30, small: SANS, smallStyle: 'normal', smallTt: 'uppercase', smallLs: '0.28em', body: SANS },
  elegant: { ff: SCRIPT, fw: 400, tt: 'none', ls: '0', cw: 0.46, max: 62, small: SERIF, smallStyle: 'italic', smallTt: 'none', smallLs: '0.06em', body: SERIF },
};

/** Ported as-is from BoardPreview.dc.html. */
function homography(w: number, h: number, P: [number, number][]): string {
  const [x0, y0] = P[0], [x1, y1] = P[1], [x2, y2] = P[2], [x3, y3] = P[3];
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
  return 'matrix3d(' + m.map((v) => +v.toFixed(8)).join(',') + ')';
}

/** Board-face matrix for a container of W × H (same cover maths as the CSS). */
export function faceMatrix(W: number, H: number): string {
  const s = Math.max(W / IW, H / IH);
  const dw = IW * s, dh = IH * s;
  const L = Math.min(0, Math.max(W - dw, W / 2 - CX * s));
  const T = Math.min(0, Math.max(H - dh, H / 2 - CY * s));
  const P = FACE.map(([x, y]) => [L + x * s, T + y * s] as [number, number]);
  return homography(350, 250, P);
}

export interface BoardPreviewProps {
  side?: Side;
  mode: Mode;
  font: Font;
  line1?: string;
  line2?: string;
  names?: string;
  date?: string;
  rtitle?: string;
  rbody?: string;
  /** container aspect ratio (desktop) */
  ratio: number;
  /** container aspect ratio below the mobile breakpoint */
  mobileRatio?: number;
  /** `sizes` for the responsive photo */
  sizes?: string;
  preload?: boolean;
  className?: string;
}

export function BoardPreview(p: BoardPreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      setBox((b) => (b && Math.abs(b.w - w) < 0.5 && Math.abs(b.h - h) < 0.5 ? b : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const side = p.side ?? 'engrave';
  const engrave = side !== 'chop';
  const f = FONT_SPECS[p.font] ?? FONT_SPECS.classic;
  const len = (t: string) => Math.max(1, Array.from(t || '').length);
  const fit = (t: string, avail: number, max: number) => Math.round(Math.max(13, Math.min(max, avail / (len(t) * f.cw))));

  const line1 = p.line1 ?? '';
  const line2 = p.line2 ?? '';
  const names = p.names ?? '';
  const date = p.date ?? '';
  const rtitle = p.rtitle ?? '';
  const lines = String(p.rbody ?? '')
    .split('\n')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 7)
    .map((t, i) => {
      const cps = Array.from(t);
      return { n: i + 1 + '.', t: cps.length > 40 ? cps.slice(0, 39).join('') + '…' : t };
    });

  const s1 = fit(line1, 270, f.max);
  const s2 = p.font === 'modern' ? 9 : 15;
  const sNames = fit(names, 270, f.max);
  const sDate = p.font === 'modern' ? 8.5 : 10.5;
  const sTitle = Math.min(fit(rtitle, 250, f.max), p.font === 'modern' ? 15 : p.font === 'elegant' ? 32 : 26);
  const sBody = p.font === 'modern' ? 8 : 10;

  const textOn = engrave && p.mode !== 'none' && box !== null;

  const main: CSSProperties = {
    fontFamily: f.ff, fontWeight: f.fw, textTransform: f.tt, letterSpacing: f.ls,
    lineHeight: 1.1, whiteSpace: 'nowrap',
    textShadow: '0 0.5px 0 rgba(255,214,170,.38), 0 -0.3px 0.3px rgba(0,0,0,.3)',
  };
  const small: CSSProperties = {
    fontFamily: f.small, fontStyle: f.smallStyle, textTransform: f.smallTt, letterSpacing: f.smallLs,
    whiteSpace: 'nowrap', textShadow: '0 0.5px 0 rgba(255,214,170,.38)',
  };

  const style = {
    '--bp-r': p.ratio,
    '--bp-rm': p.mobileRatio ?? p.ratio,
  } as CSSProperties;

  const sizes = p.sizes ?? '(max-width: 759px) 140vw, 80vw';

  return (
    <div ref={ref} className={'bp ' + (p.className ?? '')} style={style}>
      <Image
        src={engraveTop}
        alt={engrave ? 'The Heritage Board from above, engraving side, on a kitchen counter' : ''}
        aria-hidden={!engrave || undefined}
        className={'bp-img' + (engrave ? ' is-on' : '')}
        sizes={sizes}
        preload={p.preload}
        loading={p.preload ? 'eager' : undefined}
      />
      <Image
        src={chopTop}
        alt={engrave ? '' : 'The Heritage Board from above, chopping side with juice groove'}
        aria-hidden={engrave || undefined}
        className={'bp-img' + (engrave ? '' : ' is-on')}
        sizes={sizes}
      />
      <div
        aria-hidden="true"
        className="bp-text"
        style={{ transform: box ? faceMatrix(box.w, box.h) : undefined, opacity: textOn ? 0.82 : 0 }}
      >
        {p.mode === 'message' && (
          <>
            <div style={{ ...main, fontSize: s1 }}>{line1}</div>
            {line2.trim() && <div style={{ ...small, marginTop: 9, fontSize: s2 }}>{line2}</div>}
          </>
        )}
        {p.mode === 'wedding' && (
          <>
            <div style={{ ...main, fontSize: sNames }}>{names}</div>
            <div className="bp-divider">
              <span className="bp-rule" />
              <span className="bp-diamond" />
              <span className="bp-rule" />
            </div>
            <div style={{ fontFamily: f.small, textTransform: 'uppercase', letterSpacing: '0.3em', fontSize: sDate, whiteSpace: 'nowrap' }}>
              {date}
            </div>
          </>
        )}
        {p.mode === 'recipe' && (
          <>
            <div style={{ ...main, textShadow: small.textShadow, fontSize: sTitle, lineHeight: 1.12 }}>{rtitle}</div>
            <div className="bp-recipe-rule" />
            <div className="bp-steps">
              {lines.map((ln) => (
                <div key={ln.n} style={{ fontFamily: f.body, fontSize: sBody }}>
                  <span style={{ opacity: 0.7 }}>{ln.n}</span>
                  <span>{ln.t}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
