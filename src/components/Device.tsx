import { useEffect, useState, type ReactNode } from 'react';
import statusBar from '../assets/figma/status-bar.svg';

const W = 393;
const H = 852;
const BEZEL = 12;
const MARGIN = 32;

/** Scale the phone down when the browser window is shorter or narrower than the frame. */
function useFitScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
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
  }, []);
  return scale;
}

/*
 * Desktop presentation: an iPhone-sized frame (393 × 852) centred on paper,
 * with the status bar and the home indicator from the Figma mockup.
 * The app lives between them, like the Content frame in Figma.
 * On a phone there is no frame: the device draws its own status bar and indicator.
 */
// `?frame=figma` leaves the Safari bar zone (134 px) empty too, for 1:1 comparison with the mockups
const BOTTOM = new URLSearchParams(window.location.search).get('frame') === 'figma' ? 134 : 34;

export function Device({ children }: { children: ReactNode }) {
  const scale = useFitScale();
  return (
    <div className="paper-plain grid min-h-full place-items-center overflow-hidden">
      <div
        className="relative shrink-0 rounded-[64px] bg-ink shadow-[0_24px_64px_-12px_rgba(35,33,35,0.35),0_0_0_1px_rgba(35,33,35,0.6)]"
        style={{ width: W + BEZEL * 2, height: H + BEZEL * 2, padding: BEZEL, transform: `scale(${scale})` }}
      >
        <div className="paper relative size-full overflow-hidden rounded-[52px]" data-screen>
          <img
            src={statusBar}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute top-0 left-0 z-10 h-[62px] w-[393px]"
          />
          <div className="absolute inset-x-0" style={{ top: 62, bottom: BOTTOM }}>
            {children}
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[9px] left-1/2 z-10 h-[5px] w-[139px] -translate-x-1/2 rounded-full bg-[#000]"
          />
        </div>
      </div>
    </div>
  );
}
