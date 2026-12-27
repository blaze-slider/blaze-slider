import type { CountSlides } from './count-slides.ts'

/** The slides that came from the server, or undefined when there's no HTML yet. */
export const countSlides: CountSlides = ({ id }) =>
  document.querySelector(`.blaze-slider[data-blaze="${id}"] .blaze-track`)
    ?.children.length
