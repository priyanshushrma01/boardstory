import {
  Cormorant_Garamond,
  Figtree,
  Fraunces,
  Jost,
  Kalam,
  Mukta,
  Pinyon_Script,
  Tiro_Devanagari_Hindi,
} from 'next/font/google';

// UI + display. Preloaded: they're in the first viewport.
export const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  variable: '--font-fraunces',
});

export const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-figtree',
});

// Engraving fonts. No metric-adjusted fallback face: the Devanagari fallback in the
// font-family list must apply per glyph, so the variable holds the family name only.
export const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-cormorant',
  adjustFontFallback: false,
});

export const pinyon = Pinyon_Script({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-pinyon',
  adjustFontFallback: false,
});

export const jost = Jost({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-jost',
  adjustFontFallback: false,
  preload: false,
});

export const tiro = Tiro_Devanagari_Hindi({
  subsets: ['devanagari'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-tiro',
  adjustFontFallback: false,
  preload: false,
});

export const mukta = Mukta({
  subsets: ['devanagari'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-mukta',
  adjustFontFallback: false,
  preload: false,
});

export const kalam = Kalam({
  subsets: ['devanagari'],
  weight: '400',
  display: 'swap',
  variable: '--font-kalam',
  adjustFontFallback: false,
  preload: false,
});

export const fontVars = [fraunces, figtree, cormorant, pinyon, jost, tiro, mukta, kalam]
  .map((f) => f.variable)
  .join(' ');
