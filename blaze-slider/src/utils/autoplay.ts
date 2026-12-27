import type { BlazeSlider } from '../slider.ts'

export function handleAutoplay(slider: BlazeSlider) {
  const config = slider.config
  if (!config.enableAutoplay || slider.autoplayStopped) return
  const dir = config.autoplayDirection === 'to left' ? 'next' : 'prev'

  slider.autoplayTimer = setInterval(() => {
    slider[dir]()
  }, config.autoplayInterval)

  // the keyboard only causes a click
  for (const type of ['pointerdown', 'click']) {
    slider.el.addEventListener(type, () => slider.stopAutoplay(), {
      signal: slider.listeners.signal,
    })
  }
}
