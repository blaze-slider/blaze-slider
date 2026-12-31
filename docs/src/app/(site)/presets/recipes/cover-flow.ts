import { scale, stack, tilt } from 'blaze-slider/plugins';

export const config = {
  all: {
    slidesToShow: 5,
    slideGap: '8px',
    transitionDuration: 420,
    plugins: [
      stack({ overlap: 34 }),
      scale({ min: 0.86 }),
      tilt({ degrees: 48 }),
    ],
  },
  '(max-width: 540px)': { slidesToShow: 3 },
  '(prefers-reduced-motion: reduce)': { transitionDuration: 0 },
};
