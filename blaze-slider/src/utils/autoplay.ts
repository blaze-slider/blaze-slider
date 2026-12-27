import type { BlazeSlider } from '../slider.ts'
import { isTouch } from './drag.ts'

export function handleAutoplay(slider: BlazeSlider) {
  const config = slider.config
  if (!config.enableAutoplay) return
  const dir = config.autoplayDirection === 'to left' ? 'next' : 'prev'

  slider.autoplayTimer = setInterval(() => {
    slider[dir]()
  }, config.autoplayInterval)

  if (config.stopAutoplayOnInteraction) {
    slider.el.addEventListener(
      isTouch() ? 'touchstart' : 'mousedown',
      () => {
        clearInterval(slider.autoplayTimer)
      },
      { once: true, signal: slider.listeners.signal }
    )
  }
}
