'use client'

import { type ComponentPropsWithoutRef, forwardRef, useId, useRef } from 'react'
import type Slider from '../index.ts'
import type { BlazeConfig, SlideChangeCallback } from '../types.ts'
import { layoutCss } from './layout-css.ts'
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
    useSlider(element, { config, className, onSlide, ref })
    const css = config && layoutCss(`.blaze-slider[data-blaze="${id}"]`, config)

    return (
      <div
        {...props}
        ref={element}
        data-blaze={id}
        className={className ? `blaze-slider ${className}` : 'blaze-slider'}
      >
        {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
        {children}
      </div>
    )
  }
)
