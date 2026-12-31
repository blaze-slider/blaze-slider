import { effect } from 'blaze-slider/plugins';

const wave = effect((position) => {
  const phase = (position * Math.PI) / 2;
  const y = 21 * Math.sin(phase);
  const angle = 12 * Math.cos(phase);

  return { transform: `translateY(${y}%) rotate(${angle}deg)` };
});

export const config = {
  all: {
    slidesToShow: 5,
    slideGap: '14px',
    transitionDuration: 550,
    plugins: [wave],
  },
  '(prefers-reduced-motion: reduce)': { transitionDuration: 0 },
};
