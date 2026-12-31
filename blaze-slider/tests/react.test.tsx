import { act, createRef, StrictMode, useState, type ReactNode } from 'react'
import { createRoot, hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import type Slider from '../src/index'
import { blur, effect, fade, scale, stack, tilt } from '../src/plugins'
import { layoutCss } from '../src/utils/firstRender'
import { baseCss } from '../src/css'
import {
  useBlazeSlider,
  BlazeSlider,
  BlazeTrack,
  type BlazeSliderProps,
} from '../src/react'
import { opposites } from '../src/utils/media'

// @ts-expect-error - tells react that act is used
globalThis.IS_REACT_ACT_ENVIRONMENT = true
// @ts-expect-error - jsdom has no matchMedia
window.matchMedia = (media: string) => ({ matches: media === 'all' })

const slider = createRef<Slider>()
let page: HTMLElement
let root: Root

beforeEach(() => {
  vi.useFakeTimers()
  page = document.body.appendChild(document.createElement('div'))
  root = createRoot(page)
})
afterEach(async () => {
  await act(async () => root.unmount())
  page.remove()
  vi.useRealTimers()
})

const render = (node: ReactNode) => act(async () => root.render(node))
const wait = (time: number) =>
  act(async () => vi.advanceTimersByTimeAsync(time))

function Controls() {
  const {
    activePage,
    pageCount,
    canPrev,
    canNext,
    prev,
    next,
    goTo,
    activeConfig,
    slides,
  } = useBlazeSlider()
  return (
    <>
      <button
        className="blaze-prev"
        disabled={!canPrev}
        onClick={() => prev()}
      />
      <div
        className="blaze-pagination"
        data-slides={slides}
        data-visible={activeConfig.slidesToShow}
      >
        {Array.from({ length: pageCount }, (_, i) => (
          <button
            key={i}
            className={i === activePage ? 'active' : undefined}
            onClick={() => goTo(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <button
        className="blaze-next"
        disabled={!canNext}
        onClick={() => next()}
      />
    </>
  )
}

function Example({
  slides = 'abcdef',
  ...props
}: { slides?: string } & Omit<BlazeSliderProps, 'slides'>) {
  return (
    <BlazeSlider ref={slider} slides={slides.length} {...props}>
      <BlazeTrack>
        {[...slides].map((slide) => (
          <div key={slide}>{slide}</div>
        ))}
      </BlazeTrack>
      <Controls />
    </BlazeSlider>
  )
}

const track = () => page.querySelector('.blaze-track')!
const dots = () => [...page.querySelectorAll('.blaze-pagination button')]
const activeDot = () =>
  dots().findIndex((dot) => dot.classList.contains('active'))
const click = (selector: string) =>
  act(async () => page.querySelector<HTMLElement>(selector)!.click())
/** The slides from left to right, starting with the first one in view. */
const shown = () =>
  ([...track().children] as HTMLElement[])
    .sort((a, b) => Number(a.style.order) - Number(b.style.order))
    .slice(-slider.current!.offset)
    .map((slide) => slide.textContent)
    .join('')

const three = { all: { slidesToShow: 3 } }

test('starts, moves with the buttons and reports slides', async () => {
  const onSlide = vi.fn()
  await render(<Example config={three} onSlide={onSlide} />)
  expect(dots()).toHaveLength(6)

  await click('.blaze-next')
  await wait(1000)
  expect(activeDot()).toBe(1)
  expect(shown()).toBe('bcdefa')
  expect(onSlide).toHaveBeenLastCalledWith(1, 1, 3)

  await click('.blaze-prev')
  await wait(1000)
  await click('.blaze-prev')
  await wait(1000)
  expect(activeDot()).toBe(5)
  expect(shown()).toBe('fabcde')
})

test('looping leaves the elements where react put them', async () => {
  await render(<Example config={three} />)
  await click('.blaze-next')
  await wait(1000)
  expect(track().textContent).toBe('abcdef')
})

test('keeps its slide when slides are added and removed', async () => {
  await render(<Example config={three} />)
  await act(async () => slider.current!.next(2))
  await wait(1000)
  expect(shown()).toBe('cdefab')

  await render(<Example config={three} slides="xabcdefg" />)
  expect(track().textContent).toBe('xabcdefg')
  expect(dots()).toHaveLength(8)
  expect(shown()).toBe('cdefgxab')
  expect(activeDot()).toBe(3)

  await render(<Example config={three} slides="defg" />)
  expect(track().textContent).toBe('defg')
  expect(dots()).toHaveLength(4)

  await render(<Example config={three} slides="" />)
  expect(dots()).toHaveLength(0)
  await render(<Example config={three} slides="abcd" />)
  expect(shown()).toBe('abcd')
  expect(dots()).toHaveLength(4)
})

test('keeps its slide without a loop', async () => {
  const config = { all: { slidesToShow: 3, loop: false } }
  await render(<Example config={config} />)
  await act(async () => slider.current!.next(3))
  await wait(1000)
  expect(shown()).toBe('def')
  expect(slider.current!.el.classList.contains('end')).toBe(true)

  await render(<Example config={config} slides="abcdefgh" />)
  expect(shown()).toBe('defgh')
  expect(slider.current!.el.classList.contains('end')).toBe(false)
  expect(slider.current!.el.classList.contains('start')).toBe(false)
})

test('sees slides that change without the slider rendering', async () => {
  let add = () => {}
  function Slides() {
    const [count, setCount] = useState(4)
    add = () => setCount(count + 1)
    return Array.from({ length: count }, (_, i) => <div key={i}>{i}</div>)
  }
  await render(
    <BlazeSlider slides={4} config={three}>
      <BlazeTrack>
        <Slides />
      </BlazeTrack>
      <Controls />
    </BlazeSlider>
  )
  expect(dots()).toHaveLength(4)
  await act(async () => add())
  expect(dots()).toHaveLength(5)
  expect(
    page.querySelector('.blaze-pagination')!.getAttribute('data-slides')
  ).toBe('5')
})

test('follows its config, and ignores equal ones', async () => {
  await render(<Example config={{ all: { slidesToShow: 3 } }} />)
  const first = slider.current!
  const update = vi.spyOn(first, 'update')
  await act(async () => first.next())
  await wait(1000)

  await render(<Example config={{ all: { slidesToShow: 3 } }} />)
  expect(update).not.toHaveBeenCalled()

  await render(<Example config={{ all: { slidesToShow: 2 } }} />)
  expect(slider.current).toBe(first)
  expect(first.el.style.getPropertyValue('--slides-to-show')).toBe('2')
  expect(shown()).toBe('bcdefa')
})

test('keeps its own classes when className changes', async () => {
  const config = { all: { slidesToShow: 3, loop: false } }
  await render(<Example config={config} className="one" />)
  await render(<Example config={config} className="two" />)
  expect(slider.current!.el.className).toBe('blaze-slider two start')
})

test('a change halfway through a slide leaves nothing behind', async () => {
  await render(<Example config={three} />)
  await click('.blaze-next')
  await wait(100)
  await render(<Example config={three} slides="abcdefg" />)
  await wait(1000)
  expect(shown()).toBe('bcdefga')
  expect(activeDot()).toBe(1)
  await click('.blaze-next')
  await wait(1000)
  expect(shown()).toBe('cdefgab')
})

test('stops everything when it leaves the page', async () => {
  const config = { all: { slidesToShow: 3, enableAutoplay: true } }
  await render(<Example config={config} />)
  const { current } = slider
  await render(null)
  expect(slider.current).toBe(null)
  // React has a timer of its own right after rendering.
  await wait(0)
  expect(vi.getTimerCount()).toBe(0)
  window.innerWidth += 100
  window.dispatchEvent(new Event('resize'))
  window.innerWidth += 100
  window.dispatchEvent(new Event('resize'))
  await wait(5000)
  expect(vi.getTimerCount()).toBe(0)
  expect(current!.stateIndex).toBe(0)
})

test('follows media queries from the first resize', async () => {
  let isNarrow = false
  const matchMedia = vi
    .spyOn(window, 'matchMedia')
    .mockImplementation(
      (media) => ({ matches: media === 'all' || isNarrow }) as MediaQueryList
    )
  await render(
    <Example config={{ ...three, '(max-width: 500px)': { slidesToShow: 1 } }} />
  )
  isNarrow = true
  window.innerWidth -= 100
  window.dispatchEvent(new Event('resize'))
  await wait(300)
  expect(slider.current!.config.slidesToShow).toBe(1)
  expect(
    page.querySelector('.blaze-pagination')!.getAttribute('data-visible')
  ).toBe('1')
  matchMedia.mockRestore()
})

test('works in strict mode', async () => {
  await render(
    <StrictMode>
      <Example config={three} />
    </StrictMode>
  )
  expect(dots()).toHaveLength(6)
  expect(slider.current).not.toBe(null)
  await click('.blaze-next')
  await wait(1000)
  expect(activeDot()).toBe(1)
  expect(shown()).toBe('bcdefa')
})

test('has its layout in the html from the server, and hydrates', async () => {
  const error = vi.spyOn(console, 'error')
  const node = (
    <Example
      config={{
        all: { slidesToShow: 3, slideGap: '10px' },
        '(width < 500px)': { slidesToShow: 1 },
      }}
    />
  )
  const html = renderToString(node)
  expect(html).toContain(`<style>${baseCss}`)
  expect(html).toContain('{--slides-to-show:3;--slide-gap:10px;}')
  expect(html).toContain('@media (width < 500px){')

  page.innerHTML = '<main></main>'
  const main = page.firstElementChild!
  main.innerHTML = html
  const hydrated = await act(async () => hydrateRoot(main, node))
  expect(dots()).toHaveLength(6)
  expect(error).not.toHaveBeenCalled()
  await act(async () => hydrated.unmount())
})

/** The page as the server sends it. */
const serve = (node: ReactNode) => {
  const main = document.createElement('main')
  main.innerHTML = renderToString(node)
  return main
}
const servedDots = (node: ReactNode) =>
  serve(node).querySelectorAll('.blaze-pagination button').length

test('has the dots in the html from the server', async () => {
  const error = vi.spyOn(console, 'error')
  const node = <Example config={three} />
  const main = serve(node)
  page.replaceChildren(main)
  const served = dots()
  expect(served.map((dot) => dot.textContent).join('')).toBe('123456')
  expect(activeDot()).toBe(0)
  const htmlOf = () => dots().map((dot) => dot.outerHTML)
  const before = htmlOf()

  const hydrated = await act(async () => hydrateRoot(main, node))
  // the same buttons, but now they work
  expect(htmlOf()).toEqual(before)
  expect(dots()[0]).toBe(served[0])
  await act(async () => (dots()[2] as HTMLElement).click())
  await wait(1000)
  expect(activeDot()).toBe(2)
  expect(shown()).toBe('cdefab')
  expect(error).not.toHaveBeenCalled()
  await act(async () => hydrated.unmount())
})

test('the server makes as many dots as the slider', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  for (const slides of ['', 'a', 'ab', 'abc', 'abcd', 'abcdefg']) {
    for (const loop of [true, false]) {
      for (const slidesToShow of [1, 2, 3]) {
        for (const slidesToScroll of [1, 2, 3]) {
          const config = { all: { loop, slidesToShow, slidesToScroll } }
          const node = <Example key={Math.random()} {...{ slides, config }} />
          await render(node)
          expect(servedDots(node)).toBe(dots().length)
          await act(async () => slider.current!.refresh())
          expect(servedDots(node)).toBe(dots().length)
        }
      }
    }
  }
  warn.mockRestore()
})

test.each([
  ['(width < 500px)', ['not all and (width < 500px)']],
  ['(a) and (b)', ['not all and (a) and (b)']],
  ['(a) or (b)', ['not all and ((a) or (b))']],
  ['not (a)', ['(a)']],
  ['print', ['not print']],
  ['only screen and (a)', ['not screen and (a)']],
  ['not screen and (a)', ['screen and (a)']],
  [
    'print, (width < min(9px, 1em))',
    ['not print', 'not all and (width < min(9px, 1em))'],
  ],
])('the opposite of %s', (query, expected) => {
  expect(opposites(query)).toEqual(expected)
})

test('controls before the track know the count before the slides render', () => {
  const Slides = () => (
    <>
      <div />
      <div />
      <div />
    </>
  )
  expect(
    servedDots(
      <BlazeSlider slides={3}>
        <Controls />
        <BlazeTrack>
          <Slides />
        </BlazeTrack>
      </BlazeSlider>
    )
  ).toBe(3)
})

test('starts at the first page in the html from the server', () => {
  const el = serve(<Example config={{ all: { loop: false } }} />)
  expect(el.querySelector('.blaze-slider')!.className).toBe(
    'blaze-slider start'
  )
})

test('buttons and pagination can be added later', async () => {
  const Later = ({ isShown }: { isShown: boolean }) => (
    <BlazeSlider slides={4} ref={slider} config={three}>
      <BlazeTrack>
        {[...'abcd'].map((slide) => (
          <div key={slide}>{slide}</div>
        ))}
      </BlazeTrack>
      {isShown && <Controls />}
    </BlazeSlider>
  )
  await render(<Later isShown={false} />)
  await render(<Later isShown />)
  expect(dots()).toHaveLength(4)
  await click('.blaze-next')
  await wait(1000)
  expect(activeDot()).toBe(1)
  await render(<Later isShown={false} />)
  await render(<Later isShown />)
  expect(dots()).toHaveLength(4)
  expect(activeDot()).toBe(1)
})

test('a config can not close the style element', () => {
  const html = renderToString(
    <Example config={{ all: { slideGap: '</style><script>' } }} />
  )
  expect(html).not.toContain('</style><script>')
})

test('changing a plugin updates the slider without changing server markup', async () => {
  const cleanup = vi.fn()
  const first = vi.fn(() => cleanup)
  const second = vi.fn()
  const config = { all: { plugins: [first] } }
  const html = renderToString(<Example config={config} />)
  expect(html).toBe(renderToString(<Example />))
  expect(first).not.toHaveBeenCalled()
  await render(<Example config={config} />)
  await render(<Example config={{ all: { plugins: [first] } }} />)
  expect(first).toHaveBeenCalledTimes(1)
  await render(<Example config={{ all: { plugins: [second] } }} />)
  expect(cleanup).toHaveBeenCalledTimes(1)
  expect(second).toHaveBeenCalledTimes(1)
})

test('slide effects match before and after hydration and release control to JS', async () => {
  const node = (
    <Example
      config={{
        all: {
          slidesToShow: 3,
          plugins: [stack(), scale(), tilt(), blur(), fade()],
        },
      }}
    />
  )
  const main = serve(node)
  page.replaceChildren(main)
  const styles = () =>
    Array.from(track().children, (slide) => {
      const { transform, filter, opacity, zIndex } = getComputedStyle(slide)
      return { transform, filter, opacity, zIndex }
    })
  const before = styles()
  expect(before[0].transform).toContain('translate(50%')
  expect(before[0].transform).toContain('scale(0.82)')
  expect(before[0].transform).toContain('rotateY(36deg)')
  expect(before[0].opacity).toBe('0.35')
  expect(before[1].zIndex).toBe('0')
  expect(before[2].filter).toBe('blur(4px)')
  const hydrated = await act(async () => hydrateRoot(main, node))
  try {
    expect(styles()).toEqual(before)
    await act(async () => slider.current!.update(three))
    expect(styles()[0].transform).toBe('none')
  } finally {
    await act(async () => hydrated.unmount())
  }
})

test('all five visible slides stack evenly before and after hydration', async () => {
  const node = (
    <Example config={{ all: { slidesToShow: 5, plugins: [stack()] } }} />
  )
  const main = serve(node)
  page.replaceChildren(main)
  const transforms = () =>
    Array.from(track().children, (slide) => getComputedStyle(slide).transform)
  const before = transforms()
  expect(before).toEqual(
    [100, 50, 0, -50, -100, 0].map((x) => `translate(${x}%)`)
  )
  const hydrated = await act(async () => hydrateRoot(main, node))
  try {
    expect(transforms()).toEqual(before)
  } finally {
    await act(async () => hydrated.unmount())
  }
})

test('initial effects follow media queries, including a plugin-only override', () => {
  const css = layoutCss('demo', 4, {
    all: { slidesToShow: 3, plugins: [scale()] },
    '(width < 480px)': { slidesToShow: 1 },
    '(prefers-reduced-motion: reduce)': { plugins: [] },
  })
  expect(css).toContain(
    '@media not all and (width < 480px){@media not all and (prefers-reduced-motion: reduce)'
  )
  expect(css).toContain(
    '@media (width < 480px){@media not all and (prefers-reduced-motion: reduce)'
  )
  expect(css).toContain(':nth-child(1){transform:scale(0.82);}')
  expect(css).toContain(':nth-child(1){transform:scale(1);}')
  expect(css).not.toContain('@media (prefers-reduced-motion: reduce)')
})

test('the initial effect uses the actual slide count and never runs setup', () => {
  const setup = vi.fn()
  const draw = vi.fn((position: number) => ({
    transform: `rotate(${position}deg)`,
  }))
  const css = layoutCss('demo', 2, {
    all: { slidesToShow: 3, plugins: [setup, effect(draw)] },
  })
  expect(css).toContain(':nth-child(1){transform:rotate(-0.5deg);}')
  expect(css).toContain(':nth-child(2){transform:rotate(0.5deg);}')
  expect(draw).toHaveBeenCalledTimes(2)
  expect(setup).not.toHaveBeenCalled()
})

test('non-looping navigation reflects boundaries, uneven pages and static slides', async () => {
  const config = { all: { slidesToShow: 3, slidesToScroll: 2, loop: false } }
  const disabled = (direction: string) =>
    page.querySelector<HTMLButtonElement>('.blaze-' + direction)!.disabled
  await render(<Example config={config} />)
  expect(dots()).toHaveLength(3)
  expect(disabled('prev')).toBe(true)
  expect(disabled('next')).toBe(false)
  await act(async () => (dots()[2] as HTMLElement).click())
  expect(shown()).toBe('def')
  expect(activeDot()).toBe(2)
  expect(disabled('prev')).toBe(false)
  expect(disabled('next')).toBe(true)
  await render(<Example slides="ab" config={config} />)
  expect(dots()).toHaveLength(0)
  expect(disabled('prev')).toBe(true)
  expect(disabled('next')).toBe(true)
  expect(
    page.querySelector('.blaze-pagination')!.getAttribute('data-visible')
  ).toBe('2')
})

test('goTo takes the shorter loop path and actions stay bound across refresh', async () => {
  let state!: ReturnType<typeof useBlazeSlider>
  function Probe() {
    state = useBlazeSlider()
    return null
  }
  await render(
    <BlazeSlider
      ref={slider}
      slides={4}
      config={{ all: { enableAutoplay: true } }}
    >
      <Probe />
      <BlazeTrack>
        <div />
        <div />
        <div />
        <div />
      </BlazeTrack>
    </BlazeSlider>
  )
  const prev = vi.spyOn(slider.current!, 'prev')
  const { goTo, stopAutoplay, activeConfig } = state
  stopAutoplay()
  await act(async () => goTo(3))
  expect(prev).toHaveBeenCalledWith(1)
  expect(state.activePage).toBe(3)
  expect(state.canNext && state.canPrev).toBe(true)
  await act(async () => slider.current!.refresh())
  expect(state.goTo).toBe(goTo)
  expect(state.activeConfig).toBe(activeConfig)
  await wait(5000)
  expect(state.activePage).toBe(3)
  await act(async () => {
    goTo(-1)
    goTo(4)
    goTo(0.5)
  })
  expect(state.activePage).toBe(3)
  await act(async () => goTo(0))
  expect(state.activePage).toBe(0)
})

test('hydrates base options and then reports the matching media query', async () => {
  const match = vi
    .spyOn(window, 'matchMedia')
    .mockImplementation(() => ({ matches: true }) as MediaQueryList)
  const node = (
    <Example
      config={{
        all: { slidesToShow: 3, slidesToScroll: 3 },
        '(max-width: 500px)': { slidesToShow: 1, slidesToScroll: 1 },
      }}
    />
  )
  const main = serve(node)
  page.replaceChildren(main)
  expect(dots()).toHaveLength(2)
  const errors = vi.fn()
  const hydrated = await act(async () =>
    hydrateRoot(main, node, { onRecoverableError: errors })
  )
  try {
    expect(errors).not.toHaveBeenCalled()
    expect(dots()).toHaveLength(6)
    expect(
      page.querySelector('.blaze-pagination')!.getAttribute('data-visible')
    ).toBe('1')
  } finally {
    await act(async () => hydrated.unmount())
    match.mockRestore()
  }
})

test('reports the nearest page during a drag before the slide settles', async () => {
  const onSlide = vi.fn()
  await render(<Example config={three} onSlide={onSlide} />)
  const el = slider.current!.shown[0]
  el.setPointerCapture = () => {}
  slider.current!.shown[1].getBoundingClientRect = () =>
    ({ left: 100 }) as DOMRect
  for (const [type, x, time] of [
    ['pointerdown', 0, 0],
    ['pointermove', -70, 50],
    ['pointerup', -70, 200],
  ] as const) {
    const event = new PointerEvent(type, {
      bubbles: true,
      isPrimary: true,
      pointerId: 1,
      clientX: x,
      buttons: 1,
    })
    Object.defineProperty(event, 'timeStamp', { value: time })
    await act(async () => {
      el.dispatchEvent(event)
    })
    if (type === 'pointermove') {
      expect(activeDot()).toBe(1)
      expect(onSlide).not.toHaveBeenCalled()
    }
  }
  await wait(2000)
  expect(activeDot()).toBe(1)
  expect(onSlide).toHaveBeenCalledTimes(1)
})

test('rapid goTo calls keep the last destination and discard it after a refresh', async () => {
  await render(<Example config={three} />)
  const select = (page: number) =>
    act(async () => (dots()[page] as HTMLElement).click())
  await select(1)
  await select(3)
  await select(5)
  await wait(1200)
  expect(activeDot()).toBe(5)
  expect(shown()).toBe('fabcde')
  await select(0)
  await select(4)
  await act(async () => slider.current!.refresh())
  await wait(1200)
  expect(activeDot()).toBe(0)
  expect(shown()).toBe('abcdef')
})

test('activeConfig follows media changes without a resize and releases old listeners', async () => {
  const media = Object.assign(new EventTarget(), { matches: false })
  const match = vi
    .spyOn(window, 'matchMedia')
    .mockImplementation(
      (query) => (query === 'all' ? { matches: true } : media) as MediaQueryList
    )
  try {
    const query = '(prefers-reduced-motion: reduce)'
    await render(
      <Example config={{ ...three, [query]: { slidesToShow: 1 } }} />
    )
    const visible = () =>
      page.querySelector('.blaze-pagination')!.getAttribute('data-visible')
    expect(visible()).toBe('3')
    media.matches = true
    await act(async () => {
      media.dispatchEvent(new Event('change'))
    })
    expect(visible()).toBe('1')
    await render(<Example config={three} />)
    const refresh = vi.spyOn(slider.current!, 'refresh')
    media.dispatchEvent(new Event('change'))
    expect(refresh).not.toHaveBeenCalled()
  } finally {
    match.mockRestore()
  }
})
