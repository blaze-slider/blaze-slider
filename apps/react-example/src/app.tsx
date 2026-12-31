import { useRef, useState } from 'react'
import type Slider from 'blaze-slider'
import { useBlazeSlider, BlazeSlider, BlazeTrack } from 'blaze-slider/react'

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
        slides={slides.length}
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
        <Controls />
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

function Controls() {
  const { activePage, pageCount, canPrev, canNext, prev, next, goTo } =
    useBlazeSlider()
  return (
    <div className="controls">
      <button className="blaze-prev" disabled={!canPrev} onClick={() => prev()}>
        Previous
      </button>
      <div className="blaze-pagination">
        {Array.from({ length: pageCount }, (_, page) => (
          <button
            key={page}
            className={page === activePage ? 'active' : undefined}
            aria-label={`${page + 1} of ${pageCount}`}
            aria-current={page === activePage ? 'page' : undefined}
            onClick={() => goTo(page)}
          />
        ))}
      </div>
      <button className="blaze-next" disabled={!canNext} onClick={() => next()}>
        Next
      </button>
    </div>
  )
}
