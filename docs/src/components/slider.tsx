'use client';

import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import BlazeSlider, { type BlazeConfig } from 'blaze-slider';
import 'blaze-slider/dist/blaze.css';
import './slider.css';
import { Tabs } from './tabs';

/** Starts a slider on an element, and stops it when the element goes away. */
function useBlazeSlider(config?: BlazeConfig, enabled = true) {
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

function Arrow({ to }: { to: 'prev' | 'next' }) {
  return (
    <button
      type="button"
      aria-label={to === 'prev' ? 'Previous slide' : 'Next slide'}
      className={`blaze-${to}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-4 fill-none stroke-current stroke-[1.4]"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d={
            to === 'prev' ? 'm10 3.5-4.5 4.5 4.5 4.5' : 'm6 3.5 4.5 4.5-4.5 4.5'
          }
        />
      </svg>
    </button>
  );
}

/** A working slider. */
export function ExampleSlider({
  children,
  config,
  showNav = false,
  showPagination = false,
}: {
  children: ReactNode;
  config?: BlazeConfig;
  showNav?: boolean;
  showPagination?: boolean;
}) {
  const id = useId();
  const ref = useBlazeSlider(config);
  const draggable = config?.all?.draggable !== false;

  return (
    <div className="demo" data-draggable={draggable || undefined}>
      {config && (
        <style
          dangerouslySetInnerHTML={{
            __html: layoutCss(`.blaze-slider[data-demo="${id}"]`, config),
          }}
        />
      )}
      <div className="blaze-slider" data-demo={id} ref={ref}>
        <div className="blaze-container">
          <div className="blaze-track-container">
            <div className="blaze-track">{children}</div>
          </div>
          {(showNav || showPagination) && (
            <div className="demo-controls">
              {showNav && <Arrow to="prev" />}
              {showPagination && <div className="blaze-pagination" />}
              {showNav && <Arrow to="next" />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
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
    <div>
      <div className="mb-3 flex items-center justify-between gap-4">
        <div className="bg-muted rounded-lg p-1">
          <Tabs
            legend="JavaScript"
            names={states}
            value={state}
            onChange={setState}
          />
        </div>
        <p role="status" className="text-subtle-foreground text-[13px]">
          {started ? 'JavaScript has run' : 'JavaScript hasn’t run yet'}
          {started && (fixCLS ? ', nothing moved' : ', the slides jumped')}
        </p>
      </div>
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
  const ref = useBlazeSlider(config, started);
  return (
    <div className="demo" data-draggable={started || undefined}>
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
