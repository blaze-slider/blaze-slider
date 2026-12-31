import type { BlazeConfig, BlazePlugin } from 'blaze-slider';
import * as effects from 'blaze-slider/plugins';

// Keep the arguments used to build each plugin for the copyable example.
export const examples = new Map<
  BlazePlugin,
  { name: string; options?: object }
>();

function example<T extends object>(
  name: string,
  create: (options?: T) => BlazePlugin
) {
  return (options?: T) => {
    const plugin = create(options);
    examples.set(plugin, { name, options });
    return plugin;
  };
}

const stack = example('stack', effects.stack);
const scale = example('scale', effects.scale);
const tilt = example('tilt', effects.tilt);
const fade = example('fade', effects.fade);
const blur = example('blur', effects.blur);

const fan = effects.effect((position) => {
  const p = Math.max(-1, Math.min(1, position));
  return {
    transform: `rotate(${18 * p}deg)`,
    opacity: 1 - 0.3 * Math.abs(p),
  };
});
examples.set(fan, { name: 'effect' });

interface TestCase {
  slug: string;
  title: string;
  description: string;
  config: BlazeConfig;
}

const layout = { slidesToShow: 3, slideGap: '12px' };

export const cases: TestCase[] = [
  {
    slug: 'plain',
    title: 'Plain slides',
    description: 'Three equal slides with a 12px gap and no effects.',
    config: { all: layout },
  },
  {
    slug: 'default',
    title: 'Playground defaults',
    description: 'The Plugins page with stacking, scale and tilt enabled.',
    config: { all: { ...layout, plugins: [stack(), scale(), tilt()] } },
  },
  {
    slug: 'stack',
    title: 'Overlap and offset',
    description:
      'Neighbors move 68% inward and 32px down. The center stays in front.',
    config: {
      all: { ...layout, plugins: [stack({ overlap: 68, offset: 32 })] },
    },
  },
  {
    slug: 'scale',
    title: 'Scale',
    description: 'The two outer slides shrink to 55% of their original size.',
    config: { all: { ...layout, plugins: [scale({ min: 0.55 })] } },
  },
  {
    slug: 'tilt',
    title: 'Tilt',
    description: 'The outer slides turn 58° toward the center.',
    config: { all: { ...layout, plugins: [tilt({ degrees: 58 })] } },
  },
  {
    slug: 'fade',
    title: 'Fade',
    description: 'The outer slides have 15% opacity.',
    config: { all: { ...layout, plugins: [fade({ min: 0.15 })] } },
  },
  {
    slug: 'blur',
    title: 'Blur',
    description:
      'The middle pattern stays sharp beside two slides with 8px of blur.',
    config: { all: { ...layout, plugins: [blur({ px: 8 })] } },
  },
  {
    slug: 'fan',
    title: 'Custom fan',
    description:
      'A custom effect rotates each neighbor by 18° and lowers its opacity.',
    config: { all: { ...layout, plugins: [fan] } },
  },
  {
    slug: 'combined',
    title: 'Combined effects',
    description:
      'All five built-in effects together, with the left slide on top.',
    config: {
      all: {
        ...layout,
        plugins: [
          stack({ overlap: 62, offset: -24, front: 'left' }),
          scale({ min: 0.9 }),
          tilt({ degrees: 24 }),
          fade({ min: 0.75 }),
          blur({ px: 2 }),
        ],
      },
    },
  },
  {
    slug: 'responsive',
    title: 'Responsive layout',
    description:
      'Reload below 600px for two tilted slides or at 600px and up for three stacked slides.',
    config: {
      all: { ...layout, plugins: [stack({ overlap: 55 }), scale()] },
      '(max-width: 599.98px)': {
        slidesToShow: 2,
        slideGap: '8px',
        plugins: [tilt({ degrees: 60 })],
      },
    },
  },
];
