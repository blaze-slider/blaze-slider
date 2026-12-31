import {
  compile,
  createApp,
  createSSRApp,
  defineComponent,
  h,
  reactive,
  ref,
  type App,
  type Component,
} from 'vue'
import { renderToString } from 'vue/server-renderer'
import {
  useBlazeSlider,
  BlazeSlider,
  BlazeTrack,
  type BlazeConfig,
  type BlazeSliderExposed,
} from '../src/vue'
import { baseCss } from '../src/css'

// @ts-expect-error - jsdom has no matchMedia
window.matchMedia = (media: string) => ({ matches: media === 'all' })

const Controls = defineComponent({
  setup: () => ({ slider: useBlazeSlider() }),
  render: compile(`<div>
    <button class="blaze-prev" :disabled="!slider.canPrev" @click="slider.prev()">Previous</button>
    <div class="blaze-pagination">
      <button v-for="n in slider.pageCount" :key="n" :class="{ active: slider.activePage === n - 1 }" @click="slider.goTo(n - 1)">{{n}}</button>
    </div>
    <button class="blaze-next next" :disabled="!slider.canNext" @click="slider.next()">Next</button>
  </div>`),
})
const components = {
  Controls,
  BlazeSlider,
  BlazeTrack,
}
let page: HTMLElement
let app: App | undefined
let warn: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  vi.useFakeTimers()
  warn = vi.spyOn(console, 'warn')
  page = document.body.appendChild(document.createElement('div'))
})
afterEach(() => {
  app?.unmount()
  app = undefined
  page.remove()
  warn.mockRestore()
  vi.useRealTimers()
})

/** Like a single file component. */
const component = (template: string, setup: () => object = () => ({})) =>
  defineComponent({ components, setup, render: compile(template) } as never)
const mount = (root: Component) => {
  app = createApp(root)
  app.mount(page)
}
const wait = (time: number) => vi.advanceTimersByTimeAsync(time)

const el = () =>
  page.querySelector('.blaze-slider') as HTMLElement & { blazeSlider: any }
const track = () => page.querySelector('.blaze-track')!
const dots = () => [...page.querySelectorAll('.blaze-pagination button')]
const activeDot = () =>
  dots().findIndex((dot) => dot.classList.contains('active'))
const click = (selector: string) =>
  page.querySelector<HTMLElement>(selector)!.click()
const shown = () =>
  ([...track().children] as HTMLElement[])
    .sort((a, b) => Number(a.style.order) - Number(b.style.order))
    .slice(-el().blazeSlider.offset)
    .map((slide) => slide.textContent)
    .join('')

const three = { all: { slidesToShow: 3 } }

/** A slider with state to change from the outside. */
function example(config: BlazeConfig = three, slides = 'abcdef') {
  const state = reactive({ config, slides, className: 'mine', more: true })
  const slider = ref<BlazeSliderExposed>()
  const onSlide = vi.fn()
  const root = component(
    `<BlazeSlider :slides="state.slides.length" ref="slider" :config="state.config" :class="state.className" @slide="onSlide">
      <BlazeTrack class="track">
        <div v-for="slide in state.slides" :key="slide">{{ slide }}</div>
      </BlazeTrack>
      <Controls v-if="state.more" />
    </BlazeSlider>`,
    () => ({ state, slider, onSlide })
  )
  return { state, slider, onSlide, root }
}

test('starts, moves with the buttons and emits slides', async () => {
  const { root, onSlide } = example()
  mount(root)
  expect(dots()).toHaveLength(6)
  expect(track().className).toBe('blaze-track track')

  click('.blaze-next')
  await wait(1000)
  expect(activeDot()).toBe(1)
  expect(shown()).toBe('bcdefa')
  expect(onSlide).toHaveBeenLastCalledWith(1, 1, 3)
  // the elements stay where vue put them
  expect(track().textContent).toBe('abcdef')
  expect(warn).not.toHaveBeenCalled()
})

test('a template ref has the methods', async () => {
  const { root, slider } = example()
  mount(root)
  slider.value!.next(2)
  await wait(1000)
  expect(activeDot()).toBe(2)
  slider.value!.prev()
  await wait(1000)
  expect(activeDot()).toBe(1)
  expect(slider.value!.slider).toBe(el().blazeSlider)
})

test('keeps its slide when slides and options change', async () => {
  const { root, state, slider } = example()
  mount(root)
  slider.value!.next(2)
  await wait(1000)

  state.slides = 'xabcdefg'
  await wait(0)
  expect(track().textContent).toBe('xabcdefg')
  expect(dots()).toHaveLength(8)
  expect(shown()).toBe('cdefgxab')

  state.config = { all: { slidesToShow: 2 } }
  await wait(0)
  expect(slider.value!.slider!.config.slidesToShow).toBe(2)
  expect(shown()).toBe('cdefgxab')

  // also when the object stays the same
  state.config.all.slidesToShow = 4
  await wait(0)
  expect(slider.value!.slider!.config.slidesToShow).toBe(4)
  expect(shown()).toBe('cdefgxab')
})

test('keeps its classes when the class changes', async () => {
  const { root, state } = example({ all: { slidesToShow: 3, loop: false } })
  mount(root)
  expect(el().className).toBe('blaze-slider start mine')
  await click('.blaze-next')
  await wait(1000)
  state.className = 'other'
  await wait(0)
  expect(el().className).toBe('blaze-slider other')
  expect(activeDot()).toBe(1)

  click('.blaze-prev')
  await wait(1000)
  state.config = three
  await wait(0)
  expect(el().className).toBe('blaze-slider other')
})

test('an equal config does not start it over', async () => {
  const { root, state, slider } = example()
  mount(root)
  const refresh = vi.spyOn(slider.value!.slider!, 'refresh')
  state.config = { all: { slidesToShow: 3 } }
  await wait(0)
  expect(refresh).not.toHaveBeenCalled()
})

test('buttons and pagination can be added later', async () => {
  const { root, state } = example()
  state.more = false
  mount(root)
  expect(dots()).toHaveLength(0)
  state.more = true
  await wait(0)
  expect(dots()).toHaveLength(6)
  click('.blaze-next')
  await wait(1000)
  expect(activeDot()).toBe(1)
})

test('stops when it leaves the page, and keeps its looks until then', async () => {
  const { root } = example({ all: { slidesToShow: 3, enableAutoplay: true } })
  mount(root)
  await wait(3500)
  const current = el().blazeSlider
  const { outerHTML } = el()
  const old = el()
  app!.unmount()
  app = undefined
  expect(old.outerHTML).toBe(outerHTML)
  window.innerWidth += 100
  window.dispatchEvent(new Event('resize'))
  await wait(5000)
  expect(vi.getTimerCount()).toBe(0)
  expect(current.stateIndex).toBe(1)
})

/** The page as the server sends it. */
const serve = async (root: Component) => {
  const main = document.createElement('main')
  main.innerHTML = await renderToString(createSSRApp(root))
  return main
}
const servedDots = async (root: Component) =>
  (await serve(root)).querySelectorAll('.blaze-pagination button').length

test('has the layout and dots in the html from the server, and hydrates', async () => {
  const error = vi.spyOn(console, 'error')
  const config = {
    all: { slidesToShow: 3, slideGap: '10px' },
    '(max-width: 500px)': { slidesToShow: 1, slidesToScroll: 1 },
  }
  const { root } = example(config)
  page.replaceChildren(await serve(root))
  expect(page.innerHTML).toContain(`<style>${baseCss}`)
  expect(page.innerHTML).toContain('{--slides-to-show:3;--slide-gap:10px;}')
  const html = () => dots().map((dot) => dot.outerHTML)
  const firstDot = dots()[0]
  const before = html()
  expect(before).toHaveLength(6)
  expect(activeDot()).toBe(0)
  const slides = [...track().children]

  app = createSSRApp(root)
  app.mount(page.firstElementChild!)
  expect(html()).toEqual(before)
  expect([...track().children]).toEqual(slides)
  expect(dots()[0]).toBe(firstDot)
  ;(dots()[2] as HTMLElement).click()
  await wait(1000)
  expect(activeDot()).toBe(2)
  expect(shown()).toBe('cdefab')
  expect(warn).not.toHaveBeenCalled()
  expect(error).not.toHaveBeenCalled()
})

test('the server makes as many dots as the slider', async () => {
  warn.mockImplementation(() => {})
  for (const slides of ['', 'a', 'ab', 'abcd', 'abcdefg']) {
    for (const loop of [true, false]) {
      for (const slidesToShow of [1, 2, 3]) {
        for (const slidesToScroll of [1, 2, 3]) {
          const config = { all: { loop, slidesToShow, slidesToScroll } }
          const { root } = example(config, slides)
          mount(root)
          expect(await servedDots(root)).toBe(dots().length)
          app!.unmount()
        }
      }
    }
  }
})

const List = component('<div v-for="n in 3" :key="n" />')
const Card = component('<div>card</div>')
test.each([
  ['fragments', '<template v-if="true"><div /><div /></template><div />', 3],
  ['comments', '<!-- a --><div /><div v-if="false" /><div />', 2],
  ['components', '<Card v-for="n in 4" :key="n" />', 4],
  // one component could be any number of slides
  ['one component', '<List />', 3],
  ['static slides', '<div id="a">a</div>'.repeat(30), 30],
])('counts %s', async (_, slides, expected) => {
  const root = defineComponent({
    components: { ...components, Card, List },
    render: compile(
      `<BlazeSlider :slides="${expected}"><BlazeTrack>${slides}</BlazeTrack><Controls /></BlazeSlider>`
    ),
  } as never)
  expect(await servedDots(root)).toBe(expected)
})

test('takes the number of slides', async () => {
  const root = defineComponent({
    render: () =>
      h(BlazeSlider, { slides: 3 }, () => [
        h(Controls),
        h(BlazeTrack, null, () => [h(List)]),
      ]),
  })
  expect(await servedDots(root)).toBe(3)
})

test('parts need a slider', () => {
  warn.mockImplementation(() => {})
  expect(() => mount(Controls)).toThrow('useBlazeSlider has to be inside')
})
