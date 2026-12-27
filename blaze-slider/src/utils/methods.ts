import type { BlazeSlider } from '../slider.ts'
import { onSlideEnd } from './scroll.ts'

// when loop is disabled, we must update the offset
export function noLoopScroll(slider: BlazeSlider) {
  slider.offset = -1 * slider.states[slider.stateIndex].page[0]
  updateTransform(slider)
  onSlideEnd(slider)
}

// slides are moved with css `order` and not in the document, because
// - frameworks like react break when the elements they made are moved
// - moving an element reloads iframes, and restarts videos and animations
export function wrapPrev(slider: BlazeSlider, count: number) {
  // pick the last and move to first
  for (let i = 0; i < count; i++) {
    const slide = slider.shown.pop()!
    slide.style.order = `${--slider.orders[0]}`
    slider.shown.unshift(slide)
  }
}

export function wrapNext(slider: BlazeSlider, count: number) {
  for (let i = 0; i < count; i++) {
    const slide = slider.shown.shift()!
    slide.style.order = `${++slider.orders[1]}`
    slider.shown.push(slide)
  }
}

export function updateTransform(slider: BlazeSlider) {
  const { track, offset, dragged } = slider

  if (offset === 0) {
    track.style.transform = `translate3d(${dragged}px,0px,0px)`
  } else {
    track.style.transform = `translate3d(  calc( ${dragged}px + ${offset} * (var(--slide-width) + ${slider.config.slideGap})),0px,0px)`
  }
}

export function enableTransition(slider: BlazeSlider) {
  slider.track.style.transitionDuration = `${slider.config.transitionDuration}ms`
}

export function disableTransition(slider: BlazeSlider) {
  slider.track.style.transitionDuration = `0ms`
}
