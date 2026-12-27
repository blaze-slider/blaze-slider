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
        slug: 'api/options',
        title: 'Options',
        description: 'Every option, with examples',
      },
      {
        slug: 'api/methods',
        title: 'Methods',
        description: 'Control the slider from your own code',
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
