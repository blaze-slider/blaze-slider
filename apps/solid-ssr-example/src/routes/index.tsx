import { createSignal, For } from 'solid-js'
import type Slider from 'blaze-slider'
import {
  BlazeNext,
  BlazePagination,
  BlazePrev,
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/solid'

export default function Home() {
  let slider!: Slider
  const [slides, setSlides] = createSignal([1, 2, 3, 4, 5, 6])
  const [columns, setColumns] = createSignal(3)
  const [loop, setLoop] = createSignal(true)
  const [page, setPage] = createSignal(0)

  return (
    <main>
      <h1>Solid on a server</h1>
      <BlazeSlider
        ref={slider}
        config={{
          all: { slidesToShow: columns(), loop: loop() },
          '(max-width: 500px)': { slidesToShow: 1 },
        }}
        onSlide={(page) => setPage(page)}
      >
        <BlazeTrack>
          <For each={slides()}>{(slide) => <div>{slide}</div>}</For>
        </BlazeTrack>
        <div class="controls">
          <BlazePrev>Previous</BlazePrev>
          <BlazePagination slides={slides().length} />
          <BlazeNext>Next</BlazeNext>
        </div>
      </BlazeSlider>
      <p>Last change: page {page() + 1}</p>
      <button onClick={() => setSlides([...slides(), slides().length + 1])}>
        Add a slide
      </button>{' '}
      <button onClick={() => setSlides(slides().slice(0, -1))}>
        Remove a slide
      </button>{' '}
      <button onClick={() => setColumns(columns() === 3 ? 2 : 3)}>
        Show {columns() === 3 ? 2 : 3}
      </button>{' '}
      <button onClick={() => setLoop(!loop())}>
        {loop() ? 'Stop at the ends' : 'Loop'}
      </button>{' '}
      <button onClick={() => slider.next(2)}>2 ahead</button>
    </main>
  )
}
