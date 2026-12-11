import { motion, useReducedMotion } from 'motion/react';
import { useSoundSetting, EASE_OUT } from '../motion/kit';
import { IconButton } from './Button';
import { CloseIcon, SoundOffIcon, SoundOnIcon } from './Icons';

/* Figma «Recap top»: 6 story segments (seen = color/ink, next = color/badge-border at 30%)
   and the header row: label, sound toggle, close. */
export function RecapTop({ index, total, onClose }: { index: number; total: number; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [soundOn, toggleSound] = useSoundSetting();
  return (
    <div className="flex flex-col gap-2 px-5">
      <div
        className="flex h-1 gap-1"
        role="progressbar"
        aria-label="Weekly recap progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={index + 1}
        aria-valuetext={`Story ${index + 1} of ${total}`}
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className="relative h-1 flex-1 overflow-hidden rounded-full bg-badge-border/30">
            <motion.span
              className="absolute inset-0 origin-left rounded-full bg-ink"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: i <= index ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 0.3, ease: EASE_OUT }}
            />
          </span>
        ))}
      </div>
      <div className="flex h-11 items-center justify-between">
        <p className="text-caption text-muted">Weekly recap</p>
        <div className="flex items-center">
          <IconButton label={soundOn ? 'Turn sound off' : 'Turn sound on'} aria-pressed={!soundOn} onClick={toggleSound}>
            {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
          </IconButton>
          <IconButton label="Close recap" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
