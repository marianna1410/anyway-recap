import { motion } from 'motion/react';
import giftAsset from '../assets/figma/asset-gift.svg';
import mapAsset from '../assets/figma/asset-map.svg';
import logo from '../assets/figma/logo.svg';
import { ArrowIcon } from '../components/Icons';
import { MascotAvatar } from '../components/MascotAvatar';
import { useFadeUp } from '../motion/kit';

const PROTOTYPES = [
  { id: 'recap', title: 'Weekly recap', text: 'A story-style look back at\u00a0the\u00a0week.', art: mapAsset, size: 62, bg: 'bg-accent' },
  { id: 'gift', title: 'Gift ceremony', text: 'Day 30 of a habit opens a promised\u00a0gift.', art: giftAsset, size: 56, bg: 'bg-success' },
] as const;

const link = 'rounded-xs underline decoration-1 underline-offset-2 transition-colors hover:text-ink';

/* Figma «Hub · phone 393» and «Hub · desktop 1440»: the start screen, always full screen (no phone frame). */
export function Hub({ onOpen }: { onOpen: (id: 'recap' | 'gift') => void }) {
  const fadeUp = useFadeUp();
  return (
    <div
      data-screen
      className="paper paper-hub scroll-quiet fixed inset-0 overflow-x-hidden overflow-y-auto"
      style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex min-h-full flex-col px-5 pt-2 pb-4 min-[600px]:px-12 min-[600px]:py-10">
        <motion.header {...fadeUp(0, 0)} className="flex h-11 shrink-0 items-center justify-between">
          <img src={logo} width={44} height={44} alt="Anyway" draggable={false} />
          <p className="text-right text-caption text-muted">
            Designed by
            <br />
            Marianna
          </p>
        </motion.header>

        <main className="flex flex-1 flex-col items-center justify-center gap-6 py-4 min-[600px]:gap-10">
          <div className="flex flex-col items-center gap-6 text-center">
            <motion.div {...fadeUp(0.1, 10)}>
              <MascotAvatar size={96} behaviour="wave" delay={0.55} />
            </motion.div>
            <div className="flex flex-col gap-3">
              <motion.h1 {...fadeUp(0.3)} className="text-title text-ink min-[600px]:text-display">
                Hi! Take an early look at&nbsp;Anyway
              </motion.h1>
              <motion.p {...fadeUp(0.4)} className="mx-auto max-w-[339px] text-body text-balance text-muted min-[600px]:max-w-none">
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
                  className="group flex w-full items-center gap-4 rounded-lg bg-surface py-3 pr-4 pl-3 text-left transition-[transform,box-shadow] duration-200 ease-out hover:shadow-overlay active:scale-[0.985]"
                >
                  <span className={`grid size-[88px] shrink-0 place-items-center rounded-md ${p.bg}`}>
                    <img src={p.art} width={p.size} height={p.size} alt="" draggable={false} />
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

        <motion.footer {...fadeUp(0.76, 0)} className="flex shrink-0 flex-col items-center gap-1 text-caption text-muted">
          <p className="flex gap-4">
            <a href="https://marianna-delihioz-portfolio.vercel.app" target="_blank" rel="noopener" className={`${link} text-caption-semibold text-ink`}>
              My portfolio
            </a>
            {/* CC BY 4.0 attribution for the music, given by link (license §3(a)(2)) */}
            <a href="https://github.com/marianna1410/anyway-recap#credits" target="_blank" rel="noopener noreferrer" className={link}>
              Music credits
            </a>
          </p>
          <p>© 2026 · All rights reserved</p>
        </motion.footer>
      </div>
    </div>
  );
}
