'use client';

import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';

/** How tabs move, and what changes size with them. */
export const slide = { type: 'spring', duration: 0.3, bounce: 0 } as const;

/** Tabs on gray. The white behind the one that's picked slides to the next. */
export function Tabs<Name extends string>({
  legend,
  names,
  value,
  onChange,
}: {
  legend: string;
  names: readonly Name[];
  value: Name;
  onChange: (name: Name) => void;
}) {
  const id = useId();
  const reduced = useReducedMotion();
  return (
    // Isolated, so the white can go behind every label without leaving the group.
    <fieldset className="isolate flex w-fit gap-0.5">
      <legend className="sr-only">{legend}</legend>
      {names.map((name) => (
        <label
          key={name}
          className="text-muted-foreground/80 hover:text-foreground has-checked:text-foreground relative cursor-pointer rounded-md px-2 py-0.5 text-[13px] leading-5 font-[450] whitespace-nowrap tabular-nums outline-offset-2 transition-colors duration-150 select-none has-focus-visible:outline-2"
        >
          <input
            type="radio"
            name={id}
            checked={name === value}
            onChange={() => onChange(name)}
            className="sr-only"
          />
          {name}
          {name === value && (
            <motion.span
              aria-hidden="true"
              layoutId={id}
              // Only a new tab moves it, not the page around it.
              layoutDependency={value}
              transition={reduced ? { duration: 0 } : slide}
              // Set here, so motion can keep the corners round as the width changes.
              style={{
                borderRadius: 6,
                boxShadow:
                  '0 0 0 1px oklch(0 0 0 / 0.04), 0 1px 2px oklch(0 0 0 / 0.08)',
              }}
              className="bg-background absolute inset-0 -z-10"
            />
          )}
        </label>
      ))}
    </fieldset>
  );
}
