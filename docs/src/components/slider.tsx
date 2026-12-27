import type { ReactNode } from 'react';
import {
  type BlazeConfig,
  BlazeNext,
  BlazePagination,
  BlazePrev,
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/react';
import 'blaze-slider/dist/blaze.css';
import './slider.css';

function Arrow({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4 fill-none stroke-current stroke-[1.4]"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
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
  const draggable = config?.all?.draggable !== false;

  return (
    <div className="demo" data-draggable={draggable || undefined}>
      <BlazeSlider config={config}>
        <BlazeTrack>{children}</BlazeTrack>
        {(showNav || showPagination) && (
          <div className="demo-controls">
            {showNav && (
              <BlazePrev>
                <Arrow d="m10 3.5-4.5 4.5 4.5 4.5" />
              </BlazePrev>
            )}
            {showPagination && <BlazePagination />}
            {showNav && (
              <BlazeNext>
                <Arrow d="m6 3.5 4.5 4.5-4.5 4.5" />
              </BlazeNext>
            )}
          </div>
        )}
      </BlazeSlider>
    </div>
  );
}
