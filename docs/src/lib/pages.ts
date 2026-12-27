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
  // Each has a page of its own, for when it gets its own components.
  {
    label: 'Frameworks',
    pages: [
      {
        slug: 'react',
        title: 'React',
        description: 'The React components, their props, and server rendering',
      },
      {
        slug: 'javascript',
        title: 'JavaScript',
        description: 'Use Blaze Slider without a framework, from npm or a CDN',
      },
      {
        slug: 'vue',
        title: 'Vue',
        description: 'The Vue components, their props, and server rendering',
      },
      {
        slug: 'svelte',
        title: 'Svelte',
        description: 'Use Blaze Slider with Svelte',
      },
      {
        slug: 'solid',
        title: 'Solid',
        description: 'The Solid components, their props, and server rendering',
      },
    ],
  },
  {
    label: 'API',
    pages: [
      {
        slug: 'api/config',
        title: 'BlazeConfig',
        description: 'Configuration object for responsive slider behavior',
      },
      {
        slug: 'api/methods',
        title: 'Methods',
        description: 'Control the slider from your own code',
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
