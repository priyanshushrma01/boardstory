'use client';

import { BoardPreview } from '@/components/BoardPreview';
import { R } from '@/components/R';
import { RadioGroup } from '@/components/RadioGroup';
import {
  FONT_LABEL,
  FONTS,
  LIMITS,
  MODE_LABEL,
  MODES,
  SUGGESTIONS,
  clampField,
  clampRecipe,
  mainLine,
  recipeLineCount,
  type Font,
  type Mode,
  type Side,
} from '@/lib/engraving';
import { deskStore, useDesk } from '@/lib/engraving-store';
import { PRICE, cpLen } from '@/lib/format';
import { useMedia } from '@/lib/use-media';
import { editDesk } from './desk-actions';
import { OrderLink } from './OrderLink';

type TextKey = 'line1' | 'line2' | 'names' | 'date' | 'rtitle';

function LineInput({
  k,
  label,
  placeholder,
  value,
  big,
}: {
  k: TextKey;
  label: string;
  placeholder: { d: string; m: string } | string;
  value: string;
  big?: boolean;
}) {
  const mobile = useMedia();
  const ph = typeof placeholder === 'string' ? { d: placeholder, m: placeholder } : placeholder;
  return (
    <label className={'line ' + (big ? 'line-big' : 'line-small') + (k === 'rtitle' ? ' line-title' : '')}>
      <input
        className="line-in"
        aria-label={label}
        value={value}
        onChange={(e) => editDesk({ [k]: clampField(k, e.target.value) })}
        placeholder={mobile ? ph.m : ph.d}
        autoComplete="off"
        spellCheck={false}
      />
      <span className="line-count" aria-hidden="true">
        {cpLen(value)}/{LIMITS[k]}
      </span>
    </label>
  );
}

export function Desk() {
  const s = useDesk();
  const main = mainLine(s);
  const sugg = SUGGESTIONS[s.mode];

  return (
    <section id="studio" aria-labelledby="studio-h" className="desk-sec">
      <div className="wrap desk-wrap">
        <div className="desk-head">
          <div>
            <p className="eyebrow">The Engraving Desk</p>
            <h2 id="studio-h" className="h2 desk-h2">
              Write it. See it. <em>Keep it.</em>
            </h2>
          </div>
          <p className="desk-lede only-d">Hindi, English, or both. We engrave exactly the words you type.</p>
        </div>

        <div className="desk">
          <div className="desk-preview-col">
            <div className="desk-sticky">
              <div className="desk-preview">
                <BoardPreview
                  side={s.side}
                  mode={s.mode}
                  font={s.font}
                  line1={s.line1}
                  line2={s.line2}
                  names={s.names}
                  date={s.date}
                  rtitle={s.rtitle}
                  rbody={s.rbody}
                  ratio={1.5}
                  mobileRatio={1.45}
                  sizes="(max-width: 759px) 140vw, 85vw"
                />
                <RadioGroup<Side>
                  label="Board side"
                  className="side-toggle"
                  itemClassName="side-btn"
                  value={s.side}
                  options={[
                    { id: 'engrave', label: 'Engraving side' },
                    { id: 'chop', label: 'Chopping side' },
                  ]}
                  onChange={(v) => deskStore.set({ side: v })}
                />
                <span className="live-chip">
                  <span aria-hidden="true" className="live-dot" />
                  <R d="Live preview" m="Live" />
                </span>
              </div>
            </div>
            <p className="desk-side-note only-d">
              {s.side === 'chop'
                ? 'The chopping side — juice groove and grips. We never engrave this face.'
                : 'Engraved on the smooth reverse, where no knife will touch it.'}
            </p>
          </div>

          <div className="slip">
            <div className="slip-modes">
              <p className="slip-label only-d">
                <span className="slip-num">i.</span>What to engrave
              </p>
              <RadioGroup<Mode>
                label="Engraving type"
                className="mode-group rail"
                itemClassName="mode-btn"
                value={s.mode}
                options={MODES.map((m) => ({ id: m, label: MODE_LABEL[m] }))}
                onChange={(v) => editDesk({ mode: v })}
              />
            </div>

            <div className="slip-card">
              <div className="slip-words">
                <p className="slip-label only-d" style={{ marginBottom: 6 }}>
                  <span className="slip-num">ii.</span>Your words
                </p>
                {s.mode === 'message' && (
                  <>
                    <LineInput k="line1" label="Main line" placeholder="A name or a word" value={s.line1} big />
                    <LineInput
                      k="line2"
                      label="Second line, optional"
                      placeholder={{ d: 'A second line (optional)', m: 'Second line (optional)' }}
                      value={s.line2}
                    />
                  </>
                )}
                {s.mode === 'wedding' && (
                  <>
                    <LineInput k="names" label="Your names" placeholder="Your names" value={s.names} big />
                    <LineInput k="date" label="Wedding date" placeholder="The date" value={s.date} />
                  </>
                )}
                {s.mode === 'recipe' && (
                  <>
                    <LineInput k="rtitle" label="Recipe name" placeholder="Recipe name" value={s.rtitle} big />
                    <textarea
                      className="recipe-in"
                      aria-label={`Recipe steps, one per line, up to ${LIMITS.recipeLines}`}
                      value={s.rbody}
                      rows={7}
                      spellCheck={false}
                      onChange={(e) => editDesk({ rbody: clampRecipe(e.target.value) })}
                    />
                    <p className="recipe-count">
                      {recipeLineCount(s.rbody)} of {LIMITS.recipeLines} lines
                    </p>
                  </>
                )}
                {s.mode === 'none' && (
                  <p className="none-note">
                    <R
                      d="A plain board, same box, same price — engrave nothing now and let it gather its own stories."
                      m="A plain board, same box, same price."
                    />
                  </p>
                )}
                {sugg.length > 0 && (
                  <div className="sugg rail">
                    <span className="sugg-try">Try</span>
                    {sugg.map((g) => (
                      <button key={g.t} type="button" className="sugg-chip" onClick={() => editDesk(g.s)}>
                        {g.t}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {s.mode !== 'none' && (
                <div className="slip-fonts">
                  <p className="slip-label only-d">
                    <span className="slip-num">iii.</span>Lettering
                  </p>
                  <RadioGroup<Font>
                    label="Lettering style"
                    className="font-group"
                    itemClassName="font-tile"
                    value={s.font}
                    options={FONTS.map((f) => ({ id: f, label: FONT_LABEL[f] }))}
                    onChange={(v) => editDesk({ font: v })}
                    render={(o) => (
                      <>
                        <span className={'font-sample font-' + o.id}>{main || 'Aa अ'}</span>
                        <span className="font-label">{o.label}</span>
                      </>
                    )}
                  />
                </div>
              )}
            </div>

            <div className="slip-price">
              <div className="slip-price-row">
                <span className="price-big">{PRICE}</span>
                <span className="price-note">
                  {s.mode === 'none' ? (
                    <R d="Gift box included" m="gift box included" />
                  ) : (
                    <R d="Engraving & gift box included" m="engraving & box included" />
                  )}
                </span>
              </div>
              <OrderLink className="btn btn-clay btn-block">
                Order — pay on delivery <span aria-hidden="true">→</span>
              </OrderLink>
              <p className="fine-center">
                <R d="Cash on Delivery · free shipping · no account needed" m="Cash on Delivery · no account needed" />
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
