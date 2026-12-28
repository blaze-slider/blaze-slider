import { useRef, useState } from 'react'
import type Slider from 'blaze-slider'
import {
  BlazeNext,
  BlazePagination,
  BlazePrev,
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/react'

export function App() {
  const slider = useRef<Slider>(null)
  const [slides, setSlides] = useState([1, 2, 3, 4, 5, 6])
  const [columns, setColumns] = useState(3)
  const [loop, setLoop] = useState(true)
  const [page, setPage] = useState(0)

  return (
    <main>
      <h1>React</h1>
      <BlazeSlider
        ref={slider}
        config={{
          all: { slidesToShow: columns, loop },
          '(max-width: 500px)': { slidesToShow: 1 },
        }}
        onSlide={(page) => setPage(page)}
      >
        <BlazeTrack>
          {slides.map((slide) => (
            <div key={slide}>{slide}</div>
          ))}
        </BlazeTrack>
        <div className="controls">
          <BlazePrev>Previous</BlazePrev>
          <BlazePagination slides={slides.length} />
          <BlazeNext>Next</BlazeNext>
        </div>
      </BlazeSlider>
      <p>Last change: page {page + 1}</p>
      <button onClick={() => setSlides([...slides, slides.length + 1])}>
        Add a slide
      </button>{' '}
      <button onClick={() => setSlides(slides.slice(0, -1))}>
        Remove a slide
      </button>{' '}
      <button onClick={() => setColumns(columns === 3 ? 2 : 3)}>
        Show {columns === 3 ? 2 : 3}
      </button>{' '}
      <button onClick={() => setLoop(!loop)}>
        {loop ? 'Stop at the ends' : 'Loop'}
      </button>{' '}
      <button onClick={() => slider.current?.next(2)}>2 ahead</button>
    </main>
  )
}
