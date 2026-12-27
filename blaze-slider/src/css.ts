/**
 * What every slider needs. The components have it in their HTML, and the build
 * makes `blaze.css` from it for sliders without a framework.
 *
 * It can come after the CSS of the page, so `:where()` lets that win. Not for
 * the slides: they can be any element, and something like `img { width: 100% }`
 * shouldn't change their size.
 */
export const baseCss = [
  // the default options. it only works from left to right
  ':where(.blaze-slider){--slides-to-show:1;--slide-gap:20px;direction:ltr}',
  ':where(.blaze-track-container){overflow:hidden}',
  ':where(.blaze-track){display:flex;gap:var(--slide-gap);box-sizing:border-box;touch-action:pan-y;will-change:transform;',
  '--slide-width:calc((100% - (var(--slides-to-show) - 1)*var(--slide-gap))/var(--slides-to-show))}',
  '.blaze-track>*{box-sizing:border-box;flex-shrink:0;width:var(--slide-width)}',
].join('')
