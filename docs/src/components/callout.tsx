import type { ReactNode } from 'react';

/** A paragraph in `Prose` that stands out from the others. */
export function Callout({
  type,
  children,
}: {
  type?: 'warn';
  children: ReactNode;
}) {
  return (
    <p className="my-4">
      <strong>{type === 'warn' ? 'Important:' : 'Note:'}</strong> {children}
    </p>
  );
}
