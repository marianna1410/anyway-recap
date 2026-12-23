import { useEffect } from 'react';
import { useAnimate, useReducedMotion } from 'motion/react';
import welcomeHead from '../assets/figma/mascot-welcome-head.svg';
import welcomeEyes from '../assets/figma/mascot-welcome-eyes.svg';
import welcomeBody from '../assets/figma/mascot-welcome-body.svg';
import welcomeArm from '../assets/figma/mascot-welcome-arm.svg';
import welcomeArmRaised from '../assets/figma/mascot-welcome-arm-raised.svg';
import quietHead from '../assets/figma/mascot-quiet-head.svg';
import quietEyes from '../assets/figma/mascot-quiet-eyes.svg';
import quietBody from '../assets/figma/mascot-quiet-body.svg';
import quietArm from '../assets/figma/mascot-quiet-arm.svg';
import { EASE_IN_OUT, EASE_OUT } from '../motion/kit';

/* Mascot avatar (Figma «Mascot avatar»): circle in color/chip-habit, a shade darker (color/badge) on the hub, the figure is clipped by it.
   Head, eyes, body and the right arm are separate layers so they can move on their own. */
const sets: Record<96 | 48, { head: string; eyes: string; body: string; arm: string; armRaised?: string }> = {
  96: { head: welcomeHead, eyes: welcomeEyes, body: welcomeBody, arm: welcomeArm, armRaised: welcomeArmRaised },
  48: { head: quietHead, eyes: quietEyes, body: quietBody, arm: quietArm },
};

// Pivots in % of the avatar box, taken from the Figma geometry (96 px avatar):
const EYES_ORIGIN = '50% 46%'; // eye line
const NECK_ORIGIN = '50% 81%'; // where the body line starts
const SHOULDER_ORIGIN = '51.04% 89.58%'; // arms meet the body at (49, 86)
// The raised arm is a separate arc (hand at mouth level, round tip). Turned by this angle it lies
// along the resting arm, so the two can swap without a visible jump.
const ARM_DOWN = 72.6;

const wait = (s: number) => new Promise((r) => setTimeout(r, s * 1000));

type Behaviour = 'still' | 'wave' | 'nod';

export function MascotAvatar({ size, behaviour = 'still', delay = 0 }: { size: 96 | 48; behaviour?: Behaviour; delay?: number }) {
  const s = sets[size];
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate();

  useEffect(() => {
    if (reduce || behaviour === 'still') return;
    let alive = true;
    let idle = 0;
    const blink = () => animate('[data-eyes]', { scaleY: [1, 0.12, 1] }, { duration: 0.2, ease: 'easeInOut' });

    const run = async () => {
      await wait(delay);
      if (!alive) return;
      if (behaviour === 'wave') {
        blink();
        await wait(0.3);
        if (!alive) return;
        // raise the arm: the resting arm hands over to the raised arc as it swings up
        void animate('[data-arm]', { opacity: 0 }, { duration: 0.15 });
        await animate(
          '[data-arm-up]',
          { opacity: [0, 1], rotate: [ARM_DOWN, 0] },
          { duration: 0.5, ease: EASE_OUT, opacity: { duration: 0.15 } },
        );
        if (!alive) return;
        // wave twice, the head leans in a little
        void animate('[data-head]', { rotate: [0, -3, -2, -3, 0] }, { duration: 1.3, ease: EASE_IN_OUT });
        await animate('[data-arm-up]', { rotate: [0, 12, -4, 12, -2, 0] }, { duration: 1.3, ease: EASE_IN_OUT });
        if (!alive) return;
        // lower it and hand back to the resting arm
        void animate('[data-arm-up]', { rotate: ARM_DOWN }, { duration: 0.45, ease: 'easeIn' });
        void animate('[data-arm-up]', { opacity: 0 }, { duration: 0.15, delay: 0.3 });
        await animate('[data-arm]', { opacity: 1 }, { duration: 0.15, delay: 0.3 });
      } else {
        // a soft double nod: the head dips and tilts a little
        await animate(
          '[data-head]',
          { y: [0, 1.6, 0, 1.2, 0], rotate: [0, 5, 0, 3, 0] },
          { duration: 1.2, ease: EASE_IN_OUT },
        );
      }
      // then just blink now and then
      const loop = () => {
        idle = window.setTimeout(() => {
          if (!alive) return;
          blink();
          loop();
        }, 3000 + Math.random() * 2200);
      };
      loop();
    };
    void run();
    return () => {
      alive = false;
      window.clearTimeout(idle);
    };
  }, [animate, behaviour, delay, reduce]);

  const layer = 'absolute inset-0 size-full';
  return (
    <div
      ref={scope}
      className={`relative shrink-0 overflow-hidden rounded-full ${size === 96 ? 'bg-badge' : 'bg-chip-habit'}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <div data-head className={layer} style={{ transformOrigin: NECK_ORIGIN }}>
        <img src={s.head} alt="" draggable={false} className={layer} />
        <img src={s.eyes} alt="" draggable={false} data-eyes className={layer} style={{ transformOrigin: EYES_ORIGIN }} />
      </div>
      <img src={s.body} alt="" draggable={false} className={layer} />
      <img src={s.arm} alt="" draggable={false} data-arm className={layer} />
      {s.armRaised && (
        <img
          src={s.armRaised}
          alt=""
          draggable={false}
          data-arm-up
          className={layer}
          style={{ transformOrigin: SHOULDER_ORIGIN, opacity: 0, transform: `rotate(${ARM_DOWN}deg)` }}
        />
      )}
    </div>
  );
}
