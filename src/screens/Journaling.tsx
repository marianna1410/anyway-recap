import { useId } from 'react';
import { motion } from 'motion/react';
import { Button } from '../components/Button';
import { useFadeUp } from '../motion/kit';

export const PROMPTS = ['What went well?', 'What got in the way?', "Anything you'd like to change?"] as const;

function Field({ label, value, onChange, delay }: { label: string; value: string; onChange: (v: string) => void; delay: number }) {
  const id = useId();
  const fadeUp = useFadeUp();
  return (
    <motion.div {...fadeUp(delay)} className="flex flex-col gap-2">
      <label htmlFor={id} className="text-caption-semibold text-ink">
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={2}
        className="h-18 resize-none rounded-md border border-line bg-surface px-4 py-3 text-body text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-subtle focus-visible:border-ink focus-visible:shadow-[0_0_0_1px_var(--color-ink)]"
      />
    </motion.div>
  );
}

/* Figma «Recap · Journaling · D.4». Answers live only in memory. */
export function Journaling({
  values,
  onChange,
  onSkip,
  onSave,
}: {
  values: string[];
  onChange: (index: number, value: string) => void;
  onSkip: () => void;
  onSave: () => void;
}) {
  const fadeUp = useFadeUp();
  return (
    <>
      <main className="flex flex-1 flex-col gap-4 px-5 pt-2">
        <div className="flex flex-col gap-1">
          <motion.h1 {...fadeUp(0.05)} className="text-title text-ink">
            Let's reflect on your week
          </motion.h1>
          <motion.p {...fadeUp(0.12)} className="text-body text-muted">
            A few honest lines now make next week easier. You'll spot what helps and what doesn't.
          </motion.p>
        </div>
        <div className="flex flex-col gap-4">
          {PROMPTS.map((p, i) => (
            <Field key={p} label={p} value={values[i]} onChange={(v) => onChange(i, v)} delay={0.24 + i * 0.1} />
          ))}
        </div>
      </main>
      <motion.div {...fadeUp(0.6)} className="flex shrink-0 gap-3 px-5">
        <Button variant="secondary" className="flex-1" onClick={onSkip}>
          Skip
        </Button>
        <Button className="flex-1" onClick={onSave}>
          Save
        </Button>
      </motion.div>
    </>
  );
}
