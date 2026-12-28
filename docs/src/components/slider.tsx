import { Children, type ReactNode } from 'react';
import {
  type BlazeConfig,
  BlazeNext,
  BlazePagination,
  BlazePrev,
  BlazeSlider,
  BlazeTrack,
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

/** A working slider. */
export function ExampleSlider({
  children,
  config,
  withNavigation,
}: {
  children: ReactNode;
  config?: BlazeConfig;
  /** Has navigation buttons instead of the pagination. */
  withNavigation?: boolean;
}) {
  return (
    <div className="demo">
      <BlazeSlider config={config}>
        <BlazeTrack>{children}</BlazeTrack>
        {withNavigation ? (
          <>
            <BlazePrev>
              <Chevron d="m10 3.5-4.5 4.5 4.5 4.5" />
            </BlazePrev>
            <BlazeNext>
              <Chevron d="m6 3.5 4.5 4.5-4.5 4.5" />
            </BlazeNext>
          </>
        ) : (
          <div className="demo-controls">
            <BlazePagination slides={Children.count(children)} />
          </div>
        )}
      </BlazeSlider>
    </div>
  );
}
