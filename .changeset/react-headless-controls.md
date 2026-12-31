---
'blaze-slider': minor
---

Build your own controls in React, Vue, Svelte, Solid and vanilla JavaScript. Blaze no longer renders pagination buttons or attaches click handlers to `.blaze-prev`, `.blaze-next` or `.blaze-pagination`.

In framework components, move the required slide count to `BlazeSlider` and replace `BlazePagination`, `BlazePrev` and `BlazeNext` with your own buttons. Read `useBlazeSlider()` in a descendant. It returns a snapshot in React, a ref in Vue, a readable store in Svelte and an accessor in Solid.

In vanilla JavaScript, use `slider.getSnapshot()` for a single read or `slider.subscribe(listener)` to receive the current state and subsequent changes. Call the returned function to unsubscribe.

Use `activePage`, `pageCount` and `goTo(page)` for pagination, and `canPrev`, `canNext`, `prev()` and `next()` for navigation. The state also includes `slides`, `activeConfig` and `stopAutoplay()`.
