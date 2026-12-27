import type { BlazeSlider } from '../slider.ts'

export function handleNavigation(slider: BlazeSlider) {
  const prev = slider.el.querySelector(
    '.blaze-prev'
  ) as HTMLButtonElement | null

  const next = slider.el.querySelector(
    '.blaze-next'
  ) as HTMLButtonElement | null

  const { signal } = slider.listeners
  prev?.addEventListener('click', () => slider.prev(), { signal })
  next?.addEventListener('click', () => slider.next(), { signal })
}
