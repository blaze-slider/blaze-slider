import { effect } from 'blaze-slider/plugins';

const shuffle = effect((position) => {
  const p = Math.max(-1, Math.min(1, position));
  const depth = Math.abs(position);
  // Pull each card clear of the deck before it changes layers.
  const x = -88 * p + 52 * Math.sin(Math.PI * p);
  return {
    transform: `translateX(${x}%) rotate(${p * 9}deg)`,
    zIndex: -Math.round(depth * 100),
    opacity: Math.max(0, Math.min(1, 2 - depth)),
  };
});

export const config = {
  all: {
    slidesToShow: 3,
    slideGap: '0px',
    transitionDuration: 580,
    plugins: [shuffle],
  },
  '(prefers-reduced-motion: reduce)': { transitionDuration: 0 },
};
