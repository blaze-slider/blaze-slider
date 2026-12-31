'use client'

import { createContext, useContext, useSyncExternalStore } from 'react'
import type { BlazeConfig } from '../types.ts'
import type { SliderStore } from '../store.ts'

export const SliderContext = createContext<{
  id: string
  config?: BlazeConfig
  slides: number
  store: SliderStore
} | null>(null)

export function useSliderContext(name: string) {
  const context = useContext(SliderContext)
  if (!context) throw new Error(`${name} has to be inside a BlazeSlider.`)
  return context
}

/** Read the nearest page and control the enclosing BlazeSlider. Pages start at 0. */
export function useBlazeSlider() {
  const { store } = useSliderContext('useBlazeSlider')
  return useSyncExternalStore(
    store.listen,
    store.getSnapshot,
    store.getServerSnapshot
  )
}
