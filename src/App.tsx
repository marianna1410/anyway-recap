import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { sound, unlockAudio } from './audio/sound';
import { Device } from './components/Device';
import { EASE_OUT } from './motion/kit';
import { giftStart, GiftPrototype, type GiftScreen } from './prototypes/Gift';
import { recapStart, RecapPrototype } from './prototypes/Recap';
import { Hub } from './screens/Hub';

type Route =
  | { view: 'hub' }
  | { view: 'recap'; start: { index: number; advice: number | null } }
  | { view: 'gift'; start: GiftScreen };

/** `?screen=active` or `?screen=wrapped` opens a screen directly: handy for review and QA. */
function readRoute(): Route {
  const p = new URLSearchParams(window.location.search);
  const screen = p.get('screen');
  const recap = recapStart(screen, p.get('advice'));
  if (recap) return { view: 'recap', start: recap };
  const gift = giftStart(screen);
  return gift ? { view: 'gift', start: gift } : { view: 'hub' };
}

/** Same page, another `?screen=`; other parameters (such as frame=figma) stay. */
function urlFor(screen: string | null) {
  const p = new URLSearchParams(window.location.search);
  p.delete('advice');
  if (screen) p.set('screen', screen);
  else p.delete('screen');
  const q = p.toString();
  return window.location.pathname + (q ? `?${q}` : '');
}

/*
 * The hub picks a prototype. Opening one adds a history entry, so the browser's Back
 * (and the back swipe on a phone) returns to the hub instead of leaving the site.
 */
export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const fromHub = useRef(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onPop = () => {
      fromHub.current = false;
      setRoute(readRoute());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = (view: 'recap' | 'gift') => {
    unlockAudio(); // the tap on a card is the gesture that lets the browser play sound
    if (view === 'recap') sound.chime();
    window.history.pushState(null, '', urlFor(view === 'recap' ? 'intro' : 'today'));
    fromHub.current = true;
    setRoute(view === 'recap' ? { view, start: { index: 0, advice: null } } : { view, start: 'today' });
  };

  const exit = useCallback(() => {
    if (fromHub.current) {
      window.history.back(); // popstate shows the hub
      return;
    }
    window.history.replaceState(null, '', urlFor(null));
    setRoute({ view: 'hub' });
  }, []);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={route.view}
        className="h-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: reduce ? 0.15 : 0.3, ease: EASE_OUT } }}
        exit={{ opacity: 0, transition: { duration: reduce ? 0.1 : 0.18 } }}
      >
        {route.view === 'hub' && <Hub onOpen={open} />}
        {route.view === 'recap' && (
          <Device onExit={exit}>
            <RecapPrototype start={route.start} onExit={exit} />
          </Device>
        )}
        {route.view === 'gift' && (
          <Device onExit={exit}>
            <GiftPrototype start={route.start} onExit={exit} />
          </Device>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
