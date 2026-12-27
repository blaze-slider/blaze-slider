'use client'

import { useRef } from 'react'
import type { BlazeConfig } from '../types.ts'
import { useSlider } from './use-slider.ts'

/**
 * Runs a slider on your own markup. Put the ref it returns on the
 * `.blaze-slider` element. `BlazeSlider` does that for you, and also keeps the
 * layout from shifting.
 */
export function useBlazeSlider(config?: BlazeConfig) {
  const element = useRef<HTMLDivElement>(null)
  useSlider(element, { config })
  return element
}
