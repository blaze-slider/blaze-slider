import { blur, fade, scale } from 'blaze-slider/plugins';

export const config = {
  all: {
    slidesToShow: 3,
    slideGap: '0px',
    transitionDuration: 500,
    plugins: [scale({ min: 0.76 }), fade({ min: 0.55 }), blur({ px: 5 })],
  },
  '(prefers-reduced-motion: reduce)': { transitionDuration: 0 },
};
