import { createContext, createSignal, onCleanup, useContext } from 'solid-js'
import type { SliderStore } from '../store.ts'
import type { BlazeConfig } from '../types.ts'

/** What the parts of a slider need from it, and from each other. */
export const SliderContext = createContext<{
  id: string
  readonly config?: BlazeConfig
  readonly slides: number
  store: SliderStore
} | null>(null)

export function useSliderContext(name: string) {
  const context = useContext(SliderContext)
  if (!context) throw new Error(`${name} has to be inside a BlazeSlider.`)
  return context
}

/** Read the current state by calling the returned accessor. */
export function useBlazeSlider() {
  const { store } = useSliderContext('useBlazeSlider')
  const [state, setState] = createSignal(store.getSnapshot())
  onCleanup(store.listen((value) => setState(value)))
  return state
}
