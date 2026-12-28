import type { BlazeSlider } from '../slider.ts'
import {
  wrapPrev,
  wrapNext,
  updateTransform,
  disableTransition,
  enableTransition,
} from './methods.ts'

/** It has no transition until it moves for the first time */
function prepareTransition(slider: BlazeSlider) {
  if (!slider.track.style.transitionDuration) enableTransition(slider)
}

// when loop is disabled, we must update the offset
function noLoopScroll(slider: BlazeSlider) {
  prepareTransition(slider)
  slider.offset = -1 * slider.states[slider.stateIndex].page[0]
  updateTransform(slider)
  onSlideEnd(slider)
}

export function scrollPrev(slider: BlazeSlider, slideCount: number) {
  const { signal } = slider.listeners
  const rAf = (cb: () => void) =>
    requestAnimationFrame(() => {
      if (!signal.aborted) cb()
    })

  if (!slider.config.loop) {
    noLoopScroll(slider)
  } else {
    // shift elements and apply negative transform to make it look like nothing changed

    // disable transition
    disableTransition(slider)
    // apply negative transform
    slider.offset = -1 * slideCount
    updateTransform(slider)
    // and move the elements
    wrapPrev(slider, slideCount)

    const reset = () => {
      rAf(() => {
        enableTransition(slider)
        rAf(() => {
          slider.offset = 0
          updateTransform(slider)
          onSlideEnd(slider)
        })
      })
    }

    rAf(reset)
  }
}

// <--- move slider to left for showing content on right
export function scrollNext(slider: BlazeSlider, slideCount: number) {
  const { signal } = slider.listeners
  const rAf = (cb: () => void) =>
    requestAnimationFrame(() => {
      if (!signal.aborted) cb()
    })

  if (!slider.config.loop) {
    noLoopScroll(slider)
  } else {
    // apply offset and let the slider scroll from  <- (right to left)
    prepareTransition(slider)
    slider.offset = -1 * slideCount
    updateTransform(slider)

    // once the transition is done
    setTimeout(() => {
      if (signal.aborted) return
      // remove the elements from start that are no longer visible and put them at the end
      wrapNext(slider, slideCount)

      disableTransition(slider)

      // apply transform where the slider should go
      slider.offset = 0
      updateTransform(slider)

      rAf(() => {
        rAf(() => {
          enableTransition(slider)
          onSlideEnd(slider)
        })
      })
    }, slider.config.transitionDuration)
  }
}

export function onSlideEnd(slider: BlazeSlider) {
  if (slider.onSlideCbs) {
    const state = slider.states[slider.stateIndex]
    const [firstSlideIndex, lastSlideIndex] = state.page
    slider.onSlideCbs.forEach((cb) =>
      cb(slider.stateIndex, firstSlideIndex, lastSlideIndex)
    )
  }
}
