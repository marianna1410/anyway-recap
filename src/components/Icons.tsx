// Hand-drawn icons from Figma «🎨 Design System → Foundations · Icons». Stroke follows currentColor.
type IconProps = { className?: string };

const stroke = {
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
};

export function ArrowIcon({ className }: IconProps) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path
        {...stroke}
        d="M3 12.864c.468-.04 2.668.128 3.6 0 1.6-.064 2 0 2.79 0 .789 0 1.863-.36 2.794-.48a33 33 0 0 1 2.8-.264c.932-.056 1.874-.032 2.805-.056.937-.016 2.342-.056 2.81-.064"
      />
      <path
        {...stroke}
        d="M13.4 6.4c.431.296 1.727 1.192 2.6 1.776.871.584 1.8 1.096 2.631 1.736.832.632 2.328 1.4 2.368 2.088s-1.36 1.432-2.128 2.04-1.704 1.008-2.48 1.6c-.784.592-1.824 1.631-2.192 1.96"
      />
    </svg>
  );
}

/* Sound toggle: drawn for this prototype in the same hand (1.8 px monoline, round caps). */
const SPEAKER =
  'M7.5 9.15c-1.05.05-2.3-.02-3.2.08-.5.06-.7.35-.72.8-.05 1.2-.02 2.75.02 4.05.02.5.3.75.75.78.95.05 2.1 0 3.15-.03M7.5 9.15c1.4-1.15 3.05-2.55 4.6-3.75.45-.35.85-.2.88.35.12 2.15.12 4.5.08 6.6-.03 1.95-.02 3.95-.12 5.6-.03.55-.45.7-.9.38-1.55-1.15-3.1-2.5-4.54-3.65';

export function SoundOnIcon({ className }: IconProps) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path {...stroke} d={SPEAKER} />
      <path {...stroke} d="M15.75 9.35c.62.62 1.1 1.55 1.05 2.6-.05.98-.47 1.88-1.12 2.5" />
      <path {...stroke} d="M18.25 6.85c1.35 1.25 2.3 3.05 2.25 5.15-.04 2.02-.92 3.8-2.28 5.05" />
    </svg>
  );
}

export function SoundOffIcon({ className }: IconProps) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path {...stroke} d={SPEAKER} />
      <path {...stroke} d="M15.5 9.3c.7.68 1.62 1.6 2.5 2.48.85.86 1.82 1.82 2.62 2.62" />
      <path {...stroke} d="M20.6 9.25c-.6.65-1.6 1.66-2.5 2.55-.92.92-1.82 1.8-2.65 2.75" />
    </svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path
        {...stroke}
        d="M6.04 5.91c.56.56 2.27 2.26 3.35 3.31 1.07 1.06 2.23 2.13 3.09 3.01.85.89 1.1 1.38 2.03 2.31s2.95 2.74 3.54 3.29"
      />
      <path
        {...stroke}
        d="M17.93 5.94c-.46.52-1.77 2.15-2.75 3.1-.98.96-2.06 1.56-3.13 2.63-1.08 1.07-2.29 2.72-3.31 3.79s-2.34 2.19-2.8 2.63"
      />
    </svg>
  );
}
