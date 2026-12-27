import { execFileSync } from 'node:child_process'
import { createComponent, createSignal, flush, onSettled } from 'solid-js'
import { hydrate, isServer, render, type JSX } from '@solidjs/web'
import type Slider from '../src/index'
import { baseCss } from '../src/css'
import { BlazePrev, type BlazeConfig } from '../src/solid'
import { cases, Example } from './solid-example'

// @ts-expect-error - jsdom has no matchMedia
window.matchMedia = (media: string) => ({ matches: media === 'all' })

const served: {
  responsive: string
  noLoop: string
  configs: { slides: string; config: BlazeConfig; html: string }[]
  cases: [name: string, html: string][]
} = JSON.parse(
  execFileSync(
    process.execPath,
    ['--experimental-strip-types', '--no-warnings', 'tests/solid-server.ts'],
    { encoding: 'utf8' }
  )
)

let page: HTMLElement
let dispose: (() => void) | undefined

beforeEach(() => {
  vi.useFakeTimers()
  page = document.body.appendChild(document.createElement('main'))
})
afterEach(() => {
  dispose?.()
  dispose = undefined
  page.remove()
  vi.useRealTimers()
})

const mount = (node: () => JSX.Element) => {
  dispose = render(node, page)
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

const three: BlazeConfig = { all: { slidesToShow: 3 } }

/** A slider with signals to change it from the outside. */
function example(initial: BlazeConfig = three, letters = 'abcdef') {
  const [config, setConfig] = createSignal(initial)
  const [slides, setSlides] = createSignal([...letters])
  const [className, setClass] = createSignal('mine')
  const [more, setMore] = createSignal(true)
  const onSlide = vi.fn()
  let slider!: Slider
  const node = () =>
    createComponent(Example, {
      get config() {
        return config()
      },
      get slides() {
        return slides()
      },
      get class() {
        return className()
      },
      get more() {
        return more()
      },
      onSlide,
      ref: (value) => (slider = value),
    })
  const shown = () =>
    ([...track().children] as HTMLElement[])
      .sort((a, b) => Number(a.style.order) - Number(b.style.order))
      .slice(-slider.offset)
      .map((slide) => slide.textContent)
      .join('')
  return {
    node,
    onSlide,
    shown,
    // Solid waits for the next microtask by itself.
    setConfig: (config: BlazeConfig) => flush(() => setConfig(config)),
    setSlides: (slides: string[]) => flush(() => setSlides(slides)),
    setClass: (name: string) => flush(() => setClass(name)),
    setMore: (more: boolean) => flush(() => setMore(more)),
    slider: () => slider,
  }
}

test('starts, moves with the buttons and reports slides', async () => {
  expect(isServer).toBe(false)
  const { node, onSlide, shown } = example()
  mount(node)
  expect(dots()).toHaveLength(6)
  expect(track().className).toBe('blaze-track track')

  click('.blaze-next')
  await wait(1000)
  expect(activeDot()).toBe(1)
  expect(shown()).toBe('bcdefa')
  expect(onSlide).toHaveBeenLastCalledWith(1, 1, 3)
  expect(track().textContent).toBe('abcdef')
})

test('the ref is there when the page has settled', () => {
  const { node, slider } = example()
  let atMount: Slider | undefined
  mount(() => {
    onSettled(() => void (atMount = slider()))
    return node()
  })
  expect(atMount?.states).toHaveLength(6)
})

test('keeps its slide when slides and options change', async () => {
  const { node, shown, slider, setSlides, setConfig } = example()
  mount(node)
  slider().next(2)
  await wait(1000)

  setSlides([...'xabcdefg'])
  await wait(0)
  expect(track().textContent).toBe('xabcdefg')
  expect(dots()).toHaveLength(8)
  expect(shown()).toBe('cdefgxab')

  setConfig({ all: { slidesToShow: 2 } })
  expect(slider().config.slidesToShow).toBe(2)
  expect(shown()).toBe('cdefgxab')

  const refresh = vi.spyOn(slider(), 'refresh')
  setConfig({ all: { slidesToShow: 2 } })
  expect(refresh).not.toHaveBeenCalled()
})

test('keeps its classes when the class changes', async () => {
  const { node, setClass, setConfig } = example({ all: { loop: false } })
  mount(node)
  expect(el().className).toBe('blaze-slider start mine')
  click('.blaze-next')
  await wait(1000)
  setClass('other')
  expect(el().className).toBe('blaze-slider other')
  expect(activeDot()).toBe(1)
  click('.blaze-prev')
  await wait(1000)
  setConfig(three)
  expect(el().className).toBe('blaze-slider other')
})

test('buttons and pagination can be added later', async () => {
  const { node, setMore } = example()
  setMore(false)
  mount(node)
  expect(dots()).toHaveLength(0)
  setMore(true)
  expect(dots()).toHaveLength(6)
  click('.blaze-next')
  await wait(1000)
  expect(activeDot()).toBe(1)
})

test('stops when it leaves the page, and keeps its looks until then', async () => {
  const { node, slider } = example({
    all: { slidesToShow: 3, enableAutoplay: true },
  })
  mount(node)
  await wait(3500)
  const old = el()
  const { outerHTML } = old
  dispose!()
  expect(old.outerHTML).toBe(outerHTML)
  window.innerWidth += 100
  window.dispatchEvent(new Event('resize'))
  await wait(5000)
  expect(vi.getTimerCount()).toBe(0)
  expect(slider().stateIndex).toBe(1)
})

test('has the layout and dots in the html from the server, and hydrates', async () => {
  const error = vi.spyOn(console, 'error')
  const warn = vi.spyOn(console, 'warn')
  page.innerHTML = served.responsive
  expect(page.innerHTML).toContain(`>${baseCss}`)
  expect(page.innerHTML).toContain('{--slides-to-show:3;--slide-gap:10px;}')
  const html = () =>
    dots().map((dot) => dot.outerHTML.replace(' data-blaze-placeholder=""', ''))
  const before = html()
  expect(before).toHaveLength(6)
  expect(activeDot()).toBe(0)
  const elements = [...page.querySelectorAll('div, .blaze-prev, .blaze-next')]

  // from the script that solid puts in the page
  Object.assign(globalThis, {
    _$HY: { events: [], completed: new WeakSet(), r: {} },
  })
  const { node, shown } = example({
    all: { slidesToShow: 3, slideGap: '10px' },
    '(max-width: 500px)': { slidesToShow: 1 },
  })
  dispose = hydrate(node, page)
  expect([...page.querySelectorAll('div, .blaze-prev, .blaze-next')]).toEqual(
    elements
  )
  expect(html()).toEqual(before)
  expect(page.querySelector('[data-blaze-placeholder]')).toBe(null)
  dots()[2].click()
  await wait(1000)
  expect(activeDot()).toBe(2)
  expect(shown()).toBe('cdefab')
  expect(error).not.toHaveBeenCalled()
  expect(warn).not.toHaveBeenCalled()
})

const servedDots = (html: string) => {
  const main = document.createElement('main')
  main.innerHTML = html
  return main.querySelectorAll('.blaze-pagination button').length
}

test('the server makes as many dots as the slider', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  for (const { slides, config, html } of served.configs) {
    mount(example(config, slides).node)
    expect(servedDots(html)).toBe(dots().length)
    dispose!()
  }
  warn.mockRestore()
  expect(served.noLoop).toContain('class="blaze-slider start')
})

test.each(served.cases)('the server counts %s', (name, html) => {
  expect(servedDots(html)).toBe(cases[name][1])
})

test('parts need a slider', () => {
  expect(() => mount(() => createComponent(BlazePrev, {}))).toThrow(
    'BlazePrev has to be inside'
  )
})
