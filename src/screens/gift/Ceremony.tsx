import type { ReactNode } from 'react';
import photo from '../../assets/bitmaps/gift-photo.webp';
import evening from '../../assets/figma/gift-evening.svg';
import wrapped from '../../assets/figma/gift-wrapped.svg';
import { Button, IconButton } from '../../components/Button';
import { CloseIcon, SoundOffIcon, SoundOnIcon } from '../../components/Icons';
import { useSoundSetting } from '../../motion/kit';
import { CONFETTI, FALLEN, FLYING, STICKER_ART, type ConfettiPiece, type StickerPlace } from './stickers';

/* Shared frame of the three ceremony screens: sound and close, content in the middle, one button. */
function Stage({ action, onNext, onClose, behind, children }: { action: string; onNext: () => void; onClose: () => void; behind?: ReactNode; children: ReactNode }) {
  const [soundOn, toggleSound] = useSoundSetting();
  return (
    <div className="scroll-quiet absolute inset-0 overflow-x-hidden overflow-y-auto">
      <div className="relative flex min-h-full flex-col overflow-clip pt-2 pb-4">
        {behind}
        <div className="relative z-10 flex h-11 shrink-0 items-center justify-between px-5">
          <IconButton label={soundOn ? 'Turn sound off' : 'Turn sound on'} aria-pressed={!soundOn} onClick={toggleSound}>
            {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
          </IconButton>
          <IconButton label="Close the ceremony" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </div>
        <main className="relative flex flex-1 flex-col items-center justify-center gap-6">{children}</main>
        <div className="relative shrink-0 px-5">
          <Button className="w-full" onClick={onNext}>
            {action}
          </Button>
        </div>
      </div>
    </div>
  );
}

type Props = { onNext: () => void; onClose: () => void };

/* Figma «Ceremony A — wrapped gift» */
export function Wrapped({ onNext, onClose }: Props) {
  return (
    <Stage action="Open reward" onNext={onNext} onClose={onClose}>
      <img
        src={wrapped}
        alt="The mascot stands by the road, beaming, and holds out a wrapped gift."
        draggable={false}
        className="gift-scene aspect-[393/300] shrink-0"
      />
      <div className="flex flex-col items-center gap-2 px-5 text-center">
        <p className="rounded-sm bg-chip-habit px-2 py-1 text-caption-semibold text-ink">Read 10 pages</p>
        <h1 className="text-display text-balance text-ink">You did it 30 times, just as you promised</h1>
        <p className="text-body text-balance text-muted">I’m glad you made it this far. Let’s celebrate this moment.</p>
      </div>
    </Stage>
  );
}

/* Figma «Ceremony B — opened (photo)». Some stickers fly around the photo, some have landed behind the button. */
export function Opened({ onNext, onClose }: Props) {
  return (
    <Stage
      action="I’ll take it!"
      onNext={onNext}
      onClose={onClose}
      behind={
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0" aria-hidden="true">
          {FALLEN.map((s, i) => (
            <Sticker key={i} {...s} />
          ))}
        </div>
      }
    >
      {/* 56 px above and below: confetti and stickers never reach the top buttons or the text */}
      <div className="relative mt-14 h-[300px] w-full shrink-0">
        <div className="absolute inset-0" aria-hidden="true">
          {CONFETTI.map((c, i) => (
            <Confetti key={i} {...c} />
          ))}
        </div>
        <div className="absolute top-[158px] left-1/2 -translate-1/2 rotate-4 rounded-md bg-surface p-2 shadow-overlay">
          <img
            src={photo}
            alt="A woman in a blue sweater eats popcorn in a cinema with red velvet seats."
            draggable={false}
            className="h-[192px] w-[256px] max-w-none rounded-sm object-cover"
          />
        </div>
        <div className="absolute inset-0" aria-hidden="true">
          {FLYING.map((s, i) => (
            <Sticker key={i} {...s} />
          ))}
        </div>
      </div>
      <div className="mb-14 flex flex-col gap-2 px-5 text-center">
        <h1 className="text-display text-balance text-ink">Movie night: The Hunger Games</h1>
        <p className="text-body text-muted">You kept your promise. Enjoy it!</p>
      </div>
    </Stage>
  );
}

/* Figma «Ceremony C — the road goes on» */
export function Road({ onNext, onClose }: Props) {
  return (
    <Stage action="Keep going" onNext={onNext} onClose={onClose}>
      <div className="w-full px-5">
        <div className="scene-mask relative mx-auto aspect-[353/300] overflow-hidden" style={{ width: 'min(353px, 100%, var(--scene-max-w, 353px))' }}>
          {/* the export is 364 px wide: the 353 px scene starts at x = 5.16 */}
          <img
            src={evening}
            alt="Evening. The mascot with a backpack looks back over the shoulder, smiling; ahead are the road and a snowy mountain."
            draggable={false}
            className="absolute top-0 h-full max-w-none"
            style={{ left: `${(-5.16 / 353) * 100}%`, width: `${(364 / 353) * 100}%` }}
          />
        </div>
      </div>
      <div className="flex w-full flex-col gap-4 px-5 text-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-display text-ink">What a stretch of road you’ve&nbsp;walked!</h1>
          <p className="text-body text-muted">Let’s take the next one for the same reason:</p>
        </div>
        <p className="rounded-lg bg-surface px-5 py-4 text-sentence text-ink">“so I can pass the final exam”</p>
      </div>
    </Stage>
  );
}

/* x is a share of the width, so the arrangement spreads out on wider phones */
const at = (x: number, y: number) => ({ left: `${(x / 393) * 100}%`, top: y });

function Sticker({ art, size, x, y, turn }: StickerPlace) {
  const box = size * 1.3; // the art is 52 px for a 40 px sticker: room for the paper edge
  return (
    <img
      src={STICKER_ART[art]}
      alt=""
      draggable={false}
      className="absolute max-w-none -translate-1/2"
      style={{ ...at(x, y), width: box, height: box, rotate: `${turn}deg` }}
    />
  );
}

function Confetti({ kind, x, y, turn, color }: ConfettiPiece) {
  const style = { ...at(x, y), rotate: `${turn}deg` };
  if (kind === 'curl')
    return (
      <svg className="absolute -translate-1/2" style={style} width="20" height="12" viewBox="-2 -2 20 12" fill="none">
        <path d="M0 6c3-6 6-6 8-2s5 4 8-2" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  return (
    <span
      className={`absolute -translate-1/2 ${kind === 'dot' ? 'size-2 rounded-full' : 'h-3 w-1.5 rounded-[2px]'}`}
      style={{ ...style, background: color }}
    />
  );
}
