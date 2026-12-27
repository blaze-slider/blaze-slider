import { inject, type InjectionKey, onMounted, type ShallowRef } from 'vue'
import type Slider from '../index.ts'
import type { BlazeConfig } from '../types.ts'

/** What the parts of a slider need from it, and from each other. */
export interface SliderContext {
  id: string
  props: { readonly config?: BlazeConfig }
  slider: ShallowRef<Slider | undefined>
  /** Set by the track when it renders. Parts after it can use it. */
  slides: { count?: number }
}

export const sliderKey: InjectionKey<SliderContext> = Symbol('BlazeSlider')

export function useSliderContext(name: string) {
  const context = inject(sliderKey, undefined)
  if (!context) throw new Error(`${name} has to be inside a BlazeSlider.`)
  return context
}

/** Lets a slider that already runs know about a button that was added later. */
export function useAddedLater(name: string) {
  const { slider } = useSliderContext(name)
  onMounted(() => slider.value?.refresh())
}
