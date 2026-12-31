'use client';

import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import BlazeSlider, { type BlazeConfig } from 'blaze-slider';
import 'blaze-slider/dist/blaze.css';
import './slider.css';
import { Tabs } from './tabs';

/** Starts a slider on an element, and stops it when the element goes away. */
function useSlider(config: BlazeConfig, enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!enabled) return;
    const slider = new BlazeSlider(ref.current!, config);
    return () => slider.destroy();
  }, [config, enabled]);
  return ref;
}

/** The layout of a slider as CSS, so nothing moves when it starts. */
function layoutCss(selector: string, config: BlazeConfig) {
  return Object.entries(config)
    .map(([query, { slidesToShow, slideGap }]) => {
      const gap = slideGap ? `--slide-gap:${slideGap};` : '';
      const show = slidesToShow ? `--slides-to-show:${slidesToShow};` : '';
      const rule = `${selector}{${gap}${show}}`;
      return query === 'all' ? rule : `@media ${query}{${rule}}`;
    })
    .join('');
}

const states = ['Before', 'After'] as const;

/** A slider before and after its script runs, with or without the CSS for it. */
export function LayoutShiftDemo({
  children,
  config,
  fixCLS = false,
}: {
  children: ReactNode;
  config: BlazeConfig;
  fixCLS?: boolean;
}) {
  const id = useId();
  const [state, setState] = useState<(typeof states)[number]>('Before');
  const started = state === 'After';

  return (
    <div className="mt-6 mb-8">
      {fixCLS && (
        <style
          dangerouslySetInnerHTML={{
            __html: layoutCss(`.blaze-slider[data-demo="${id}"]`, config),
          }}
        />
      )}
      {/* A new one each time, because a slider can't go back to not started. */}
      <LayoutShiftSlider key={state} id={id} config={config} started={started}>
        {children}
      </LayoutShiftSlider>
      <div className="mt-4 flex flex-col items-center gap-2 text-center">
        <div className="bg-muted rounded-lg p-1">
          <Tabs
            legend={
              fixCLS
                ? 'With initial layout styles'
                : 'Without initial layout styles'
            }
            names={states}
            value={state}
            onChange={setState}
          />
        </div>
        <p
          role="status"
          className="text-subtle-foreground text-[13px] leading-5"
        >
          {started ? 'JavaScript has run.' : 'JavaScript hasn’t run yet.'}
          {started &&
            (fixCLS ? (
              ' Nothing moved.'
            ) : (
              <span className="max-[501px]:hidden"> The slides shifted.</span>
            ))}
        </p>
      </div>
    </div>
  );
}

function LayoutShiftSlider({
  id,
  config,
  started,
  children,
}: {
  id: string;
  config: BlazeConfig;
  started: boolean;
  children: ReactNode;
}) {
  const ref = useSlider(config, started);
  return (
    <div className="demo">
      <div className="blaze-slider" data-demo={id} ref={ref}>
        <div className="blaze-container">
          <div className="blaze-track-container">
            <div className="blaze-track">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
