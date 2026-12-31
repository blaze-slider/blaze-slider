'use client'

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  useId,
  useMemo,
  useRef,
} from 'react'
import type Slider from '../index.ts'
import type { BlazeConfig, SlideChangeCallback } from '../types.ts'
import { SliderContext } from './context.ts'
import { useSlider } from './use-slider.ts'

export interface BlazeSliderProps extends ComponentPropsWithoutRef<'div'> {
  /** Total number of slides, used to render the initial layout and controls. */
  slides: number
  /** Options by media query. `all` is for every screen. */
  config?: BlazeConfig
  /** Called after every slide change. */
  onSlide?: SlideChangeCallback
}

/**
 * Put the slides in a `BlazeTrack`. Descendants can use `useBlazeSlider`
 * to read the current page or control the slider.
 *
 * The ref is the slider itself, for methods like `next()`. The config and the
 * slides can change at any time, and it keeps showing the same slide.
 */
export const BlazeSlider = forwardRef<Slider | null, BlazeSliderProps>(
  function BlazeSlider(
    { slides, config, onSlide, className, children, ...props },
    ref
  ) {
    const id = useId()
    const element = useRef<HTMLDivElement>(null)
    const store = useSlider(element, {
      slides,
      config,
      className,
      onSlide,
      ref,
    })
    const context = useMemo(
      () => ({ id, config, store, slides }),
      [id, config, store, slides]
    )
    // The slider sets this again when it starts, for the screen it's on.
    const start = config?.all?.loop === false ? ' start' : ''

    return (
      <div
        {...props}
        ref={element}
        data-blaze={id}
        className={`blaze-slider${start}${className ? ` ${className}` : ''}`}
      >
        <SliderContext.Provider value={context}>
          {children}
        </SliderContext.Provider>
      </div>
    )
  }
)
