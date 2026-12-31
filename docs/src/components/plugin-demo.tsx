'use client';

import { cloneElement, useMemo, useState } from 'react';
import { blur, effect, fade, scale, stack, tilt } from 'blaze-slider/plugins';
import { Code } from './code';
import { patterns } from './slide-patterns';
import { ExampleSlider } from './slider';

const defaults = {
  slideCount: patterns.length,
  slidesToShow: 3,
  transitionDuration: 300,
  overlap: 50,
  offset: 0,
  front: 'center' as 'left' | 'center' | 'right',
  scale: 82,
  fade: 35,
  tilt: 36,
  blur: 4,
  fan: 12,
  fanFade: 30,
};
const initial = {
  overlap: true,
  scale: true,
  fade: false,
  tilt: true,
  blur: false,
  fan: false,
};

const controls = [
  {
    key: 'slideCount',
    label: 'Total slides',
    parameter: 'Total slides',
    min: 1,
    max: 100,
    unit: '',
  },
  {
    key: 'slidesToShow',
    label: 'Slides to show',
    parameter: 'Slides to show',
    min: 1,
    max: 5,
    unit: '',
  },
  {
    key: 'transitionDuration',
    label: 'Duration',
    parameter: 'Transition duration',
    min: 0,
    max: 2000,
    step: 50,
    unit: 'ms',
  },
  {
    key: 'overlap',
    label: 'Overlap',
    parameter: 'Horizontal shift toward the center',
    min: -25,
    max: 100,
    unit: '%',
  },
  {
    key: 'offset',
    label: 'Y offset',
    parameter: 'Vertical offset of neighboring slides',
    min: -40,
    max: 40,
    unit: 'px',
  },
  {
    key: 'scale',
    label: 'Scale',
    parameter: 'Minimum scale',
    min: 10,
    max: 100,
    unit: '%',
  },
  {
    key: 'fade',
    label: 'Fade',
    parameter: 'Minimum opacity',
    min: 0,
    max: 100,
    unit: '%',
  },
  {
    key: 'tilt',
    label: 'Tilt',
    parameter: 'Tilt angle',
    min: -80,
    max: 80,
    unit: '°',
  },
  {
    key: 'blur',
    label: 'Blur',
    parameter: 'Blur radius',
    min: 0,
    max: 16,
    step: 0.5,
    unit: 'px',
  },
  {
    key: 'fan',
    label: 'Fan',
    parameter: 'Fan angle',
    min: -45,
    max: 45,
    unit: '°',
  },
  {
    key: 'fanFade',
    label: 'Fan fade',
    parameter: 'Fan opacity reduction',
    min: 0,
    max: 100,
    unit: '%',
  },
] as const;

function configure(values: typeof defaults, enabled: typeof initial) {
  const size = values.scale / 100;
  const opacity = values.fade / 100;
  const amount = values.fanFade / 100;
  const plugins = [];
  const imports = [];
  const calls = [];
  if (enabled.overlap) {
    const { overlap, offset, front } = values;
    plugins.push(stack({ overlap, offset, front }));
    imports.push('stack');
    calls.push(
      `stack({ overlap: ${overlap}, offset: ${offset}, front: '${front}' })`
    );
  }
  if (enabled.scale) {
    plugins.push(scale({ min: size }));
    imports.push('scale');
    calls.push(`scale({ min: ${size} })`);
  }
  if (enabled.fade) {
    plugins.push(fade({ min: opacity }));
    imports.push('fade');
    calls.push(`fade({ min: ${opacity} })`);
  }
  if (enabled.tilt) {
    plugins.push(tilt({ degrees: values.tilt }));
    imports.push('tilt');
    calls.push(`tilt({ degrees: ${values.tilt} })`);
  }
  if (enabled.blur) {
    plugins.push(blur({ px: values.blur }));
    imports.push('blur');
    calls.push(`blur({ px: ${values.blur} })`);
  }
  if (enabled.fan) {
    plugins.push(
      effect((position) => {
        const p = Math.max(-1, Math.min(1, position));
        return {
          transform: 'rotate(' + p * values.fan + 'deg)',
          opacity: 1 - Math.abs(p) * amount,
        };
      })
    );
    imports.push('effect');
    calls.push(`effect((position) => {
    const p = Math.max(-1, Math.min(1, position));
    return {
      transform: 'rotate(' + p * ${values.fan} + 'deg)',
      opacity: 1 - Math.abs(p) * ${amount},
    };
  })`);
  }
  const pluginCode = calls.length
    ? `import { ${imports.join(', ')} } from 'blaze-slider/plugins';

const plugins = [
  ${calls.join(',\n  ')},
];`
    : 'const plugins = [];';
  const { slideCount, transitionDuration } = values;
  const slidesToShow = Math.min(slideCount, values.slidesToShow);
  const slideGap = '12px';
  const config = {
    all: { slidesToShow, slideGap, transitionDuration, plugins },
  };
  const code = `${pluginCode}

const config = {
  all: {
    slidesToShow: ${slidesToShow},
    slideGap: '${slideGap}',
    transitionDuration: ${transitionDuration},
    plugins,
  },
};`;
  return { config, code };
}

export function PluginDemo() {
  const [values, setValues] = useState(defaults);
  const [enabled, setEnabled] = useState(initial);
  const { config, code } = configure(values, enabled);
  const { slideCount } = values;
  const slides = useMemo(
    () =>
      Array.from({ length: slideCount }, (_, i) =>
        cloneElement(patterns[i % patterns.length], {
          key: i,
          'aria-label': `Pattern ${i + 1} of ${slideCount}`,
        })
      ),
    [slideCount]
  );

  return (
    <div className="my-8 [--demo-padding:40px]">
      <ExampleSlider
        withPagination={false}
        withNavigation={slideCount > config.all.slidesToShow}
        config={config}
      >
        {slides}
      </ExampleSlider>
      <fieldset className="mt-3 min-w-0 text-sm">
        <legend className="sr-only">Slider settings and effects</legend>
        {controls.map((control) => {
          const { key, label, parameter, min, unit } = control;
          const max =
            key === 'slidesToShow'
              ? Math.min(control.max, slideCount)
              : control.max;
          const name =
            key === 'fanFade' ? 'fan' : key === 'offset' ? 'overlap' : key;
          const setting =
            name === 'slideCount' ||
            name === 'slidesToShow' ||
            name === 'transitionDuration';
          const active = setting || enabled[name];
          const value = Math.min(values[key], max);
          const text = value + unit;
          return (
            <div
              key={key}
              className="grid grid-cols-[7rem_minmax(0,1fr)_3.25rem] items-center gap-2 sm:grid-cols-[7rem_minmax(0,1fr)_4rem] sm:gap-4"
            >
              {setting ? (
                <span className="text-foreground font-medium">{label}</span>
              ) : key !== name ? (
                <span className="text-muted-foreground pl-6">{label}</span>
              ) : (
                <label className="text-foreground flex min-h-11 cursor-pointer items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => setEnabled({ ...enabled, [name]: !active })}
                    className="accent-foreground size-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                  />
                  {label}
                </label>
              )}
              <label className="flex min-h-11 items-center">
                <span className="sr-only">{parameter}</span>
                <input
                  type="range"
                  min={min}
                  max={max}
                  disabled={min === max}
                  step={'step' in control ? control.step : 1}
                  value={value}
                  title={parameter}
                  aria-valuetext={text}
                  onChange={(event) => {
                    if (!setting && !active)
                      setEnabled({ ...enabled, [name]: true });
                    setValues({
                      ...values,
                      [key]: event.currentTarget.valueAsNumber,
                    });
                  }}
                  className={`h-10 w-full min-w-0 cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? 'accent-foreground' : 'accent-subtle-foreground'}`}
                />
              </label>
              <span
                aria-hidden="true"
                className="text-muted-foreground text-right font-mono text-[13px] tabular-nums"
              >
                {text}
              </span>
              {key === 'offset' && (
                <div className="col-span-full mb-3 flex items-center gap-2 border-b pb-4 sm:gap-4">
                  <span className="text-muted-foreground w-28 pl-6">
                    On top
                  </span>
                  <div
                    role="group"
                    aria-label="Slide on top"
                    className="bg-muted flex flex-1 rounded-lg p-1"
                  >
                    {(['left', 'center', 'right'] as const).map((front) => (
                      <button
                        key={front}
                        type="button"
                        aria-pressed={values.front === front}
                        onClick={() => {
                          if (!active)
                            setEnabled({ ...enabled, overlap: true });
                          setValues({ ...values, front });
                        }}
                        className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground min-h-8 flex-1 rounded-md text-sm capitalize focus-visible:outline-2 aria-pressed:shadow-sm"
                      >
                        {front}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </fieldset>
      <div className="mt-2 mb-1 flex items-center justify-between text-sm">
        <span className="text-foreground font-medium">Configuration</span>
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground -mr-2 min-h-10 rounded-md px-2 focus-visible:outline-2 active:scale-[0.97]"
          onClick={() => {
            setValues(defaults);
            setEnabled(initial);
          }}
        >
          Reset defaults
        </button>
      </div>
      <Code animated={false}>{code}</Code>
    </div>
  );
}
