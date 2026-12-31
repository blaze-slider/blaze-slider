import { effect, stack } from 'blaze-slider/plugins';

const fan = effect((position, _, slides = 5, swipe = 0) => {
  const edge = (slides - 1) / 2;
  const p = Math.max(-edge, Math.min(edge, position));
  const bend = 1 - swipe;
  const y = (p * p - 2) * 8 * bend;
  const angle = 11 * p * bend;

  return {
    transform: `translateY(${y}%) rotate(${angle}deg)`,
    opacity: Math.max(0, Math.min(1, edge + 1 - Math.abs(position))),
  };
});

export const config = {
  all: {
    slidesToShow: 5,
    slideGap: '4px',
    transitionDuration: 460,
    plugins: [stack({ overlap: 31 }), fan],
  },
  '(prefers-reduced-motion: reduce)': { transitionDuration: 0 },
};
