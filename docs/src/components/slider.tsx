'use client';

import { Children, type ReactNode } from 'react';
import {
  type BlazeConfig,
  BlazeSlider,
  BlazeTrack,
  useBlazeSlider,
} from 'blaze-slider/react';
import './slider.css';

const Chevron = ({ d }: { d: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="size-3.5 fill-none stroke-current stroke-[1.5]"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);

function Navigation() {
  const { prev, next, canPrev, canNext } = useBlazeSlider();
  return (
    <>
      <button
        type="button"
        className="blaze-prev"
        aria-label="Previous slide"
        disabled={!canPrev}
        onClick={() => prev()}
      >
        <Chevron d="m10 3.5-4.5 4.5 4.5 4.5" />
      </button>
      <button
        type="button"
        className="blaze-next"
        aria-label="Next slide"
        disabled={!canNext}
        onClick={() => next()}
      >
        <Chevron d="m6 3.5 4.5 4.5-4.5 4.5" />
      </button>
    </>
  );
}

function Dots() {
  const { activePage, pageCount, goTo } = useBlazeSlider();
  return (
    <div className="blaze-pagination">
      {Array.from({ length: pageCount }, (_, page) => (
        <button
          key={page}
          type="button"
          aria-label={`${page + 1} of ${pageCount}`}
          aria-current={activePage === page ? 'page' : undefined}
          className={activePage === page ? 'active' : undefined}
          onClick={() => goTo(page)}
        />
      ))}
    </div>
  );
}

/** A working slider. */
export function ExampleSlider({
  children,
  config,
  withNavigation,
  withPagination = true,
}: {
  children: ReactNode;
  config?: BlazeConfig;
  withNavigation?: boolean;
  withPagination?: boolean;
}) {
  return (
    <div className="demo">
      <BlazeSlider slides={Children.count(children)} config={config}>
        <BlazeTrack>{children}</BlazeTrack>
        {withNavigation && <Navigation />}
        {withPagination && (
          <div className="demo-controls">
            <Dots />
          </div>
        )}
      </BlazeSlider>
    </div>
  );
}

/** Matches the six-slide usage examples across the framework guides. */
export function UsagePreview() {
  return (
    <ExampleSlider config={{ all: { slidesToShow: 3 } }} withPagination={false}>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div key={n}>{n}</div>
      ))}
    </ExampleSlider>
  );
}
