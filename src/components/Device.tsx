import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import statusBar from '../assets/figma/status-bar.svg';
import { ArrowIcon } from './Icons';

const W = 393;
const H = 852;
const BEZEL = 12;
const MARGIN = 32;
const PHONE_QUERY = '(max-width: 599px)';

// `?frame=figma` leaves the Safari bar zone (134 px) empty too, for 1:1 comparison with the mockups
const BOTTOM = new URLSearchParams(window.location.search).get('frame') === 'figma' ? 134 : 34;

/*
 * The app area starts under the status bar. Two slots reach the whole phone screen:
 * the backdrop (a painted header behind everything) and the overlay (scrim, sheet, coach mark).
 */
const Slots = createContext<{ backdrop: HTMLElement | null; overlay: HTMLElement | null }>({ backdrop: null, overlay: null });

export function ScreenPortal({ slot, children }: { slot: 'backdrop' | 'overlay'; children: ReactNode }) {
  const el = useContext(Slots)[slot];
  return el ? createPortal(children, el) : null;
}

export function useIsPhone() {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const update = () => setPhone(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return phone;
}

/** Scale the phone frame down when the browser window is shorter or narrower than it. */
function useFitScale(active: boolean) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    if (!active) return;
    const update = () => {
      const s = Math.min(
        1,
        (window.innerHeight - MARGIN * 2) / (H + BEZEL * 2),
        (window.innerWidth - MARGIN * 2) / (W + BEZEL * 2),
      );
      setScale(Math.max(0.5, s));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [active]);
  return scale;
}

/*
 * Wider than 600 px: an iPhone-sized frame (393 × 852) centred on paper, with the status bar
 * and the home indicator from the Figma mockup; the app lives between them like the Content frame.
 * On a phone: the app fills the screen. The device draws its own status bar and indicator,
 * so the app only keeps clear of the safe areas.
 */
export function Device({ onExit, children }: { onExit: () => void; children: ReactNode }) {
  const phone = useIsPhone();
  const [backdrop, setBackdrop] = useState<HTMLElement | null>(null);
  const [overlay, setOverlay] = useState<HTMLElement | null>(null);
  const scale = useFitScale(!phone);

  if (phone) {
    return (
      <div
        className="paper fixed inset-0 overflow-hidden"
        data-screen
        style={
          {
            paddingTop: 'env(safe-area-inset-top)',
            paddingBottom: 'env(safe-area-inset-bottom)',
            paddingLeft: 'env(safe-area-inset-left)',
            paddingRight: 'env(safe-area-inset-right)',
            // illustrations give way on short screens so text and buttons still fit
            '--today-top': '16px', // no status bar above it here, the browser bar is right on top
            '--screen-top': 'env(safe-area-inset-top, 0px)',
            '--screen-bottom': 'env(safe-area-inset-bottom, 0px)',
            '--scene-max-w': 'max(200px, calc((100dvh - 390px) * 353 / 300))',
          } as CSSProperties
        }
      >
        <div ref={setBackdrop} className="absolute inset-0" />
        <Slots value={{ backdrop, overlay }}>
          <div className="relative size-full">{children}</div>
        </Slots>
        <div
          ref={setOverlay}
          className="pointer-events-none absolute inset-0 z-20"
          style={{ '--sheet-inset': 'env(safe-area-inset-bottom, 0px)' } as CSSProperties}
        />
      </div>
    );
  }

  return (
    <div className="paper-plain relative grid min-h-full place-items-center overflow-hidden">
      <button
        type="button"
        onClick={onExit}
        aria-label="All prototypes"
        className="absolute top-6 left-6 z-30 flex h-11 items-center gap-2 rounded-md px-3 text-action text-ink transition-colors hover:bg-state-hover active:bg-state-pressed"
      >
        <ArrowIcon className="rotate-180" />
        <span className="max-[819px]:hidden">All prototypes</span>
      </button>
      <div
        className="relative shrink-0 rounded-[64px] bg-ink shadow-[0_24px_64px_-12px_rgba(35,33,35,0.35),0_0_0_1px_rgba(35,33,35,0.6)]"
        style={{ width: W + BEZEL * 2, height: H + BEZEL * 2, padding: BEZEL, transform: `scale(${scale})` }}
      >
        <div className="paper relative size-full overflow-hidden rounded-[52px]" data-screen
          style={{ '--screen-top': '62px', '--screen-bottom': `${BOTTOM}px` } as CSSProperties}
        >
          <div ref={setBackdrop} className="absolute inset-0" />
          <img
            src={statusBar}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute top-0 left-0 z-10 h-[62px] w-[393px]"
          />
          <Slots value={{ backdrop, overlay }}>
            <div className="absolute inset-x-0" style={{ top: 62, bottom: BOTTOM }}>
              {children}
            </div>
          </Slots>
          <div
            ref={setOverlay}
            className="pointer-events-none absolute inset-x-0 top-0 z-20"
            style={(BOTTOM === 34 ? { bottom: 0, '--sheet-inset': '24px' } : { bottom: BOTTOM }) as CSSProperties}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[9px] left-1/2 z-30 h-[5px] w-[139px] -translate-x-1/2 rounded-full bg-[#000]"
          />
        </div>
      </div>
    </div>
  );
}
