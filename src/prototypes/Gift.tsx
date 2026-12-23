import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { sound, unlockAudio } from '../audio/sound';
import { ScreenPortal } from '../components/Device';
import { EASE_OUT } from '../motion/kit';
import { Opened, Road, Wrapped } from '../screens/gift/Ceremony';
import { preloadGift } from '../screens/gift/preload';
import { Today, type TodayState } from '../screens/gift/Today';

const SCREENS = ['today', 'sheet', 'card', 'wrapped', 'gift', 'road'] as const;
export type GiftScreen = (typeof SCREENS)[number];

const NAMES: Record<GiftScreen, string> = {
  today: 'Today, day 30 of the habit',
  sheet: 'A gift on the road',
  card: 'Today, the reward is waiting',
  wrapped: 'The wrapped gift',
  gift: 'The gift is open',
  road: 'The road goes on',
};

/** Which gift screen a `?screen=` value opens, or null if it is not one of them. */
export const giftStart = (screen: string | null) => SCREENS.find((s) => s === screen) ?? null;

/*
 * Gift ceremony: check off day 30 → sheet → wrapped gift → opened gift → the road goes on → hub.
 * Closing the sheet leaves the reward card on Today; the card opens the same ceremony.
 */
export function GiftPrototype({ start, onExit }: { start: GiftScreen; onExit: () => void }) {
  const [screen, setScreen] = useState<GiftScreen>(start);
  const reduce = useReducedMotion();
  const onToday = screen === 'today' || screen === 'sheet' || screen === 'card';

  useEffect(() => {
    void preloadGift();
    void sound.music.load('gift');
  }, []);

  // the music starts with the unwrapping and goes on over the last screen
  const musical = screen === 'gift' || screen === 'road';
  useEffect(() => (musical ? () => sound.music.stop(1.4) : undefined), [musical]);

  const go = useCallback((s: GiftScreen) => {
    unlockAudio();
    // never start unwrapping before the lid is there to cover the box
    // (the music gets up to 2.5 s; later than that it joins on the way)
    const track = Promise.race([sound.music.load('gift'), new Promise((r) => setTimeout(r, 2500))]);
    if (s === 'gift') void Promise.all([preloadGift(), track]).then(() => setScreen(s));
    else setScreen(s);
  }, []);

  // Esc: on the sheet it closes the sheet, elsewhere it leaves the prototype
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (screen === 'sheet') setScreen('card');
      else onExit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, onExit]);

  return (
    <div className="no-select absolute inset-0">
      <ScreenPortal slot="backdrop">
        <div className={`absolute inset-0 ${onToday ? 'paper-today' : 'paper-gift'}`} />
      </ScreenPortal>
      <p className="sr-only" aria-live="polite">
        {NAMES[screen]}
      </p>
      <AnimatePresence>
        <motion.div
          key={onToday ? 'today' : screen}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: reduce ? 0.15 : 0.35, ease: EASE_OUT } }}
          exit={{ opacity: 0, transition: { duration: reduce ? 0.1 : 0.2 } }}
        >
          {onToday && <Today state={screen as TodayState} go={go} />}
          {screen === 'wrapped' && <Wrapped onNext={() => go('gift')} onClose={onExit} />}
          {screen === 'gift' && <Opened onNext={() => go('road')} onClose={onExit} />}
          {screen === 'road' && <Road onNext={onExit} onClose={onExit} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
