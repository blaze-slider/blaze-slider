import type { ReactNode } from 'react';
import {
  type BlazeConfig,
  BlazePagination,
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/react';
import './slider.css';

/** A working slider. */
export function ExampleSlider({
  children,
  config,
}: {
  children: ReactNode;
  config?: BlazeConfig;
}) {
  const draggable = config?.all?.draggable !== false;

  return (
    <div className="demo" data-draggable={draggable || undefined}>
      <BlazeSlider config={config}>
        <BlazeTrack>{children}</BlazeTrack>
        <div className="demo-controls">
          <BlazePagination />
        </div>
      </BlazeSlider>
    </div>
  );
}
