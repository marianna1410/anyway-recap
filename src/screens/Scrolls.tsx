import { useEffect, useRef, useState } from 'react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import scrollBody from '../assets/figma/scroll-body.svg';
import scrollCord from '../assets/figma/scroll-cord.svg';
import loopLeft from '../assets/figma/scroll-loop-left.svg';
import loopRight from '../assets/figma/scroll-loop-right.svg';
import knot from '../assets/figma/scroll-knot.svg';
import tails from '../assets/figma/scroll-tails.svg';
import { sound } from '../audio/sound';
import { EASE_IN_OUT, EASE_OUT, useFadeUp, useTimeline } from '../motion/kit';
import { Hint } from './parts';

export const ADVICE = [
  { text: 'You inevitably get better at the things you do every day. You choose what they are.' },
  { text: "Try to make your habits fun. Your time is too precious for things you don't like." },
  { text: 'What you do every day matters more than what you do once in a while.', author: 'Gretchen Rubin' },
] as const;

const LAST_KEY = 'anyway:last-advice';

/** Random advice, never the one shown last time (remembered in localStorage). */
export function pickAdvice(): number {
  let last = -1;
  try {
    last = Number(localStorage.getItem(LAST_KEY) ?? -1);
  } catch {
    /* storage unavailable: any advice is fine */
  }
  const options = ADVICE.map((_, i) => i).filter((i) => i !== last);
  const next = options[Math.floor(Math.random() * options.length)];
  try {
    localStorage.setItem(LAST_KEY, String(next));
  } catch {
    /* ignore */
  }
  return next;
}

/* Pivots inside the 64 × 192 scroll, from the Figma geometry */
const KNOT = '50% 51.6%'; // bow knot at (32, 99)
const TAILS_TOP = '48% 53%';
const BASE = '50% 96%'; // the scroll stands on its bottom edge

const UNTIE = 0.45; // s
const OPEN_AFTER = 0.85; // s: then the opened parchment takes over

function ScrollArt({ untie }: { untie: boolean }) {
  const layer = 'absolute inset-0 size-full';
  const t = { duration: UNTIE, ease: EASE_OUT };
  return (
    <span className="relative block h-[192px] w-16" aria-hidden="true">
      <img src={scrollBody} alt="" draggable={false} className={layer} />
      <motion.img
        src={scrollCord}
        alt=""
        draggable={false}
        className={layer}
        style={{ transformOrigin: '50% 49.5%' }}
        animate={untie ? { scaleX: 1.25, opacity: 0 } : { scaleX: 1, opacity: 1 }}
        transition={{ ...t, delay: 0.12 }}
      />
      <motion.img
        src={loopLeft}
        alt=""
        draggable={false}
        className={layer}
        style={{ transformOrigin: KNOT }}
        animate={untie ? { rotate: -42, x: -6, y: -2, opacity: 0 } : { rotate: 0, x: 0, y: 0, opacity: 1 }}
        transition={t}
      />
      <motion.img
        src={loopRight}
        alt=""
        draggable={false}
        className={layer}
        style={{ transformOrigin: KNOT }}
        animate={untie ? { rotate: 42, x: 6, y: -2, opacity: 0 } : { rotate: 0, x: 0, y: 0, opacity: 1 }}
        transition={t}
      />
      <motion.img
        src={knot}
        alt=""
        draggable={false}
        className={layer}
        style={{ transformOrigin: KNOT }}
        animate={untie ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={{ ...t, duration: 0.3 }}
      />
      <motion.img
        src={tails}
        alt=""
        draggable={false}
        className={layer}
        style={{ transformOrigin: TAILS_TOP }}
        animate={untie ? { y: 18, rotate: 14, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
        transition={{ ...t, delay: 0.06, ease: [0.5, 0, 0.75, 0] }}
      />
    </span>
  );
}

function ScrollButton({
  index,
  picked,
  nudge,
  onPick,
}: {
  index: number;
  picked: number | null;
  nudge: number;
  onPick: () => void;
}) {
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate();
  const first = useRef(true);

  // «pick one first»: a wider wobble when someone taps forward without choosing
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduce || picked !== null) return;
    void animate(scope.current, { rotate: [0, -5, 4, -2.5, 0] }, { duration: 0.6, delay: index * 0.06, ease: 'easeOut' });
  }, [nudge]);

  const isPicked = picked === index;
  const isOther = picked !== null && !isPicked;

  return (
    <motion.button
      type="button"
      aria-label={`Open scroll ${index + 1} of 3`}
      onClick={onPick}
      disabled={picked !== null}
      className="rounded-md disabled:cursor-default"
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={
        isOther
          ? { opacity: 0, y: 0, scale: 0.92 }
          : isPicked
            ? // drift to the centre, where the parchment will unroll
              { opacity: [1, 1, 0], x: [0, 0, (1 - index) * 96], y: [0, 0, -8], scale: [1, 1, 1.12] }
            : { opacity: 1, y: 0, scale: 1 }
      }
      transition={
        isPicked
          ? { duration: OPEN_AFTER, times: [0, UNTIE / OPEN_AFTER, 1], ease: EASE_IN_OUT }
          : { duration: isOther ? 0.28 : 0.45, delay: picked === null ? 0.2 + index * 0.1 : 0, ease: EASE_OUT }
      }
      whileHover={picked === null && !reduce ? { y: -4 } : undefined}
    >
      <span ref={scope} className="block" style={{ transformOrigin: BASE }}>
        <motion.span
          className="block"
          style={{ transformOrigin: BASE }}
          animate={reduce || picked !== null ? { rotate: 0 } : { rotate: [-1.4, 1.4] }}
          transition={
            reduce || picked !== null
              ? { duration: 0.3 }
              : { duration: 2.6 + index * 0.45, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut', delay: index * 0.3 }
          }
        >
          <ScrollArt untie={isPicked} />
        </motion.span>
      </span>
    </motion.button>
  );
}

/* Figma «Recap · Scrolls, pick one · D.4 · option B (narrow waist)» */
export function ScrollsPick({ onPicked, nudge }: { onPicked: () => void; nudge: number }) {
  const fadeUp = useFadeUp();
  const reduce = useReducedMotion();
  const [picked, setPicked] = useState<number | null>(null);
  const [hint, animateHint] = useAnimate();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (picked !== null) return;
    void animateHint(hint.current, { opacity: [1, 0.3, 1, 0.3, 1] }, { duration: 0.9 });
  }, [nudge]);

  useEffect(() => {
    if (picked === null) return;
    const id = window.setTimeout(onPicked, (reduce ? 0.2 : OPEN_AFTER) * 1000);
    return () => window.clearTimeout(id);
  }, [picked]);

  const fadeOut = picked !== null ? { opacity: 0, transition: { duration: 0.25 } } : undefined;

  return (
    <main className="flex flex-1 flex-col items-center gap-8 px-5 pt-8">
      <motion.h1 {...fadeUp(0.05)} animate={fadeOut ?? fadeUp(0.05).animate} className="text-center text-display text-ink">
        Pick a scroll for the week ahead
      </motion.h1>
      <div className="flex gap-8">
        {[0, 1, 2].map((i) => (
          <ScrollButton key={i} index={i} picked={picked} nudge={nudge} onPick={() => setPicked(i)} />
        ))}
      </div>
      <motion.div {...fadeUp(0.6, 0)} animate={fadeOut ?? fadeUp(0.6, 0).animate}>
        <p ref={hint} className="text-caption text-muted">
          Tap one to open it
        </p>
      </motion.div>
    </main>
  );
}

/* Parchment parts are SVG so the 1.8 / 1.6 px inside strokes stay exact (CSS borders snap to whole pixels). */
const INK = 'var(--color-ink)';

function RollArt() {
  return (
    <svg width="353" height="24" viewBox="0 0 353 24" aria-hidden="true" className="block">
      <rect x="0.9" y="0.9" width="351.2" height="22.2" rx="11.1" fill="var(--color-chip-habit)" stroke={INK} strokeWidth="1.8" />
      <ellipse cx="7" cy="12" rx="6.2" ry="11.2" fill="var(--color-badge)" stroke={INK} strokeWidth="1.6" />
      <ellipse cx="346" cy="12" rx="6.2" ry="11.2" fill="var(--color-badge)" stroke={INK} strokeWidth="1.6" />
    </svg>
  );
}

function PaperSheet() {
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 329 336" preserveAspectRatio="none" aria-hidden="true">
      <rect
        x="0.9"
        y="0.9"
        width="327.2"
        height="334.2"
        fill="var(--color-chip-habit)"
        stroke={INK}
        strokeWidth="1.8"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* The parchment unrolls from its middle: both rolls part, the sheet opens between them. */
const UNROLL = { delay: 0.1, duration: 0.65 };
const MID = 168; // distance from each roll's final place to the centre line

/* Figma «Recap · Scroll, opened · D.4 · advice 4 / 5 / 6» */
export function ScrollOpened({ advice, onNext }: { advice: number; onNext: () => void }) {
  const a = ADVICE[advice];
  const reduce = useReducedMotion();
  const fadeUp = useFadeUp();
  const unroll = { duration: UNROLL.duration, delay: UNROLL.delay, ease: EASE_OUT };
  useTimeline([[UNROLL.delay, () => sound.pageTurn()]]);

  return (
    <>
      <main className="flex flex-1 flex-col items-center gap-4 px-5 pt-6">
        <motion.p {...fadeUp(0, 4)} className="text-body text-muted">
          For the week ahead
        </motion.p>
        <div className="relative h-[360px] w-[353px] shrink-0">
          <motion.div
            className="absolute top-3 left-3 h-[336px] w-[329px]"
            initial={reduce ? false : { scaleY: 0.04, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ ...unroll, opacity: { duration: 0.15, delay: UNROLL.delay } }}
          >
            <PaperSheet />
          </motion.div>
          <div className="absolute top-3 left-3 flex h-[336px] w-[329px] flex-col items-center justify-center gap-3 px-8 text-center">
            <motion.p {...fadeUp(0.62, 6)} className="text-sentence text-ink">
              {a.text}
            </motion.p>
            {'author' in a && (
              <motion.p {...fadeUp(0.82, 4)} className="text-caption text-muted">
                {a.author}
              </motion.p>
            )}
          </div>
          <motion.div
            className="absolute top-0 left-0"
            initial={reduce ? false : { y: MID, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...unroll, opacity: { duration: 0.15 } }}
          >
            <RollArt />
          </motion.div>
          <motion.div
            className="absolute top-[336px] left-0"
            initial={reduce ? false : { y: -MID, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...unroll, opacity: { duration: 0.15 } }}
          >
            <RollArt />
          </motion.div>
        </div>
      </main>
      <motion.div {...fadeUp(1.1, 0)} className="flex shrink-0 justify-center">
        <Hint onNext={onNext} />
      </motion.div>
    </>
  );
}
