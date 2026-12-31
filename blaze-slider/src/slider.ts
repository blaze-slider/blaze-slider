import { Automata, constructAutomata } from './automata/automata.ts'
import { DEV, END, START } from './constants.ts'
import type {
  BlazeConfig,
  MediaConfig,
  SlideChangeCallback,
  Track,
} from './types.ts'
import { handleAutoplay } from './utils/autoplay.ts'
import { createConfig, defaultConfig } from './utils/config.ts'
import { type Drag, dragSupport } from './utils/drag.ts'
import {
  disableTransition,
  enableTransition,
  updateTransform,
  wrapNext,
} from './utils/methods.ts'
import {
  createSliderStore,
  type SliderState,
  type SliderStore,
} from './store.ts'
import { scrollNext, scrollPrev } from './utils/scroll.ts'

function isTransitioning(
  slider: BlazeSlider,
  time = slider.config.transitionDuration
) {
  const { signal } = slider.listeners
  slider.isTransitioning = true
  setTimeout(() => {
    if (!signal.aborted) slider.isTransitioning = false
  }, time)
}

export class BlazeSlider extends Automata {
  el: HTMLElement
  /** the slides, in the order they are in the document */
  slides: HTMLCollection
  /** the slides, in the order they are shown. looping changes this, and not the document */
  shown: HTMLElement[]
  /** css `order` of the first and last slide in `shown` */
  orders: [first: number, last: number]
  track: HTMLElement
  /** the first slide of the current page. undefined without slides */
  current: Element | undefined
  offset: number
  dragged: number
  config: MediaConfig
  isDragging: boolean
  passedConfig?: BlazeConfig
  autoplayTimer?: any
  /** it doesn't start again on refresh */
  autoplayStopped?: boolean
  /** undefined until it's dragged or scrolled for the first time */
  drag?: Drag
  /** Only present while slide effects are installed. */
  renderEffects?: (offset: number, animate: boolean) => void
  onSlideCbs?: Set<SlideChangeCallback>
  /** stops everything that has to start over on refresh */
  listeners: AbortController
  /** stops what lasts until the slider is destroyed */
  lifetime: AbortController

  /** @internal Shared with the framework that rendered the initial state. */
  readonly store: SliderStore

  constructor(
    blazeSliderEl: HTMLElement,
    blazeConfig?: BlazeConfig,
    store = createSliderStore()
  ) {
    const track = blazeSliderEl.querySelector('.blaze-track') as Track
    const slides = track.children

    const config = readConfig(blazeConfig)

    super(slides.length, config)

    this.store = store
    this.config = config
    this.el = blazeSliderEl
    this.track = track
    this.slides = slides
    this.shown = []
    this.orders = [0, 0]
    this.listeners = new AbortController()
    this.lifetime = new AbortController()
    this.offset = 0
    this.dragged = 0
    this.isDragging = false

    // @ts-ignore - for debugging
    this.el.blazeSlider = this

    this.passedConfig = blazeConfig

    const slider = this
    track.slider = slider

    construct(config, slider)
    slider.store.update(slider, slider.stateIndex)
    startPlugins(slider)

    // throttled to refresh every 200ms when resizing
    let ignoreResize = false
    // not read until it's needed, because that can force a layout.
    // so the first resize always refreshes
    let width = 0
    const { signal } = this.lifetime
    window.addEventListener(
      'resize',
      () => {
        const newWidth = window.innerWidth

        // ignore height change - only refresh if the width is changed
        if (width === newWidth) return
        width = newWidth

        if (!ignoreResize) {
          ignoreResize = true

          setTimeout(() => {
            if (!signal.aborted) slider.refresh()
            ignoreResize = false
          }, 200)
        }
      },
      { signal }
    )
  }

  next(count?: number) {
    if (this.isTransitioning) return
    const transition = super.next(count)
    if (!transition) {
      isTransitioning(this)
      return
    }
    const [, slideCount] = transition
    handleStateChange(this)
    // changes where it stops, if it's still moving after a drag
    if (this.drag?.glide(slideCount)) return
    isTransitioning(this)
    this.store.update(this, this.stateIndex)
    scrollNext(this, slideCount)
  }

  prev(count?: number) {
    if (this.isTransitioning) return
    const transition = super.prev(count)
    if (!transition) {
      isTransitioning(this)
      return
    }
    const [, slideCount] = transition
    handleStateChange(this)
    if (this.drag?.glide(-slideCount)) return
    isTransitioning(this)
    this.store.update(this, this.stateIndex)
    scrollPrev(this, slideCount)
  }

  /** Go to a zero-based page, taking the shorter path when looping. */
  goTo(page: number) {
    this.getSnapshot().goTo(page)
  }

  /** Read the current page, resolved options and bound actions. */
  getSnapshot(): SliderState {
    return this.store.getSnapshot()
  }

  /** Receive the current state immediately, then each change until unsubscribed. */
  subscribe(listener: (state: SliderState) => void) {
    return this.store.subscribe(listener)
  }

  stopAutoplay() {
    this.autoplayStopped = true
    clearInterval(this.autoplayTimer)
  }

  /** Changes the configuration, and keeps showing the same slide */
  update(config?: BlazeConfig) {
    this.passedConfig = config
    // so it can be turned off and on again
    if (!this.config.enableAutoplay) this.autoplayStopped = false
    this.refresh()
  }

  /** Stops the slider, and leaves it the way it looks. It can't start again */
  stop() {
    this.lifetime.abort()
    this.listeners.abort()
    this.stopAutoplay()
    this.onSlideCbs?.clear()
    this.store.disconnect()
  }

  /** Stops the slider and removes everything it added to the page */
  destroy() {
    this.stop()
    teardown(this)
    resetOrder(this)
    this.track.removeAttribute('data-blaze-ready')
    this.track.style.transform = ''
    this.track.style.transition = ''
    // @ts-ignore - for debugging
    delete this.el.blazeSlider
  }

  /** Starts over with the current slides, and keeps showing the same one */
  refresh() {
    if (this.lifetime.signal.aborted) return
    const { stateIndex, current } = this

    teardown(this)
    resetOrder(this)
    construct(readConfig(this.passedConfig), this)
    showSlide(this, current, stateIndex)
    this.store.update(this, this.stateIndex)
    startPlugins(this)
  }

  /**
   * Subscribe for slide change event
   * Returns a function to unsubscribe from slide change event
   */
  onSlide(cb: SlideChangeCallback) {
    if (!this.onSlideCbs) this.onSlideCbs = new Set()
    this.onSlideCbs.add(cb)
    return () => this.onSlideCbs!.delete(cb)
  }
}

function startPlugins(slider: BlazeSlider) {
  const { plugins } = slider.config
  if (!plugins?.length) return
  const { signal } = slider.listeners
  const cleanups: (() => void)[] = []
  signal.addEventListener(
    'abort',
    () => {
      for (const cleanup of cleanups.reverse()) cleanup()
    },
    { once: true }
  )
  try {
    for (const plugin of plugins) {
      const cleanup = plugin(slider, signal)
      if (signal.aborted) {
        cleanup?.()
        break
      }
      if (cleanup) cleanups.push(cleanup)
    }
    // Retire the DOM-order selectors after the first live styles are in place.
    if (slider.renderEffects) slider.track.setAttribute('data-blaze-ready', '')
  } catch (error) {
    slider.stop()
    throw error
  }
}

function readConfig(config?: BlazeConfig) {
  return config ? createConfig(config) : { ...defaultConfig }
}

function teardown(slider: BlazeSlider) {
  slider.listeners.abort()
  clearInterval(slider.autoplayTimer)
  slider.el.classList.remove('static', START, END)
}

function resetOrder(slider: BlazeSlider) {
  slider.shown.forEach((slide) => {
    slide.style.order = ''
  })
}

/**
 * Goes to the page with the given slide, without a transition.
 * If the slide was removed, it stays as close as it can to the old page.
 */
function showSlide(
  slider: BlazeSlider,
  slide: Element | undefined,
  oldStateIndex: number
) {
  const { states } = slider
  if (slider.isStatic) return

  const slideIndex = Array.from(slider.slides).indexOf(slide!)
  let stateIndex = Math.min(oldStateIndex, states.length - 1)
  if (slideIndex !== -1) {
    stateIndex = 0
    states.forEach(({ page }, index) => {
      if (page[0] <= slideIndex) stateIndex = index
    })
  }

  if (stateIndex === 0) return
  slider.stateIndex = stateIndex
  handleStateChange(slider)

  const [firstSlide] = states[stateIndex].page
  if (slider.config.loop) wrapNext(slider, firstSlide)
  else slider.offset = -firstSlide

  disableTransition(slider)
  updateTransform(slider)
  // apply that before transitions are back on
  slider.track.getBoundingClientRect()
  enableTransition(slider)
}

function handleStateChange(slider: BlazeSlider) {
  const classList = slider.el.classList
  const stateIndex = slider.stateIndex

  slider.current = slider.slides[slider.states[stateIndex].page[0]]

  if (!slider.config.loop) {
    if (stateIndex === 0) {
      classList.add(START)
    } else {
      classList.remove(START)
    }

    if (stateIndex === slider.states.length - 1) {
      classList.add(END)
    } else {
      classList.remove(END)
    }
  }
}

function construct(config: MediaConfig, slider: BlazeSlider) {
  const track = slider.track
  slider.listeners = new AbortController()
  slider.slides = track.children
  slider.totalSlides = track.children.length
  slider.shown = Array.from(track.children) as HTMLElement[]
  slider.orders = [0, 0]
  slider.offset = 0
  slider.dragged = 0
  slider.isDragging = false
  slider.isTransitioning = false
  slider.drag = undefined
  slider.config = config

  constructAutomata(slider, slider.totalSlides, config)
  slider.current = slider.slides[0]

  // it can already be there, from the server
  slider.el.classList.toggle(START, !config.loop)

  if (config.enableAutoplay && !config.loop) {
    if (DEV) {
      console.warn(
        'enableAutoplay:true is not consistent with loop:false, auto-fixing with enableAutoplay:false'
      )
    }
    config.enableAutoplay = false
  }

  const { slidesToShow, slideGap } = slider.config

  slider.el.style.setProperty('--slides-to-show', slidesToShow + '')
  slider.el.style.setProperty('--slide-gap', slideGap)

  if (!slider.isStatic) {
    if (config.draggable) {
      dragSupport(slider)
    }
  } else {
    slider.el.classList.add('static')
  }

  // Media queries can change without a resize, e.g. reduced motion.
  for (const query of Object.keys(slider.passedConfig ?? {})) {
    if (query === 'all') continue
    window
      .matchMedia(query)
      .addEventListener?.('change', () => slider.refresh(), {
        signal: slider.listeners.signal,
      })
  }
  handleAutoplay(slider)

  // a new slider is already there. setting it again would make the browser
  // calculate styles during the page load
  if (track.style.transform) {
    enableTransition(slider)
    updateTransform(slider)
  }
}
