import { motion } from 'motion/react';
import logo from '../assets/figma/logo.svg';
import { Button } from '../components/Button';
import { MascotAvatar } from '../components/MascotAvatar';
import { useFadeUp } from '../motion/kit';

/* Figma «Recap · Welcome · prototype».
   Motion: the mascot rises in, blinks and waves; title, lead and the button follow one by one. */
export function Welcome({ onStart }: { onStart: () => void }) {
  const fadeUp = useFadeUp();
  return (
    <div className="flex min-h-full flex-col overflow-clip pt-2 pb-4">
      <motion.header {...fadeUp(0, 0)} className="flex h-11 shrink-0 items-center justify-between px-5">
        <img src={logo} width={44} height={44} alt="Anyway" draggable={false} />
        <p className="text-right text-caption text-muted">
          Designed by
          <br />
          Marianna
        </p>
      </motion.header>

      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-5">
        <motion.div {...fadeUp(0.1, 10)}>
          <MascotAvatar size={96} behaviour="wave" delay={0.55} />
        </motion.div>
        <div className="flex w-[339px] max-w-full flex-col gap-3 text-center">
          <motion.h1 {...fadeUp(0.3)} className="text-title text-ink">
            Hi! This is a weekly recap prototype
          </motion.h1>
          <motion.p {...fadeUp(0.42)} className="text-body text-muted">
            A habit app looks back at your week and lights up the small wins.
          </motion.p>
        </div>
      </main>

      <div className="flex shrink-0 flex-col gap-4 px-5">
        <motion.div {...fadeUp(0.56)}>
          <Button trailingIcon className="w-full" onClick={onStart}>
            Start
          </Button>
        </motion.div>
        <motion.p {...fadeUp(0.66, 0)} className="text-center text-caption text-muted">
          © 2026 · All rights reserved ·{' '}
          {/* CC BY 4.0 attribution for the outro music, given by link (license §3(a)(2)) */}
          <a
            href="https://github.com/marianna1410/anyway-recap#credits"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xs underline decoration-line-subtle underline-offset-2 transition-colors hover:text-ink"
          >
            Music credits
          </a>
        </motion.p>
      </div>
    </div>
  );
}
