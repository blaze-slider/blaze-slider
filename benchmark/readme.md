# Slider benchmark

Measures how long each library takes to start a slider with 10 slides, and one with 100. The latest results are in [results.json](./results.json).

The numbers on [the website](https://blaze-slider.dev) are from these results, last tested on December 28, 2026 with:

- **Device:** MacBook Pro with an Apple M4 Max (16 cores) and 64 GB of memory
- **System:** macOS 26.6.2
- **Browser:** Chrome 159.0.8154.113, with the CPU slowed down 6 times

## Run it

You need Google Chrome. Close other apps first, because they make the times less steady.

```sh
pnpm install
pnpm benchmark
```

It takes about a minute. It prints a table, and saves the results in `results.json`.

## How it measures

- A [Next.js](https://nextjs.org) page has a slider for each library, with 10 slides. Another page has the same with 100. All of the slides are in the HTML from the server.
- It's a production build. Each page is loaded 20 times in Chrome with the CPU slowed down 6 times. Every load is a new session with nothing cached. The result is the median.
- The time starts right before a library gets its slider, and ends when the browser has done the layout for it. Without the layout, a library that leaves it to the browser would look faster than it is.
- The time to download and run the JavaScript of a library isn't part of it.
- Every library shows 3 slides and loops. They scroll 3 slides at a time, except Glide and Keen, which scroll one.

Most libraries set the width of the slides with JavaScript, which moves the page when they start. [layout-shift-fixes.css](./src/layout-shift-fixes.css) sets it with CSS, so every slider has its final size from the start.

## Look at one run

`pnpm -C benchmark dev` starts the pages at http://localhost:3030 and http://localhost:3030/100, with the times of that load at the top. They're also in the Performance panel of Chrome, as a measure for each library. For times to compare, use `pnpm benchmark`.
