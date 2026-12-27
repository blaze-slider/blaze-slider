import { getContext, onMount, setContext } from 'svelte'
import type Slider from '../index.ts'
import type { BlazeConfig } from '../types.ts'

/** What the parts of a slider need from it, and from each other. */
export interface SliderContext {
  id: string
  readonly config?: BlazeConfig
  slider?: Slider
  /** How many slides there were in the HTML from the server, if it's known. */
  count?: number
}

const key = Symbol('BlazeSlider')

export const setSliderContext = (context: SliderContext) =>
  setContext(key, context)

export function getSliderContext(name: string) {
  const context = getContext<SliderContext | undefined>(key)
  if (!context) throw new Error(`${name} has to be inside a BlazeSlider.`)
  return context
}

/** Lets a slider that already runs know about a button that was added later. */
export function onAddedLater(context: SliderContext) {
  onMount(() => context.slider?.refresh())
}
