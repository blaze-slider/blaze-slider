import type { SlideEffect } from './utils/effect-style.ts'
import type { BlazeSlider } from './slider.ts'

export type AutomataConfig = {
  loop: boolean
  slidesToShow: number
  slidesToScroll: number
}

/** Runs once per slider setup. Return a function to undo any changes. */
export interface BlazePlugin {
  (slider: BlazeSlider, signal: AbortSignal): void | (() => void)
  /** @internal Shared by slide effects and the initial stylesheet. */
  draw?: SlideEffect
}

/** media specific configuration for blaze-slider */
export interface MediaConfig extends AutomataConfig {
  /**
   * slide gap between two slides in any css length unit
   * Example: 20px / 1em / 3rem etc..
   *
   * default: `"20px"`
   */
  slideGap: string

  /** enable or disable autoplay
   *
   * default: `false`
   */
  enableAutoplay: boolean

  /**
   * scrolls the slider at given intervals in milliseconds
   *
   * default: `3000`
   * */
  autoplayInterval: number

  /** autoplay direction
   *
   * specify whether the autoplay should scroll the slides
   * `"to right"` or `"to left"`
   *
   * default: `"to left"`
   */
  autoplayDirection: 'to right' | 'to left'

  /**
   * css transition duration for the scroll effect in milliseconds
   *
   * default: `300`
   * */
  transitionDuration: number

  /**
   * Allow dragging the slider via mouse or touch, and scrolling it sideways
   * with a trackpad or mouse wheel.
   * It keeps its speed when you let go, and slows down to stop at a page
   *
   * default: `true`
   */
  draggable: boolean

  /** Plugins run in order after the slides are in place. */
  plugins?: readonly BlazePlugin[]
}

/** blaze slider configuration */
export type BlazeConfig = Record<string, Partial<MediaConfig>>

/** Indicates which sliders it shows by storing a range from startIndex to endIndex */
export type Page = [start: number, end: number]

export type State = {
  page: Page
  /** information of next state */
  next: {
    /** index of next state */
    stateIndex: number
    /** number of slides need to be moved to go to next state */
    moveSlides: number
  }
  /** information of previous state */
  prev: {
    /** index of previous state */
    stateIndex: number
    /** number of slides need to be moved to go to prev state */
    moveSlides: number
  }
}

export type Track = HTMLElement & {
  slider: BlazeSlider
}

export type SlideChangeCallback = (
  page: number,
  firstSlideIndex: number,
  lastSlideIndex: number
) => void
