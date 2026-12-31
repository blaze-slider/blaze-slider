import { type RefObject, useImperativeHandle, useRef, type Ref } from 'react'
import { configKey } from '../utils/config-key.ts'
import Slider from '../index.ts'
import type { BlazeConfig, SlideChangeCallback } from '../types.ts'
import { useStartEffect } from './use-start-effect.ts'

/** Runs a slider on an element for as long as it's on the page. */
export function useSlider(
  element: RefObject<HTMLElement | null>,
  {
    config,
    className,
    onSlide,
    ref,
  }: {
    config?: BlazeConfig
    className?: string
    onSlide?: SlideChangeCallback
    ref?: Ref<Slider | null>
  }
) {
  const slider = useRef<Slider | null>(null)
  const latestOnSlide = useRef(onSlide)
  // Configs are often written inline, so a new object isn't always a change.
  // React replaces all classes when `className` changes, also the slider's own.
  const key = configKey([config, className])
  const applied = useRef(key)

  useStartEffect(() => {
    latestOnSlide.current = onSlide
  })

  useStartEffect(() => {
    const current = new Slider(element.current!, config)
    slider.current = current
    applied.current = key
    current.onSlide((...args) => latestOnSlide.current?.(...args))
    // Slides can come and go anywhere below, without this component rendering.
    const observer = new MutationObserver(() => current.refresh())
    observer.observe(current.track, { childList: true })
    return () => {
      observer.disconnect()
      current.destroy()
      slider.current = null
    }
  }, [])

  useStartEffect(() => {
    if (applied.current === key) return
    applied.current = key
    slider.current?.update(config)
  }, [key])

  useImperativeHandle<Slider | null, Slider | null>(
    ref,
    () => slider.current,
    []
  )

  return slider
}
