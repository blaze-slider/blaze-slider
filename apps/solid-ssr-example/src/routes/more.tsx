import { createMemo, For } from 'solid-js'
import {
  type BlazeConfig,
  BlazeNext,
  BlazePagination,
  BlazePrev,
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/solid'

/** Things that make it harder to know the dots before the script runs. */
const examples: Record<string, BlazeConfig> = {
  'Different at every width': {
    all: { slidesToShow: 3, slidesToScroll: 3 },
    '(max-width: 900px)': { slidesToShow: 2, slidesToScroll: 2 },
    '(max-width: 500px)': { slidesToShow: 1, slidesToScroll: 1 },
  },
  'Combined media queries, no loop': {
    all: { slidesToShow: 3, loop: false },
    '(max-width: 900px)': { slidesToScroll: 2 },
    '(max-width: 500px)': { slidesToShow: 2 },
  },
  'No dots on a phone': {
    all: { slidesToShow: 2 },
    '(max-width: 500px)': { enablePagination: false },
  },
  'More room than slides': {
    all: { slidesToShow: 8 },
    '(max-width: 900px)': { slidesToShow: 2 },
  },
}

const getPhotos = async () => {
  'use server'
  await new Promise((resolve) => setTimeout(resolve, 20))
  return ['Lake', 'Forest', 'Beach', 'City']
}

const AllSlides = () => (
  <For each={[1, 2, 3, 4, 5]}>{(slide) => <div>{slide}</div>}</For>
)

export default function More() {
  const photos = createMemo(() => getPhotos())

  return (
    <main>
      <h1>More</h1>
      <For each={Object.entries(examples)}>
        {([title, config]) => (
          <section>
            <h2>{title}</h2>
            <BlazeSlider config={config}>
              <BlazeTrack>
                <For each={[1, 2, 3, 4, 5, 6]}>
                  {(slide) => <div>{slide}</div>}
                </For>
              </BlazeTrack>
              <div class="controls">
                <BlazePrev>Previous</BlazePrev>
                <BlazePagination />
                <BlazeNext>Next</BlazeNext>
              </div>
            </BlazeSlider>
          </section>
        )}
      </For>

      <h2>Slides from the server</h2>
      <BlazeSlider config={{ all: { slidesToShow: 3 } }}>
        <BlazeTrack>
          <For each={photos()}>{(photo) => <div>{photo}</div>}</For>
        </BlazeTrack>
        <div class="controls">
          <BlazePagination />
        </div>
      </BlazeSlider>

      <h2>Dots first, slides in one component</h2>
      <BlazeSlider config={{ all: { slidesToShow: 3 } }}>
        <div class="controls">
          <BlazePagination slides={5} />
        </div>
        <BlazeTrack>
          <AllSlides />
        </BlazeTrack>
      </BlazeSlider>
    </main>
  )
}
