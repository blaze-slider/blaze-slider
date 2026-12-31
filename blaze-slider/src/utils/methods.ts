import type { BlazeSlider } from '../slider.ts'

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

export function updateTransform(
  slider: BlazeSlider,
  animate = false,
  stride = 1
) {
  const { track, offset, dragged } = slider

  if (offset === 0) {
    track.style.transform = `translate3d(${dragged}px,0px,0px)`
  } else {
    track.style.transform = `translate3d(  calc( ${dragged}px + ${offset} * (var(--slide-width) + ${slider.config.slideGap})),0px,0px)`
  }
  slider.renderEffects?.(offset + dragged / stride, animate)
}

export function enableTransition(slider: BlazeSlider) {
  // slows down the way it does after a drag
  slider.track.style.transition = `transform ${slider.config.transitionDuration}ms cubic-bezier(.2,.2,.2,1)`
}

export function disableTransition(slider: BlazeSlider) {
  slider.track.style.transitionDuration = `0ms`
}

/** Navigate by page, taking the shorter route when the track loops. */
export function goTo(slider: BlazeSlider, page: number) {
  const count = slider.states.length
  if (!Number.isInteger(page) || page < 0 || page >= count) return
  let delta = page - slider.stateIndex
  if (slider.config.loop && Math.abs(delta) > count / 2) {
    delta -= Math.sign(delta) * count
  }
  if (delta > 0) slider.next(delta)
  if (delta < 0) slider.prev(-delta)
}
