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
  /** How many slides there are. The server makes the buttons from it. */
  slides: number
}
