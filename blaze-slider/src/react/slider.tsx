'use client'

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import type Slider from '../index.ts'
import type { BlazeConfig, SlideChangeCallback } from '../types.ts'
import { SliderContext } from './context.ts'
import { useSlider } from './use-slider.ts'

export interface BlazeSliderProps extends ComponentPropsWithoutRef<'div'> {
  /** Options by media query. `all` is for every screen. */
  config?: BlazeConfig
  /** Called after every slide change. */
  onSlide?: SlideChangeCallback
}

/**
 * A slider. Put a `BlazeTrack` with your slides in it, and `BlazePrev`,
 * `BlazeNext` and `BlazePagination` wherever you want them.
 *
 * The ref is the slider itself, for methods like `next()`. The config and the
 * slides can change at any time, and it keeps showing the same slide.
 */
export const BlazeSlider = forwardRef<Slider | null, BlazeSliderProps>(
  function BlazeSlider(
    { config, onSlide, className, children, ...props },
    ref
  ) {
    const id = useId()
    const element = useRef<HTMLDivElement>(null)
    const slider = useSlider(element, { config, className, onSlide, ref })
    const [slides] = useState({})
    const context = useMemo(
      () => ({ id, config, slider, slides }),
      [id, config, slider, slides]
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
