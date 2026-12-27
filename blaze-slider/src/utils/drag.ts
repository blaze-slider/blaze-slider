import type { BlazeSlider } from '../slider.ts'
import {
  disableTransition,
  enableTransition,
  updateTransform,
  wrapNext,
  wrapPrev,
} from './methods.ts'
import { setActiveButton } from './pagination.ts'
import { onSlideEnd } from './scroll.ts'

/** A flick goes as far as its speed would take it in this many ms */
const reach = 325

/**
 * Dragging that keeps its speed when you let go, and then slows down to stop
 * at a page. That is a spring without a bounce, which is the same as friction
 * when the page is just as far as the flick goes.
 */
export function dragSupport(slider: BlazeSlider) {
  const { track, states, listeners } = slider
  const { signal } = listeners
  const { loop, slidesToShow } = slider.config
  const lastSlide = states[states.length - 1].page[0]

  /** px between the track and where the current page is at rest */
  let distance = 0
  /** px per ms */
  let velocity = 0
  let stiffness = 0
  /** px from one slide to the next */
  let slideSize = 0
  let frame = 0
  let lastTime = 0
  let pointer: number | undefined
  /** where the pointer was in the last 100ms */
  let trail: [time: number, x: number][] = []
  let startX = 0
  let ignoreClick = false
  /** the page it was on before it started moving */
  let oldStateIndex = 0

  /** The page that is closest when the track is this many px from rest */
  function findPage(px: number) {
    const direction = px < 0 ? 'next' : 'prev'
    let slides = Math.abs(px) / slideSize
    let index = slider.stateIndex
    for (let pages = 0; ; pages++) {
      const { moveSlides, stateIndex } = states[index][direction]
      if (!moveSlides || slides <= moveSlides / 2) {
        return { index, direction, pages } as const
      }
      slides -= moveSlides
      index = stateIndex
    }
  }

  function render() {
    let past = 0
    if (loop) {
      // keep the first visible slide at the start of the track
      const offset = -Math.ceil(distance / slideSize)
      wrapPrev(slider, slider.offset - offset)
      wrapNext(slider, offset - slider.offset)
      slider.offset = offset
    } else {
      // there's nothing past the ends, so it's harder to go there
      const position = slider.offset * slideSize + distance
      past = position - Math.min(0, Math.max(-lastSlide * slideSize, position))
    }
    slider.dragged = distance - (past * 2) / 3
    disableTransition(slider)
    updateTransform(slider)
    // the dots follow the track, and not where it will stop
    setActiveButton(slider, findPage(distance).index)
  }

  function settle() {
    // how much of the way its own speed takes it. the rest is up to the spring
    const share = Math.max(0, (-velocity * reach) / distance || 0)
    stiffness = Math.min(3, share < 1 ? 3 - 2 * share : share) / reach
    if (!frame) {
      lastTime = performance.now()
      frame = requestAnimationFrame(move)
    }
  }

  function move(time: number) {
    if (signal.aborted) return
    if (!distance && !velocity) {
      frame = 0
      enableTransition(slider)
      if (slider.stateIndex !== oldStateIndex) onSlideEnd(slider)
      return
    }
    const elapsed = Math.max(0, time - lastTime)
    lastTime = time
    const pull = velocity + stiffness * distance
    const decay = Math.exp(-stiffness * elapsed)
    distance = (distance + pull * elapsed) * decay
    velocity = (velocity - stiffness * pull * elapsed) * decay
    if (Math.abs(distance) < 0.5 && Math.abs(velocity) < 0.05) {
      distance = velocity = 0
    }
    render()
    frame = requestAnimationFrame(move)
  }

  // the current page has changed, so the distance to it has too
  slider.glide = (slides) => {
    if (!frame) return false
    slider.offset -= slides
    distance += slides * slideSize
    render()
    settle()
    return true
  }

  function release({ type, timeStamp }: Event) {
    if (pointer === undefined) return
    pointer = undefined
    slider.isDragging = slider.isTransitioning = false

    trail = trail.filter(([time]) => timeStamp - time < 100)
    velocity =
      type === 'pointerup' && trail.length > 1
        ? (trail[trail.length - 1][1] - trail[0][1]) /
          (timeStamp - trail[0][0] || 1)
        : 0
    settle()

    let end = distance + velocity * reach
    // with one slide at a time, a flick would skip slides nobody has seen
    if (slidesToShow === 1) {
      const limit = Math.ceil(Math.abs(distance) / slideSize) * slideSize
      end = Math.max(-limit, Math.min(limit, end))
    }
    const closest = findPage(end)
    const { direction } = closest
    let { pages } = closest
    // even a small flick goes to another page
    if (!pages && Math.abs(velocity) > 0.2 && velocity * distance > 0) pages = 1
    // one by one, because a flick can go all the way around
    while (pages-- && states[slider.stateIndex][direction].moveSlides) {
      slider[direction]()
    }
  }

  const on = (type: string, listener: (event: any) => void, capture = false) =>
    track.addEventListener(type, listener, { signal, capture })

  on('pointerdown', (event: PointerEvent) => {
    if (event.button || !event.isPrimary || slider.isTransitioning) return
    slideSize =
      slider.shown[1].getBoundingClientRect().left -
      slider.shown[0].getBoundingClientRect().left
    if (!slideSize) return

    // not on the track, because then links in it don't get clicks
    const target = event.target as Element
    target.setPointerCapture(event.pointerId)
    // a tap on a slider that moves is to stop it
    ignoreClick = Math.abs(velocity) > 0.1
    if (!frame) oldStateIndex = slider.stateIndex
    cancelAnimationFrame(frame)
    frame = velocity = 0
    pointer = event.pointerId
    startX = event.clientX
    trail = [[event.timeStamp, startX]]
    // until it's released, buttons and autoplay do nothing
    slider.isTransitioning = true
  })

  on('pointermove', ({ pointerId, clientX, timeStamp }: PointerEvent) => {
    if (pointerId !== pointer) return
    distance += clientX - trail[trail.length - 1][1]
    trail.push([timeStamp, clientX])
    if (Math.abs(clientX - startX) > 5) ignoreClick = slider.isDragging = true
    render()
  })

  on('pointerup', release)
  // the browser scrolls the page instead
  on('pointercancel', release)
  on('contextmenu', release)
  // links and images in the slides can be dragged too
  on('dragstart', (event: Event) => event.preventDefault())
  on(
    'click',
    (event: MouseEvent) => {
      // `detail` is 0 when it's from the keyboard
      if (slider.isTransitioning || (ignoreClick && event.detail)) {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
    },
    true
  )
}
