import { readFileSync } from 'node:fs'
import replace from '@rollup/plugin-replace'
import terser from '@rollup/plugin-terser'

const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const banner = `/* blaze-slider v${version} by Manan Tank */`

/**
 * tsc has already turned src into ES modules in dist. These are bundles of those:
 * - iife can be used in a browser with a script tag
 * - cjs is for tools that can't handle ES modules
 */
const bundle = (env, iife, cjs, plugins = []) => ({
  input: 'dist/index.js',
  output: [
    { file: iife, name: 'BlazeSlider', format: 'iife', banner },
    { file: cjs, format: 'cjs', exports: 'default', banner },
  ],
  plugins: [
    replace({
      preventAssignment: true,
      'process.env.NODE_ENV': JSON.stringify(env),
    }),
    ...plugins,
  ],
})

export default [
  bundle(
    'development',
    'dist/blaze-slider.dev.js',
    'dist/blaze-slider.dev.cjs'
  ),
  bundle(
    'production',
    'dist/blaze-slider.min.js',
    'dist/blaze-slider.prod.cjs',
    [terser()]
  ),
]
