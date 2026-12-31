import BlazeSlider from '../src/index'
import type { MediaConfig } from '../src/types'

// @ts-expect-error - jsdom has no matchMedia
window.matchMedia = () => ({ matches: true })

const config = { enableAutoplay: true, autoplayInterval: 1000 }
let slider: BlazeSlider

function moves() {
  const before = slider.stateIndex
  vi.advanceTimersByTime(1500)
  return slider.stateIndex !== before
}

const update = (changes: Partial<MediaConfig>) =>
  slider.update({ all: { ...config, ...changes } })

beforeEach(() => {
  vi.useFakeTimers()
  document.body.innerHTML = `
    <div class="blaze-slider">
      <div class="blaze-track">${'<a></a>'.repeat(5)}</div>
      <button class="blaze-next"></button>
      <div class="blaze-pagination"><button>Go to 3</button></div>
    </div>`
  const el = document.querySelector<HTMLElement>('.blaze-slider')!
  slider = new BlazeSlider(el, { all: config })
})

afterEach(() => {
  slider.destroy()
  vi.useRealTimers()
})

test('moves by itself, also after a refresh', () => {
  expect(moves()).toBe(true)
  slider.refresh()
  expect(moves()).toBe(true)
})

test.each([
  ['a slide is touched', () => touch(slider.slides[0])],
  ['a button is touched', () => touch(slider.el.querySelector('button')!)],
  // the keyboard only causes a click
  ['a button is pressed', () => slider.el.querySelector('button')!.click()],
  [
    'a dot is pressed',
    () =>
      slider.el
        .querySelector<HTMLButtonElement>('.blaze-pagination button')!
        .click(),
  ],
  ['stopAutoplay is called', () => slider.stopAutoplay()],
])('stops for good when %s', (_, interact) => {
  interact()
  vi.advanceTimersByTime(500)
  expect(moves()).toBe(false)
  slider.refresh()
  expect(moves()).toBe(false)
  update({ slidesToShow: 2 })
  expect(moves()).toBe(false)
})

test('starts again when it is turned off and on', () => {
  slider.stopAutoplay()
  update({ enableAutoplay: false })
  expect(moves()).toBe(false)
  update({})
  expect(moves()).toBe(true)
})

function touch(el: Element) {
  el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
}
