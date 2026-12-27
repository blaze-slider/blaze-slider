import { ExampleSlider } from './slider';

const config = { all: { slidesToShow: 3, slideGap: '12px' } };

/** A slider to play with. */
export function Hero() {
  return (
    <ExampleSlider config={config} showNav showPagination>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i}>{i + 1}</div>
      ))}
    </ExampleSlider>
  );
}
