import { cpClamp, cpLen } from './format';

export type Mode = 'message' | 'wedding' | 'recipe' | 'none';
export type Font = 'classic' | 'modern' | 'elegant';
export type Side = 'engrave' | 'chop';

export const MODES: Mode[] = ['message', 'wedding', 'recipe', 'none'];
export const FONTS: Font[] = ['classic', 'modern', 'elegant'];

export interface Engraving {
  mode: Mode;
  font: Font;
  line1: string;
  line2: string;
  names: string;
  date: string;
  rtitle: string;
  rbody: string;
}

export const HINDI =
  '१ कप राजमा रात भर भिगोएँ\nनमक डालकर ६ सीटी तक पकाएँ\nप्याज़, अदरक, लहसुन भूनें\nटमाटर, हल्दी, मिर्च, धनिया डालें\n२० मिनट धीमी आँच पर पकाएँ\nऊपर से घी, और ढेर सारा प्यार';
export const CHAI =
  '1 cup water, half cup milk\nCrushed adrak and 2 elaichi\n1½ tsp chai patti, boil twice\nSugar to taste — she never measured\nStrain. Sip slowly.';

export const DEFAULT_ENGRAVING: Engraving = {
  mode: 'wedding',
  font: 'elegant',
  line1: 'The Iyers',
  line2: 'Our first home · 2026',
  names: 'Meera & Aarav',
  date: '14 · 02 · 2026',
  rtitle: 'नानी की राजमा',
  rbody: HINDI,
};

/** Max lengths in Unicode code points (HANDOFF §5.3). */
export const LIMITS = {
  line1: 22,
  line2: 30,
  names: 24,
  date: 20,
  rtitle: 24,
  recipeLines: 7,
  recipeLineChars: 40,
} as const;

export const FONT_LABEL: Record<Font, string> = { classic: 'Classic', modern: 'Modern', elegant: 'Elegant' };
export const MODE_LABEL: Record<Mode, string> = {
  message: 'Name or message',
  wedding: 'Wedding',
  recipe: 'Family recipe',
  none: 'No engraving',
};

/** Keep the recipe textarea within 7 lines × 40 code points. */
export function clampRecipe(v: string): string {
  return v
    .split('\n')
    .slice(0, LIMITS.recipeLines)
    .map((l) => cpClamp(l, LIMITS.recipeLineChars))
    .join('\n');
}

export function recipeLineCount(v: string): number {
  return String(v || '').split('\n').filter((t) => t.trim()).length;
}

export function clampField(k: keyof typeof LIMITS, v: string): string {
  if (k === 'recipeLines' || k === 'recipeLineChars') return v;
  return cpClamp(v, LIMITS[k]);
}

/** The line shown on the lettering tiles. */
export function mainLine(e: Engraving): string {
  return e.mode === 'message' ? e.line1 : e.mode === 'wedding' ? e.names : e.mode === 'recipe' ? e.rtitle : '';
}

/** Summary lines for checkout (verbatim logic from Checkout.dc.html). */
export function engravingLines(o: Engraving): string[] {
  const lines =
    o.mode === 'wedding'
      ? [o.names, o.date]
      : o.mode === 'message'
        ? [o.line1, o.line2]
        : o.mode === 'recipe'
          ? [o.rtitle, recipeLineCount(o.rbody) + ' recipe lines']
          : ['No engraving — the board arrives unmarked'];
  return lines.filter((t) => t && String(t).trim());
}

export function engravingShort(o: Engraving): string {
  return o.mode === 'none' ? 'No engraving' : engravingLines(o).join(' · ');
}

const isStr = (v: unknown): v is string => typeof v === 'string';

/**
 * Validate + normalise an engraving (server and client share this).
 * Returns the cleaned engraving, or an error message.
 */
export function validateEngraving(raw: unknown): { ok: true; value: Engraving } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Missing engraving.' };
  const r = raw as Record<string, unknown>;
  const mode = r.mode as Mode;
  const font = r.font as Font;
  if (!MODES.includes(mode)) return { ok: false, error: 'Unknown engraving type.' };
  if (!FONTS.includes(font)) return { ok: false, error: 'Unknown lettering style.' };
  const f = (k: string) => (isStr(r[k]) ? (r[k] as string).replace(/\r\n?/g, '\n') : '');
  const v: Engraving = {
    mode,
    font,
    line1: f('line1'),
    line2: f('line2'),
    names: f('names'),
    date: f('date'),
    rtitle: f('rtitle'),
    rbody: f('rbody'),
  };
  const over = (k: 'line1' | 'line2' | 'names' | 'date' | 'rtitle') => cpLen(v[k]) > LIMITS[k];
  // Only the fields of the chosen mode are kept and checked.
  if (mode === 'message') {
    if (over('line1') || over('line2')) return { ok: false, error: 'Engraving is too long.' };
    if (!v.line1.trim()) return { ok: false, error: 'Your engraving is empty.' };
    return { ok: true, value: { ...v, names: '', date: '', rtitle: '', rbody: '' } };
  }
  if (mode === 'wedding') {
    if (over('names') || over('date')) return { ok: false, error: 'Engraving is too long.' };
    if (!v.names.trim()) return { ok: false, error: 'Your engraving is empty.' };
    return { ok: true, value: { ...v, line1: '', line2: '', rtitle: '', rbody: '' } };
  }
  if (mode === 'recipe') {
    if (over('rtitle')) return { ok: false, error: 'Engraving is too long.' };
    const lines = v.rbody.split('\n');
    if (lines.length > LIMITS.recipeLines || lines.some((l) => cpLen(l) > LIMITS.recipeLineChars))
      return { ok: false, error: 'Recipe is too long.' };
    if (!v.rtitle.trim() && recipeLineCount(v.rbody) === 0) return { ok: false, error: 'Your engraving is empty.' };
    return { ok: true, value: { ...v, line1: '', line2: '', names: '', date: '' } };
  }
  return { ok: true, value: { mode: 'none', font, line1: '', line2: '', names: '', date: '', rtitle: '', rbody: '' } };
}

/** "Try" suggestion chips (verbatim from the design). */
export const SUGGESTIONS: Record<Mode, { t: string; s: Partial<Engraving> }[]> = {
  message: [
    { t: 'घर की रसोई', s: { line1: 'घर की रसोई', line2: '' } },
    { t: 'The Sharmas · Est. 2026', s: { line1: 'The Sharmas', line2: 'Est. 2026' } },
    { t: 'Made with love', s: { line1: 'Made with love', line2: 'served with chai' } },
  ],
  wedding: [
    { t: 'Ananya & Kabir', s: { names: 'Ananya & Kabir' } },
    { t: 'Mr & Mrs Kapoor', s: { names: 'Mr & Mrs Kapoor' } },
    { t: 'प्रिया & अर्जुन', s: { names: 'प्रिया & अर्जुन' } },
  ],
  recipe: [
    { t: 'Maa’s chai', s: { rtitle: 'Maa’s Chai', rbody: CHAI } },
    { t: 'नानी की राजमा', s: { rtitle: 'नानी की राजमा', rbody: HINDI } },
  ],
  none: [],
};

export interface Idea {
  title: { d: string; m: string };
  sub: { d: string; m: string };
  engraving: Engraving;
  /** desktop grid placement */
  col: string;
  row: string;
  ratio: number;
  ts: number;
}

const blank = { line1: '', line2: '', names: '', date: '', rtitle: '', rbody: '' };

export const IDEAS: Idea[] = [
  {
    title: { d: 'Our wedding', m: 'Our wedding' },
    sub: { d: 'your names and the date', m: 'names and the date' },
    engraving: { ...blank, mode: 'wedding', font: 'elegant', names: 'Ananya & Kabir', date: '09 · 12 · 2026' },
    col: '1 / span 4', row: '1 / span 2', ratio: 1.5, ts: 24,
  },
  {
    title: { d: 'For Maa', m: 'For Maa' },
    sub: { d: 'Nani’s rajma, in Hindi', m: 'Nani’s rajma, in Hindi' },
    engraving: { ...blank, mode: 'recipe', font: 'classic', rtitle: 'नानी की राजमा', rbody: HINDI },
    col: '5 / span 2', row: '1', ratio: 1.5, ts: 19,
  },
  {
    title: { d: 'A new home', m: 'A new home' },
    sub: { d: 'the family name', m: 'the family name' },
    engraving: { ...blank, mode: 'message', font: 'classic', line1: 'The Menons', line2: 'Home, at last · 2026' },
    col: '5 / span 2', row: '2', ratio: 1.5, ts: 19,
  },
  {
    title: { d: 'My own kitchen', m: 'My kitchen' },
    sub: { d: 'a line to cook by', m: 'a line to cook by' },
    engraving: { ...blank, mode: 'message', font: 'modern', line1: 'घर का खाना', line2: 'Made slowly, with love' },
    col: '1 / span 3', row: '3', ratio: 1.9, ts: 21,
  },
  {
    title: { d: '25 years', m: '25 years' },
    sub: { d: 'for an anniversary', m: 'an anniversary' },
    engraving: { ...blank, mode: 'wedding', font: 'classic', names: 'Ritu & Sanjay', date: 'Since 2001' },
    col: '4 / span 3', row: '3', ratio: 1.9, ts: 21,
  },
];
