import Slider, { type BlazePlugin } from '../src/index'
import { blur, effect, fade, scale, stack, tilt } from '../src/plugins'

let root: HTMLElement
let slider: Slider
function start(...plugins: BlazePlugin[]) {
  slider = new Slider(root, { all: { plugins, slidesToShow: 3 } })
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === 'all' }))
  root = document.createElement('div')
  root.innerHTML = `<div class="blaze-track">${'<div></div>'.repeat(6)}</div>`
  document.body.append(root)
})

afterEach(() => {
  slider.destroy()
  root.remove()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

test('sets up at the restored page and cleans up in reverse order', () => {
  const log: string[] = []
  const observe: BlazePlugin = (instance, signal) => {
    log.push('start ' + instance.stateIndex)
    window.addEventListener('test', () => log.push('event'), { signal })
    return () => {
      log.push('first')
    }
  }
  start(observe, () => () => {
    log.push('last')
  })
  slider.next()
  slider.refresh()
  window.dispatchEvent(new Event('test'))
  slider.stop()
  slider.destroy()
  window.dispatchEvent(new Event('test'))
  expect(log).toEqual([
    'start 0',
    'last',
    'first',
    'start 1',
    'event',
    'last',
    'first',
  ])
})

test('composes effects in order, keeps DOM order and restores styles', () => {
  const first = root.querySelector<HTMLElement>('.blaze-track > div')!
  first.style.setProperty('opacity', '0.7', 'important')
  start(
    scale({ min: 0.8 }),
    tilt(),
    fade({ min: 0.5 }),
    fade({ min: 0.5 }),
    blur()
  )
  expect(first.style.transform).toBe(
    'scale(0.8) perspective(800px) rotateY(36deg)'
  )
  expect(first.style.opacity).toBe('0.25')
  expect(first.style.filter).toBe('blur(4px)')
  const center = slider.shown[1]
  expect(center.style.opacity).toBe('1')
  slider.next()
  vi.advanceTimersByTime(500)
  expect(slider.shown[1].style.opacity).toBe('1')
  expect(center.style.opacity).toBe('0.25')
  slider.prev()
  vi.advanceTimersByTime(500)
  expect(center.style.opacity).toBe('1')
  expect(slider.track.firstElementChild).toBe(first)
  slider.update({ all: { plugins: [] } })
  expect(first.style.opacity).toBe('0.7')
  expect(first.style.getPropertyPriority('opacity')).toBe('important')
  expect(first.style.transform).toBe('')
  expect(first.style.filter).toBe('')
})

test('uses fractional layout positions while dragging transformed slides', () => {
  const positions = new Map<HTMLElement, number>()
  start(
    effect((position, slide) => {
      if (slide) positions.set(slide, position)
      return { transform: 'rotate(5deg)' }
    })
  )
  const first = slider.shown[0]
  const middle = slider.shown[1]
  first.setPointerCapture = () => {}
  Object.defineProperty(middle, 'offsetLeft', { value: 100 })
  for (const [type, x] of [
    ['pointerdown', 0],
    ['pointermove', -25],
  ] as const)
    first.dispatchEvent(
      new PointerEvent(type, {
        pointerId: 1,
        buttons: 1,
        clientX: x,
        isPrimary: true,
        bubbles: true,
      })
    )
  expect(positions.get(middle)).toBe(-0.25)
  slider.destroy()
  expect(middle.style.transform).toBe('')
})

test('follows a CSS transition and cancels pending frames on destroy', () => {
  start(fade({ min: 0 }))
  const center = slider.shown[1]
  Object.defineProperty(center, 'offsetLeft', { value: 100 })
  slider.track.getAnimations = () => [
    { transitionProperty: 'transform', playState: 'running' } as CSSTransition,
  ]
  vi.stubGlobal('getComputedStyle', () => ({
    transform: 'matrix(1,0,0,1,-50,0)',
  }))
  vi.stubGlobal(
    'DOMMatrixReadOnly',
    class {
      m41 = -50
    }
  )
  slider.next()
  expect(center.style.opacity).toBe('0.5')
  slider.destroy()
  vi.advanceTimersByTime(500)
  expect(center.style.opacity).toBe('')
})

test('media queries can disable effects without changing the current slide', () => {
  let reduce = false
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === 'all' || reduce,
  }))
  slider = new Slider(root, {
    all: { slidesToShow: 3, plugins: [fade()] },
    '(prefers-reduced-motion: reduce)': { plugins: [] },
  })
  slider.next()
  vi.advanceTimersByTime(500)
  const center = slider.shown[1]
  expect(center.style.opacity).toBe('1')
  reduce = true
  slider.refresh()
  expect(slider.shown[1]).toBe(center)
  expect(center.style.opacity).toBe('')
  reduce = false
  slider.refresh()
  expect(center.style.opacity).toBe('1')
})

test('undoes earlier plugins if a later setup fails', () => {
  const cleanup = vi.fn()
  start()
  expect(() =>
    slider.update({
      all: {
        plugins: [
          () => cleanup,
          scale(),
          () => {
            throw new Error('setup failed')
          },
        ],
      },
    })
  ).toThrow('setup failed')
  expect(cleanup).toHaveBeenCalledTimes(1)
  expect(slider.shown[0].style.transform).toBe('')
})

test('stack offsets neighbors, follows the center through a loop and restores layering', () => {
  const first = root.querySelector<HTMLElement>('.blaze-track > div')!
  first.style.setProperty('z-index', '7', 'important')
  start(stack({ overlap: 65, offset: -20 }), scale({ min: 0.8 }))
  const [left, center, right, outside] = slider.shown
  expect(left.style.transform).toBe('translate(65%, -20px) scale(0.8)')
  expect(center.style.transform).toBe('translate(0%) scale(1)')
  expect(right.style.transform).toBe('translate(-65%, -20px) scale(0.8)')
  expect(outside.style.transform).toBe('translate(0%) scale(0.8)')
  expect(Number(center.style.zIndex)).toBeGreaterThan(Number(left.style.zIndex))
  slider.prev()
  vi.advanceTimersByTime(500)
  expect(slider.shown[1]).toBe(first)
  expect(first.style.zIndex).toBe('0')
  expect(first.style.transform).toBe('translate(0%) scale(1)')
  slider.destroy()
  expect(first.style.zIndex).toBe('7')
  expect(first.style.getPropertyPriority('z-index')).toBe('important')
  expect(first.style.transform).toBe('')
})

test('stack follows the visible edges while dragging and resizing', () => {
  const plugins = [stack({ overlap: 60, offset: 20 })]
  slider = new Slider(root, { all: { slidesToShow: 5, plugins } })
  slider.renderEffects!(-0.5, false)
  expect(slider.shown[0].style.transform).toBe('translate(60%, 10px)')
  expect(slider.shown[1].style.transform).toBe('translate(90%, 20px)')
  expect(slider.shown[4].style.transform).toBe('translate(-90%, 20px)')
  expect(slider.shown[5].style.transform).toBe('translate(-60%, 10px)')
  slider.update({ all: { slidesToShow: 4, plugins } })
  expect(slider.shown[0].style.transform).toBe('translate(90%, 20px)')
  expect(slider.shown[3].style.transform).toBe('translate(-90%, 20px)')
  expect(slider.shown[4].style.transform).toBe('translate(0%)')
})

test.each(['left', 'right'] as const)(
  'stack can put the %s side on top',
  (front) => {
    start(stack({ overlap: -10, offset: 10, front }))
    const [left, center, right] = slider.shown
    expect(left.style.transform).toBe('translate(-10%, 10px)')
    const top = front === 'left' ? left : right
    expect(Number(top.style.zIndex)).toBeGreaterThan(
      Number(center.style.zIndex)
    )
  }
)

test.each([25, 50, 68, 100])(
  'center slides clear each other at %i%% overlap',
  (overlap) => {
    start(stack({ overlap }))
    const [, outgoing, incoming] = slider.shown
    const at = (progress: number) => {
      slider.renderEffects!(-progress, false)
      return [outgoing, incoming].map(({ style }) => ({
        x: parseFloat(style.transform.slice('translate('.length)),
        scale: Number(style.transform.match(/scale\(([^)]+)\)/)?.[1] ?? 1),
        depth: Number(style.zIndex),
      }))
    }
    const before = at(0.48)
    const [left, right] = at(0.5)
    const after = at(0.52)
    expect(before[0].depth).toBeGreaterThan(before[1].depth)
    expect(after[0].depth).toBeLessThan(after[1].depth)
    // For a 100px slide, the visible edges meet even with no gap.
    expect(left.x + 50 * left.scale).toBeCloseTo(
      100 + right.x - 50 * right.scale
    )
    expect(left.scale).toBe(right.scale)
    expect(left.x).toBe(-right.x)
    expect(at(0.48)).toEqual(before)
    expect(at(0)[0]).toEqual({ x: 0, scale: 1, depth: 0 })
  }
)

test('fixed stacking, separated slides and even layouts keep their spacing', () => {
  start(stack({ front: 'right' }))
  slider.renderEffects!(-0.5, false)
  expect(slider.shown[1].style.transform).toBe('translate(25%)')
  slider.update({
    all: { slidesToShow: 3, plugins: [stack({ overlap: -20 })] },
  })
  slider.renderEffects!(-0.5, false)
  expect(slider.shown[1].style.transform).toBe('translate(-10%)')
  slider.update({ all: { slidesToShow: 2, plugins: [stack()] } })
  expect(slider.shown[0].style.transform).toBe('translate(25%)')
  expect(slider.shown[1].style.transform).toBe('translate(-25%)')
})
