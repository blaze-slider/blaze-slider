import type Slider from './index.ts'
import type { BlazeConfig, MediaConfig } from './types.ts'
import { calculatePages } from './automata/calculatePages.ts'
import { defaultConfig } from './utils/config.ts'
import { configKey } from './utils/config-key.ts'
import { fixSliderConfig } from './utils/fixSliderConfig.ts'
import { goTo } from './utils/methods.ts'

/** Shared by all framework hooks and vanilla JS subscriptions. */
export interface SliderState {
  readonly slides: number
  readonly pageCount: number
  readonly activePage: number
  readonly activeConfig: Readonly<MediaConfig>
  readonly canPrev: boolean
  readonly canNext: boolean
  next(count?: number): void
  prev(count?: number): void
  goTo(page: number): void
  stopAutoplay(): void
}

type Listener = (state: SliderState) => void

/** A single snapshot for all the controls, including any before the track. */
export function createSliderStore(slides = 0, config?: BlazeConfig) {
  let instance: Slider | null = null
  const listeners = new Set<Listener>()
  let pending = 0
  const actions = {
    next: (count?: number) => instance?.next(count),
    prev: (count?: number) => instance?.prev(count),
    goTo: (page: number) => {
      const slider = instance
      if (
        !slider ||
        !Number.isInteger(page) ||
        page < 0 ||
        page >= slider.states.length
      )
        return
      // Rapid selections can arrive while the previous transition still
      // owns the track. Keep only the latest request for this layout.
      if (pending) cancelAnimationFrame(pending)
      const { signal } = slider.listeners
      const navigate = () => {
        if (signal.aborted || slider.isDragging) return
        if (slider.isTransitioning) pending = requestAnimationFrame(navigate)
        else goTo(slider, page)
      }
      navigate()
    },
    stopAutoplay: () => instance?.stopAutoplay(),
  }

  function snapshot(
    slides: number,
    pageCount: number,
    activePage: number,
    activeConfig: Readonly<MediaConfig>
  ): SliderState {
    return {
      slides,
      pageCount,
      activePage,
      activeConfig,
      canPrev: pageCount > 1 && (activeConfig.loop || activePage > 0),
      canNext:
        pageCount > 1 && (activeConfig.loop || activePage < pageCount - 1),
      ...actions,
    }
  }

  // The server and hydration use the base options. The mounted slider
  // resolves media queries and reports the actual number of DOM slides.
  const base = { ...defaultConfig, ...config?.all }
  const initial = {
    totalSlides: slides,
    config: base,
    isStatic: slides <= base.slidesToShow,
  }
  fixSliderConfig(initial, false)
  if (!base.loop) base.enableAutoplay = false
  const server = snapshot(
    slides,
    initial.isStatic ? 0 : calculatePages(initial).length,
    0,
    Object.freeze(base)
  )
  let current = server
  let lastConfig: MediaConfig | undefined
  let key = configKey([base])

  function listen(listener: Listener) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  return {
    listen,
    getSlider: () => instance,
    disconnect() {
      if (pending) cancelAnimationFrame(pending)
      instance = null
      listeners.clear()
    },
    subscribe(listener: Listener) {
      const unsubscribe = listen(listener)
      listener(current)
      return unsubscribe
    },
    getSnapshot: () => current,
    getServerSnapshot: () => server,
    update(slider: Slider, page: number) {
      instance = slider
      // Dragging reports the nearest page every frame. Only publish a new
      // snapshot when it changes or a refresh changed the layout.
      let activeConfig = current.activeConfig
      if (lastConfig !== slider.config) {
        lastConfig = slider.config
        const nextKey = configKey([slider.config])
        if (key !== nextKey) {
          key = nextKey
          activeConfig = Object.freeze({ ...slider.config })
        }
      }
      const count = slider.isStatic ? 0 : slider.states.length
      if (
        current.activePage === page &&
        current.slides === slider.totalSlides &&
        current.pageCount === count &&
        current.activeConfig === activeConfig
      )
        return
      current = snapshot(slider.totalSlides, count, page, activeConfig)
      for (const listener of listeners) listener(current)
    },
  }
}

export type SliderStore = ReturnType<typeof createSliderStore>
