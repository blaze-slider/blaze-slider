import type { HTMLAttributes } from 'svelte/elements'
import type { BlazeConfig, SlideChangeCallback } from '../types.ts'

export interface BlazeSliderProps extends HTMLAttributes<HTMLDivElement> {
  /** Total number of slides for the initial layout and controls. */
  slides: number
  /** Options by media query. `all` is for every screen. */
  config?: BlazeConfig
  /** Called after every slide change. */
  onSlide?: SlideChangeCallback
}

export type BlazeTrackProps = HTMLAttributes<HTMLDivElement>
