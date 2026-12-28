import type { ReactNode } from 'react';

/** Things like components and props, with a description under each name. */
export function Definitions({ children }: { children: ReactNode }) {
  return <dl className="my-4 text-sm leading-[1.6]">{children}</dl>;
}

export interface DefinitionProps {
  name: string;
  type?: string;
  children: ReactNode;
}

export function Definition({ name, type, children }: DefinitionProps) {
  return (
    <div className="border-b-[0.5px] py-3 first:pt-0 last:border-b-0 last:pb-0">
      <dt className="flex flex-wrap gap-x-2 font-mono text-[13px]">
        <span className="text-foreground">{name}</span>
        {type && <span className="text-subtle-foreground">{type}</span>}
      </dt>
      <dd className="mt-1 max-w-[33rem] text-pretty">{children}</dd>
    </div>
  );
}
