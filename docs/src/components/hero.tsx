'use client';

import { type CSSProperties, useMemo, useState } from 'react';
import { ExampleSlider } from './slider';
import { Tabs } from './tabs';
import { Toggle } from './toggle';

const counts = ['1', '2', '3'] as const;

/** A slider to play with. */
export function Hero() {
  const [count, setCount] = useState<(typeof counts)[number]>('2');
  const [autoplay, setAutoplay] = useState(false);
  const config = useMemo(
    () => ({
      all: {
        slidesToShow: Number(count),
        slideGap: '12px',
        enableAutoplay: autoplay,
        autoplayInterval: 1500,
        // Otherwise the switch stays on after a drag has stopped it.
        stopAutoplayOnInteraction: false,
      },
    }),
    [count, autoplay]
  );

  return (
    <div
      style={{ '--slide-height': 'clamp(13rem, 52vw, 20rem)' } as CSSProperties}
    >
      <ExampleSlider
        // Sliders keep their slides in the order they were scrolled to.
        key={`${count} ${autoplay}`}
        config={config}
        showNav
        showPagination
      >
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </ExampleSlider>
      <div className="mt-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="text-[13px]">
            Slides to show
          </span>
          <div className="bg-muted rounded-lg p-1">
            <Tabs
              legend="Slides to show"
              names={counts}
              value={count}
              onChange={setCount}
            />
          </div>
        </div>
        <Toggle on={autoplay} onToggle={() => setAutoplay(!autoplay)}>
          Autoplay
        </Toggle>
      </div>
    </div>
  );
}
