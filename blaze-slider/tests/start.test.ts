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

test('leaves consumer controls alone, including the old class names', () => {
  const el = document.createElement('div')
  el.innerHTML = `
    <div class="blaze-track"><div>1</div><div>2</div></div>
    <button class="blaze-prev">Previous</button>
    <div class="blaze-pagination"><button>First</button></div>
    <button class="blaze-next">Next</button>`
  const controls = [...el.querySelectorAll('button')]
  slider = new BlazeSlider(el)
  controls[0].click()
  expect(slider.stateIndex).toBe(0)
  controls[2].click()
  expect(slider.stateIndex).toBe(0)
  controls[2].onclick = () => slider.next()
  controls[2].click()
  expect(slider.getSnapshot().activePage).toBe(1)
  slider.refresh()
  expect([...el.querySelectorAll('button')]).toEqual(controls)
  expect(el.querySelector('.active')).toBeNull()
  slider.destroy()
  expect(el.querySelectorAll('button')).toHaveLength(3)
  expect(el.querySelector('.blaze-pagination button')).toBe(controls[1])
})

test('subscribe reports the current state, page changes and new layouts', () => {
  start(false)
  const listener = vi.fn()
  const unsubscribe = slider.subscribe(listener)
  const initial = slider.getSnapshot()
  expect(listener).toHaveBeenCalledWith(initial)
  expect(initial).toMatchObject({
    slides: 8,
    activePage: 0,
    pageCount: 6,
    canPrev: false,
    canNext: true,
  })
  slider.goTo(5)
  expect(listener).toHaveBeenCalledTimes(2)
  expect(slider.getSnapshot()).toMatchObject({
    activePage: 5,
    canPrev: true,
    canNext: false,
  })
  slider.refresh()
  expect(listener).toHaveBeenCalledTimes(2)
  slider.update({ all: { slidesToShow: 8 } })
  expect(listener).toHaveBeenCalledTimes(3)
  expect(slider.getSnapshot()).toMatchObject({
    activeConfig: { slidesToShow: 8 },
    pageCount: 0,
    canPrev: false,
    canNext: false,
  })
  unsubscribe()
  slider.update()
  initial.goTo(2)
  expect(slider.getSnapshot().activePage).toBe(2)
  expect(listener).toHaveBeenCalledTimes(3)
})

test('a pending destination and subscriptions stop with the slider', () => {
  start(true)
  const listener = vi.fn()
  slider.subscribe(listener)
  slider.goTo(1)
  slider.goTo(4)
  slider.stop()
  vi.advanceTimersByTime(1000)
  expect(slider.stateIndex).toBe(1)
  expect(listener).toHaveBeenCalledTimes(2)
})
