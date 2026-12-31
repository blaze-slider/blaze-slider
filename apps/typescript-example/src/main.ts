import BlazeSlider, { type BlazeConfig } from 'blaze-slider'
import 'blaze-slider/dist/blaze.css'
import '../../style.css'

document.querySelector('#app')!.innerHTML = `
  <main>
    <h1>TypeScript</h1>
    <div class="blaze-slider">
      <div class="blaze-container">
        <div class="blaze-track-container">
          <div class="blaze-track">
            ${[1, 2, 3, 4, 5, 6].map((slide) => `<div>${slide}</div>`).join('')}
          </div>
        </div>
        <div class="controls">
          <button class="blaze-prev">Previous</button>
          <div class="blaze-pagination"></div>
          <button class="blaze-next">Next</button>
        </div>
      </div>
    </div>
    <p>Last change: page <span id="page">1</span></p>
    <button id="add">Add a slide</button>
    <button id="remove">Remove a slide</button>
    <button id="columns">Show 2</button>
    <button id="loop">Stop at the ends</button>
    <button id="ahead">2 ahead</button>
  </main>`

const find = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!
const onClick = (selector: string, listener: (button: HTMLElement) => void) =>
  find(selector).addEventListener('click', () => listener(find(selector)))

let columns = 3
let loop = true
const config = (): BlazeConfig => ({
  all: { slidesToShow: columns, loop },
  '(max-width: 500px)': { slidesToShow: 1 },
})

const slider = new BlazeSlider(find('.blaze-slider'), config())
slider.onSlide((page) => {
  find('#page').textContent = `${page + 1}`
})

const prev = document.querySelector<HTMLButtonElement>('.blaze-prev')!
const next = document.querySelector<HTMLButtonElement>('.blaze-next')!
const dots = find('.blaze-pagination')
prev.onclick = () => slider.prev()
next.onclick = () => slider.next()

slider.subscribe(({ activePage, pageCount, canPrev, canNext, goTo }) => {
  prev.disabled = !canPrev
  next.disabled = !canNext
  if (dots.childElementCount !== pageCount) {
    dots.replaceChildren(
      ...Array.from({ length: pageCount }, (_, i) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.ariaLabel = `${i + 1} of ${pageCount}`
        button.onclick = () => goTo(i)
        return button
      })
    )
  }
  Array.from(dots.children).forEach((dot, i) => {
    dot.classList.toggle('active', i === activePage)
    dot.ariaCurrent = i === activePage ? 'page' : null
  })
})

const track = find('.blaze-track')
onClick('#add', () => {
  const slide = document.createElement('div')
  slide.textContent = `${track.children.length + 1}`
  track.append(slide)
  slider.refresh()
})
onClick('#remove', () => {
  track.lastElementChild?.remove()
  slider.refresh()
})
onClick('#columns', (button) => {
  button.textContent = `Show ${columns}`
  columns = columns === 3 ? 2 : 3
  slider.update(config())
})
onClick('#loop', (button) => {
  loop = !loop
  button.textContent = loop ? 'Stop at the ends' : 'Loop'
  slider.update(config())
})
onClick('#ahead', () => slider.next(2))
