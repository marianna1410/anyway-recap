import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import photo from '../../assets/bitmaps/gift-photo.webp';
import box from '../../assets/figma/gift-box.svg';
import eveningBody from '../../assets/figma/gift-evening-body.svg';
import eveningFace from '../../assets/figma/gift-evening-face.svg';
import eveningHead from '../../assets/figma/gift-evening-head.svg';
import eveningLand from '../../assets/figma/gift-evening-land.svg';
import eveningSky from '../../assets/figma/gift-evening-sky.svg';
import eveningStars1 from '../../assets/figma/gift-evening-stars-1.svg';
import eveningStars2 from '../../assets/figma/gift-evening-stars-2.svg';
import lid from '../../assets/figma/gift-lid.svg';
import wrappedBack from '../../assets/figma/gift-wrapped-back.svg';
import wrappedBody from '../../assets/figma/gift-wrapped-body.svg';
import wrappedGift from '../../assets/figma/gift-wrapped-gift.svg';
import wrappedHead from '../../assets/figma/gift-wrapped-head.svg';
import spark1 from '../../assets/figma/gift-wrapped-spark-1.svg';
import spark2 from '../../assets/figma/gift-wrapped-spark-2.svg';
import spark3 from '../../assets/figma/gift-wrapped-spark-3.svg';
import { GIFT_NOTES, GIFT_PEAK, sound } from '../../audio/sound';
import { Button, IconButton } from '../../components/Button';
import { CloseIcon, SoundOffIcon, SoundOnIcon } from '../../components/Icons';
import { EASE_IN_OUT, EASE_OUT, useFadeUp, useSoundSetting, useTimeline } from '../../motion/kit';
import { Part, Twinkle } from './Part';
import { CONFETTI, FALLEN, FLYING, PACKED, PEEKING, STICKER_ART, type ConfettiPiece, type StickerPlace } from './stickers';
import { tumble, type Body } from './tumble';

/* Shared frame of the three ceremony screens: sound and close, content in the middle, one button. */
function Stage({ action, onNext, onClose, behind, ready = true, children }: { action: string; onNext: () => void; onClose: () => void; behind?: ReactNode; ready?: boolean; children: ReactNode }) {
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
        {/* while the gift is unwrapping the button waits out of sight */}
        <div
          inert={!ready}
          className={`relative shrink-0 px-5 transition-[opacity,transform] duration-400 ease-out-soft ${ready ? '' : 'translate-y-2 opacity-0'}`}
        >
          <Button className="w-full" onClick={onNext}>
            {action}
          </Button>
        </div>
      </div>
    </div>
  );
}

type Props = { onNext: () => void; onClose: () => void };

/* Figma «Ceremony A — wrapped gift». The gift hops in the mascot's hands: something inside wants out. */
export function Wrapped({ onNext, onClose }: Props) {
  const fadeUp = useFadeUp();
  return (
    <Stage action="Open reward" onNext={onNext} onClose={onClose}>
      <div
        role="img"
        aria-label="The mascot stands by the road, beaming, and holds out a wrapped gift."
        className="gift-scene relative aspect-[393/300] shrink-0"
      >
        {/* the road melts into the paper: a mask leaves no edge */}
        <div className="absolute inset-0 [mask-image:linear-gradient(#000_81%,transparent_97%)]">
          <Part src={wrappedBack} />
        </div>
        <Part src={wrappedBody} />
        <Part
          src={wrappedGift}
          origin={[162, 180, 393, 300]}
          move={{ y: ['0%', '-2.4%', '0%', '-1.4%', '0%'], rotate: [0, -2.5, 2, -1.5, 0] }}
          transition={{ duration: 0.75, delay: 0.9, repeat: Infinity, repeatDelay: 1.9, ease: EASE_IN_OUT }}
        />
        <Twinkle src={spark1} at={[205.5, 120, 393, 300]} />
        <Twinkle src={spark2} at={[95.5, 120, 393, 300]} delay={0.6} />
        <Twinkle src={spark3} at={[112, 187, 393, 300]} delay={1.1} />
        <Part
          src={wrappedHead}
          origin={[161, 122, 393, 300]}
          move={{ rotate: [0, -2.5, 2, 0] }}
          transition={{ duration: 1.6, delay: 0.8, repeat: Infinity, repeatDelay: 1.05, ease: EASE_IN_OUT }}
        />
      </div>
      <div className="flex flex-col items-center gap-2 px-5 text-center">
        <motion.p {...fadeUp(0.15)} className="rounded-sm bg-chip-habit px-2 py-1 text-caption-semibold text-ink">
          Read 10 pages
        </motion.p>
        <motion.h1 {...fadeUp(0.25)} className="text-display text-balance text-ink">
          You did it 30 times, just as you promised
        </motion.h1>
        <motion.p {...fadeUp(0.35)} className="text-body text-muted">
          I’m glad you made it this far. Let’s celebrate this moment.
        </motion.p>
      </div>
    </Stage>
  );
}

/* The unwrapping, in seconds from the tap on «Open reward» (Figma storyboard «A → B»), set to the music:
   the box shakes in three growing waves while the orchestra builds, the lid flies off on the first of six climbing
   notes, stickers and confetti jump out on every note, and the photo comes out as the music turns soft. */
const T = {
  wobble: 0.65,
  hush: 4.35, // a held breath
  lid: GIFT_PEAK,
  photo: GIFT_PEAK + 1.35, // the photo grows out of the box
  button: GIFT_PEAK + 1.75,
  text: GIFT_PEAK + 2.1,
};

/** The moment piece `i` leaves the box: they go in turn, one group per note. The lid needs a blink to clear the way. */
const onNote = (i: number) => T.lid + Math.max(0.08, GIFT_NOTES[i % GIFT_NOTES.length]);

/* Waves: start, length and strength of each. Between them the box holds still for a moment. */
const WAVES = [
  { at: 0.65, len: 0.75, turn: 1.8 },
  { at: 1.69, len: 0.9, turn: 3.4 },
  { at: 2.95, len: 1.4, turn: 6 },
];
const SHAKE = (() => {
  const times: number[] = [];
  const rotate: number[] = [];
  const scale: number[] = [];
  const add = (t: number, r: number, s: number) => {
    times.push((t - T.wobble) / (T.hush - T.wobble));
    rotate.push(r);
    scale.push(s);
  };
  WAVES.forEach((w) => {
    const swings = Math.round(w.len / 0.075);
    for (let i = 0; i <= swings; i++) {
      const k = i / swings;
      const strength = Math.sin(Math.PI * Math.min(1, k ** 0.8)); // swells, then settles
      add(w.at + k * w.len, i % 2 ? w.turn * strength : -w.turn * strength, 1 + (w.turn / 100) * strength);
    }
  });
  times[times.length - 1] = 1;
  return { times, rotate, scale };
})();

/* Figma «Ceremony B — opened (photo)». Stickers land where the mockup has them: some around the photo,
   some behind the button. */
export function Opened({ onNext, onClose }: Props) {
  const reduce = !!useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const floor = useRef<HTMLDivElement>(null);
  const place = usePlace(stage, floor);
  const [ready, setReady] = useState(reduce);
  useTimeline(
    [
      [0, () => sound.music.play('gift')],
      [T.lid + 0.02, () => sound.pageTurn()],
      ...GIFT_NOTES.map((_, i): [number, () => void] => [onNote(i), () => sound.pop()]),
      [T.button, () => setReady(true)],
    ],
    !reduce,
  );
  // reduced motion shows the opened gift at once: join the music at its soft part
  useTimeline([[0, () => sound.music.play('gift', GIFT_PEAK + 1.4)]], reduce);

  return (
    <Stage
      action="I’ll take it!"
      onNext={onNext}
      onClose={onClose}
      ready={ready}
      behind={
        <div ref={floor} className="pointer-events-none absolute inset-x-0 bottom-0 h-0" aria-hidden="true">
          {place && (
            <>
              {CONFETTI.map((c, i) => (
                <Tumbling key={`c${i}`} x={c.x} y={c.y} turn={c.turn} body={BODY[c.kind]} place={place} delay={onNote(i)} push={(i * 37) % 170} still={reduce}>
                  <Paper {...c} />
                </Tumbling>
              ))}
              {FALLEN.map((f, i) => (
                <Tumbling key={`s${i}`} x={f.x} y={f.y} turn={f.turn} body={BODY.sticker} radius={f.size / 2} place={place} delay={onNote(i + 1) + 0.04} push={(i * 53) % 130} still={reduce}>
                  <img src={STICKER_ART[f.art]} alt="" draggable={false} className="max-w-none" style={{ width: f.size * 1.3, height: f.size * 1.3 }} />
                </Tumbling>
              ))}
            </>
          )}
        </div>
      }
    >
      {/* 56 px above and below: confetti and stickers never reach the top buttons or the text */}
      <div ref={stage} className="relative mt-14 h-[300px] w-full shrink-0">
        {!reduce && <GiftBox />}
        <motion.div
          className="absolute left-1/2 -translate-1/2 rounded-md bg-surface p-2 shadow-overlay"
          style={{ top: CENTRE }}
          initial={reduce ? false : { scale: 0.2, rotate: -10, opacity: 0 }}
          animate={{ scale: 1, rotate: 4, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 130, damping: 13, delay: T.photo, opacity: { duration: 0.15, delay: T.photo } }}
        >
          <img
            src={photo}
            alt="A woman in a blue sweater eats popcorn in a cinema with red velvet seats."
            draggable={false}
            className="h-[192px] w-[256px] max-w-none rounded-sm object-cover"
          />
        </motion.div>
        <div className="absolute inset-0" aria-hidden="true">
          {place &&
            FLYING.map((s, i) => {
              const [dx, dy] = PACKED[i];
              return (
                <Sticker key={i} {...s} from={{ x: place.w / 2 + dx - px(s.x, place.w), y: CENTRE + dy - s.y }} lift={70} delay={onNote(i) + (i < 6 ? 0 : 0.03)} time={0.95} still={reduce} />
              );
            })}
        </div>
        {!reduce && <GiftLid />}
      </div>
      <motion.div
        className="mb-14 flex flex-col gap-2 px-5 text-center"
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: T.text - 0.15, ease: EASE_OUT }}
      >
        <h1 className="text-display text-balance text-ink">Movie night: The Hunger Games</h1>
        <p className="text-body text-muted">You kept your promise. Enjoy it!</p>
      </motion.div>
    </Stage>
  );
}

const CENTRE = 158; // the photo and the box share this centre, counted from the top of the stage
const px = (x: number, w: number) => (x / 393) * w;

/** Stage width, and how far the box centre sits above the bottom of the screen. */
function usePlace(stage: RefObject<HTMLDivElement | null>, floor: RefObject<HTMLDivElement | null>) {
  const [place, setPlace] = useState<{ w: number; up: number } | null>(null);
  useLayoutEffect(() => {
    if (!stage.current || !floor.current) return;
    const a = stage.current.getBoundingClientRect();
    const k = a.width / stage.current.offsetWidth; // the desktop phone frame may be scaled down
    setPlace({ w: a.width / k, up: (a.top - floor.current.getBoundingClientRect().top) / k + CENTRE });
  }, [stage, floor]);
  return place;
}

const wobble = {
  animate: { rotate: SHAKE.rotate, scale: SHAKE.scale },
  transition: { duration: T.hush - T.wobble, delay: T.wobble, times: SHAKE.times, ease: 'linear' as const },
};
const boxClass = 'absolute left-1/2 size-[224px] max-w-none -translate-1/2';

/** The open box under the lid. It steps back when the photo comes out. */
function GiftBox() {
  return (
    <motion.div
      className={boxClass}
      style={{ top: CENTRE }}
      animate={{ opacity: [1, 0], scale: [1, 0.8] }}
      transition={{ duration: 0.4, delay: T.photo + 0.1, ease: 'easeIn' }}
      aria-hidden="true"
    >
      <motion.img {...wobble} src={box} alt="" draggable={false} className="size-full" />
    </motion.div>
  );
}

/* With every wave the confetti squeezes out a little further */
const PEEK = [0.78, 0.88, 0.88, 0.97, 0.97, 1.05, 1.5];
const PEEK_TIMES = [WAVES[0].at, WAVES[0].at + 0.6, WAVES[1].at, WAVES[1].at + 0.8, WAVES[2].at, T.hush, T.lid + 0.15].map(
  (t) => (t - T.wobble) / (T.lid + 0.15 - T.wobble),
);

/** The lid with its bow, and confetti peeking out from under it while the box can hardly hold it in. */
function GiftLid() {
  return (
    <div className={boxClass} style={{ top: CENTRE }} aria-hidden="true">
      <motion.div {...wobble} className="absolute inset-0">
        {PEEKING.map((p, i) => (
          <motion.span
            key={i}
            className={`absolute top-1/2 left-1/2 -translate-1/2 ${p.round ? 'size-2 rounded-full' : 'h-3.5 w-1.5 rounded-[2px]'}`}
            style={{ background: p.color }}
            initial={{ x: p.x * 0.78, y: p.y * 0.78, rotate: p.turn }}
            animate={{ x: PEEK.map((k) => p.x * k), y: PEEK.map((k) => p.y * k), opacity: [1, 1, 1, 1, 1, 1, 0] }}
            transition={{ duration: T.lid + 0.15 - T.wobble, delay: T.wobble, times: PEEK_TIMES, ease: 'easeOut' }}
          />
        ))}
      </motion.div>
      <motion.div
        className="absolute inset-0"
        initial={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
        animate={{ x: 210, y: -330, rotate: 58, scale: 1.12, opacity: [1, 1, 0] }}
        transition={{ duration: 0.75, delay: T.lid, ease: [0.3, 0.1, 0.4, 1], opacity: { duration: 0.75, delay: T.lid, times: [0, 0.6, 1] } }}
      >
        <motion.div
          className="size-full"
          animate={{ scale: [1, 0.95, 1.05] }}
          transition={{ duration: T.lid - T.hush + 0.1, delay: T.hush, ease: EASE_IN_OUT }}
        >
          <motion.img {...wobble} src={lid} alt="" draggable={false} className="size-full" />
        </motion.div>
      </motion.div>
    </div>
  );
}

/* Figma «Ceremony C — the road goes on». The mascot turns to look back at us, the stars twinkle. */
export function Road({ onNext, onClose }: Props) {
  const fadeUp = useFadeUp();
  const stars = (delay: number) => ({
    move: { opacity: [1, 0.35, 1] },
    transition: { duration: 2.6, delay, repeat: Infinity, ease: EASE_IN_OUT },
  });
  return (
    <Stage action="Keep going" onNext={onNext} onClose={onClose}>
      <div className="w-full px-5">
        <div
          role="img"
          aria-label="Evening. The mascot with a backpack looks back over the shoulder, smiling; ahead are the road and a snowy mountain."
          className="scene-mask relative mx-auto aspect-[353/300] overflow-hidden"
          style={{ width: 'min(353px, 100%, var(--scene-max-w, 353px))' }}
        >
          {/* the export is 364 px wide: the 353 px scene starts at x = 5.16 */}
          <div className="absolute top-0 h-full" style={{ left: `${(-5.16 / 353) * 100}%`, width: `${(364 / 353) * 100}%` }}>
            <Part src={eveningSky} />
            <Part src={eveningStars1} {...stars(0.4)} />
            <Part src={eveningStars2} {...stars(1.6)} />
            <Part src={eveningLand} />
            <Part src={eveningBody} />
            <Part
              src={eveningHead}
              origin={[127, 176, 364, 300]}
              from={{ rotate: 7 }}
              move={{ rotate: [7, 7, -2, 0] }}
              transition={{ duration: 1.3, delay: 0.3, ease: EASE_IN_OUT }}
            />
            {/* the face comes round from the far side of the head */}
            <Part
              src={eveningFace}
              origin={[70, 105, 364, 300]}
              from={{ scaleX: 0.1, opacity: 0 }}
              move={{ scaleX: [0.1, 0.1, 1.05, 1], opacity: [0, 0, 1, 1] }}
              transition={{ duration: 1.3, delay: 0.35, ease: EASE_IN_OUT }}
            />
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col gap-4 px-5 text-center">
        <div className="flex flex-col gap-2">
          <motion.h1 {...fadeUp(0.25)} className="text-display text-ink">
            What a stretch of road you’ve&nbsp;walked!
          </motion.h1>
          <motion.p {...fadeUp(0.4)} className="text-body text-muted">
            Let’s take the next one for the same reason:
          </motion.p>
        </div>
        <motion.p {...fadeUp(0.6)} className="rounded-lg bg-surface px-5 py-4 text-sentence text-ink">
          “so I can pass the final exam”
        </motion.p>
      </div>
    </Stage>
  );
}

/* x is a share of the width, so the arrangement spreads out on wider phones */
const at = (x: number, y: number) => ({ left: `${(x / 393) * 100}%`, top: y });

type Flight = { from: { x: number; y: number }; still: boolean };

/** Flies from the box to its place in an arc: up by `lift`, then down. */
function Sticker({ art, size, x, y, turn, from, lift, delay, time, still }: StickerPlace & Flight & { lift: number; delay: number; time: number }) {
  const side = size * 1.3; // the art is 52 px for a 40 px sticker: room for the paper edge
  return (
    <motion.img
      src={STICKER_ART[art]}
      alt=""
      draggable={false}
      className="absolute max-w-none -translate-1/2"
      style={{ ...at(x, y), width: side, height: side }}
      initial={still ? { rotate: turn } : { ...from, rotate: turn - 40, scale: 1.2 }}
      animate={still ? undefined : { x: 0, y: [from.y, Math.min(from.y, 0) - lift, 0], rotate: turn, scale: [1.2, 1.45, 1] }}
      transition={{
        duration: time,
        delay,
        ease: 'easeOut',
        y: { duration: time, delay, times: [0, 0.38, 1], ease: ['easeOut', [0.4, 0, 0.3, 1.25]] },
      }}
    />
  );
}

/* Dots and round stickers roll, strips flop over and lie down, curls barely slide */
const BODY: Record<ConfettiPiece['kind'] | 'sticker', Body> = {
  sticker: { radius: 16, air: 0.5, bounce: 0.42, roll: 1.9, up: 620 },
  dot: { radius: 4, air: 2.2, bounce: 0.5, roll: 1.3, up: 980 },
  strip: { radius: 6, air: 3, bounce: 0.3, roll: 3.4, up: 1120 },
  curl: { radius: 9, air: 3.4, bounce: 0.25, roll: 3.8, up: 1180 },
};

/** Thrown out of the box, falls, bounces and rolls to its place at the bottom of the screen. */
function Tumbling({ x, y, turn, body, radius = body.radius, place, delay, push, still, children }: { x: number; y: number; turn: number; body: Body; radius?: number; place: { w: number; up: number }; delay: number; push: number; still: boolean; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (still || !ref.current) return;
    const home = px(x, place.w);
    // start on the far side of the box, so every piece has some way to travel and roll
    const start = Math.max(0.24 * place.w, Math.min(0.76 * place.w, home + (home < place.w / 2 ? 60 + push : -60 - push)));
    const { frames, duration } = tumble({ ...body, radius, up: body.up * (0.8 + ((push * 7) % 40) / 100) }, { x: start - home, y: place.up - y }, turn);
    const fall = ref.current.animate(frames, { duration, delay: delay * 1000, fill: 'backwards' });
    const show = ref.current.animate([{ opacity: 0 }, { opacity: 0 }], { duration: delay * 1000 });
    return () => {
      fall.cancel();
      show.cancel();
    };
  }, [x, y, turn, body, radius, place, delay, push, still]);
  return (
    <span ref={ref} className="absolute block -translate-1/2 will-change-transform" style={{ ...at(x, y), transform: `rotate(${turn}deg)` }}>
      {children}
    </span>
  );
}

function Paper({ kind, color }: ConfettiPiece) {
  if (kind === 'curl')
    return (
      <svg className="block" width="20" height="12" viewBox="-2 -2 20 12" fill="none">
        <path d="M0 6c3-6 6-6 8-2s5 4 8-2" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  return <span className={`block ${kind === 'dot' ? 'size-2 rounded-full' : 'h-3 w-1.5 rounded-[2px]'}`} style={{ background: color }} />;
}
