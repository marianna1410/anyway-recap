import { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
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

const SHOULDER = `${(264.5 / 356) * 100}% ${(212 / 306) * 100}%`;
const WAVE_AT = 0.95;
const WAVE = { rotate: [0, 16, -8, 14, -6, 0] };
const WAVE_T = { duration: 1.6, ease: EASE_IN_OUT, repeat: Infinity, repeatDelay: 4.2 };

export function OutroScene() {
  const reduce = useReducedMotion();
  return (
    <Scene label="Morning on the same road. The sun rises and the mascot waves goodbye.">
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
      <Layer src={shadow} />
      <Layer src={legBack} />
      <Layer src={legFront} />
      <Layer src={torso} />
      <Layer
        src={arm}
        style={{ transformOrigin: SHOULDER }}
        animate={reduce ? undefined : WAVE}
        transition={{ ...WAVE_T, delay: WAVE_AT }}
      />
      <Layer
        src={marks}
        initial={reduce ? false : { opacity: 0 }}
        animate={reduce ? { opacity: 1 } : { opacity: [0, 1, 0.25, 1, 0.25, 1] }}
        transition={{ duration: 1.6, delay: WAVE_AT, repeat: Infinity, repeatDelay: 4.2, ease: 'easeInOut' }}
      />
    </Scene>
  );
}

/* Figma «Recap · Outro · D.4» */
export function Outro({ onDone }: { onDone: () => void }) {
  const fadeUp = useFadeUp();
  // background music while the outro is on screen; it fades out on Done, close or going back
  useTimeline([[0.25, () => sound.music.play('outro')]]);
  useEffect(() => () => sound.music.stop(), []);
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
