import { createContext, type RefObject, useContext } from 'react'
import type Slider from '../index.ts'
import type { BlazeConfig } from '../types.ts'
import { useStartEffect } from './use-start-effect.ts'

/** What the parts of a slider need from it, and from each other. */
export const SliderContext = createContext<{
  id: string
  config?: BlazeConfig
  slider: RefObject<Slider | null>
  /** Set by the track when it renders. Parts after it can use it. */
  slides: {
    count?: number
    /** What the track is waiting for, before it can count its slides. */
    pending?: PromiseLike<unknown>
  }
} | null>(null)

export function useSliderContext(name: string) {
  const context = useContext(SliderContext)
  if (!context) throw new Error(`${name} has to be inside a BlazeSlider.`)
  return context
}

/** Lets a slider that already runs know about a button that was added later. */
export function useAddedLater(name: string) {
  const { slider } = useSliderContext(name)
  useStartEffect(() => {
    slider.current?.refresh()
  }, [])
}
