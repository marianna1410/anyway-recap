import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react';
import { sound, unlockAudio } from './audio/sound';
import { Device } from './components/Device';
import { RecapTop } from './components/RecapTop';
import { EASE_OUT } from './motion/kit';
import { Welcome } from './screens/Welcome';
import { Intro } from './screens/Intro';
import { ACTIVE, Habit, QUIET } from './screens/Habit';
import { Journaling } from './screens/Journaling';
import { pickAdvice, ScrollOpened, ScrollsPick } from './screens/Scrolls';
import { Outro } from './screens/Outro';

const STORIES = ['intro', 'active', 'quiet', 'journal', 'scroll', 'outro'] as const;
type Story = (typeof STORIES)[number];

const STORY_NAMES: Record<Story, string> = {
  intro: 'Intro',
  active: 'Active week',
  quiet: 'Quiet week',
  journal: 'Journaling',
  scroll: 'Scroll for the week ahead',
  outro: 'Outro',
};

/** `?screen=active` (and `&advice=2`) opens a screen directly: handy for review and QA. */
function initialState() {
  const p = new URLSearchParams(window.location.search);
  const screen = p.get('screen');
  if (!screen || screen === 'welcome') return { view: 'welcome' as const, index: 0, advice: null };
  if (screen === 'opened') return { view: 'recap' as const, index: 4, advice: Number(p.get('advice') ?? 0) % 3 };
  const index = STORIES.indexOf(screen as Story);
  return { view: index >= 0 ? ('recap' as const) : ('welcome' as const), index: Math.max(0, index), advice: null };
}

const EMPTY_JOURNAL = ['', '', ''];

/* Story change: a soft 24 px slide with a fade, mirrored when going back. */
const storyVariants: Variants = {
  enter: (d: { dir: number; reduce: boolean }) => ({ x: d.reduce ? 0 : 24 * d.dir, opacity: 0 }),
  center: (d: { dir: number; reduce: boolean }) => ({
    x: 0,
    opacity: 1,
    transition: { duration: d.reduce ? 0.15 : 0.34, ease: EASE_OUT },
  }),
  exit: (d: { dir: number; reduce: boolean }) => ({
    x: d.reduce ? 0 : -24 * d.dir,
    opacity: 0,
    transition: { duration: d.reduce ? 0.12 : 0.2, ease: 'easeIn' },
  }),
};

export default function App() {
  const init = useRef(initialState()).current;
  const reduce = !!useReducedMotion();
  const [view, setView] = useState<'welcome' | 'recap'>(init.view);
  const [index, setIndex] = useState(init.index);
  const [dir, setDir] = useState(1);
  const [advice, setAdvice] = useState<number | null>(init.advice);
  const [nudge, setNudge] = useState(0);
  const [journal, setJournal] = useState<string[]>(EMPTY_JOURNAL);
  const story = STORIES[index];

  const goTo = useCallback((i: number, d: number) => {
    setDir(d);
    setAdvice(null); // the scroll story always starts with a fresh pick
    setIndex(i);
  }, []);

  const next = useCallback(() => {
    if (story === 'scroll' && advice === null) {
      setNudge((n) => n + 1); // pick a scroll first
      return;
    }
    if (index < STORIES.length - 1) goTo(index + 1, 1);
  }, [story, advice, index, goTo]);

  const prev = useCallback(() => {
    if (index > 0) goTo(index - 1, -1);
  }, [index, goTo]);

  const close = useCallback(() => {
    setView('welcome');
    setIndex(0);
    setDir(1);
    setAdvice(null);
    setJournal(EMPTY_JOURNAL);
  }, []);

  const start = () => {
    unlockAudio(); // Start is the user gesture that lets the browser play sound
    sound.chime();
    setIndex(0);
    setDir(1);
    setView('recap');
  };

  // Keyboard: ← → move between stories, Esc closes (inside a text field Esc only leaves the field)
  useEffect(() => {
    if (view !== 'recap') return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.tagName === 'TEXTAREA' || el.tagName === 'INPUT';
      if (e.key === 'Escape') {
        if (typing) el.blur();
        else close();
      } else if (!typing && e.key === 'ArrowRight') {
        unlockAudio();
        next();
      } else if (!typing && e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, next, prev, close]);

  // Tap zones: left third goes back, the rest goes forward. Controls never page.
  const onStageClick = (e: MouseEvent<HTMLDivElement>) => {
    unlockAudio();
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, textarea, label, [data-no-nav]')) return;
    const focused = document.activeElement as HTMLElement | null;
    if (focused && (focused.tagName === 'TEXTAREA' || focused.tagName === 'INPUT')) {
      focused.blur(); // first tap only hides the keyboard
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    if (x < 1 / 3) prev();
    else next();
  };

  const custom = { dir, reduce };

  return (
    <Device>
      <AnimatePresence>
        {view === 'welcome' ? (
          <motion.div
            key="welcome"
            className="scroll-quiet absolute inset-0 overflow-x-hidden overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.3 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            <Welcome onStart={start} />
          </motion.div>
        ) : (
          <motion.div
            key="recap"
            className="no-select absolute inset-0 flex flex-col pt-2"
            onClick={onStageClick}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.985 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 0.35, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            <RecapTop index={index} total={STORIES.length} onClose={close} />
            <p className="sr-only" aria-live="polite">
              {`Story ${index + 1} of ${STORIES.length}: ${STORY_NAMES[story]}`}
            </p>
            <div className="relative min-h-0 flex-1">
              <AnimatePresence custom={custom}>
                <motion.section
                  key={story}
                  custom={custom}
                  variants={storyVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="scroll-quiet absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain"
                  aria-roledescription="story"
                  aria-label={STORY_NAMES[story]}
                >
                  {/* Short screens scroll instead of squeezing the layout. overflow: clip keeps entrance
                      motion (elements rising into place) from ever creating scrollable overflow. */}
                  <div className="flex min-h-full flex-col overflow-clip pb-4">
                  {story === 'intro' && <Intro onNext={next} />}
                  {story === 'active' && <Habit data={ACTIVE} onNext={next} />}
                  {story === 'quiet' && <Habit data={QUIET} onNext={next} />}
                  {story === 'journal' && (
                    <Journaling
                      values={journal}
                      onChange={(i, v) => setJournal((j) => j.map((x, k) => (k === i ? v : x)))}
                      onSkip={next}
                      onSave={next}
                    />
                  )}
                  {story === 'scroll' &&
                    (advice === null ? (
                      <ScrollsPick nudge={nudge} onPicked={() => setAdvice(pickAdvice())} />
                    ) : (
                      <ScrollOpened advice={advice} onNext={next} />
                    ))}
                  {story === 'outro' && <Outro onDone={close} />}
                  </div>
                </motion.section>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Device>
  );
}
