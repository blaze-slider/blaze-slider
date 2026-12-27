export interface DocsPage {
  /** The path after `/docs`, also the name of the file in `content/docs`. */
  slug: string;
  title: string;
  description: string;
}

/** Every page of the docs, in order. */
export const groups: { label: string; pages: DocsPage[] }[] = [
  {
    label: 'Basics',
    pages: [
      {
        slug: '',
        title: 'Get started',
        description: 'Install Blaze Slider and make your first slider',
      },
      {
        slug: 'installation',
        title: 'Installation',
        description: 'Add Blaze Slider to your project via NPM or CDN',
      },
      {
        slug: 'react',
        title: 'React',
        description: 'React components for Blaze Slider, and how to use them',
      },
      {
        slug: 'framework',
        title: 'Other frameworks',
        description: 'Use Blaze Slider with Vue, Svelte, and other frameworks',
      },
    ],
  },
  {
    label: 'Tutorial',
    pages: [
      {
        slug: 'tutorial/setup',
        title: 'Setup',
        description: 'Required HTML markup for Blaze Slider',
      },
      {
        slug: 'tutorial/initialize',
        title: 'Initialize',
        description: 'How to initialize Blaze Slider on your elements',
      },
      {
        slug: 'tutorial/config',
        title: 'Configuration',
        description: 'How to configure Blaze Slider',
      },
      {
        slug: 'tutorial/layout-shift',
        title: 'Layout shifts',
        description: 'Achieve zero CLS with CSS variables',
      },
    ],
  },
  {
    label: 'API',
    pages: [
      {
        slug: 'api/blaze-slider',
        title: 'BlazeSlider',
        description: 'Constructor for initializing the slider',
      },
      {
        slug: 'api/config',
        title: 'BlazeConfig',
        description: 'Configuration object for responsive slider behavior',
      },
      {
        slug: 'api/methods',
        title: 'Methods',
        description: 'Instance methods for controlling the slider',
      },
    ],
  },
  {
    label: 'Options',
    pages: [
      {
        slug: 'api/slides-to-show',
        title: 'slidesToShow',
        description: 'Number of slides visible at once',
      },
      {
        slug: 'api/slides-to-scroll',
        title: 'slidesToScroll',
        description: 'Number of slides to scroll per navigation',
      },
      {
        slug: 'api/slide-gap',
        title: 'slideGap',
        description: 'Gap between slides',
      },
      {
        slug: 'api/loop',
        title: 'loop',
        description: 'Enable infinite looping',
      },
      {
        slug: 'api/draggable',
        title: 'draggable',
        description: 'Enable drag/swipe navigation',
      },
      {
        slug: 'api/enable-autoplay',
        title: 'enableAutoplay',
        description: 'Enable automatic slide advancement',
      },
      {
        slug: 'api/autoplay-interval',
        title: 'autoplayInterval',
        description: 'Time between automatic slides',
      },
      {
        slug: 'api/autoplay-direction',
        title: 'autoplayDirection',
        description: 'Direction of automatic slide advancement',
      },
      {
        slug: 'api/stop-autoplay-on-interaction',
        title: 'stopAutoplayOnInteraction',
        description: 'Stop autoplay when user interacts',
      },
      {
        slug: 'api/transition-duration',
        title: 'transitionDuration',
        description: 'Animation duration for slide transitions',
      },
      {
        slug: 'api/transition-timing-function',
        title: 'transitionTimingFunction',
        description: 'Easing function for slide transitions',
      },
    ],
  },
];

export const pages = groups.flatMap(({ pages }) => pages);

export const pageUrl = ({ slug }: DocsPage) =>
  slug ? `/docs/${slug}` : '/docs';

export const pageFile = ({ slug }: DocsPage) => `${slug || 'index'}.mdx`;

export const findPage = (segments: string[] = []) =>
  pages.find(({ slug }) => slug === segments.join('/'));
