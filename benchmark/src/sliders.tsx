import type { ReactNode } from 'react'
import { Benchmark } from './benchmark'

/** The same slides for every library, in the markup it asks for. */
const sliders = (
  slides: (className?: string) => ReactNode
): Record<string, ReactNode> => ({
  Blaze: (
    <div className="blaze-slider" data-library="Blaze">
      <div className="blaze-container">
        <div className="blaze-track-container">
          <div className="blaze-track">{slides()}</div>
        </div>
      </div>
    </div>
  ),
  Glide: (
    <div className="glide" data-library="Glide">
      <div className="glide__track" data-glide-el="track">
        <div className="glide__slides">{slides('glide__slide')}</div>
      </div>
    </div>
  ),
  Swiper: (
    <div className="swiper" data-library="Swiper">
      <div className="swiper-wrapper">{slides('swiper-slide')}</div>
    </div>
  ),
  Slick: (
    <div className="my-slick-slider" data-library="Slick">
      {slides('my-slick-slide')}
    </div>
  ),
  Flickity: (
    <div className="main-carousel" data-library="Flickity">
      {slides('carousel-cell')}
    </div>
  ),
  Embla: (
    <div className="embla__viewport" data-library="Embla">
      <div className="embla__container">{slides('embla__slide')}</div>
    </div>
  ),
  Keen: (
    <div className="keen-slider" data-library="Keen">
      {slides('keen-slider__slide')}
    </div>
  ),
})

/** A slider for each library. All of them are in the HTML from the server. */
export function Sliders({ count }: { count: number }) {
  const slides = (className = '') =>
    Array.from({ length: count }, (_, index) => (
      <div key={index} className={`slide ${className}`}>
        {index + 1}
      </div>
    ))
  return (
    <main>
      <h1>Slider benchmark</h1>
      <p>How long each library takes to start a slider with {count} slides.</p>
      <nav aria-label="Number of slides">
        {/* Not `Link`, because each page has to load to be measured. */}
        <a href="/" aria-current={count === 10 ? 'page' : undefined}>
          10 slides
        </a>
        <a href="/100" aria-current={count === 100 ? 'page' : undefined}>
          100 slides
        </a>
      </nav>
      <Benchmark />
      {Object.entries(sliders(slides)).map(([name, slider]) => (
        <section key={name}>
          <h2>{name}</h2>
          {slider}
        </section>
      ))}
    </main>
  )
}
