# blaze-slider

## 2.2.1

### Patch Changes

- 6c013d1: Fix a pause after a three-finger drag on macOS that caused the slider to lose momentum when you lifted your fingers.

## 2.2.0

### Minor Changes

- 35b49e8: `BlazePagination` now needs the number of slides, like `<BlazePagination slides={photos.length} />`. Its buttons are then always in the HTML from the server, also when it comes before `BlazeTrack`, and when the slides are in one component or use `await`.
  
  This can give a type error in TypeScript, and a warning in Vue. To fix it, pass `slides`. Without it, the slider still works like before.

## 2.1.0

### Minor Changes

- dbe547b: Scroll the slider sideways with a trackpad or mouse wheel. It has the same momentum as a drag, and stops at a page. A wheel with steps goes one page at a time, and `shift` turns a vertical wheel sideways. Vertical scrolling still scrolls the page. `draggable: false` turns it off, together with dragging.
  
  Quick flicks in a row now all count, also when the slider is still on its way to a page.

### Patch Changes

- be8dd93: Remove a circular dependency between two files in `dist`, which bundlers like Rollup can warn about. The slider works the same.

## 2.0.0

### Major Changes

- 2e9b1a8: Components for every framework, and dragging with momentum.
  
  **New**
  
  - Components for React, Vue, Svelte and Solid, in `blaze-slider/react`, `blaze-slider/vue`, `blaze-slider/svelte` and `blaze-slider/solid`. They render the layout and the pagination on the server, and need no CSS import. `blaze-slider/react` replaces `react-blaze-slider`.
  - A drag keeps its speed when you let go, and slows down to stop at a page. The active dot follows it.
  - `update()` changes the configuration, and `stop()` stops the slider and leaves it the way it looks.
  - `refresh()` keeps showing the same slide.
  
  **Breaking changes**
  
  - `enablePagination` is gone. There are dots when the slider has an element with the class `blaze-pagination`, and none without it. To hide them on some screens, use CSS.
  - `stopAutoplayOnInteraction` is gone. Autoplay always stops when someone uses the slider, now also with the keyboard. It doesn't start again when the window gets another size.
  - `transitionTimingFunction` is gone. Every move slows down the way it does after a drag. `transitionDuration` still sets how long it takes with buttons, dots and autoplay.
  - One drag can move several pages, except when one slide shows at a time. `transitionDuration` doesn't change how a drag ends.
  - Without `loop`, `onSlide` is called when the slider stops after a drag, and not when you let go.
  - With `loop`, slides move with the CSS `order` property, and stay where they are in the document. Selectors like `:first-child` always match the same slide.
  - `destroy()` removes everything the slider added, and it can't start again. Make a new one instead.
  - `blaze.css` has no `position: relative` for `.blaze-container` anymore. Add it if you position something inside it, like the buttons.
  - Some files in `dist` have a new name. Import `blaze-slider` instead of `dist/blaze-slider.esm.js`. The CommonJS files are `blaze-slider.prod.cjs` and `blaze-slider.dev.cjs`. The files for a script tag, `blaze-slider.min.js` and `blaze-slider.dev.js`, have the same name.
  - It needs Chrome 90, Safari 15 or Firefox 86, or newer.
