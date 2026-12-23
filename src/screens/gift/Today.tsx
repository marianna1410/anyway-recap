import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import skyBitmap from '../../assets/bitmaps/gift-sheet-sky.webp';
import giftAsset from '../../assets/figma/asset-gift.svg';
import checkDone from '../../assets/figma/check-done.svg';
import checkTodo from '../../assets/figma/check-todo.svg';
import confettiCorner from '../../assets/figma/confetti-corner.svg';
import sheetArm from '../../assets/figma/gift-sheet-arm.svg';
import sheetBack from '../../assets/figma/gift-sheet-back.svg';
import sheetEyes from '../../assets/figma/gift-sheet-eyes.svg';
import sheetHead from '../../assets/figma/gift-sheet-head.svg';
import sheetPoint from '../../assets/figma/gift-sheet-point.svg';
import sheetSmile from '../../assets/figma/gift-sheet-smile.svg';
import sheetGift from '../../assets/figma/gift-sheet-gift.svg';
import spark1 from '../../assets/figma/gift-sheet-spark-1.svg';
import spark2 from '../../assets/figma/gift-sheet-spark-2.svg';
import spark3 from '../../assets/figma/gift-sheet-spark-3.svg';
import tabBar from '../../assets/figma/tab-bar.svg';
import weekStrip from '../../assets/figma/week-strip.svg';
import { sound } from '../../audio/sound';
import { Button } from '../../components/Button';
import { ScreenPortal } from '../../components/Device';
import { ArrowIcon, CloseIcon, MoreIcon, PlusIcon } from '../../components/Icons';
import { EASE_IN_OUT, EASE_OUT, useTimeline } from '../../motion/kit';
import type { GiftScreen } from '../../prototypes/Gift';
import { Part, Twinkle } from './Part';

export type TodayState = 'today' | 'sheet' | 'card';
/* Focus without scrolling: a focused button inside a sheet that is still off-screen made the browser
   scroll the whole phone, and Today jumped. */
const focusQuietly = (el: HTMLElement | null) => el?.focus({ preventScroll: true });

const SHEET_DELAY = 950; // ms between the check and the sheet

/* Figma «Today — check-in 30 (coach mark)», «… (sheet after the 30th check-in)» and «… (card, same day)».
   Only the marked habit, the sheet and the reward card react; the rest of Today is scenery. */
export function Today({ state, go }: { state: TodayState; go: (s: GiftScreen) => void }) {
  const [checked, setChecked] = useState(state !== 'today');
  const [cardHeight, setCardHeight] = useState(82);
  const card = useRef<HTMLLIElement>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // on narrow phones the habit takes more lines: the highlight follows its real height
  useLayoutEffect(() => {
    const measure = () => card.current && setCardHeight(card.current.offsetHeight);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const check = () => {
    setChecked(true);
    sound.pop();
    timer.current = window.setTimeout(() => go('sheet'), SHEET_DELAY);
  };

  return (
    <div className="flex h-full flex-col">
      <main className="scroll-quiet flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 pb-4" style={{ paddingTop: 'var(--today-top, 4px)' }} inert={state === 'sheet'}>
        <header className="flex h-[62px] shrink-0 items-start justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-title text-ink">Hi, Monika</h1>
            <p className="text-body text-muted">Nice to see you!</p>
          </div>
          <div className="flex gap-2" aria-hidden="true">
            <span className="grid size-11 place-items-center rounded-md bg-surface text-ink">
              <PlusIcon />
            </span>
            <span className="grid size-11 place-items-center rounded-md bg-ink font-serif text-[20px] leading-7 font-semibold text-on-ink">M</span>
          </div>
        </header>
        <img src={weekStrip} alt="Wednesday 28, today" draggable={false} className="h-[72px] w-full shrink-0" />
        {state === 'card' && <RewardCard onOpen={() => go('wrapped')} />}
        <ul className="flex flex-col gap-3">
          <Habit ref={card} name="Read 10 pages" why="so I can pass the final exam" done={checked} spark={state === 'today'} />
          <Habit name="Run for 5 min" why="to play with my kids without getting winded" done={false} />
        </ul>
      </main>
      <img src={tabBar} alt="" draggable={false} className="h-auto w-full shrink-0" />

      <ScreenPortal slot="overlay">
        <AnimatePresence>
          {state === 'today' && <CoachMark key="coach" checked={checked} height={cardHeight} onCheck={check} />}
          {state === 'sheet' && <RewardSheet key="sheet" onOpen={() => go('wrapped')} onClose={() => go('card')} />}
        </AnimatePresence>
      </ScreenPortal>
    </div>
  );
}

function Habit({ name, why, done, spark, ref }: { name: string; why: string; done: boolean; spark?: boolean; ref?: Ref<HTMLLIElement> }) {
  return (
    <li ref={ref} className="flex items-center gap-4 rounded-lg bg-surface py-4 pr-1 pl-4">
      <span className="relative size-8 shrink-0" role="img" aria-label={done ? 'Done today' : 'Not done yet'}>
        <img src={checkTodo} alt="" draggable={false} className="absolute inset-0" />
        <motion.img
          src={checkDone}
          alt=""
          draggable={false}
          className="absolute inset-0"
          initial={false}
          animate={done ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.3 }}
          transition={{ type: 'spring', stiffness: 520, damping: 17, opacity: { duration: 0.12 } }}
        />
        {done && spark && <CheckSpark />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="text-subheading text-ink">{name}</h2>
        <p className="text-caption text-muted">{why}</p>
      </div>
      <span className="grid size-11 shrink-0 place-items-center" aria-hidden="true">
        <MoreIcon />
      </span>
    </li>
  );
}

/* Short rays that fly out of the ring at the moment of the check */
function CheckSpark() {
  if (useReducedMotion()) return null;
  return (
    <span className="absolute top-1/2 left-1/2" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} className="absolute" style={{ rotate: `${i * 45}deg` }}>
          <motion.span
            className="absolute -left-px block h-2 w-0.5 rounded-full"
            style={{ background: i % 2 ? 'var(--clay-400)' : 'var(--color-accent)' }}
            initial={{ y: -18, opacity: 0, scaleY: 0.4 }}
            animate={{ y: -32, opacity: [0, 1, 0], scaleY: 1 }}
            transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT, opacity: { duration: 0.55, times: [0, 0.3, 1] } }}
          />
        </span>
      ))}
    </span>
  );
}

function RewardCard({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="relative h-[120px] w-full shrink-0 overflow-hidden rounded-lg bg-accent text-left text-on-accent transition-transform duration-150 active:scale-[0.985]"
    >
      <img src={confettiCorner} alt="" draggable={false} className="absolute top-0 right-0" />
      <span className="flex h-[102px] items-center gap-4 pr-4 pl-5">
        <img src={giftAsset} width={48} height={48} alt="" draggable={false} />
        <span className="flex flex-1 flex-col gap-1">
          <span className="text-subheading">Open your reward</span>
          <span className="flex items-center justify-between gap-2">
            <span className="text-caption text-on-accent-muted">Read 10 pages · 30 of 30 days</span>
            <ArrowIcon className="shrink-0" />
          </span>
        </span>
      </span>
      <span className="block h-[18px] bg-ink pt-2">
        <svg className="block h-0.5 w-full" aria-hidden="true">
          <line x1="-6" y1="1" x2="110%" y2="1" stroke="var(--color-on-accent)" strokeWidth="1.8" strokeDasharray="10 6" strokeLinecap="round" />
        </svg>
      </span>
    </button>
  );
}

/* Demo layer, not part of the app: everything is dimmed except the habit to check off. */
/* After the check only the tip goes: the dimming stays and passes to the sheet's scrim, so Today never flashes. */
function CoachMark({ height, checked, onCheck }: { height: number; checked: boolean; onCheck: () => void }) {
  const reduce = useReducedMotion();
  const pulse = (delay: number) =>
    reduce ? {} : { animate: { scale: [0.86, 1.1, 0.86] }, transition: { duration: 1.8, delay, ease: EASE_IN_OUT, repeat: Infinity } };
  // the first habit card sits 182 px below the top padding of Today
  const top = 'calc(var(--screen-top) + var(--today-top, 4px) + 182px)';
  return (
    <motion.div
      className="pointer-events-auto absolute inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.3 } }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      <button
        type="button"
        ref={focusQuietly}
        disabled={checked}
        onClick={onCheck}
        aria-describedby="coach-tip"
        aria-label="Check off Read 10 pages"
        className="absolute inset-x-5 rounded-lg outline-2 outline-offset-0 outline-surface shadow-[0_0_0_2000px_var(--color-scrim)]"
        style={{ top, height }}
      >
        <span className={`absolute inset-0 transition-opacity duration-200 ${checked ? 'opacity-0' : ''}`}>
          <motion.span {...pulse(0.12)} className="absolute top-1/2 left-8 size-16 -translate-1/2 rounded-full bg-accent/8" />
          <motion.span {...pulse(0)} className="absolute top-1/2 left-8 size-11 -translate-1/2 rounded-full bg-accent/16" />
        </span>
      </button>
      <div className={`pointer-events-none absolute left-5 w-[264px] transition-opacity duration-200 ${checked ? 'opacity-0' : ''}`} style={{ top: `calc(${top} + ${height + 4}px)` }}>
        <svg className="ml-6 block" width="16" height="8" aria-hidden="true">
          <path d="M0 8 8 0l8 8Z" fill="var(--color-ink)" />
        </svg>
        <div id="coach-tip" className="flex flex-col gap-1 rounded-md bg-ink px-4 py-3">
          <p className="text-caption-semibold text-line">Demo</p>
          <p className="text-body text-on-ink">Check off the habit to unlock your gift.</p>
        </div>
      </div>
    </motion.div>
  );
}

/*
 * A small scene, 5.4 s, that plays again after a pause. The gift hops → the mascot looks at it, the mouth
 * drops open and a hand goes up to it → then it looks back at us and points at the gift.
 */
const SCENE = 5.4;
const act = (times: number[], ease: 'easeInOut' | 'linear' = 'easeInOut') => ({
  duration: SCENE,
  times: times.map((t) => t / SCENE),
  delay: 0.5,
  repeat: Infinity,
  repeatDelay: 1.6,
  ease,
});
const LOOK = [0, 0.7, 1, 2.9, 3.25, SCENE]; // to the gift and back to us
const GASP = [0, 1, 1.08, 3, 3.08, SCENE]; // smile ↔ open mouth

function GiftOnTheRoad() {
  const reduce = useReducedMotion();
  const box = [353, 220] as const;
  const neck = { transformOrigin: `${(113.5 / 353) * 100}% ${(94 / 220) * 100}%` };
  return (
    <>
      <Part src={sheetBack} />
      <Twinkle src={spark1} at={[178.4, 147, ...box]} />
      <Twinkle src={spark2} at={[126.4, 155.3, ...box]} delay={0.5} />
      <Twinkle src={spark3} at={[185.5, 172.8, ...box]} delay={1} />
      <Part
        src={sheetGift}
        origin={[153.5, 196, ...box]}
        move={{
          y: ['0%', '0%', '-7%', '0%', '0%', '-9%', '0%', '0%', '-5%', '0%', '0%', '-7%', '0%', '0%'],
          scaleY: [1, 0.86, 1.06, 0.9, 0.86, 1.07, 0.88, 1, 1.04, 1, 0.88, 1.06, 0.9, 1],
          rotate: [0, 0, -5, 0, 0, 6, 0, 0, -3, 0, 0, 5, 0, 0],
        }}
        transition={act([0, 0.12, 0.34, 0.56, 0.68, 0.94, 1.2, 1.8, 2, 2.2, 3.7, 3.94, 4.18, SCENE])}
      />
      {/* hangs by the side, then points: twice, to be sure we got it */}
      <Part
        src={sheetPoint}
        origin={[113.8, 111.6, ...box]}
        from={{ rotate: 32 }}
        move={{ rotate: [32, 32, -8, 4, -8, 0, 0, 32] }}
        transition={act([0, 3.2, 3.55, 3.8, 4.05, 4.3, 5, SCENE])}
      />
      <motion.div
        className="absolute inset-0"
        style={neck}
        animate={reduce ? undefined : { rotate: [0, 0, 9, 7, 9, -3, 0, 0] }}
        transition={act([0, 0.7, 1, 2, 2.9, 3.25, 3.6, SCENE])}
      >
        <Part src={sheetHead} />
        <motion.div
          className="absolute inset-0"
          animate={reduce ? undefined : { x: ['0%', '0%', '4.4%', '4.4%', '0%', '0%'], y: ['0%', '0%', '3%', '3%', '0%', '0%'] }}
          transition={act(LOOK)}
        >
          <Part src={sheetEyes} origin={[110, 62, ...box]} move={{ scale: [1, 1, 1.07, 1.07, 1, 1] }} transition={act(GASP)} />
          <Part src={sheetSmile} move={{ opacity: [1, 1, 0, 0, 1, 1] }} transition={act(GASP, 'linear')} />
          <motion.svg
            className="absolute inset-0 size-full"
            viewBox="0 0 353 220"
            style={{ transformOrigin: `${(112 / 353) * 100}% ${(75 / 220) * 100}%` }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={reduce ? undefined : { opacity: [0, 0, 1, 1, 0, 0], scale: [0.4, 0.4, 1, 1, 0.4, 0.4] }}
            transition={act(GASP)}
          >
            <path d="M112 70.6c2.3 0 3.7 2 3.6 4.5-.1 2.6-1.6 4.4-3.8 4.3-2.2-.1-3.5-1.9-3.4-4.4.1-2.5 1.5-4.4 3.6-4.4Z" fill="var(--color-ink)" />
          </motion.svg>
        </motion.div>
      </motion.div>
      {/* one arm: raised to say hello, brought to the mouth in surprise */}
      <Part
        src={sheetArm}
        origin={[113.8, 111.6, ...box]}
        move={{ rotate: [0, 0, 76, 71, 76, 0, 10, 0, 0], scale: [1, 1, 0.82, 0.82, 0.82, 1, 1, 1, 1] }}
        transition={act([0, 1, 1.35, 2, 2.85, 3.25, 3.5, 3.75, SCENE])}
      />
    </>
  );
}

function RewardSheet({ onOpen, onClose }: { onOpen: () => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  useTimeline([[0.2, () => sound.chime()]]);
  return (
    <div className="pointer-events-auto absolute inset-0" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <motion.div
        className="absolute inset-0 bg-scrim"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.3 } }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 rounded-t-xl bg-surface shadow-overlay"
        style={{ paddingBottom: 'calc(20px + var(--sheet-inset, 0px))' }}
        initial={reduce ? { opacity: 0 } : { y: '100%' }}
        animate={reduce ? { opacity: 1 } : { y: 0, transition: { duration: 0.45, ease: EASE_OUT } }}
        exit={reduce ? { opacity: 0 } : { y: '100%', transition: { duration: 0.25, ease: 'easeIn' } }}
      >
        <span className="mx-auto block h-3 w-8 pt-2" aria-hidden="true">
          <span className="block h-1 rounded-full bg-line" />
        </span>
        <div className="flex flex-col gap-6 px-5 pt-2">
          <div
            role="img"
            aria-label="The mascot stops by the road, waves and points at a wrapped gift."
            className="relative aspect-[353/220] w-full overflow-hidden rounded-lg"
          >
            <img src={skyBitmap} alt="" draggable={false} className="absolute inset-0 size-full" />
            <GiftOnTheRoad />
          </div>
          <div className="flex flex-col gap-2 text-center">
            <h2 id="sheet-title" className="text-title-sm text-ink">
              Hold on, a gift on the road
            </h2>
            <p className="text-body text-muted">Let’s open what you promised yourself.</p>
          </div>
          <div className="flex flex-col gap-3 text-center">
            <Button ref={focusQuietly} className="w-full" onClick={onOpen}>
              Pick up my gift
            </Button>
            <p className="text-caption text-muted">You can open it anytime in Rewards.</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close, open the gift later"
          onClick={onClose}
          className="absolute top-7 right-7 grid size-11 place-items-center rounded-md bg-surface text-ink"
        >
          <CloseIcon />
        </button>
      </motion.div>
    </div>
  );
}
