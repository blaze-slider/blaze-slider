import {
  type RefObject,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react'
import { configKey } from '../utils/config-key.ts'
import Slider from '../index.ts'
import type { BlazeConfig, SlideChangeCallback } from '../types.ts'
import { createSliderStore } from '../store.ts'
import { useStartEffect } from './use-start-effect.ts'

/** Runs a slider on an element for as long as it's on the page. */
export function useSlider(
  element: RefObject<HTMLElement | null>,
  {
    slides,
    config,
    className,
    onSlide,
    ref,
  }: {
    slides: number
    config?: BlazeConfig
    className?: string
    onSlide?: SlideChangeCallback
    ref?: Ref<Slider | null>
  }
) {
  const [store] = useState(() => createSliderStore(slides, config))
  const latestOnSlide = useRef(onSlide)
  // Configs are often written inline, so a new object isn't always a change.
  // React replaces all classes when `className` changes, also the slider's own.
  const key = configKey([config, className])
  const applied = useRef(key)

  useStartEffect(() => {
    latestOnSlide.current = onSlide
  })

  useStartEffect(() => {
    const current = new Slider(element.current!, config, store)
    applied.current = key
    current.onSlide((...args) => latestOnSlide.current?.(...args))
    // Slides can come and go anywhere below, without this component rendering.
    const observer = new MutationObserver(() => current.refresh())
    observer.observe(current.track, { childList: true })
    return () => {
      observer.disconnect()
      current.destroy()
    }
  }, [])

  useStartEffect(() => {
    const current = store.getSlider()!
    if (applied.current !== key) {
      applied.current = key
      current.update(config)
    }
  }, [key])

  useImperativeHandle<Slider | null, Slider | null>(
    ref,
    () => store.getSlider(),
    [store]
  )

  return store
}
