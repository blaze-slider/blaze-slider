import { For } from 'solid-js'
import { useBlazeSlider } from 'blaze-slider/solid'

export function Controls() {
  const slider = useBlazeSlider()
  return (
    <div class="controls">
      <button
        class="blaze-prev"
        disabled={!slider().canPrev}
        onClick={() => slider().prev()}
      >
        Previous
      </button>
      <div class="blaze-pagination">
        <For each={Array.from({ length: slider().pageCount }, (_, i) => i)}>
          {(i) => (
            <button
              class={i === slider().activePage ? 'active' : undefined}
              aria-label={`${i + 1} of ${slider().pageCount}`}
              aria-current={i === slider().activePage ? 'page' : undefined}
              onClick={() => slider().goTo(i)}
            />
          )}
        </For>
      </div>
      <button
        class="blaze-next"
        disabled={!slider().canNext}
        onClick={() => slider().next()}
      >
        Next
      </button>
    </div>
  )
}
