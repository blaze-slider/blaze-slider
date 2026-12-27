// For sliders without a framework. The components don't need the file.
import { writeFile } from 'node:fs/promises'
import { baseCss } from '../dist/css.js'

// only in the markup without a framework
const container = ':where(.blaze-container){position:relative}'

await writeFile('dist/blaze.css', `${baseCss}${container}\n`)
