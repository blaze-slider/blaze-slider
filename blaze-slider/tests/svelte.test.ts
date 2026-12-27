import { execFileSync } from 'node:child_process'
import type { MockInstance } from 'vitest'
import { type Component, flushSync, hydrate, mount, unmount } from 'svelte'
import { type BlazeConfig, BlazePrev, type BlazeSlider } from '../src/svelte'
import { baseCss } from '../src/css'
import Case from './svelte/Case.svelte'
import type { Served } from './svelte/entry-server'
import Example, { createState } from './svelte/Example.svelte'
import Waiting from './svelte/Waiting.svelte'

// @ts-expect-error - jsdom has no matchMedia
window.matchMedia = (media: string) => ({ matches: media === 'all' })

const served: Served = JSON.parse(
  execFileSync(process.execPath, ['tests/svelte/server.js'], {
    encoding: 'utf8',
  })
)

let page: HTMLElement
let app: {} | undefined
let warn: MockInstance
let error: MockInstance

beforeEach(() => {
  vi.useFakeTimers()
  warn = vi.spyOn(console, 'warn')
  error = vi.spyOn(console, 'error')
  page = document.body.appendChild(document.createElement('main'))
})
afterEach(() => {
  close()
  page.remove()
  warn.mockRestore()
  error.mockRestore()
  vi.useRealTimers()
})

const close = () => {
  if (app) unmount(app)
  app = undefined
}
const start = <Props extends Record<string, any>>(
  component: Component<Props>,
  props: Props,
  how: typeof mount | typeof hydrate = mount
) => {
  app = how(component, { target: page, props })
  flushSync()
}
const wait = (time: number) => vi.advanceTimersByTimeAsync(time)

const el = () => page.querySelector('.blaze-slider')!
const track = () => page.querySelector('.blaze-track')!
const dots = () => [
  ...page.querySelectorAll<HTMLElement>('.blaze-pagination button'),
]
const activeDot = () =>
  dots().findIndex((dot) => dot.classList.contains('active'))
const click = (selector: string) =>
  page.querySelector<HTMLElement>(selector)!.click()

/** A slider with state to change from the outside. */
function example(config?: BlazeConfig, slides?: string) {
  const state = createState(config, slides)
  const onSlide = vi.fn()
  state.onSlide = onSlide
  let component!: BlazeSlider
  const slider = () => component.getSlider()!
  const shown = () =>
    ([...track().children] as HTMLElement[])
      .sort((a, b) => Number(a.style.order) - Number(b.style.order))
      .slice(-slider().offset)
      .map((slide) => slide.textContent)
      .join('')
  const change = async (change: () => void) => {
    flushSync(change)
    await wait(0)
  }
  const onmount = (slider: BlazeSlider) => {
    component = slider
  }
  const props = { state, onmount }
  return { state, onSlide, props, shown, slider, change, ref: () => component }
}

test('starts, moves with the buttons and reports slides', async () => {
  const { props, onSlide, shown } = example()
  start(Example, props)
  expect(dots()).toHaveLength(6)
  expect(track().className).toBe('blaze-track track')

  click('.blaze-next')
  await wait(1000)
  expect(activeDot()).toBe(1)
  expect(shown()).toBe('bcdefa')
  expect(onSlide).toHaveBeenLastCalledWith(1, 1, 3)
  // the elements stay where svelte put them
  expect(track().textContent).toBe('abcdef')
  expect(warn).not.toHaveBeenCalled()
})

test('bind:this has the methods, also when the page mounts', async () => {
  const { props, ref } = example()
  let atMount: number | undefined
  start(Example, {
    ...props,
    onmount(slider: BlazeSlider) {
      props.onmount(slider)
      atMount = slider.getSlider()?.states.length
    },
  })
  expect(atMount).toBe(6)
  ref().next(2)
  await wait(1000)
  expect(activeDot()).toBe(2)
  ref().prev()
  await wait(1000)
  expect(activeDot()).toBe(1)
})

test('keeps its slide when slides and options change', async () => {
  const { props, state, change, ref, shown, slider } = example()
  start(Example, props)
  ref().next(2)
  await wait(1000)

  await change(() => (state.slides = [...'xabcdefg']))
  expect(track().textContent).toBe('xabcdefg')
  expect(dots()).toHaveLength(8)
  expect(shown()).toBe('cdefgxab')

  await change(() => (state.config = { all: { slidesToShow: 2 } }))
  expect(slider().config.slidesToShow).toBe(2)
  expect(shown()).toBe('cdefgxab')

  // also when the object stays the same
  await change(() => (state.config.all.slidesToShow = 4))
  expect(slider().config.slidesToShow).toBe(4)
  expect(shown()).toBe('cdefgxab')

  await change(() => state.slides.push('h'))
  expect(dots()).toHaveLength(9)
  expect(shown()).toBe('cdefghxab')
})

test('keeps its classes and styles when others change', async () => {
  const { props, state, change } = example({
    all: { slidesToShow: 3, loop: false },
  })
  start(Example, props)
  expect(el().className).toBe('blaze-slider start mine')
  click('.blaze-next')
  await wait(1000)
  await change(() => (state.class = 'other'))
  expect(el().className).toBe('blaze-slider other')
  expect(activeDot()).toBe(1)

  await change(() => (state.style = 'color: red'))
  expect(el().getAttribute('style')).toContain('color: red')
  expect(el().getAttribute('style')).toContain('--slides-to-show')

  // only these can start it over
  const { outerHTML } = el()
  await change(() => (state.title = 'two'))
  expect(el().outerHTML).toBe(outerHTML.replace('"one"', '"two"'))

  click('.blaze-prev')
  await wait(1000)
  await change(() => (state.config = { all: { slidesToShow: 3 } }))
  expect(el().className).toBe('blaze-slider other')
})

test('an equal config does not start it over', async () => {
  const { props, state, change, slider } = example()
  start(Example, props)
  const refresh = vi.spyOn(slider(), 'refresh')
  await change(() => (state.config = { all: { slidesToShow: 3 } }))
  expect(refresh).not.toHaveBeenCalled()
})

test('buttons and pagination can be added later', async () => {
  const { props, state, change } = example()
  state.more = false
  start(Example, props)
  expect(dots()).toHaveLength(0)
  await change(() => (state.more = true))
  expect(dots()).toHaveLength(6)
  click('.blaze-next')
  await wait(1000)
  expect(activeDot()).toBe(1)
  await change(() => (state.more = false))
  await change(() => (state.more = true))
  expect(activeDot()).toBe(1)
})

test('stops when it leaves the page, and keeps its looks until then', async () => {
  const { props, slider } = example({
    all: { slidesToShow: 3, enableAutoplay: true },
  })
  start(Example, props)
  await wait(3500)
  const current = slider()
  const old = el()
  const { outerHTML } = old
  close()
  expect(old.outerHTML).toBe(outerHTML)
  window.innerWidth += 100
  window.dispatchEvent(new Event('resize'))
  await wait(5000)
  expect(vi.getTimerCount()).toBe(0)
  expect(current.stateIndex).toBe(1)
})

test('has the layout and dots in the html from the server, and hydrates', async () => {
  page.innerHTML = served.responsive
  expect(page.innerHTML).toContain(`<style>${baseCss}`)
  expect(page.innerHTML).toContain('{--slides-to-show:3;--slide-gap:10px;}')
  const html = () =>
    dots().map((dot) => dot.outerHTML.replace(' data-blaze-placeholder=""', ''))
  const before = html()
  expect(before).toHaveLength(6)
  expect(activeDot()).toBe(0)
  const elements = () => [
    ...page.querySelectorAll('div, style, .blaze-prev, .blaze-next'),
  ]
  const beforeElements = elements()

  const { props, state, change, shown } = example({
    all: { slidesToShow: 3, slideGap: '10px' },
    '(max-width: 500px)': { slidesToShow: 1 },
  })
  start(Example, props, hydrate)
  expect(html()).toEqual(before)
  expect(elements()).toEqual(beforeElements)
  expect(page.querySelector('[data-blaze-placeholder]')).toBe(null)
  dots()[2].click()
  await wait(1000)
  expect(activeDot()).toBe(2)
  expect(shown()).toBe('cdefab')

  await change(() => (state.config = { all: { slidesToShow: 2 } }))
  expect(page.querySelectorAll('style')).toHaveLength(1)
  expect(page.querySelector('style')!.textContent).toContain('show:2;')
  await change(() => (state.more = false))
  expect(dots()).toHaveLength(0)
  expect(warn).not.toHaveBeenCalled()
  expect(error).not.toHaveBeenCalled()
})

const servedDots = (html: string) => {
  const main = document.createElement('main')
  main.innerHTML = html
  return main.querySelectorAll('.blaze-pagination button').length
}

test('the server makes as many dots as the slider', () => {
  warn.mockImplementation(() => {})
  for (const { slides, config, html } of served.configs) {
    start(Example, example(config, slides).props)
    expect(servedDots(html)).toBe(dots().length)
    close()
    page.innerHTML = html
    start(Example, example(config, slides).props, hydrate)
    expect(servedDots(html)).toBe(dots().length)
    close()
  }
  expect(error).not.toHaveBeenCalled()
  expect(served.noLoop).toContain('class="blaze-slider start')
})

test.each(served.cases)('the server counts $name', ({ name, count, html }) => {
  warn.mockImplementation(() => {})
  expect(servedDots(html)).toBe(count)
  page.innerHTML = html
  start(Case, { name }, hydrate)
  expect(track().children).toHaveLength(count)
  expect(dots()).toHaveLength(count)
  expect(error).not.toHaveBeenCalled()
  const texts = warn.mock.calls.map(([text]: string[]) => text)
  expect(texts.filter((text) => text.includes('hydration'))).toEqual([])
})

test('takes the number of slides when they have to wait', async () => {
  expect(servedDots(served.waiting)).toBe(0)
  expect(servedDots(served.waitingWithCount)).toBe(2)
  for (const slides of [undefined, 2]) {
    page.innerHTML = slides ? served.waitingWithCount : served.waiting
    start(Waiting, { slides }, hydrate)
    await wait(0)
    expect(track().textContent).toMatch(/a\s*b/)
    expect(dots()).toHaveLength(2)
    close()
  }
  expect(warn).not.toHaveBeenCalled()
  expect(error).not.toHaveBeenCalled()
})

test('parts need a slider', () => {
  expect(() => start(BlazePrev, {})).toThrow('BlazePrev has to be inside')
})
