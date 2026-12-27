// Loads the page in Chrome many times, and saves the median of every library.
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { cpus } from 'node:os'
import { chromium } from 'playwright-core'

const RUNS = 20
/** Makes the CPU this many times slower, to get close to a phone. */
const SLOWDOWN = 6
const URL = 'http://localhost:3031'

/** The pages, by how many slides each slider has. */
const pages = { 10: '/', 100: '/100' }

const packages = {
  Blaze: 'blaze-slider',
  Embla: 'embla-carousel',
  Flickity: 'flickity',
  Glide: '@glidejs/glide',
  Keen: 'keen-slider',
  Slick: 'slick-carousel',
  Swiper: 'swiper',
}

function version(name) {
  const file = new globalThis.URL(
    `node_modules/${name}/package.json`,
    import.meta.url
  )
  return JSON.parse(readFileSync(file, 'utf8')).version
}

function median(numbers) {
  const sorted = numbers.toSorted((a, b) => a - b)
  const middle = sorted.length / 2
  return (sorted[Math.floor(middle)] + sorted[Math.ceil(middle) - 1]) / 2
}

async function ready() {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) break
    if (
      await fetch(URL).then(
        (res) => res.ok,
        () => false
      )
    )
      return
    await new Promise((done) => setTimeout(done, 100))
  }
  throw new Error(`Nothing at ${URL}. Is something else using the port?`)
}

/** One page load, in a new session, so nothing is cached. */
async function load(browser, path) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  })
  const page = await context.newPage()
  const failed = new Promise((_, reject) => page.on('pageerror', reject))
  const devtools = await context.newCDPSession(page)
  await devtools.send('Emulation.setCPUThrottlingRate', { rate: SLOWDOWN })
  await Promise.race([
    page.goto(URL + path).then(() => page.waitForSelector('#results table')),
    failed,
  ])
  const times = await page.evaluate((names) => {
    const measures = performance.getEntriesByType('measure')
    return names.map((name) => [
      name,
      measures.find((measure) => measure.name === name).duration,
    ])
  }, Object.keys(packages))
  await context.close()
  return times
}

/** Loads a page many times. The fastest library is first. */
async function measure(browser, path) {
  const times = Object.fromEntries(
    Object.keys(packages).map((name) => [name, []])
  )
  for (let run = 0; run < RUNS; run++) {
    for (const [name, ms] of await load(browser, path)) times[name].push(ms)
  }
  return Object.entries(times)
    .map(([library, all]) => ({
      library,
      version: version(packages[library]),
      ms: Number(median(all).toFixed(1)),
      range: [Math.min(...all), Math.max(...all)].map((ms) =>
        Number(ms.toFixed(1))
      ),
    }))
    .sort((a, b) => a.ms - b.ms)
}

const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-p', '3031'],
  { cwd: import.meta.dirname, stdio: ['ignore', 'ignore', 'inherit'] }
)
let browser

try {
  await ready()
  browser = await chromium.launch({ channel: 'chrome' })
  const results = {}
  for (const [slides, path] of Object.entries(pages)) {
    results[slides] = await measure(browser, path)
    const blaze = results[slides].find(({ library }) => library === 'Blaze').ms
    console.log(`\n${slides} slides`)
    console.table(
      results[slides].map(({ range, ...result }) => ({
        ...result,
        'compared to Blaze': `${(result.ms / blaze).toFixed(1)}x`,
        range: range.map((ms) => ms.toFixed(1)).join(' to '),
      }))
    )
  }
  writeFileSync(
    new globalThis.URL('results.json', import.meta.url),
    JSON.stringify(
      {
        cpu: cpus()[0].model,
        slowdown: SLOWDOWN,
        chrome: browser.version(),
        runs: RUNS,
        results,
      },
      null,
      2
    ) + '\n'
  )
} finally {
  await browser?.close()
  server.kill()
}
