import {
  inject,
  type InjectionKey,
  onScopeDispose,
  shallowRef,
  shallowReadonly,
} from 'vue'
import type { SliderStore } from '../store.ts'
import type { BlazeConfig } from '../types.ts'

/** What the parts of a slider need from it, and from each other. */
export interface SliderContext {
  id: string
  props: { readonly slides: number; readonly config?: BlazeConfig }
  store: SliderStore
}

export const sliderKey: InjectionKey<SliderContext> = Symbol('BlazeSlider')

export function useSliderContext(name: string) {
  const context = inject(sliderKey, undefined)
  if (!context) throw new Error(`${name} has to be inside a BlazeSlider.`)
  return context
}

/** A read-only ref, automatically unwrapped in templates. */
export function useBlazeSlider() {
  const { store } = useSliderContext('useBlazeSlider')
  const state = shallowRef(store.getSnapshot())
  onScopeDispose(
    store.listen((value) => {
      state.value = value
    })
  )
  return shallowReadonly(state)
}
