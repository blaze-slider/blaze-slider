import BlazeSlider from '../src/index'

// @ts-expect-error - jsdom has no matchMedia
window.matchMedia = () => ({ matches: true })

let slider: BlazeSlider

function start(loop: boolean) {
  document.body.innerHTML = `
    <div class="blaze-slider">
      <div class="blaze-track">${'<a></a>'.repeat(8)}</div>
    </div>`
  const el = document.querySelector<HTMLElement>('.blaze-slider')!
  slider = new BlazeSlider(el, { all: { slidesToShow: 3, loop } })
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  slider.destroy()
  vi.useRealTimers()
})

describe.each([true, false])('loop: %s', (loop) => {
  // it would make the browser calculate styles during the page load
  test('sets no styles on the track when it starts', () => {
    start(loop)
    expect(slider.track.getAttribute('style')).toBe(null)
    slider.refresh()
    expect(slider.track.getAttribute('style')).toBe(null)
  })

  test('the first move has a transition', () => {
    start(loop)
    slider.next()
    const { style } = slider.track
    expect(style.transitionProperty).toBe('transform')
    expect(style.transitionDuration).toBe('300ms')
    expect(style.transform).toContain('-1 *')
  })

  test('uses a new duration after an update', () => {
    start(loop)
    slider.next()
    vi.advanceTimersByTime(1000)
    slider.update({ all: { slidesToShow: 3, loop, transitionDuration: 500 } })
    slider.next()
    expect(slider.track.style.transitionDuration).toBe('500ms')
  })
})

test('the first move to the previous page has a transition', () => {
  start(true)
  slider.prev()
  vi.advanceTimersByTime(1000)
  expect(slider.track.style.transitionDuration).toBe('300ms')
  expect(slider.shown[0]).toBe(slider.slides[7])
})

test('the code for dragging only runs when it is needed', () => {
  start(true)
  slider.next()
  expect(slider.drag).toBe(undefined)
  slider.slides[0].dispatchEvent(new WheelEvent('wheel', { bubbles: true }))
  expect(slider.drag).toBeDefined()
  slider.refresh()
  expect(slider.drag).toBe(undefined)
})
