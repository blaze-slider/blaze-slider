import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements'
import type { BlazeConfig, SlideChangeCallback } from '../types.ts'

export interface BlazeSliderProps extends HTMLAttributes<HTMLDivElement> {
  /** Options by media query. `all` is for every screen. */
  config?: BlazeConfig
  /** Called after every slide change. */
  onSlide?: SlideChangeCallback
}

export type BlazeTrackProps = HTMLAttributes<HTMLDivElement>

export type BlazeButtonProps = HTMLButtonAttributes

export interface BlazePaginationProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /**
   * How many slides there are. Only needed to have the buttons in the HTML from
   * the server when a slide uses `await`.
   */
  slides?: number
}
