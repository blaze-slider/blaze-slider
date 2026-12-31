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

export type Drag = ReturnType<typeof createDrag>

/**
 * The code for dragging is most of the slider, and the page load shouldn't wait
 * for the browser to compile it. So it only runs once there's something to drag.
 *
 * This is called from more than one place, so minifiers leave it on its own.
 * Inlined in `dragSupport`, it would be compiled when the slider starts.
 */
function getDrag(slider: BlazeSlider) {
  return (slider.drag ??= createDrag(slider))
}

export function dragSupport(slider: BlazeSlider) {
  const { track } = slider
  const { signal } = slider.listeners
  track.addEventListener(
    'pointerdown',
    (event) => getDrag(slider).onPointerDown(event),
    { signal }
  )
  track.addEventListener('click', (event) => getDrag(slider).onClick(event), {
    signal,
    capture: true,
  })
  // not on the track, because that moves away from the cursor
  track.parentElement!.addEventListener(
    'wheel',
    (event) => getDrag(slider).onWheel(event),
    { signal }
  )
}

/**
 * Dragging and scrolling that keep their speed when you let go, and then slow
 * down to stop at a page. That is a spring without a bounce, which is the same
 * as friction when the page is just as far as the flick goes.
 */
function createDrag(slider: BlazeSlider) {
  const { track, states, listeners } = slider
  const { signal } = listeners
  const { loop, slidesToShow } = slider.config
  const lastSlide = states[states.length - 1].page[0]

  /** px between the track and where the current page is at rest */
  let distance = 0
  /** what `distance` was when it was grabbed */
  let grabbed = 0
  /** px per ms */
  let velocity = 0
  let stiffness = 0
  /** px from one slide to the next */
  let slideSize = 0
  let frame = 0
  let lastTime = 0
  let pointer: number | undefined
  let mouse = false
  let watchFlick = false
  let checkFrame = 0
  let gliding = false
  /** where the pointer was in the last 100ms */
  let trail: [time: number, x: number][] = []
  let startX = 0
  let ignoreClick = false
  /** the page it was on before it started moving */
  let oldStateIndex = 0

  /** the track is following the wheel */
  let wheeling = false
  /** after a flick, while its events still come in */
  let flicked = false
  /** the last event looked like the start or the end of a flick */
  let wasChanged = false
  /** px per ms, without the noise between events */
  let wheelSpeed = 0
  /** the fastest it was while wheeling, or the slowest since a flick */
  let wheelLimit = 0
  let wheelTime = 0
  let wheelTimer: any

  /** The page that is closest when the track is this many px from rest */
  function findPage(px: number) {
    const direction: 'next' | 'prev' = px < 0 ? 'next' : 'prev'
    let slides = Math.abs(px) / slideSize
    let index = slider.stateIndex
    for (let pages = 0; ; pages++) {
      const { moveSlides, stateIndex } = states[index][direction]
      if (!moveSlides || slides <= moveSlides / 2) {
        return { index, direction, pages }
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
    updateTransform(slider, false, slideSize)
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
  function glide(slides: number) {
    if (!frame) return false
    slider.offset -= slides
    distance += slides * slideSize
    render()
    settle()
    return true
  }

  /** Stops the track where it is, to move it by hand */
  function grab() {
    const [first, second] = slider.shown
    // Transforms applied by effects change bounding boxes, but not layout.
    slideSize = slider.renderEffects
      ? second.offsetLeft - first.offsetLeft
      : second.getBoundingClientRect().left - first.getBoundingClientRect().left
    if (!slideSize) return false
    if (!frame) oldStateIndex = slider.stateIndex
    cancelAnimationFrame(frame)
    frame = velocity = 0
    grabbed = distance
    // until it's released, buttons and autoplay do nothing
    return (slider.isTransitioning = true)
  }

  function release(speed: number) {
    slider.isTransitioning = false
    velocity = speed
    settle()

    let end = distance + velocity * reach
    // with one slide at a time, a flick would skip slides nobody has seen
    if (slidesToShow === 1) {
      const limit = Math.ceil(Math.abs(distance) / slideSize) * slideSize
      end = Math.max(-limit, Math.min(limit, end))
    }
    let { direction, pages } = findPage(end)
    // even a small flick goes to another page, unless it only undoes the drag
    if (
      !pages &&
      Math.abs(velocity) > 0.2 &&
      velocity * (distance - grabbed) > 0
    ) {
      direction = velocity < 0 ? 'next' : 'prev'
      pages = 1
    }
    // one by one, because a flick can go all the way around
    while (pages-- && states[slider.stateIndex][direction].moveSlides) {
      slider[direction]()
    }
  }

  function drop(event: MouseEvent) {
    if (pointer === undefined) return
    const { type } = event
    if (type === 'mouseup' && (!mouse || event.button)) return
    if (
      type !== 'contextmenu' &&
      'pointerId' in event &&
      event.pointerId !== pointer
    )
      return
    pointer = undefined
    cancelAnimationFrame(checkFrame)
    checkFrame = 0
    if (!gliding)
      finishDrag(event.timeStamp, type === 'pointerup' || type === 'mouseup')
  }

  function finishDrag(end: number, flick: boolean) {
    slider.isDragging = false
    const lastX = trail[trail.length - 1][1]
    const first = trail.find(([time]) => end - time < 100)
    release(
      flick && first && end > first[0]
        ? (lastX - first[1]) / (end - first[0])
        : 0
    )
  }

  // Three-finger drags start moving immediately, but macOS can hold pointerup
  // for another 700ms. Look for two missing movement samples during a flick.
  function checkFlick(now: number) {
    if (signal.aborted) return
    const last = trail.length - 1
    const [time, x] = trail[last]
    const [from, start] = trail[Math.max(0, last - 4)]
    const interval = (time - from) / Math.min(last, 4)
    if (now - time < Math.max(24, interval * 2)) {
      checkFrame = requestAnimationFrame(checkFlick)
      return
    }
    checkFrame = 0
    gliding = true
    // A normal mouse release followed the last sample by about 11ms.
    finishDrag(time + 11, Math.abs(x - start) > (time - from) * 0.2)
  }

  function onWheel(event: any) {
    // the mode has to be first. otherwise Firefox turns lines into pixels, and
    // says that they always were
    const { deltaMode, deltaX, deltaY, timeStamp } = event
    // some browsers leave it to the page to turn it sideways with shift
    const moved = -(deltaX || (event.shiftKey && deltaY))
    // the page scrolls instead
    if (!moved || (deltaX && Math.abs(deltaX) <= Math.abs(deltaY))) return
    // or the browser goes back to the last page
    event.preventDefault()
    if (slider.config.enableAutoplay) slider.stopAutoplay()

    // the wheel of a mouse has steps, and a trackpad doesn't. only a mouse
    // counts in lines or pages. in pixels, a step is 120
    const steps = (event.wheelDeltaX || event.wheelDeltaY) / 120
    if (deltaMode || (!wheelTimer && steps && steps % 1 === 0)) {
      if (slider.isTransitioning) return
      // a fast wheel waits until it's most of the way there
      if (frame ? Math.abs(distance) < slideSize / 2 : grab()) {
        slider.isTransitioning = false
        settle()
        slider[moved < 0 ? 'next' : 'prev']()
      }
      return
    }

    clearTimeout(wheelTimer)
    wheelTimer = setTimeout(() => {
      // fingers slow down to stop. if they didn't, it's a flick from a system
      // that sends nothing after it
      if (wheeling && !signal.aborted) release(wheelSpeed)
      wheeling = flicked = wasChanged = false
      wheelTimer = wheelLimit = 0
    }, 150)

    if (moved * wheelSpeed < 0) {
      flicked = false
      wheelSpeed = wheelLimit = 0
    }
    // the time between events isn't even, so it's an average of the last 50ms
    const elapsed = timeStamp - wheelTime || 1
    const share = Math.exp(-elapsed / 50)
    wheelSpeed = wheelSpeed * share + (moved / elapsed) * (1 - share)
    wheelTime = timeStamp
    const speed = Math.abs(wheelSpeed)

    // after a flick the system keeps sending events, slower and slower. the
    // spring does that already, so wait until it's faster: that's the next one.
    // before that, slower means that the fingers are off the trackpad
    wheelLimit = Math[flicked ? 'min' : 'max'](wheelLimit, speed)
    const changed = flicked
      ? speed > wheelLimit * 2 + 0.1
      : wheelLimit > 0.3 && speed < wheelLimit * 0.75
    // twice, because one event can be late
    const sure = changed && wasChanged
    wasChanged = changed && !sure
    if (flicked && !sure) return
    const letGo = !flicked && sure
    flicked = false

    if (!wheeling && (slider.isTransitioning || !grab())) return
    wheeling = true
    distance += moved
    // fingers on a trackpad move it much further than a drag
    if (slidesToShow === 1) {
      distance = Math.max(-slideSize, Math.min(slideSize, distance))
    }
    render()
    if (letGo) {
      wheeling = false
      flicked = true
      wheelLimit = speed
      release(wheelSpeed)
    }
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button || !event.isPrimary || slider.isTransitioning) return

    // not on the track, because then links in it don't get clicks
    const target = event.target as Element
    target.setPointerCapture(event.pointerId)
    // a tap on a slider that moves is to stop it
    ignoreClick = Math.abs(velocity) > 0.1
    if (!grab()) return
    pointer = event.pointerId
    mouse = event.pointerType === 'mouse'
    watchFlick = mouse && navigator.platform.startsWith('Mac')
    gliding = false
    startX = event.clientX
    trail = [[event.timeStamp, startX]]
  }

  function onClick(event: MouseEvent) {
    // `detail` is 0 when it's from the keyboard
    if (slider.isTransitioning || (ignoreClick && event.detail)) {
      event.preventDefault()
      event.stopImmediatePropagation()
    }
  }

  const on = (type: string, listener: (event: any) => void) =>
    track.addEventListener(type, listener, { signal })

  on('pointermove', (event: PointerEvent) => {
    const { pointerId, clientX, timeStamp } = event
    if (pointerId !== pointer) return
    // A trackpad drag can end without a pointerup reaching the track.
    if (mouse && !(event.buttons & 1)) return drop(event)
    const dx = clientX - trail[trail.length - 1][1]
    if (gliding) {
      // A paused drag can continue before the delayed pointerup.
      if (!dx || slider.isTransitioning || !grab()) return
      trail = []
      gliding = false
      slider.isDragging = true
    }
    distance += dx
    trail.push([timeStamp, clientX])
    if (Math.abs(clientX - startX) > 5) ignoreClick = slider.isDragging = true
    // A physical click usually precedes movement by several frames.
    if (watchFlick && trail.length === 3) {
      watchFlick = timeStamp - trail[0][0] <= 48
    }
    if (watchFlick && slider.isDragging && trail.length >= 4 && !checkFrame) {
      checkFrame = requestAnimationFrame(checkFlick)
    }
    render()
  })

  window.addEventListener('pointerup', drop, { capture: true, signal })
  window.addEventListener('mouseup', drop, { capture: true, signal })
  on('lostpointercapture', drop)
  // the browser scrolls the page instead
  on('pointercancel', drop)
  on('contextmenu', drop)
  // links and images in the slides can be dragged too
  on('dragstart', (event: Event) => event.preventDefault())

  return { onPointerDown, onClick, onWheel, glide }
}
