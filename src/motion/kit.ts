import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useReducedMotion } from 'motion/react';
import { isSoundOn, onSoundChange, setSoundOn } from '../audio/sound';

/* Motion vocabulary: calm and warm. Only transform and opacity are animated. */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.45, 0, 0.55, 1];

/** Fade in with a short rise. Reduced motion keeps the fade and drops the rise. */
export function useFadeUp() {
  const reduce = useReducedMotion();
  return (delay = 0, distance = 8) => ({
    initial: { opacity: 0, y: reduce ? 0 : distance },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0.2 : 0.4, ease: EASE_OUT, delay: reduce ? 0 : delay },
  });
}

/** Fire callbacks at fixed times after mount (seconds). Used to keep sounds in step with motion. */
export function useTimeline(events: Array<[number, () => void]>, active = true) {
  const ref = useRef(events);
  ref.current = events;
  useEffect(() => {
    if (!active) return;
    const ids = ref.current.map(([t, fn]) => window.setTimeout(fn, t * 1000));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [active]);
}

/** Stable pseudo-random in [0, 1) per index: same twinkle pattern on every visit. */
export const seeded = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export function useSoundSetting() {
  const on = useSyncExternalStore(onSoundChange, isSoundOn, isSoundOn);
  return [on, () => setSoundOn(!on)] as const;
}
