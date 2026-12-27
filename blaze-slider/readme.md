<img src="https://raw.githubusercontent.com/blaze-slider/blaze-slider/main/assets/BlazeLogo.svg" height='150' />

# Blaze Slider

⚡️ [blaze-slider.dev](https://blaze-slider.dev/)

Blaze slider is a high-performance JavaScript UI library for creating sliders.

## The Problem

Existing slider libraries are not designed with performance in mind. They block the main thread for a long time when initializing a slider which results in poor UX and poor [FID](https://web.dev/fid/) metric for your website.

They also create layout shifts that negatively impact the UX and [CLS](https://web.dev/cls/) metric of your website. These libraries don't provide any idiomatic way to reduce the layout shifts.

## The Solution

Blaze slider is built to fix these issues. It can initialize the slider incredibly fast. It initializes the slider **30x faster** than the Slick slider, and **15x faster** than the Swiper slider.

Blaze Slider allows you to specify the layout configuration via CSS variables which enable slider initialization with <span className='wow'>zero layout shifts!</span> - so that your slider will look exactly the same before and after javascript runs.

## Benchmark

| Rank | Library   | Time    | Speed              | Layout Shift Fixable? |
| ---- | --------- | ------- | ------------------ | --------------------- |
| 1    | Blaze ⚡️ | 1.4ms   | **1**x             | Yes                   |
| 2    | Keen      | 6.3ms   | **4.5**x _slower_  | Yes - Manually\*      |
| 3    | Embla     | 7.5ms   | **5.3**x _slower_  | Yes - Manually\*      |
| 4    | Glide     | 10.0ms  | **7.14**x _slower_ | Yes - Manually\*      |
| 5    | Flickity  | 12.3ms  | **8.78**x _slower_ | Yes - Manually\*      |
| 6    | Swiper    | 28.3ms  | **20.2**x _slower_ | Yes - Manually\*      |
| 7    | Slick     | 49.29ms | **35.2**x _slower_ | Yes - Manually\*      |

Manually\* means that the slider library itself does not provide an idiomatic way to fix the layout shift. You have to manually add CSS to fix the layout shifts

<br/>

<img src='https://raw.githubusercontent.com/blaze-slider/blaze-slider/main/assets/profile.png'/>

<br/>

Benchmark measures the time taken to create a slider with 10 slides by each slider. Benchmark is measured on Apple M1 Pro CPU with 6X slowdown on Google Chrome 103. The Average of 20 runs is taken.

See [Benchmark Repo](https://github.com/blaze-slider/blaze-slider/tree/main/benchmark) to see how these libraries are tested

<br/>

## Highlights

- Fastest Slider Library
- Packed with Features
- Zero Layout Shifts
- Full TypeScript support
- CSS Media-Query-based Responsive configuration
- No slide cloning
- Extremely small bundle size (2kB)

<br/>

## Documentation

You can check out the documentation on the website [blaze-slider.dev](https://blaze-slider.dev/)

- [Get started](https://blaze-slider.dev/docs)
- [Configuration](https://blaze-slider.dev/docs/tutorial/config)
- [Options](https://blaze-slider.dev/docs/api/options)

<br/>

## React

React 18 and newer is supported out of the box, with components from `blaze-slider/react`:

```bash
npm i blaze-slider
```

```jsx
import {
  BlazeNext,
  BlazePagination,
  BlazePrev,
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/react'
import 'blaze-slider/dist/blaze.css'

export function Example() {
  return (
    <BlazeSlider
      config={{
        all: { slidesToShow: 3 },
        '(max-width: 500px)': { slidesToShow: 1 },
      }}
    >
      <BlazeTrack>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
      </BlazeTrack>
      <BlazePrev>Previous</BlazePrev>
      <BlazePagination />
      <BlazeNext>Next</BlazeNext>
    </BlazeSlider>
  )
}
```

- **Made for server rendering.** The HTML from the server already has the layout from `config` and the pagination buttons, for every media query. Nothing shifts or pops in.
- **Slides and `config` can change at any time.** The slider keeps showing the same slide.
- **Works in server components.** You don't need `'use client'` in the file that uses it.

Every component takes the props of the element it renders, like `className`. `BlazeSlider` also takes:

| Prop      | What it does                                                                                    |
| --------- | ----------------------------------------------------------------------------------------------- |
| `config`  | The [configuration object](https://blaze-slider.dev/docs/tutorial/config)                       |
| `onSlide` | Called after every slide change with `(page, firstSlide, lastSlide)`                            |
| `ref`     | The slider, for [methods](https://blaze-slider.dev/docs/react#methods-and-events) like `next()` |

`BlazePagination` also takes `slides`, the number of slides. It's only needed to have the buttons in the HTML from the server when it comes before `BlazeTrack`, or when all slides are in a single client component.

## Vue

The same components are in `blaze-slider/vue`, for Vue 3.5 and newer, with the same support for server rendering:

```vue
<script setup>
import {
  BlazeNext,
  BlazePagination,
  BlazePrev,
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/vue'
import 'blaze-slider/dist/blaze.css'
</script>

<template>
  <BlazeSlider
    :config="{
      all: { slidesToShow: 3 },
      '(max-width: 500px)': { slidesToShow: 1 },
    }"
  >
    <BlazeTrack>
      <div>1</div>
      <div>2</div>
      <div>3</div>
      <div>4</div>
    </BlazeTrack>
    <BlazePrev>Previous</BlazePrev>
    <BlazePagination />
    <BlazeNext>Next</BlazeNext>
  </BlazeSlider>
</template>
```

`BlazeSlider` emits `slide` after every slide change, and its `ref` has `next()` and `prev()`. [Learn more](https://blaze-slider.dev/docs/vue)

## Svelte

The same components are in `blaze-slider/svelte`, for Svelte 5.20 and newer, with the same support for server rendering:

```svelte
<script>
  import {
    BlazeNext,
    BlazePagination,
    BlazePrev,
    BlazeSlider,
    BlazeTrack,
  } from 'blaze-slider/svelte'
  import 'blaze-slider/dist/blaze.css'
</script>

<BlazeSlider
  config={{
    all: { slidesToShow: 3 },
    '(max-width: 500px)': { slidesToShow: 1 },
  }}
>
  <BlazeTrack>
    <div>1</div>
    <div>2</div>
    <div>3</div>
    <div>4</div>
  </BlazeTrack>
  <BlazePrev>Previous</BlazePrev>
  <BlazePagination />
  <BlazeNext>Next</BlazeNext>
</BlazeSlider>
```

`onSlide` is the same as in React, and `bind:this` has `next()` and `prev()`. [Learn more](https://blaze-slider.dev/docs/svelte)

## Solid

The same components are in `blaze-slider/solid`, for Solid 2, with the same support for server rendering:

```jsx
import {
  BlazeNext,
  BlazePagination,
  BlazePrev,
  BlazeSlider,
  BlazeTrack,
} from 'blaze-slider/solid'
import 'blaze-slider/dist/blaze.css'

export function Slider() {
  return (
    <BlazeSlider
      config={{
        all: { slidesToShow: 3 },
        '(max-width: 500px)': { slidesToShow: 1 },
      }}
    >
      <BlazeTrack>
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
      </BlazeTrack>
      <BlazePrev>Previous</BlazePrev>
      <BlazePagination />
      <BlazeNext>Next</BlazeNext>
    </BlazeSlider>
  )
}
```

`onSlide` and `ref` are the same as in React. [Learn more](https://blaze-slider.dev/docs/solid)

## Other frameworks

It also works in [plain JavaScript](https://blaze-slider.dev/docs/javascript).

## License

Blaze-slider is MIT licensed.
