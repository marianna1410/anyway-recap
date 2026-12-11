import { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'motion/react';
import rosette from '../assets/figma/badge-rosette.svg';
import stepA1 from '../assets/figma/steps-active-1.svg';
import stepA2 from '../assets/figma/steps-active-2.svg';
import stepA3 from '../assets/figma/steps-active-3.svg';
import stepA4 from '../assets/figma/steps-active-4.svg';
import stepQ1 from '../assets/figma/steps-quiet-1.svg';
import stepQ2 from '../assets/figma/steps-quiet-2.svg';
import { sound } from '../audio/sound';
import { Button } from '../components/Button';
import { MascotAvatar } from '../components/MascotAvatar';
import { EASE_OUT, useFadeUp, useTimeline } from '../motion/kit';
import { steps_active_opacity, steps_quiet_opacity } from '../scenes/sceneData';
import { Hint } from './parts';

type HabitData = {
  name: string;
  why: string;
  thisWeek: string;
  total: number;
  countFrom: number;
  since: string;
  quiet: boolean;
};

export const ACTIVE: HabitData = {
  name: 'Read 10 pages',
  why: 'so I can pass the final exam',
  thisWeek: '+6 this week',
  total: 47,
  countFrom: 41,
  since: 'times you did it since Aug 4',
  quiet: false,
};

export const QUIET: HabitData = {
  name: 'Run for 5 min',
  why: 'to play with my kids without getting winded',
  thisWeek: '0 this week',
  total: 33,
  countFrom: 33, // a quiet week is not celebrated: no counting
  since: 'times you did it since Sep 7',
  quiet: true,
};

/*
 * Timelines (seconds). Active week: the steps walk down one by one, the tag pops,
 * then the rosette appears and counts up by the week's six.
 * Quiet week: everything arrives softly, then the mascot note slides up and the mascot nods.
 */
const T = {
  active: { steps: [0.35, 0.55, 0.75, 0.95], tag: 1.25, badge: 1.6, count: 1.75, countFor: 0.9, caption: 1.9 },
  quiet: { steps: [0.35, 0.65], tag: 0.85, badge: 1.0, count: 0, countFor: 0, caption: 1.15, note: 1.4, nod: 1.95 },
};

function Footprints({ quiet, times }: { quiet: boolean; times: number[] }) {
  const reduce = useReducedMotion();
  // the feet point down (heel on top, toes below), so the walk goes top → bottom
  const steps = quiet ? [stepQ1, stepQ2] : [stepA1, stepA2, stepA3, stepA4];
  return (
    <div
      className="relative w-[120px]"
      style={{ height: quiet ? 42 : 60, opacity: quiet ? steps_quiet_opacity : steps_active_opacity }}
      aria-hidden="true"
    >
      {steps.map((src, i) => {
        const order = i;
        return (
          <motion.img
            key={i}
            src={src}
            alt=""
            draggable={false}
            className="absolute top-0 left-0"
            initial={reduce ? false : { opacity: 0, y: quiet ? 0 : -5, scale: quiet ? 1 : 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: quiet ? 0.7 : 0.28, delay: times[order], ease: EASE_OUT }}
          />
        );
      })}
    </div>
  );
}

function useCountUp(from: number, to: number, delay: number, duration: number) {
  const reduce = useReducedMotion();
  const counts = !reduce && from !== to;
  const [value, setValue] = useState(counts ? from : to);
  useEffect(() => {
    if (!counts) return;
    let last = from;
    const controls = animate(from, to, {
      duration,
      delay,
      ease: EASE_OUT,
      onUpdate: (v) => {
        const r = Math.round(v);
        if (r !== last) {
          last = r;
          setValue(r);
          sound.tick();
        }
      },
    });
    return () => controls.stop();
  }, [counts, from, to, delay, duration]);
  return value;
}

function Badge({ data }: { data: HabitData }) {
  const reduce = useReducedMotion();
  const t = data.quiet ? T.quiet : T.active;
  const value = useCountUp(data.countFrom, data.total, t.count, t.countFor);
  const bumpAt = t.count + t.countFor;
  return (
    <motion.div
      className="relative grid size-[140px] place-items-center"
      initial={reduce ? false : { opacity: 0, scale: data.quiet ? 0.94 : 0.8, rotate: data.quiet ? 0 : -12 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={
        data.quiet
          ? { duration: 0.5, delay: t.badge, ease: EASE_OUT }
          : { type: 'spring', bounce: 0.35, duration: 0.7, delay: t.badge, opacity: { duration: 0.25, delay: t.badge } }
      }
    >
      <motion.div
        className="absolute inset-0"
        animate={reduce || data.quiet ? undefined : { scale: [1, 1, 1.05, 1] }}
        transition={{ duration: bumpAt + 0.35, times: [0, bumpAt / (bumpAt + 0.35), (bumpAt + 0.12) / (bumpAt + 0.35), 1] }}
      >
        <img src={rosette} alt="" draggable={false} className="size-full" />
      </motion.div>
      <span className="relative text-numeral text-ink tabular-nums" aria-hidden="true">
        {value}
      </span>
      <span className="sr-only">{data.total}</span>
    </motion.div>
  );
}

/* Figma «Recap · Habit, active week · D.4» and «Recap · Habit, quiet week · D.4» */
export function Habit({ data, onNext }: { data: HabitData; onNext: () => void }) {
  const reduce = useReducedMotion();
  const fadeUp = useFadeUp();
  const t = data.quiet ? T.quiet : T.active;

  useTimeline(
    [
      ...t.steps.map((at) => [at, () => sound.step(data.quiet)] as [number, () => void]),
      ...(data.quiet ? [] : ([[T.active.tag, () => sound.pop()]] as Array<[number, () => void]>)),
    ],
    !reduce,
  );

  return (
    <>
      <div className="flex shrink-0 flex-col gap-1 px-5 pt-4">
        <motion.h1 {...fadeUp(0.05)} className="text-title text-ink">
          {data.name}
        </motion.h1>
        <motion.p {...fadeUp(0.12)} className="text-body text-muted">
          {data.why}
        </motion.p>
      </div>

      <main className="flex flex-1 flex-col items-center gap-4 pt-8">
        <div className="flex flex-col items-center gap-2">
          <motion.span
            className={`inline-flex h-8 items-center rounded-sm px-3 text-body-semibold ${
              data.quiet ? 'bg-track text-ink' : 'bg-accent text-on-accent'
            }`}
            initial={reduce ? false : { opacity: 0, scale: data.quiet ? 1 : 0.5 }}
            animate={data.quiet ? { opacity: 1, scale: 1 } : { opacity: 1, scale: [0.5, 1.12, 1] }}
            transition={{ duration: data.quiet ? 0.45 : 0.5, delay: t.tag, ease: EASE_OUT }}
          >
            {data.thisWeek}
          </motion.span>
          <Footprints quiet={data.quiet} times={t.steps} />
          <Badge data={data} />
          <motion.p {...fadeUp(t.caption, 6)} className="text-center text-body text-ink">
            {data.since}
          </motion.p>
        </div>

        {data.quiet && (
          <motion.div
            className="mx-5 flex gap-3 self-stretch rounded-lg bg-surface p-4"
            {...fadeUp(T.quiet.note, 16)}
            transition={{ duration: reduce ? 0.2 : 0.5, delay: reduce ? 0 : T.quiet.note, ease: EASE_OUT }}
          >
            <MascotAvatar size={48} behaviour="nod" delay={T.quiet.nod} />
            <div className="flex flex-col items-start gap-1">
              <p className="text-body text-ink">
                Quiet weeks happen. If something about this habit doesn't fit anymore, you can change it.
              </p>
              <Button variant="text" trailingIcon>
                Change the habit or its plan
              </Button>
            </div>
          </motion.div>
        )}
      </main>
      <motion.div {...fadeUp(data.quiet ? 1.8 : 2.4, 0)} className="flex shrink-0 justify-center">
        <Hint onNext={onNext} />
      </motion.div>
    </>
  );
}
