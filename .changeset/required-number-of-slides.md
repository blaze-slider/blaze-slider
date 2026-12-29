---
'blaze-slider': minor
---

`BlazePagination` now needs the number of slides, like `<BlazePagination slides={photos.length} />`. Its buttons are then always in the HTML from the server, also when it comes before `BlazeTrack`, and when the slides are in one component or use `await`.

This can give a type error in TypeScript, and a warning in Vue. To fix it, pass `slides`. Without it, the slider still works like before.
