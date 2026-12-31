'use client';

import { useSyncExternalStore } from 'react';
import { patterns } from '@/components/slide-patterns';
import { ExampleSlider } from '@/components/slider';
import { cases } from '../cases';

const subscribe = () => () => {};

export function Preview({ slug }: { slug: string }) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const { config } = cases.find((item) => item.slug === slug)!;

  return (
    <div className="[--demo-padding:40px]">
      <div role="status" className="mt-2 flex h-6 items-center gap-2 text-xs">
        <span
          className={`size-1.5 rounded-full ${hydrated ? 'bg-emerald-600' : 'bg-amber-500'}`}
        />
        {hydrated ? 'Hydrated' : 'Server HTML'}
      </div>
      <ExampleSlider withNavigation config={config}>
        {patterns}
      </ExampleSlider>
    </div>
  );
}
