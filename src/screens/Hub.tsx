import { useEffect } from 'react';
import { motion } from 'motion/react';
import giftAsset from '../assets/figma/asset-gift.svg';
import mapAsset from '../assets/figma/asset-map.svg';
import logo from '../assets/figma/logo.svg';
import { ArrowIcon } from '../components/Icons';
import { MascotAvatar } from '../components/MascotAvatar';
import { useFadeUp } from '../motion/kit';
import { preloadGift } from './gift/preload';

const PROTOTYPES = [
  { id: 'recap', title: 'Weekly recap', text: 'A story-style look back at\u00a0the\u00a0week.', art: mapAsset, size: 62, shift: 'none', bg: 'bg-accent' },
  { id: 'gift', title: 'Gift ceremony', text: 'Day 30 of a habit opens a promised\u00a0gift.', art: giftAsset, size: 56, shift: '1.1px -4.1px', // the drawing sits low in its frame
    bg: 'bg-success' },
] as const;

/* Card outline on hover: 2 px, drawn by hand like the icons, with an overshoot where the pencil comes back */
const OUTLINE =
  'M16.2 0.5C23.1 0.6 43.8 0.8 57.5 0.9C71.1 0.9 84.9 1 98.3 0.8C111.6 0.7 124 0 137.7 -0.1C151.4 -0.2 166.5 0.4 180.4 0.3C194.4 0.2 207.8 -0.6 221.2 -0.8C234.7 -0.9 247.8 -0.7 261.3 -0.5C274.8 -0.4 288.8 0.2 302.3 0.1C315.8 0.1 328.6 -0.7 342.1 -0.6C355.7 -0.5 375.2 0.5 383.6 0.8C392 1.2 390 0.4 392.5 1.5C395 2.5 397.2 5 398.5 7.3C399.7 9.6 400.1 9.2 400.2 15.3C400.3 21.3 399.1 34.5 399 43.4C398.9 52.3 399.1 59.9 399.4 68.8C399.7 77.7 401.3 90.7 401 96.7C400.6 102.8 398.9 102.7 397.4 104.9C396 107.2 394.4 108.9 392.1 110.2C389.7 111.5 391.5 112.4 383.4 112.9C375.3 113.3 356.9 113.1 343.5 112.9C330.1 112.7 316.7 111.9 303 111.6C289.3 111.3 274.9 111.4 261.1 111.3C247.2 111.3 233.4 111 219.7 111.1C206.1 111.3 192.8 112 179.2 112.2C165.5 112.4 151.3 112.5 137.7 112.4C124.1 112.3 110.8 111.7 97.5 111.6C84.1 111.6 71.2 111.9 57.5 112C43.9 112 23.8 112.5 15.6 112C7.4 111.5 10.5 110.5 8.4 109C6.3 107.5 4.4 105.1 3.1 103C1.8 101 1.2 102.2 0.5 96.7C-0.2 91.2 -0.8 78.9 -1 69.9C-1.1 60.9 -0.3 52 -0.3 42.8C-0.3 33.7 -1.3 20.7 -1 15.1C-0.7 9.4 0.1 11 1.5 8.9C2.9 6.8 4.8 4.3 7.4 2.7C10 1 11.2 -0.6 17.2 -1.1C23.3 -1.6 39.1 -0.4 43.5 -0.3';

const link = 'rounded-xs underline decoration-1 underline-offset-2 transition-colors hover:text-ink';

/* Figma «Hub · phone 393» and «Hub · desktop 1440»: the start screen, always full screen (no phone frame). */
export function Hub({ onOpen }: { onOpen: (id: 'recap' | 'gift') => void }) {
  const fadeUp = useFadeUp();
  useEffect(() => void preloadGift(), []);
  return (
    <div
      data-screen
      className="paper paper-hub scroll-quiet fixed inset-0 overflow-x-hidden overflow-y-auto"
      style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex min-h-full flex-col px-5 pt-4 pb-4 min-[600px]:px-12 min-[600px]:py-10">
        <motion.header {...fadeUp(0, 0)} className="flex h-11 shrink-0 items-center justify-between">
          <img src={logo} width={44} height={44} alt="Anyway" draggable={false} />
          <p className="text-right text-caption text-muted">
            Designed by
            <br />
            Marianna
          </p>
        </motion.header>

        <main className="flex flex-1 flex-col items-center justify-center gap-6 pt-4 pb-10 min-[600px]:gap-10">
          <div className="flex flex-col items-center gap-6 text-center">
            <motion.div {...fadeUp(0.1, 10)}>
              <MascotAvatar size={96} behaviour="wave" delay={0.55} />
            </motion.div>
            <div className="flex flex-col gap-3">
              <motion.h1 {...fadeUp(0.3)} className="text-title text-ink min-[600px]:text-display">
                Hi! Take an early look at&nbsp;Anyway
              </motion.h1>
              <motion.p {...fadeUp(0.4)} className="mx-auto max-w-[339px] text-body text-muted min-[600px]:max-w-none">
                The app isn’t ready yet, but two prototypes&nbsp;are.
              </motion.p>
            </div>
          </div>
          <ul className="flex w-full flex-col items-center justify-center gap-3 min-[900px]:flex-row min-[900px]:gap-6">
            {PROTOTYPES.map((p, i) => (
              <motion.li key={p.id} {...fadeUp(0.52 + i * 0.1)} className="w-full max-w-[400px]">
                <button
                  type="button"
                  onClick={() => onOpen(p.id)}
                  className="group relative flex w-full items-center gap-4 rounded-lg bg-surface py-3 pr-4 pl-3 text-left transition-transform duration-200 ease-out focus-visible:outline-none active:scale-[0.985]"
                >
                  <svg
                    className="pointer-events-none absolute inset-0 size-full overflow-visible opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                    viewBox="0 0 400 112"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d={OUTLINE} fill="none" stroke="var(--color-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <span className={`grid size-[88px] shrink-0 place-items-center rounded-md ${p.bg}`}>
                    <img src={p.art} width={p.size} height={p.size} alt="" draggable={false} style={{ translate: p.shift }} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-subheading text-ink">{p.title}</span>
                    <span className="text-caption text-muted">{p.text}</span>
                  </span>
                  <ArrowIcon className="shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-1" />
                </button>
              </motion.li>
            ))}
          </ul>
        </main>

        <motion.footer {...fadeUp(0.76, 0)} className="flex shrink-0 justify-center gap-4 text-caption text-muted">
            <a href="https://marianna-delihioz-portfolio.vercel.app" target="_blank" rel="noopener" className={`${link} text-caption-semibold text-ink`}>
              Portfolio
            </a>
            {/* CC BY 4.0 attribution for the music, given by link (license §3(a)(2)) */}
            <a href="https://github.com/marianna1410/anyway-recap#credits" target="_blank" rel="noopener noreferrer" className={link}>
              Music credits
            </a>
          <p>© 2026</p>
        </motion.footer>
      </div>
    </div>
  );
}
