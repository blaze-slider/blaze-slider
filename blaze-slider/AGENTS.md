# blaze-slider

The library that is published to npm.

## Code Review Rules

### Slides and layout

- Flag code that clones slides, or moves them in the document to loop. That breaks frameworks, reloads iframes and restarts videos.
  Safe path: move them with the CSS `order` property, like `wrapNext` and `wrapPrev` do.
- Flag changes that make the server HTML of the React, Vue, Svelte or Solid components look different from the slider that starts. Zero layout shift is a promise to users.
  Exception: without a framework, the page has to set `--slides-to-show` and `--slide-gap` itself.

### Cleanup

- Flag listeners, timers, animation frames and observers that can still change the slider after `stop()` or `destroy()`, or that `refresh()` starts again without stopping the old ones.
  Safe path: use the signal of `slider.listeners` for what starts over on refresh, and of `slider.lifetime` for what doesn't. Read `slider.listeners.signal` before the callback, because `refresh()` replaces it. Clearing the timer or disconnecting the observer is fine too.

### Public API

- Flag changes that break documented use without a `major` changeset in `.changeset`: options and their defaults, methods, component props, CSS class names and variables, and `exports` in `package.json`.
  Exception: fields of the slider that are not in the docs, like `offset` and `shown`, are internal.
