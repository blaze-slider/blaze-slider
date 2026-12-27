// Prints what a server renders. Solid is a different package there, so this has
// to run in a process of its own, and not in the one with a browser.
import { createComponent } from 'solid-js'
import { isServer, renderToString } from '@solidjs/web'
import { Case, cases, configs, Example, responsive } from './solid-example.ts'

if (!isServer) throw new Error('This is the Solid for browsers.')

const example = (config: typeof responsive, slides: string) =>
  renderToString(() =>
    createComponent(Example, { config, slides: [...slides] })
  )

console.log(
  JSON.stringify({
    responsive: example(responsive, 'abcdef'),
    noLoop: example({ all: { loop: false } }, 'abc'),
    configs: ['', 'a', 'ab', 'abcd', 'abcdefg'].flatMap((slides) =>
      configs.map((config) => ({
        slides,
        config,
        html: example(config, slides),
      }))
    ),
    cases: Object.keys(cases).map((name) => [
      name,
      renderToString(() => createComponent(Case, { name })),
    ]),
  })
)
