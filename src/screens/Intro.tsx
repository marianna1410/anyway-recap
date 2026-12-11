import { motion, useReducedMotion } from 'motion/react';
import sky from '../assets/figma/intro-sky.svg';
import land from '../assets/figma/intro-land.svg';
import beam from '../assets/figma/intro-beam.svg';
import pool from '../assets/figma/intro-pool.svg';
import mascot from '../assets/figma/intro-mascot.svg';
import sparkle1 from '../assets/figma/intro-sparkle-1.svg';
import sparkle2 from '../assets/figma/intro-sparkle-2.svg';
import sparkle3 from '../assets/figma/intro-sparkle-3.svg';
import { sound } from '../audio/sound';
import { Dot, Layer, Scene, u } from '../components/Scene';
import { EASE_OUT, seeded, useFadeUp, useTimeline } from '../motion/kit';
import { introSparkles, introStars, introSteps } from '../scenes/sceneData';
import { Hint } from './parts';

const sparkleSrc = [sparkle1, sparkle2, sparkle3];
const STEP_DARK = '#1B4889';
const STEP_LIT = 'rgba(231, 223, 204, 0.95)';

// The beam grows out of the flashlight lens (export coords 227, 223) towards the far end of the path.
const LENS = { x: 227, y: 223 };
const BEAM_FAR_X = 37;
const BEAM_START = 0.45; // s
const BEAM_DURATION = 2; // s
const BEAM_FROM = 0.12; // initial scaleX
const BEAM_EASE: [number, number, number, number] = [0.33, 0, 0.25, 1];

/** Time (0..1) at which a cubic-bezier easing reaches `progress`. */
function timeForProgress([x1, y1, x2, y2]: number[], progress: number) {
  const bez = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (bez(mid, y1, y2) < progress) lo = mid;
    else hi = mid;
  }
  return bez((lo + hi) / 2, x1, x2);
}

/** A footprint lights up when the tip of the growing beam reaches it. */
const litAt = (cx: number) => {
  const scale = (LENS.x - cx) / (LENS.x - BEAM_FAR_X);
  const progress = Math.min(1, Math.max(0, (scale - BEAM_FROM) / (1 - BEAM_FROM)));
  return BEAM_START + BEAM_DURATION * timeForProgress(BEAM_EASE, progress);
};

const steps = introSteps.map((s) => ({ ...s, at: s.lit ? litAt(s.cx) : 0 }));
const origin = (x: number, y: number) => `${(x / 356) * 100}% ${(y / 306) * 100}%`;

export function IntroScene() {
  const reduce = useReducedMotion();
  useTimeline(
    steps.filter((s) => s.lit).map((s) => [s.at, () => sound.step()]),
    !reduce,
  );

  return (
    <Scene label="A night road. The mascot looks back with a flashlight and lights up the footprints behind it.">
      <Layer src={sky} />
      {introStars.map((s, i) => (
        <Dot
          key={i}
          cx={s.cx}
          cy={s.cy}
          rx={s.r}
          color="rgba(251, 248, 242, 0.9)"
          animate={reduce ? undefined : { opacity: [1, 0.25, 1] }}
          transition={{ duration: 2.2 + seeded(i) * 2.6, delay: seeded(i + 40) * 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      {introSparkles.map((s, i) => (
        <motion.img
          key={i}
          src={sparkleSrc[i]}
          alt=""
          draggable={false}
          className="absolute"
          style={{ left: u(s.x), top: u(s.y), width: u(s.w), height: u(s.h) }}
          animate={reduce ? undefined : { scale: [1, 0.78, 1], opacity: [1, 0.6, 1] }}
          transition={{ duration: 3.2 + i * 0.7, delay: 0.4 + i * 0.9, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      <Layer src={land} />
      <Layer
        src={beam}
        style={{ transformOrigin: origin(LENS.x, LENS.y) }}
        initial={reduce ? false : { scaleX: BEAM_FROM, rotate: -7, opacity: 0 }}
        animate={{ scaleX: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: BEAM_DURATION, delay: BEAM_START, ease: BEAM_EASE, opacity: { duration: 0.5, delay: BEAM_START } }}
      />
      <Layer
        src={pool}
        style={{ transformOrigin: origin(126.5, 249) }}
        initial={reduce ? false : { x: '19%', scaleX: 0.35, opacity: 0 }}
        animate={{ x: '0%', scaleX: 1, opacity: 1 }}
        transition={{ duration: BEAM_DURATION, delay: BEAM_START, ease: BEAM_EASE }}
      />
      {steps.map((s, i) => (
        <Dot key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} color={STEP_DARK} />
      ))}
      {steps
        .filter((s) => s.lit)
        .map((s, i) => (
          <Dot
            key={`lit-${i}`}
            cx={s.cx}
            cy={s.cy}
            rx={s.rx}
            ry={s.ry}
            color={STEP_LIT}
            initial={reduce ? false : { opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: [0.4, 1.3, 1] }}
            transition={{ duration: 0.45, delay: s.at, ease: EASE_OUT }}
          />
        ))}
      <Layer src={mascot} />
    </Scene>
  );
}

/* Figma «Recap · Intro · D.4» */
export function Intro({ onNext }: { onNext: () => void }) {
  const fadeUp = useFadeUp();
  return (
    <>
      <main className="flex flex-1 flex-col items-center justify-center gap-6">
        <motion.div {...fadeUp(0.05, 6)} className="w-full px-5">
          <IntroScene />
        </motion.div>
        <div className="flex flex-col gap-2 px-5 text-center">
          <motion.h1 {...fadeUp(0.5)} className="text-display text-ink">
            Let's light up the road behind you
          </motion.h1>
          <motion.p {...fadeUp(0.62)} className="text-body text-muted">
            Your week · Oct 21–27, 2026
          </motion.p>
        </div>
      </main>
      <motion.div {...fadeUp(1.2, 0)} className="flex shrink-0 justify-center">
        <Hint onNext={onNext} />
      </motion.div>
    </>
  );
}
