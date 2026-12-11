import type { CSSProperties, ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';

/*
 * Illustration box, 353 × 300 in Figma.
 * Layers are placed in the SVG export's own coordinate space (356 × 306, offset −1.5 px),
 * and every size goes through u(): 1 Figma px scaled to the current width via container units,
 * so the scene can shrink proportionally on short or narrow screens.
 */
export const u = (px: number) => `calc(var(--k) * ${px})`;

export function Scene({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="scene-mask relative mx-auto aspect-[353/300] shrink-0 overflow-hidden [container-type:inline-size]"
      style={{ width: 'min(353px, 100%, var(--scene-max-w, 353px))' }}
    >
      <div className="absolute inset-0" style={{ '--k': 'calc(100cqw / 353)' } as CSSProperties}>
        <div className="absolute top-0" style={{ left: u(-1.5), width: u(356), height: u(306) }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Full-size layer image in export space (356 × 306). Accepts Motion props. */
export function Layer({ src, className = '', ...rest }: { src: string } & Omit<HTMLMotionProps<'img'>, 'src'>) {
  return <motion.img src={src} alt="" draggable={false} className={`absolute inset-0 size-full ${className}`} {...rest} />;
}

/** An ellipse placed by its centre, like Figma's footprint and star ellipses. Accepts Motion props. */
export function Dot({
  cx,
  cy,
  rx,
  ry = rx,
  color,
  style,
  ...rest
}: { cx: number; cy: number; rx: number; ry?: number; color: string } & HTMLMotionProps<'span'>) {
  return (
    <motion.span
      className="absolute rounded-full"
      style={{ left: u(cx - rx), top: u(cy - ry), width: u(rx * 2), height: u(ry * 2), background: color, ...style }}
      {...rest}
    />
  );
}
