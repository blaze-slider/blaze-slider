# Blaze Slider

[![npm version](https://img.shields.io/npm/v/blaze-slider.svg)](https://www.npmjs.com/package/blaze-slider)
[![license](https://img.shields.io/npm/l/blaze-slider.svg)](https://github.com/blaze-slider/blaze-slider/blob/main/LICENSE)

A high-performance, lightweight carousel library built for speed with Zero layout shifts and minimal bundle size

**[Documentation](https://blaze-slider.dev/)** · **[Playground](https://codesandbox.io/s/blaze-slider-playground-ps0b9u)**

## Why Blaze Slider?

Most slider libraries weren't built with performance in mind. They:

- **Block the main thread** during initialization, hurting [FID](https://web.dev/fid/) and user experience
- **Cause layout shifts** that damage [CLS](https://web.dev/cls/) scores
- **Ship large bundles** that slow down page loads

Blaze Slider solves all of this:

- **9x faster** than Slick, **3.5x faster** than Swiper
- **Zero CLS** via CSS variable-based layout
- **Under 4 KB gzipped** — smaller than most slider libraries

## Benchmark

| Library      | Init time | vs Blaze    |
| ------------ | --------- | ----------- |
| **Blaze** ⚡ | 4.5ms     | —           |
| Flickity     | 9.4ms     | 2.1x slower |
| Embla        | 9.7ms     | 2.2x slower |
| Glide        | 11.0ms    | 2.4x slower |
| Swiper       | 15.6ms    | 3.5x slower |
| Slick        | 40.9ms    | 9.1x slower |

<details>
<summary>Benchmark methodology</summary>

- 10 slides per slider
- Apple M4 Max, Chrome 159, 6x CPU slowdown
- Median of 20 page loads
- [See benchmark source](https://github.com/blaze-slider/blaze-slider/tree/main/benchmark)

</details>

## Features

- **Blazing fast** — Initializes 9x faster than Slick and 3.5x faster than Swiper
- **Zero layout shifts** — CSS-first layout prevents CLS
- **Tiny bundle** — Under 4 KB gzipped
- **Feature rich** — Touch, drag, autoplay, pagination, navigation, loop
- **Responsive** — Media query-based config, just like CSS
- **Unstyled** — No default theme to override
- **No cloning** — Infinite loop without duplicating slides
- **TypeScript** — Full type support

## License

MIT
