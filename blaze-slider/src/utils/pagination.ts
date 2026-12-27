import { PLACEHOLDER } from '../constants.ts'
import type { BlazeSlider } from '../slider.ts'

type Button = HTMLButtonElement & {
  slider: BlazeSlider
  index: number
}

export function handlePagination(slider: BlazeSlider) {
  const paginationContainer = slider.el.querySelector('.blaze-pagination')
  if (!paginationContainer) return

  // what the server made, for until the slider starts
  paginationContainer
    .querySelectorAll(`[${PLACEHOLDER}]`)
    .forEach((element) => element.remove())

  if (slider.isStatic) return

  slider.paginationButtons = []

  const total = slider.states.length

  for (let index = 0; index < total; index++) {
    const button = document.createElement('button')
    button.type = 'button'
    slider.paginationButtons.push(button)
    button.textContent = 1 + index + ''
    button.ariaLabel = `${index + 1} of ${total}`
    paginationContainer.append(button)
    // @ts-expect-error
    button.slider = slider
    // @ts-expect-error
    button.index = index
    // @ts-expect-error
    button.onclick = handlePaginationButtonClick
  }

  // initially the first button is active
  setActiveButton(slider, 0)
}

export function setActiveButton(slider: BlazeSlider, index: number) {
  const button = slider.paginationButtons?.[index]
  if (button === slider.activeButton) return
  slider.activeButton?.classList.remove('active')
  button?.classList.add('active')
  slider.activeButton = button
}

function handlePaginationButtonClick(this: Button) {
  const index = this.index
  const slider = this.slider
  const stateIndex = slider.stateIndex
  const loop = slider.config.loop

  const diff = Math.abs(index - stateIndex)
  const inverseDiff = slider.states.length - diff

  const isDiffLargerThanHalf = diff > slider.states.length / 2
  const scrollOpposite = isDiffLargerThanHalf && loop

  // if target state is ahead of current state
  if (index > stateIndex) {
    // but the diff is too large
    if (scrollOpposite) {
      // scroll in opposite direction to reduce scrolling
      slider.prev(inverseDiff)
    } else {
      // scroll normally
      slider.next(diff)
    }
  }

  // if target state is before current state
  else {
    // but the diff is too large
    if (scrollOpposite) {
      // scroll in opposite direction
      slider.next(inverseDiff)
    } else {
      // scroll normally
      slider.prev(diff)
    }
  }
}
