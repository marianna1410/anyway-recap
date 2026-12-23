import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { ArrowIcon } from './Icons';

/* Figma components: Button (primary / secondary / text) and IconButton (ghost).
   Hover and pressed use the state-layer tokens color/state-hover and color/state-pressed. */

const stateLayer =
  'relative isolate after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:transition-colors after:duration-150 enabled:hover:after:bg-state-hover enabled:active:after:bg-state-pressed transition-[transform,background-color,color] duration-150 ease-out enabled:active:scale-[0.98] disabled:cursor-not-allowed';

/* Disabled primary: the neutral pair from the tokens (color/track + color/subtle), like the neutral tag. */
const variants = {
  primary: 'bg-accent text-on-accent disabled:bg-track disabled:text-subtle',
  secondary: 'border border-line text-ink',
  text: 'text-ink px-2',
} as const;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  trailingIcon?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
};

export function Button({ variant = 'primary', trailingIcon, className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`${stateLayer} ${variants[variant]} ${variant === 'text' ? '' : 'px-5'} inline-flex h-11 items-center justify-center gap-2 rounded-md text-action ${className}`}
      {...rest}
    >
      <span className="whitespace-nowrap">{children}</span>
      {trailingIcon && <ArrowIcon className="shrink-0" />}
    </button>
  );
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode };

export function IconButton({ label, className = '', children, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`${stateLayer} inline-flex size-11 items-center justify-center rounded-md text-ink ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
