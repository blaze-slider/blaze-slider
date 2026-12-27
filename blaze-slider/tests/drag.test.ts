import BlazeSlider from '../src/index'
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

function point(type: string, clientX: number) {
  const init = { clientX, pointerId: 1, isPrimary: true, bubbles: true }
  const event = new PointerEvent(type, init)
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
  expect(slider.track.style.transitionDuration).toBe('300ms')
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
