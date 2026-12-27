import { createContext, onSettled, useContext } from 'solid-js'
import type Slider from '../index.ts'
import type { BlazeConfig } from '../types.ts'

/** What the parts of a slider need from it, and from each other. */
export const SliderContext = createContext<{
  id: string
  readonly config?: BlazeConfig
  slider?: Slider
  /** Set by the track when it renders. Parts after it can use it. */
  countSlides?: () => number
} | null>(null)

export function useSliderContext(name: string) {
  const context = useContext(SliderContext)
  if (!context) throw new Error(`${name} has to be inside a BlazeSlider.`)
  return context
}

/** Lets a slider that already runs know about a button that was added later. */
export function useAddedLater(name: string) {
  const context = useSliderContext(name)
  if (context.slider) onSettled(() => context.slider?.refresh())
}
