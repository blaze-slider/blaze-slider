export interface DocsPage {
  /** The path of the page, also the folder of its `page.tsx`. */
  slug: string;
  title: string;
  description: string;
  /** Whether to list its sections beside it. */
  contents?: boolean;
}

/** Every page of the docs, in order. */
export const groups: { label: string; pages: DocsPage[] }[] = [
  {
    label: 'Basics',
    pages: [
      {
        slug: 'get-started',
        title: 'Get started',
        description: 'Install Blaze Slider and make your first slider',
      },
      {
        slug: 'configuration',
        title: 'Configuration',
        description:
          'Set options for each media query, and see every option with examples',
        contents: true,
      },
      {
        slug: 'methods',
        title: 'Methods',
        description: 'Control the slider programmatically, in every framework',
        contents: true,
      },
    ],
  },
  {
    label: 'Frameworks',
    pages: [
      {
        slug: 'react',
        title: 'React',
        description: 'The React components, their props, and server rendering',
        contents: true,
      },
      {
        slug: 'vue',
        title: 'Vue',
        description: 'The Vue components, their props, and server rendering',
        contents: true,
      },
      {
        slug: 'svelte',
        title: 'Svelte',
        description: 'The Svelte components, their props, and server rendering',
        contents: true,
      },
      {
        slug: 'solid',
        title: 'Solid',
        description: 'The Solid components, their props, and server rendering',
        contents: true,
      },
      {
        slug: 'javascript',
        title: 'JavaScript',
        description:
          'Use Blaze Slider without a framework, from npm or with a script tag',
        contents: true,
      },
    ],
  },
];

export const pages = groups.flatMap(({ pages }) => pages);

export const pageUrl = ({ slug }: DocsPage) => `/${slug}`;

export const findPage = (slug: string) =>
  pages.find((page) => page.slug === slug);
