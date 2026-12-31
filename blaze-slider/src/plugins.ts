import type { BlazeSlider } from './slider.ts'
import type { BlazePlugin } from './types.ts'
import {
  properties,
  effectStyle,
  slideEffects,
  type SlideEffect,
} from './utils/effect-style.ts'
export type { SlideEffect } from './utils/effect-style.ts'

/**
 * Position is measured in slide widths including the gap. Zero is the center.
 * The second argument is undefined when generating the initial stylesheet.
 * The third argument is the current number of visible slides.
 * The fourth eases from 0 on a slow drag to 1 on a fast swipe.
 */
export function effect(draw: SlideEffect): BlazePlugin {
  const plugin: BlazePlugin = (slider) => {
    if (slider.renderEffects) return
    return install(slider, slideEffects(slider.config.plugins))
  }
  plugin.draw = draw
  return plugin
}

function install(slider: BlazeSlider, list: SlideEffect[]) {
  const { track, shown } = slider
  const center = (slider.config.slidesToShow - 1) / 2
  const originals = new Map(
    shown.map(({ style }) => [
      style,
      properties.map((key) => ({
        value: style.getPropertyValue(key),
        priority: style.getPropertyPriority(key),
        active: false,
      })),
    ])
  )

  function paint(offset: number, swipe = 0) {
    for (let i = 0; i < shown.length; i++) {
      const slide = shown[i]
      const { style } = slide
      const original = originals.get(style)!
      const values = effectStyle(
        list,
        i + offset - center,
        slider.config.slidesToShow,
        slide,
        swipe
      )
      properties.forEach((key, index) => {
        const saved = original[index]
        const value = values[index]
        if (value) {
          if (style.getPropertyValue(key) !== value)
            style.setProperty(key, value)
          saved.active = true
        } else if (saved.active) {
          style.setProperty(key, saved.value, saved.priority)
          saved.active = false
        }
      })
    }
  }

  // Looping changes both the track offset and the order of the slides.
  // Subtract the wraps so moving a slide around the loop adds no speed.
  const position = (offset: number) =>
    offset - slider.orders[0] - slider.orders[1]
  let previous = position(slider.offset)
  let lastTime = performance.now()
  let speed = 0
  let swipeProgress = 0

  function measureSwipe(offset: number, animate: boolean) {
    const now = performance.now()
    const elapsed = now - lastTime
    const current = position(offset)
    if (animate || !slider.drag) {
      speed = 0
    } else if (elapsed > 0) {
      // Smooth across input samples and the handoff to momentum.
      const sample = (1000 * Math.abs(current - previous)) / elapsed
      const response = sample > speed ? 25 : 80
      speed += (sample - speed) * (1 - Math.exp(-elapsed / response))
    }
    previous = current
    lastTime = now
    // Open at 2–7 slides per second, but close from 3 down to 0.5. Closing too early
    // pulls the incoming slide back against the glide on its last crossover.
    const opening = Math.max(0, Math.min(1, (speed - 2) / 5))
    const closing = (speed - 0.5) / 2.5
    swipeProgress = Math.max(opening, Math.min(swipeProgress, closing))
    return swipeProgress * swipeProgress * (3 - 2 * swipeProgress)
  }

  let frame = 0
  function render(offset: number, animate: boolean, resting = false) {
    cancelAnimationFrame(frame)
    const swipe = measureSwipe(offset, animate)
    if (!animate || shown.length < 2 || !slider.config.transitionDuration) {
      paint(offset, swipe)
      // A pointer can stop without releasing. Once input frames stop,
      // ease the effects back to their stationary appearance.
      if (swipe && slider.isTransitioning) {
        const rest = () => {
          if (resting || performance.now() - lastTime >= 24)
            render(offset, false, true)
          else frame = requestAnimationFrame(rest)
        }
        frame = requestAnimationFrame(rest)
      }
      return
    }
    // Buttons and autoplay use CSS transitions. Follow the browser's actual
    // interpolation, including easing and interrupted transitions.
    const stride = shown[1].offsetLeft - shown[0].offsetLeft
    function tick() {
      if (
        stride &&
        track
          .getAnimations()
          .some(
            (animation) =>
              'transitionProperty' in animation &&
              animation.transitionProperty === 'transform' &&
              animation.playState === 'running'
          )
      ) {
        const transform = getComputedStyle(track).transform
        paint(
          transform === 'none'
            ? 0
            : new DOMMatrixReadOnly(transform).m41 / stride
        )
        frame = requestAnimationFrame(tick)
      } else {
        paint(offset)
      }
    }
    tick()
  }

  slider.renderEffects = render
  paint(slider.offset)
  return () => {
    cancelAnimationFrame(frame)
    slider.renderEffects = undefined
    for (const [style, original] of originals) {
      properties.forEach((key, i) => {
        const saved = original[i]
        if (saved.active) style.setProperty(key, saved.value, saved.priority)
      })
    }
  }
}

const distance = (position: number) => Math.min(1, Math.abs(position))

/** Scale neighboring slides down to `min`. */
export function scale({ min = 0.82 } = {}) {
  return effect((position) => ({
    transform: `scale(${1 - distance(position) * (1 - min)})`,
  }))
}

/** Fade neighboring slides to `min` opacity. */
export function fade({ min = 0.35 } = {}) {
  return effect((position) => ({ opacity: 1 - distance(position) * (1 - min) }))
}

/** Turn neighboring slides toward the center. */
export function tilt({ degrees = 36 } = {}) {
  return effect((position) => ({
    transform: `perspective(800px) rotateY(${-Math.max(-1, Math.min(1, position)) * degrees}deg)`,
  }))
}

/** Soften neighboring slides by up to `px` pixels. */
export function blur({ px = 4 } = {}) {
  return effect((position) => ({
    filter: `blur(${distance(position) * px}px)`,
  }))
}

/** Move neighboring slides inward by a percentage of their width and down by a pixel offset. */
export function stack({
  overlap = 50,
  offset = 0,
  front = 'center',
}: {
  overlap?: number
  offset?: number
  front?: 'left' | 'center' | 'right'
} = {}) {
  return effect((position, _, slidesToShow = 3, swipe = 0) => {
    const d = Math.abs(position)
    // Open the stack once during a fast swipe instead of making each
    // passing pair move apart and shrink. Ease back in as the glide slows.
    const centered = front === 'center' && overlap > 0 && slidesToShow % 2 === 1
    const strength = centered ? 1 - swipe : 1
    const amount = overlap * strength
    // Apply overlap once per gap, then taper past the outermost visible
    // slide so the next slide stays offscreen until the track moves.
    const edge = Math.max(1, (slidesToShow - 1) / 2)
    const taper = Math.max(0, Math.min(1, edge + 1 - d))
    let x = -Math.sign(position) * Math.min(d, edge) * amount * taper
    const y = Math.min(d, 1) * offset * strength * taper
    let scale = 1
    // The center pair needs room to trade places. With an even number in
    // view the pair is already at +/-0.5 at rest, so leave its layout alone.
    if (centered && d > 0 && d < 1) {
      // A cubic arc peaks at the handoff. Its slope is at most 3, so
      // using 1/5 of the available travel leaves the slide moving forward.
      const u = Math.min(d, 1 - d)
      const arc = u * (3 - 4 * u * u)
      const clearance = Math.min(amount, 100)
      const travel = 100 - clearance
      // Scale covers the remaining overlap. Keep at least 45% of the
      // card visible even when the slides start fully stacked.
      const shrink = Math.min(
        55,
        Math.max(clearance / 4, clearance - (2 * travel) / 5)
      )
      const spread = (clearance - shrink) / 2
      x += Math.sign(position) * spread * arc
      scale -= (shrink * (4 * d * (1 - d)) ** 2) / 100
    }
    const depth =
      front === 'center' ? -d : front === 'left' ? -position : position
    return {
      transform:
        `translate(${x}%, ${y}px)` + (scale === 1 ? '' : ` scale(${scale})`),
      zIndex: Math.round(depth * 100),
    }
  })
}
