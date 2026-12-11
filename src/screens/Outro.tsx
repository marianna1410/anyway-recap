import { useEffect } from 'react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import sky from '../assets/figma/outro-sky.svg';
import land from '../assets/figma/outro-land.svg';
import sun from '../assets/figma/outro-sun.svg';
import shadow from '../assets/figma/outro-shadow.svg';
import legBack from '../assets/figma/outro-leg-back.svg';
import legFront from '../assets/figma/outro-leg-front.svg';
import torso from '../assets/figma/outro-torso.svg';
import arm from '../assets/figma/outro-arm.svg';
import marks from '../assets/figma/outro-marks.svg';
import { sound } from '../audio/sound';
import { Button } from '../components/Button';
import { Dot, Layer, Scene } from '../components/Scene';
import { EASE_IN_OUT, EASE_OUT, useFadeUp, useTimeline } from '../motion/kit';
import { outroSteps } from '../scenes/sceneData';

/* Pivots in the export space (356 × 306), from the Figma geometry */
const pct = (x: number, y: number) => `${(x / 356) * 100}% ${(y / 306) * 100}%`;
const SHOULDER = pct(264.5, 212);
const HIP = pct(265.5, 238);

/*
 * Choreography (seconds): the sun rises; the mascot waves for a few seconds,
 * lowers the arm and walks on along the path until the soft edge of the picture hides it,
 * leaving fresh footprints that continue the trail.
 */
const WAVE_AT = 0.9;
const WAVE = { rotate: [0, 16, -8, 14, -6, 0] };
const WAVE_FOR = 1.6;
const WAVES = 2;
const ARM_DOWN = -120; // the raised arm swings down to hang beside the body
const WALK_AT = WAVE_AT + WAVES * WAVE_FOR + 0.5;
const WALK_FOR = 2.8;
const WALK = { x: 120, y: 19 }; // along the path, which runs slightly downhill to the right
const STEPS = 8;

// The trail continues with the same zigzag and growth as the Figma footprints.
const last = outroSteps[outroSteps.length - 1];
const newSteps: Array<{ cx: number; cy: number; rx: number; ry: number; at: number }> = [];
for (let i = 1, cy = last.cy; i <= 6; i++) {
  cy += i % 2 === 1 ? -2.07 : 6.74;
  const cx = last.cx + 17 * i;
  const rx = last.rx + 0.12 * i;
  // a print appears once the walker's centre has passed it
  const at = WALK_AT + WALK_FOR * Math.max(0, (cx - 253.5) / WALK.x);
  newSteps.push({ cx, cy, rx, ry: rx / 2, at });
}

const alternate = (n: number, a: number | string, b: number | string) => [
  0,
  ...Array.from({ length: n }, (_, i) => (i % 2 === 0 ? a : b)),
  0,
];

export function OutroScene() {
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate();

  useTimeline(
    newSteps.filter((s) => s.cx < 336).map((s) => [s.at, () => sound.step(true)]),
    !reduce,
  );

  useEffect(() => {
    if (reduce) return;
    let alive = true;
    const run = async () => {
      await new Promise((r) => setTimeout(r, WAVE_AT * 1000));
      for (let i = 0; i < WAVES && alive; i++) {
        void animate('[data-marks]', { opacity: [0.2, 1, 0.25, 1, 0.25, 1] }, { duration: WAVE_FOR, ease: 'easeInOut' });
        await animate('[data-arm]', WAVE, { duration: WAVE_FOR, ease: EASE_IN_OUT });
      }
      if (!alive) return;
      void animate('[data-marks]', { opacity: 0 }, { duration: 0.25 });
      await animate('[data-arm]', { rotate: ARM_DOWN }, { duration: 0.5, ease: EASE_IN_OUT });
      if (!alive) return;
      const t = { duration: WALK_FOR, ease: 'easeInOut' as const };
      void animate('[data-leg-front]', { rotate: alternate(STEPS, 17, -17) }, t);
      void animate('[data-leg-back]', { rotate: alternate(STEPS, -17, 17) }, t);
      void animate('[data-upper]', { y: alternate(STEPS, '-0.6%', '0%') }, t);
      await animate(
        '[data-walker]',
        { x: ['0%', `${(WALK.x / 356) * 100}%`], y: ['0%', `${(WALK.y / 306) * 100}%`] },
        { duration: WALK_FOR, ease: [0.4, 0, 0.9, 1] },
      );
    };
    void run();
    return () => {
      alive = false;
    };
  }, [animate, reduce]);

  return (
    <Scene label="Morning on the same road. The sun rises, the mascot waves goodbye and walks on along the path.">
      <div ref={scope} className="absolute inset-0">
        <Layer src={sky} />
        <Layer
          src={sun}
          initial={reduce ? false : { y: '16%', opacity: 0.4 }}
          animate={{ y: '0%', opacity: 1 }}
          transition={{ duration: 1.5, delay: 0.2, ease: EASE_OUT }}
        />
        <Layer src={land} />
        {outroSteps.map((s, i) => (
          <Dot key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} color="rgba(117, 107, 95, 0.45)" />
        ))}
        {!reduce &&
          newSteps.map((s, i) => (
            <Dot
              key={`new-${i}`}
              cx={s.cx}
              cy={s.cy}
              rx={s.rx}
              ry={s.ry}
              color="rgba(117, 107, 95, 0.45)"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: s.at, ease: EASE_OUT }}
            />
          ))}
        <div data-walker className="absolute inset-0">
          <Layer src={shadow} />
          <Layer src={legBack} data-leg-back style={{ transformOrigin: HIP }} />
          <Layer src={legFront} data-leg-front style={{ transformOrigin: HIP }} />
          <div data-upper className="absolute inset-0">
            <Layer src={torso} />
            <Layer src={arm} data-arm style={{ transformOrigin: SHOULDER }} />
            <Layer src={marks} data-marks style={{ opacity: reduce ? 1 : 0 }} />
          </div>
        </div>
      </div>
    </Scene>
  );
}

/* Figma «Recap · Outro · D.4» */
export function Outro({ onDone }: { onDone: () => void }) {
  const fadeUp = useFadeUp();
  useTimeline([[0.2, () => sound.chord()]]);
  return (
    <>
      <main className="flex flex-1 flex-col items-center justify-center gap-6">
        <motion.div {...fadeUp(0.05, 6)} className="w-full px-5">
          <OutroScene />
        </motion.div>
        <motion.h1 {...fadeUp(0.5)} className="px-5 text-center text-title-sm text-ink">
          Now let's keep going. See you next week.
        </motion.h1>
      </main>
      <motion.div {...fadeUp(0.7)} className="shrink-0 px-5">
        <Button className="w-full" onClick={onDone}>
          Done
        </Button>
      </motion.div>
    </>
  );
}
