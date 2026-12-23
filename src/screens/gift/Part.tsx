import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { EASE_IN_OUT } from '../../motion/kit';

/** A point in the drawing: x, y, then the drawing's width and height. */
type Point = [x: number, y: number, w: number, h: number];
const toOrigin = ([x, y, w, h]: Point) => `${(x / w) * 100}% ${(y / h) * 100}%`;

type PartProps = {
  src: string;
  origin?: Point;
  move?: HTMLMotionProps<'img'>['animate'];
  from?: HTMLMotionProps<'img'>['initial'];
  transition?: HTMLMotionProps<'img'>['transition'];
};

/** One full-size layer of an illustration. With reduced motion it simply stays in place. */
export function Part({ src, origin, move, from, transition }: PartProps) {
  const reduce = useReducedMotion();
  return (
    <motion.img
      src={src}
      alt=""
      draggable={false}
      className="absolute inset-0 size-full"
      style={origin && { transformOrigin: toOrigin(origin) }}
      initial={reduce ? false : from}
      animate={reduce ? undefined : move}
      transition={transition}
    />
  );
}

/** A sparkle that breathes around its own centre. */
export function Twinkle({ src, at, delay = 0 }: { src: string; at: Point; delay?: number }) {
  return (
    <Part
      src={src}
      origin={at}
      move={{ scale: [1, 0.45, 1.1, 1], opacity: [1, 0.35, 1, 1] }}
      transition={{ duration: 1.8, delay: 0.4 + delay, repeat: Infinity, repeatDelay: 0.8, ease: EASE_IN_OUT }}
    />
  );
}
