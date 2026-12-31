import BlazeSlider from '../src/index'
import { stack } from '../src/plugins'
import type { MediaConfig } from '../src/types'

// @ts-expect-error - jsdom has no matchMedia
window.matchMedia = () => ({ matches: true })
Element.prototype.setPointerCapture = () => {}
// jsdom has no layout. every slide is 100px
Element.prototype.getBoundingClientRect = function () {
  const siblings = Array.from(this.parentElement?.children ?? [])
  const order = (el: Element) =>
    Number((el as HTMLElement).style.order) * 1000 + siblings.indexOf(el)
  const left = 100 * siblings.filter((el) => order(el) < order(this)).length
  return { left } as DOMRect
}

let slider: BlazeSlider
let onSlide: ReturnType<typeof vi.fn>

function start(config: Partial<MediaConfig> = {}) {
  document.body.innerHTML = `
    <div class="blaze-slider">
      <div class="blaze-track">${'<a></a>'.repeat(8)}</div>
      <div class="blaze-pagination"></div>
    </div>`
  slider = new BlazeSlider(document.querySelector('.blaze-slider')!, {
    all: { slidesToShow: 3, ...config },
  })
  onSlide = vi.fn()
  slider.onSlide(onSlide as any)
}

function point(type: string, clientX: number, init?: PointerEventInit) {
  const event = new PointerEvent(type, {
    clientX,
    pointerId: 1,
    pointerType: 'mouse',
    buttons: type === 'pointerdown' || type === 'pointermove' ? 1 : 0,
    isPrimary: true,
    bubbles: true,
    ...init,
  })
  Object.defineProperty(event, 'timeStamp', { value: performance.now() })
  slider.slides[0].dispatchEvent(event)
}

/** drags in steps of 10ms, and then waits before letting go */
function drag(distance: number, time: number, wait = 0) {
  point('pointerdown', 0)
  for (let passed = 10; passed <= time; passed += 10) {
    vi.advanceTimersByTime(10)
    point('pointermove', (distance * passed) / time)
  }
  vi.advanceTimersByTime(wait)
  point('pointerup', distance)
}

function wheel(init: WheelEventInit, wheelDelta?: number) {
  const event = new WheelEvent('wheel', {
    bubbles: true,
    cancelable: true,
    ...init,
  })
  Object.defineProperty(event, 'timeStamp', { value: performance.now() })
  // jsdom doesn't have it
  if (wheelDelta) {
    const axis = init.deltaX ? 'wheelDeltaX' : 'wheelDeltaY'
    Object.defineProperty(event, axis, { value: wheelDelta })
  }
  slider.slides[0].dispatchEvent(event)
  return event
}

/** two fingers on a trackpad. `speed` is in px per ms */
function swipe(speed: number, time: number) {
  for (let passed = 0; passed < time; passed += 10) {
    wheel({ deltaX: speed * 10 })
    vi.advanceTimersByTime(10)
  }
}

/** the fingers slow down, and stay on the trackpad */
function stop() {
  for (const px of [1, 0.5, 0.2, 0.1, 0.1, 0.1]) {
    wheel({ deltaX: px })
    vi.advanceTimersByTime(20)
  }
}

/** what the system still sends after the fingers are gone */
function inertia(speed: number) {
  for (let px = speed * 10; Math.abs(px) > 0.5; px *= Math.exp(-10 / 325)) {
    wheel({ deltaX: px })
    vi.advanceTimersByTime(10)
  }
}

function activeDots() {
  return slider.paginationButtons!.flatMap((button, index) =>
    button.className === 'active' ? [index] : []
  )
}

function expectRest(page: number) {
  expect(slider.stateIndex).toBe(page)
  expect(slider.dragged).toBeCloseTo(0)
  expect(activeDots()).toEqual([page])
  expect(slider.isTransitioning).toBe(false)
  // it has no transition until it moves for the first time
  const { transform, transitionDuration } = slider.track.style
  expect(transitionDuration).toBe(transform && '300ms')
  if (!slider.config.loop) expect(slider.offset).toBe(-page || 0)
  else expect(slider.shown[0]).toBe(slider.slides[page])
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  slider.destroy()
  vi.useRealTimers()
})

function startStack() {
  start({ plugins: [stack({ overlap: 68, offset: 32 })] })
  Object.defineProperty(slider.shown[1], 'offsetLeft', { value: 100 })
}

test.each([-1, 1])(
  'a fast swipe in direction %i clears the stack through the glide',
  (direction) => {
    startStack()
    drag(direction * 150, 100)
    for (let i = 0; i < 10; i++) {
      for (const slide of slider.shown) {
        expect(slide.style.transform).toBe('translate(0%)')
      }
      vi.advanceTimersByTime(16)
    }
    vi.advanceTimersByTime(5000)
    expectRest(direction < 0 ? 6 : 2)
    expect(slider.shown[0].style.transform).toBe('translate(68%, 32px)')
    expect(slider.shown[1].style.transform).toBe('translate(0%)')
  }
)

test.each([-150, -40, -15, 15, 40, 150])(
  'the incoming slide keeps moving through the last crossover after a %ipx flick',
  (distance) => {
    startStack()
    drag(distance, 100)
    const index = (slider.stateIndex + 1) % slider.slides.length
    const incoming = slider.slides[index] as HTMLElement
    let frames = 0
    let previousX = 0
    let previousTrack = 0
    for (let i = 0; i < 80; i++) {
      vi.advanceTimersByTime(16)
      const track = Math.abs(slider.dragged)
      if (track >= 100 || track <= 10) continue
      // In this 100px layout, each percent of translation is one pixel.
      const shift = parseFloat(
        incoming.style.transform.slice('translate('.length)
      )
      const x = Math.abs(slider.dragged + shift)
      if (frames) {
        // The effect must not cancel or reverse the track's movement.
        expect(previousX - x).toBeGreaterThan((previousTrack - track) * 0.1)
      }
      frames++
      previousX = x
      previousTrack = track
    }
    expect(frames).toBeGreaterThan(10)
  }
)

test('a slow drag across a loop boundary keeps the normal crossover', () => {
  startStack()
  point('pointerdown', 0)
  for (let i = 1; i <= 150; i++) {
    vi.advanceTimersByTime(10)
    point('pointermove', -i)
  }
  expect(slider.shown[1].style.transform).toBe(
    'translate(27.5%, 16px) scale(0.45)'
  )
})

test('holding a fast drag still lets the stack settle without releasing', () => {
  startStack()
  point('pointerdown', 0)
  for (let i = 1; i <= 10; i++) {
    vi.advanceTimersByTime(10)
    point('pointermove', -15 * i)
  }
  expect(slider.shown[1].style.transform).toBe('translate(0%)')
  vi.advanceTimersByTime(500)
  expect(slider.shown[1].style.transform).toBe(
    'translate(27.5%, 16px) scale(0.45)'
  )
})

test('a trackpad swipe opens the stack and destroy cancels the pending frame', () => {
  startStack()
  swipe(1.5, 100)
  const slide = slider.shown[1]
  expect(slide.style.transform).toBe('translate(0%)')
  slider.destroy()
  vi.advanceTimersByTime(500)
  expect(slide.style.transform).toBe('')
})

describe.each([true, false])('loop: %s', (loop) => {
  test('a fast drag goes further than a slow one', () => {
    start({ loop })
    drag(-100, 100)
    vi.advanceTimersByTime(5000)
    expectRest(4)
    expect(onSlide).toHaveBeenCalledTimes(1)
    expect(onSlide).toHaveBeenCalledWith(4, 4, 6)

    start({ loop })
    drag(-100, 100, 200)
    vi.advanceTimersByTime(5000)
    expectRest(1)
  })

  test('goes back after a short, slow drag', () => {
    start({ loop })
    drag(-40, 100, 200)
    vi.advanceTimersByTime(5000)
    expectRest(0)
    expect(onSlide).not.toHaveBeenCalled()
  })

  test('next() works while it is still moving', () => {
    start({ loop })
    drag(-80, 100, 200)
    vi.advanceTimersByTime(50)
    slider.next()
    slider.next()
    vi.advanceTimersByTime(5000)
    expectRest(3)
    expect(onSlide).toHaveBeenCalledTimes(1)
  })
})

describe.each(['MacIntel', 'Win32'])('drag release on %s', (platform) => {
  beforeEach(() => {
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform)
  })

  afterEach(() => vi.restoreAllMocks())

  test('an immediate mouse release starts the glide only once', () => {
    start()
    drag(-100, 100)
    expect(slider.stateIndex).toBe(4)
    vi.advanceTimersByTime(5000)
    expectRest(4)
    expect(onSlide).toHaveBeenCalledTimes(1)
  })

  test('a stationary touch stays on the slide', () => {
    start()
    point('pointerdown', 0, { pointerType: 'touch' })
    vi.advanceTimersByTime(50)
    point('pointermove', -50, { pointerType: 'touch' })
    vi.advanceTimersByTime(500)
    expect(slider.isDragging).toBe(true)
    point('pointerup', -50, { pointerType: 'touch' })
    vi.advanceTimersByTime(5000)
    expectRest(0)
  })

  test('releasing after a pause settles without a stale flick', () => {
    start()
    point('pointerdown', 0)
    vi.advanceTimersByTime(80)
    point('pointermove', -50)
    vi.advanceTimersByTime(30)
    point('pointermove', -100)
    vi.advanceTimersByTime(500)
    point('pointerup', -100)
    expect(slider.isDragging).toBe(false)
    vi.advanceTimersByTime(5000)
    expectRest(1)
    expect(onSlide).toHaveBeenCalledTimes(1)
  })

  test('a held drag can resume from the current position after a pause', () => {
    start()
    point('pointerdown', 0)
    vi.advanceTimersByTime(200)
    point('pointermove', -70)
    vi.advanceTimersByTime(300)
    expect(slider.isDragging).toBe(true)
    const before = slider.offset * 100 + slider.dragged
    point('pointermove', -80)
    expect(slider.isDragging).toBe(true)
    expect(slider.offset * 100 + slider.dragged).toBeCloseTo(before - 10)
    point('pointerup', -80)
    vi.advanceTimersByTime(5000)
    expectRest(1)
  })

  test('refresh ends a held drag', () => {
    start()
    point('pointerdown', 0)
    vi.advanceTimersByTime(50)
    point('pointermove', -50)
    slider.refresh()
    vi.advanceTimersByTime(5000)
    expectRest(0)
  })
})

describe('three-finger drag on macOS', () => {
  beforeEach(() => {
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel')
    start()
  })

  afterEach(() => vi.restoreAllMocks())

  function flick() {
    point('pointerdown', 0)
    let x = 0
    let last = 0
    for (const [time, dx] of [
      [0, -1],
      [7, -3],
      [15, -8],
      [23, -12],
      [33, -37],
      [42, -21],
      [50, -27],
      [58, -29],
      [67, -27],
      [75, -31],
      [83, -33],
      [92, -36],
    ]) {
      vi.advanceTimersByTime(time - last)
      point('pointermove', (x += dx))
      last = time
    }
    return x
  }

  test('glides like a prompt release even when pointerup is 697ms late', () => {
    const x = flick()
    vi.advanceTimersByTime(11)
    point('pointerup', x)
    const expected = slider.stateIndex
    slider.destroy()
    start()
    flick()
    vi.advanceTimersByTime(48)
    expect(slider.isDragging).toBe(false)
    expect(slider.stateIndex).toBe(expected)
    vi.advanceTimersByTime(649)
    point('pointerup', x)
    vi.advanceTimersByTime(5000)
    expectRest(expected)
    expect(onSlide).toHaveBeenCalledTimes(1)
  })

  test('a 19ms gap before the last sample is part of the same flick', () => {
    vi.advanceTimersByTime(9)
    point('pointerdown', 0)
    for (const [elapsed, x] of [
      [0, 1],
      [5, 13],
      [8, 53],
      [8, 97],
      [9, 150],
      [8, 231],
      [19, 332],
    ]) {
      vi.advanceTimersByTime(elapsed)
      expect(slider.stateIndex).toBe(0)
      point('pointermove', x)
    }
    vi.advanceTimersByTime(48)
    expect(slider.isDragging).toBe(false)
  })

  test('moving again picks up the glide without jumping', () => {
    const x = flick()
    vi.advanceTimersByTime(80)
    expect(slider.isDragging).toBe(false)
    const before = slider.offset * 100 + slider.dragged
    point('pointermove', x - 8)
    expect(slider.isDragging).toBe(true)
    expect(slider.offset * 100 + slider.dragged).toBeCloseTo(before - 8)
    point('pointerup', x - 8)
  })

  test('refresh cancels the pending glide', () => {
    flick()
    slider.refresh()
    vi.advanceTimersByTime(5000)
    expectRest(0)
  })
})

test('a mouse release outside the track keeps the flick speed without pointerup', () => {
  start()
  point('pointerdown', 0)
  vi.advanceTimersByTime(50)
  point('pointermove', -50)
  const up = new MouseEvent('mouseup')
  Object.defineProperty(up, 'timeStamp', { value: performance.now() })
  window.dispatchEvent(up)
  expect(slider.isDragging).toBe(false)
  vi.advanceTimersByTime(5000)
  expectRest(4)
})

test('pausing with the mouse button held keeps the drag active', () => {
  start()
  point('pointerdown', 0)
  point('pointermove', -60)
  vi.advanceTimersByTime(1500)
  expect(slider.isDragging).toBe(true)
  point('pointermove', -160)
  vi.advanceTimersByTime(200)
  point('pointerup', -160)
  vi.advanceTimersByTime(5000)
  expectRest(2)
})

test.each(['lostpointercapture', 'pointermove'])(
  'releases on %s without a pressed button if pointerup is missing',
  (type) => {
    start()
    point('pointerdown', 0)
    vi.advanceTimersByTime(20)
    point('pointermove', -80)
    point('lostpointercapture', 0, { pointerId: 2 })
    expect(slider.isDragging).toBe(true)
    point(type, -200, { buttons: 0 })
    expect(slider.isDragging).toBe(false)
    point('pointerup', -200)
    vi.advanceTimersByTime(5000)
    expectRest(1)
    expect(onSlide).toHaveBeenCalledTimes(1)
  }
)

test('goes all the way around when it loops', () => {
  start()
  drag(300, 100)
  vi.advanceTimersByTime(5000)
  // 300px, and then 3px per ms for 325ms, is 13 slides back
  expectRest(3)
})

test('stops at the ends when it does not loop', () => {
  start({ loop: false })
  drag(100, 100)
  vi.advanceTimersByTime(5000)
  expectRest(0)

  drag(-900, 100)
  vi.advanceTimersByTime(5000)
  expectRest(5)
})

test('a refresh stops it at the page it was going to', () => {
  start()
  drag(-100, 100)
  vi.advanceTimersByTime(50)
  slider.refresh()
  vi.advanceTimersByTime(5000)
  expectRest(4)
})

test('goes one page at a time when it shows one slide', () => {
  start({ slidesToShow: 1 })
  drag(-90, 30)
  vi.advanceTimersByTime(5000)
  expectRest(1)

  // unless it's dragged past that
  drag(-190, 100, 200)
  vi.advanceTimersByTime(5000)
  expectRest(3)
})

test('stops at multiples of slidesToScroll', () => {
  start({ slidesToScroll: 2 })
  drag(-100, 100)
  vi.advanceTimersByTime(5000)
  expect(slider.shown[0]).toBe(slider.slides[4])
  expect(slider.stateIndex).toBe(2)
})

test('does nothing when it is not draggable', () => {
  start({ draggable: false })
  drag(-100, 100)
  vi.advanceTimersByTime(5000)
  expectRest(0)
})

test('the active dot follows the track', () => {
  start()
  drag(-100, 100)
  expect(slider.stateIndex).toBe(4)

  const seen: number[] = []
  for (let frame = 0; frame < 200; frame++) {
    const [dot, ...others] = activeDots()
    expect(others).toEqual([])
    if (dot !== seen[seen.length - 1]) seen.push(dot)
    vi.advanceTimersByTime(16)
  }
  expect(seen).toEqual([1, 2, 3, 4])
})

describe.each([true, false])('wheel, loop: %s', (loop) => {
  test('follows the fingers, and stops at the closest page', () => {
    start({ loop })
    swipe(0.2, 690)
    stop()
    // with a loop, the first slide is already at the other end
    expect(slider.shown[0]).toBe(slider.slides[loop ? 1 : 0])
    const position = slider.offset * 100 + slider.dragged
    expect(position).toBeCloseTo(loop ? -40 : -140)
    vi.advanceTimersByTime(5000)
    expectRest(1)
    expect(onSlide).toHaveBeenCalledTimes(1)
  })

  test('goes back after a small move', () => {
    start({ loop })
    swipe(0.2, 150)
    stop()
    vi.advanceTimersByTime(5000)
    expectRest(0)
    expect(onSlide).not.toHaveBeenCalled()
  })

  test('a flick works when the system sends nothing after it', () => {
    start({ loop })
    swipe(0.8, 100)
    vi.advanceTimersByTime(5000)
    expect(slider.stateIndex).toBeGreaterThanOrEqual(2)
    expectRest(slider.stateIndex)
    expect(onSlide).toHaveBeenCalledTimes(1)
  })

  test('keeps the speed of a flick, and stops once', () => {
    start({ loop })
    swipe(0.8, 100)
    inertia(0.8)
    vi.advanceTimersByTime(5000)
    // 80px, and then 0.8px per ms for 325ms, is 340px
    expect(slider.stateIndex).toBeGreaterThanOrEqual(3)
    expect(slider.stateIndex).toBeLessThanOrEqual(4)
    expectRest(slider.stateIndex)
    expect(onSlide).toHaveBeenCalledTimes(1)
  })
})

test('a flick of the wheel goes one page at a time when it shows one slide', () => {
  start({ slidesToShow: 1 })
  swipe(0.9, 60)
  inertia(0.9)
  vi.advanceTimersByTime(5000)
  expectRest(1)
})

test('a second flick works while the events of the first still come in', () => {
  start({ slidesToShow: 1 })
  swipe(0.9, 60)
  for (let px = 9; px > 3; px *= 0.97) {
    wheel({ deltaX: px })
    vi.advanceTimersByTime(10)
  }
  expect(slider.stateIndex).toBe(1)
  swipe(0.9, 60)
  inertia(0.9)
  vi.advanceTimersByTime(5000)
  expectRest(2)
})

test('uneven time between events does not look like a second flick', () => {
  start({ slidesToShow: 1 })
  swipe(0.9, 60)
  let last = 0
  for (const time of [10, 20, 30, 90, 100, 110, 210, 220, 300, 310, 400]) {
    vi.advanceTimersByTime(time - last)
    // px since the last event
    const px = (t: number) => 0.9 * 325 * (1 - Math.exp(-t / 325))
    wheel({ deltaX: px(time) - px(last) })
    last = time
  }
  vi.advanceTimersByTime(5000)
  expectRest(1)
})

test('every flick counts, also before it is at the page', () => {
  start({ slidesToShow: 1 })
  for (let flick = 0; flick < 3; flick++) {
    drag(-20, 30)
    vi.advanceTimersByTime(150)
  }
  vi.advanceTimersByTime(5000)
  expectRest(3)
})

test('the wheel can turn around', () => {
  start()
  swipe(0.8, 100)
  swipe(-0.8, 100)
  inertia(-0.8)
  vi.advanceTimersByTime(5000)
  expect(slider.stateIndex).toBeGreaterThanOrEqual(4)
  expectRest(slider.stateIndex)
})

test('the wheel stops at the ends when it does not loop', () => {
  start({ loop: false })
  swipe(-3, 100)
  inertia(-3)
  vi.advanceTimersByTime(5000)
  expectRest(0)

  swipe(5, 100)
  inertia(5)
  vi.advanceTimersByTime(5000)
  expectRest(5)
})

test('every step of a mouse wheel goes to the next page', () => {
  start()
  wheel({ deltaX: 100 }, -120)
  vi.advanceTimersByTime(5000)
  expectRest(1)

  // turned sideways with shift
  wheel({ deltaY: 100, shiftKey: true }, -120)
  vi.advanceTimersByTime(5000)
  expectRest(2)

  wheel({ deltaX: -100 }, 120)
  vi.advanceTimersByTime(5000)
  expectRest(1)

  // when they come faster than it moves, about one in 200ms
  for (let step = 0; step < 10; step++) {
    wheel({ deltaX: 100 }, -120)
    vi.advanceTimersByTime(50)
  }
  vi.advanceTimersByTime(5000)
  expect([3, 4]).toContain(slider.stateIndex)
  expectRest(slider.stateIndex)
})

test('a mouse wheel can count in lines or pages, and not in pixels', () => {
  start()
  wheel({ deltaX: 3, deltaMode: WheelEvent.DOM_DELTA_LINE })
  vi.advanceTimersByTime(5000)
  expectRest(1)

  wheel({ deltaX: 1, deltaMode: WheelEvent.DOM_DELTA_PAGE })
  vi.advanceTimersByTime(5000)
  expectRest(2)

  const init = { deltaY: -3, deltaMode: WheelEvent.DOM_DELTA_LINE }
  wheel({ ...init, shiftKey: true })
  vi.advanceTimersByTime(5000)
  expectRest(1)
  expect(wheel(init).defaultPrevented).toBe(false)
})

test('reads the unit of the wheel first, or Firefox says it is pixels', () => {
  start()
  const event = new WheelEvent('wheel', { bubbles: true, cancelable: true })
  let unit: 'line' | 'pixel' | undefined
  Object.defineProperties(event, {
    deltaMode: { get: () => ((unit ??= 'line') === 'line' ? 1 : 0) },
    deltaX: { get: () => ((unit ??= 'pixel') === 'line' ? 3 : 48) },
  })
  slider.slides[0].dispatchEvent(event)
  vi.advanceTimersByTime(5000)
  expectRest(1)
})

test('leaves vertical scrolling to the page', () => {
  start({ enableAutoplay: true })
  expect(wheel({ deltaX: 5, deltaY: 50 }).defaultPrevented).toBe(false)
  expect(slider.autoplayStopped).toBeFalsy()
  expect(slider.dragged).toBe(0)

  expect(wheel({ deltaX: 50, deltaY: 5 }).defaultPrevented).toBe(true)
  expect(slider.autoplayStopped).toBe(true)
})

test('the wheel does nothing when it is not draggable', () => {
  start({ draggable: false })
  expect(wheel({ deltaX: 50 }).defaultPrevented).toBe(false)
  vi.advanceTimersByTime(5000)
  expectRest(0)
})

test('a refresh or destroy() stops the wheel', () => {
  start()
  swipe(0.2, 200)
  slider.refresh()
  vi.advanceTimersByTime(5000)
  expectRest(0)

  swipe(0.2, 200)
  slider.destroy()
  expect(wheel({ deltaX: 50 }).defaultPrevented).toBe(false)
  vi.advanceTimersByTime(5000)
  expect(slider.track.style.transform).toBe('')
})
