/**
 * How each library starts, with the same options as far as it has them.
 *
 * They're imported in the browser, because some of them can't be imported on
 * the server. If you change these, change `layout-shift-fixes.css` too.
 */
const SHOW = 3
const SCROLL = 3
const GAP = 20
const DURATION = 300

type Start = (slider: HTMLElement) => void

export const libraries: Record<string, () => Promise<Start>> = {
  async Slick() {
    const { default: jQuery } = await import('jquery')
    const { default: addSlick } = await import('slick-carousel')
    addSlick(window, jQuery)
    return (slider) =>
      jQuery(slider).slick({
        arrows: false,
        speed: DURATION,
        infinite: true,
        slidesToShow: SHOW,
        slidesToScroll: SCROLL,
      })
  },

  async Swiper() {
    const { default: Swiper } = await import('swiper')
    return (slider) =>
      new Swiper(slider, {
        loop: true,
        slidesPerView: SHOW,
        slidesPerGroup: SCROLL,
        spaceBetween: GAP,
        speed: DURATION,
      })
  },

  async Blaze() {
    const { default: BlazeSlider } = await import('blaze-slider')
    return (slider) =>
      new BlazeSlider(slider, {
        all: {
          loop: true,
          slidesToShow: SHOW,
          slidesToScroll: SCROLL,
          slideGap: `${GAP}px`,
          transitionDuration: DURATION,
        },
      })
  },

  // Scrolls one slide.
  async Glide() {
    const { default: Glide } = await import('@glidejs/glide')
    return (slider) =>
      new Glide(slider, {
        type: 'carousel',
        perView: SHOW,
        gap: GAP,
        animationDuration: DURATION,
      }).mount()
  },

  // The gap is in the CSS. It has no duration.
  async Flickity() {
    const { default: Flickity } = await import('flickity')
    return (slider) =>
      new Flickity(slider, {
        wrapAround: true,
        cellAlign: 'left',
        groupCells: SCROLL,
        pageDots: false,
        prevNextButtons: false,
      })
  },

  // The width of the slides and the gap are in the CSS.
  async Embla() {
    const { default: EmblaCarousel } = await import('embla-carousel')
    return (slider) =>
      EmblaCarousel(slider, { loop: true, slidesToScroll: SCROLL })
  },

  // Scrolls one slide.
  async Keen() {
    const { default: KeenSlider } = await import('keen-slider')
    return (slider) =>
      new KeenSlider(slider, {
        loop: true,
        slides: { perView: SHOW, spacing: GAP },
      })
  },
}
