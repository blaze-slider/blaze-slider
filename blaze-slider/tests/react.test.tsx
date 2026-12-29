import {
  act,
  type ComponentType,
  createRef,
  StrictMode,
  useState,
  type ReactNode,
} from 'react'
import { createRoot, hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import type Slider from '../src/index'
import { baseCss } from '../src/css'
import {
  BlazeNext,
  BlazePagination,
  BlazePrev,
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

function Example({
  slides = 'abcdef',
  ...props
}: { slides?: string } & Omit<BlazeSliderProps, 'slides'>) {
  return (
    <BlazeSlider ref={slider} {...props}>
      <BlazeTrack>
        {[...slides].map((slide) => (
          <div key={slide}>{slide}</div>
        ))}
      </BlazeTrack>
      <BlazePrev />
      <BlazePagination slides={slides.length} />
      <BlazeNext />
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
    <BlazeSlider config={three}>
      <BlazeTrack>
        <Slides />
      </BlazeTrack>
      <BlazePagination slides={4} />
    </BlazeSlider>
  )
  expect(dots()).toHaveLength(4)
  await act(async () => add())
  expect(dots()).toHaveLength(5)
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
  expect(htmlOf()).toEqual(
    before.map((html) => html.replace(' data-blaze-placeholder=""', ''))
  )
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

test('the server makes dots for the media query with the most', () => {
  const main = serve(
    <Example
      config={{
        all: { slidesToShow: 3, slidesToScroll: 3 },
        '(max-width: 900px)': { slidesToShow: 2, slidesToScroll: 2 },
        '(max-width: 500px)': { slidesToShow: 1, slidesToScroll: 1 },
        print: { slideGap: '0px' },
      }}
    />
  )
  const pagination = main.querySelector('.blaze-pagination')!
  expect(pagination.querySelectorAll('button')).toHaveLength(6)
  const css = pagination.querySelector('style')!.textContent!
  expect(css).toContain(':nth-child(n+3){display:none')
  expect(css).not.toContain('print')
  // the last query that matches is the one that counts
  expect(css).toMatch(
    /@media \(max-width: 900px\)\{@media not all and \(max-width: 500px\)\{[^@]+:nth-child\(n\+4\)/
  )
})

test('media queries that change different options are combined', () => {
  const main = serve(
    <Example
      config={{
        '(max-width: 900px)': { slidesToScroll: 2, slidesToShow: 2 },
        '(max-width: 500px)': { slidesToShow: 3 },
      }}
    />
  )
  expect(main.querySelector('.blaze-pagination style')!.textContent).toMatch(
    /@media \(max-width: 900px\)\{@media \(max-width: 500px\)\{[^@]+:nth-child\(n\+4\)/
  )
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

test('counts slides in fragments, and takes the number of them', () => {
  // without types, it can be missing
  const Uncounted = BlazePagination as ComponentType<{ slides?: number }>
  const Slides = () => (
    <>
      <div />
      <div />
      <div />
    </>
  )
  expect(
    servedDots(
      <BlazeSlider>
        <BlazeTrack>
          <>
            <div />
            {null}
            <div />
          </>
          {false}
          <div />
        </BlazeTrack>
        <Uncounted />
      </BlazeSlider>
    )
  ).toBe(3)
  // one component could be any number of slides
  expect(
    servedDots(
      <BlazeSlider>
        <BlazeTrack>
          <Slides />
        </BlazeTrack>
        <Uncounted />
      </BlazeSlider>
    )
  ).toBe(0)
  expect(
    servedDots(
      <BlazeSlider>
        <BlazePagination slides={3} />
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
    <BlazeSlider ref={slider} config={three}>
      <BlazeTrack>
        {[...'abcd'].map((slide) => (
          <div key={slide}>{slide}</div>
        ))}
      </BlazeTrack>
      {isShown && <BlazeNext />}
      {isShown && <BlazePagination slides={4} />}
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
