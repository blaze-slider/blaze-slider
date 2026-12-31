import { getContext, setContext } from 'svelte'
import type { SliderStore } from '../store.ts'
import type { BlazeConfig } from '../types.ts'

/** What the parts of a slider need from it, and from each other. */
export interface SliderContext {
  id: string
  readonly config?: BlazeConfig
  readonly slides: number
  store: SliderStore
}

const key = Symbol('BlazeSlider')

export const setSliderContext = (context: SliderContext) =>
  setContext(key, context)

export function getSliderContext(name: string) {
  const context = getContext<SliderContext | undefined>(key)
  if (!context) throw new Error(`${name} has to be inside a BlazeSlider.`)
  return context
}

/** A readable Svelte store. Use $slider to read it in a component. */
export function useBlazeSlider() {
  const { store } = getSliderContext('useBlazeSlider')
  return { subscribe: store.subscribe }
}
