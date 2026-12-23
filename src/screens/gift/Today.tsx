import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import skyBitmap from '../../assets/bitmaps/gift-sheet-sky.webp';
import giftAsset from '../../assets/figma/asset-gift.svg';
import checkDone from '../../assets/figma/check-done.svg';
import checkTodo from '../../assets/figma/check-todo.svg';
import confettiCorner from '../../assets/figma/confetti-corner.svg';
import sheetScene from '../../assets/figma/gift-sheet.svg';
import tabBar from '../../assets/figma/tab-bar.svg';
import weekStrip from '../../assets/figma/week-strip.svg';
import { Button } from '../../components/Button';
import { ScreenPortal } from '../../components/Device';
import { ArrowIcon, CloseIcon, MoreIcon, PlusIcon } from '../../components/Icons';
import { EASE_OUT } from '../../motion/kit';
import type { GiftScreen } from '../../prototypes/Gift';

export type TodayState = 'today' | 'sheet' | 'card';
const SHEET_DELAY = 700; // ms between the check and the sheet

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
    timer.current = window.setTimeout(() => go('sheet'), SHEET_DELAY);
  };

  return (
    <div className="flex h-full flex-col">
      <main className="scroll-quiet flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 pt-1 pb-4" inert={state === 'sheet'}>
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
          <Habit ref={card} name="Read 10 pages" why="so I can pass the final exam" done={checked} />
          <Habit name="Run for 5 min" why="to play with my kids without getting winded" done={false} />
        </ul>
      </main>
      <img src={tabBar} alt="" draggable={false} className="h-auto w-full shrink-0" />

      <ScreenPortal slot="overlay">
        <AnimatePresence>
          {state === 'today' && !checked && <CoachMark key="coach" height={cardHeight} onCheck={check} />}
          {state === 'sheet' && <RewardSheet key="sheet" onOpen={() => go('wrapped')} onClose={() => go('card')} />}
        </AnimatePresence>
      </ScreenPortal>
    </div>
  );
}

function Habit({ name, why, done, ref }: { name: string; why: string; done: boolean; ref?: Ref<HTMLLIElement> }) {
  return (
    <li ref={ref} className="flex items-center gap-4 rounded-lg bg-surface py-4 pr-1 pl-4">
      <span className="relative size-8 shrink-0" role="img" aria-label={done ? 'Done today' : 'Not done yet'}>
        <img src={checkTodo} alt="" draggable={false} className="absolute inset-0" />
        <img
          src={checkDone}
          alt=""
          draggable={false}
          className={`absolute inset-0 transition-opacity duration-200 ${done ? 'opacity-100' : 'opacity-0'}`}
        />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="text-subheading text-ink">{name}</h2>
        <p className="text-caption text-balance text-muted">{why}</p>
      </div>
      <span className="grid size-11 shrink-0 place-items-center" aria-hidden="true">
        <MoreIcon />
      </span>
    </li>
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
function CoachMark({ height, onCheck }: { height: number; onCheck: () => void }) {
  // the first habit card sits 186 px below the top of the app area
  const top = 'calc(var(--screen-top) + 186px)';
  return (
    <motion.div
      className="pointer-events-auto absolute inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.3 } }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
    >
      <button
        type="button"
        autoFocus
        onClick={onCheck}
        aria-describedby="coach-tip"
        aria-label="Check off Read 10 pages"
        className="absolute inset-x-5 rounded-lg outline-2 outline-offset-0 outline-surface shadow-[0_0_0_2000px_var(--color-scrim)]"
        style={{ top, height }}
      >
        <span className="absolute top-1/2 left-8 size-16 -translate-1/2 rounded-full bg-accent/8" />
        <span className="absolute top-1/2 left-8 size-11 -translate-1/2 rounded-full bg-accent/16" />
      </button>
      <div className="pointer-events-none absolute left-5 w-[264px]" style={{ top: `calc(${top} + ${height + 4}px)` }}>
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

function RewardSheet({ onOpen, onClose }: { onOpen: () => void; onClose: () => void }) {
  const reduce = useReducedMotion();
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
            <img src={sheetScene} alt="" draggable={false} className="absolute inset-0 size-full" />
          </div>
          <div className="flex flex-col gap-2 text-center">
            <h2 id="sheet-title" className="text-title-sm text-ink">
              Hold on, a gift on the road
            </h2>
            <p className="text-body text-muted">Let’s open what you promised yourself.</p>
          </div>
          <div className="flex flex-col gap-3 text-center">
            <Button autoFocus className="w-full" onClick={onOpen}>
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
