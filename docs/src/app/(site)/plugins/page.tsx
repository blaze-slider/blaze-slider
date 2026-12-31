import { CodeBlock } from '@/components/code-block';
import { DocsArticle, docsMetadata } from '@/components/docs-article';
import { Link } from '@/components/link';
import { PluginDemo } from '@/components/plugin-demo';

export const generateMetadata = docsMetadata('plugins');

export default function PluginsPage() {
  return (
    <DocsArticle slug="plugins">
      <p>
        Drag the slides to preview the effects. Use the arrows to try the
        transition duration. Adjusting an effect turns it on. Switch it off and
        back on to compare without losing your settings. Try the{' '}
        <Link href="/presets">presets</Link> for more examples.
      </p>
      <PluginDemo />

      <h2 id="using-plugins">Using plugins</h2>
      <p>
        Import the effects you want from <code>blaze-slider/plugins</code>. Pass
        the same config to the JavaScript constructor or to the{' '}
        <code>config</code> prop in React, Vue, Svelte or Solid.
      </p>
      <CodeBlock lang="js">{`
import { stack, scale, tilt } from 'blaze-slider/plugins';

const config = {
  all: {
    slidesToShow: 3,
    plugins: [stack(), scale(), tilt()],
  },
  '(prefers-reduced-motion: reduce)': {
    plugins: [],
  },
};
`}</CodeBlock>
      <p>
        A matching media query with <code>plugins</code> replaces the list.
        Define plugins outside your component or memoize them so a render keeps
        the same functions. In Next.js, create them in a client module with{' '}
        <code>'use client'</code>.
      </p>
      <p>
        Put <code>stack()</code> first to move neighboring slides before
        applying their other effects. Try it with three slides in view.
      </p>
      <ul>
        <li>
          <code>overlap</code> reduces the distance between each pair of visible
          slides by a percentage of one slide’s width. The default is 50.
          Negative values spread the slides apart.
        </li>
        <li>
          <code>offset</code> shifts neighbors down in pixels. Use a negative
          value to lift them. The default is 0.
        </li>
        <li>
          <code>front</code> puts the <code>'center'</code> slide on top by
          default. With an odd number of visible slides, the center pair ease
          apart and shrink as they trade places. During a fast swipe, the stack
          opens into a row and folds back as the slider slows. Choose{' '}
          <code>'left'</code> or <code>'right'</code> to layer slides from one
          side.
        </li>
      </ul>
      <p>Combine it with any of these effects.</p>
      <ul>
        <li>
          <code>scale({'{ min: 0.82 }'})</code> shrinks neighboring slides.
        </li>
        <li>
          <code>fade({'{ min: 0.35 }'})</code> lowers their opacity.
        </li>
        <li>
          <code>tilt({'{ degrees: 36 }'})</code> turns them toward the center.
        </li>
        <li>
          <code>blur({'{ px: 4 }'})</code> softens their edges.
        </li>
      </ul>
      <p>
        These are the defaults. The effects reach full strength one slide away
        from the center. Try an odd number of visible slides to keep one
        centered.
      </p>

      <h2 id="custom-effects">Write an effect</h2>
      <p>
        The framework components include the initial effect styles in the server
        HTML, so the slides appear in place before JavaScript loads.{' '}
        <code>effect</code> passes the position, the slide element, the number
        of visible slides and a swipe value. The swipe value eases from 0 on a
        slow drag to 1 on a fast swipe. When generating the initial styles, the
        element is undefined and the swipe value is 0. Use the position for the
        initial appearance so both renders match.
      </p>
      <p>
        The centered slide is at 0. Its neighbors are at −1 and 1. Halfway
        through a drag, two slides might be at −0.5 and 0.5. Try the Fan toggle
        above to see this example.
      </p>
      <CodeBlock lang="js">{`
import { effect } from 'blaze-slider/plugins';

const fan = effect((position) => {
  const p = Math.max(-1, Math.min(1, position));
  return {
    transform: 'rotate(' + p * 12 + 'deg)',
    opacity: 1 - Math.abs(p) * 0.3,
  };
});

const config = {
  all: { slidesToShow: 3, plugins: [fan] },
};
`}</CodeBlock>
      <p>
        Return any combination of <code>transform</code>, <code>filter</code>,{' '}
        <code>opacity</code> and <code>zIndex</code>. Transforms and filters are
        joined in list order. Opacities multiply. The slider restores the
        original inline styles when it removes the effects.
      </p>

      <h2 id="z-index">Control the z-index</h2>
      <p>
        When slides overlap, the slide with the higher CSS <code>z-index</code>{' '}
        appears in front. <code>stack()</code> updates it as you drag. Use the{' '}
        <strong>On top</strong> control above to see how setting{' '}
        <code>front</code> to <code>'left'</code>, <code>'center'</code> or{' '}
        <code>'right'</code> changes the stacking order.
      </p>
      <p>
        For custom layering, return an integer <code>zIndex</code> from your
        effect. This example enlarges the slides so their edges overlap and puts
        the slide closest to the center on top. Multiplying by 100 before
        rounding preserves small differences in distance as you drag.
      </p>
      <CodeBlock lang="js">{`
import { effect } from 'blaze-slider/plugins';

const layers = effect((position) => ({
  transform: 'scale(1.1)',
  zIndex: -Math.round(Math.abs(position) * 100),
}));

const config = {
  all: { slidesToShow: 3, slideGap: '0px', plugins: [layers] },
};
`}</CodeBlock>
      <p>
        If several effects return <code>zIndex</code>, the last one wins. See
        the <Link href="/presets#shuffle">Shuffle preset</Link> for an example
        that moves the cards apart before they switch layers.
      </p>

      <h2 id="custom-plugins">Write a plugin</h2>
      <p>
        A plugin receives the slider and an <code>AbortSignal</code> after the
        slides are in place. This one keeps a page number on the slider element.
      </p>
      <CodeBlock lang="ts">{`
import type { BlazePlugin } from 'blaze-slider';

const pageNumber: BlazePlugin = (slider) => {
  const show = (index: number) => {
    slider.el.dataset.page = String(index + 1);
  };

  show(slider.stateIndex);
  const unsubscribe = slider.onSlide(show);

  return () => {
    unsubscribe();
    delete slider.el.dataset.page;
  };
};
`}</CodeBlock>
      <p>
        Pass <code>plugins: [pageNumber]</code> to use it. Plugins start in
        order on the client. Pass the signal to event listeners and return a
        cleanup function for other work. Refreshing, updating, stopping or
        destroying the slider aborts the signal and runs cleanups in reverse
        order. Refreshing and updating then start the new list.
      </p>
    </DocsArticle>
  );
}
