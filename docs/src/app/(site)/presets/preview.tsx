'use client';

import { ExampleSlider } from '@/components/slider';
import { config as fan } from './recipes/card-fan';
import { config as covers } from './recipes/cover-flow';
import { config as focus } from './recipes/soft-focus';
import { config as shuffle } from './recipes/shuffle';
import { config as wave } from './recipes/wave';

const presets = {
  'card-fan': fan,
  'cover-flow': covers,
  'soft-focus': focus,
  wave,
  shuffle,
};

export type Preset = keyof typeof presets;

const prints = ['sunrise', 'orbit', 'bloom', 'tide', 'rays', 'ribbon'];

export function Preview({ id, start }: { id: Preset; start: number }) {
  return (
    <div
      role="group"
      aria-labelledby={id}
      className={
        id === 'card-fan' || id === 'wave'
          ? '[--demo-height:clamp(90px,25vw,160px)]'
          : '[--demo-height:clamp(120px,38vw,160px)]'
      }
    >
      <ExampleSlider withNavigation config={presets[id]}>
        {prints.map((_, index) => {
          const print = prints[(start + index) % prints.length];
          return (
            <div
              key={print}
              role="img"
              aria-label={print}
              style={{
                background: `center / cover url(/presets/${print}.svg)`,
              }}
            />
          );
        })}
      </ExampleSlider>
    </div>
  );
}
