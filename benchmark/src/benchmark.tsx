'use client'

import { useEffect, useState } from 'react'
import { libraries } from './libraries'

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** Does the layout that's still to do, so it's part of what is measured. */
const layout = () => document.body.getBoundingClientRect()

/** Starts every slider on the page, one by one, and measures each. */
async function run() {
  const starts = await Promise.all(
    Object.entries(libraries).map(
      async ([name, load]) => [name, await load()] as const
    )
  )
  // The page is done with everything else.
  await sleep(500)

  const results: Record<string, number> = {}
  for (const [name, start] of starts) {
    const slider = document.querySelector<HTMLElement>(
      `[data-library="${name}"]`
    )!
    await sleep(50)
    layout()
    const from = performance.now()
    start(slider)
    layout()
    const to = performance.now()
    results[name] = to - from
    // Also shows it in the Performance panel.
    performance.measure(name, { start: from, end: to })
  }
  return results
}

let running: ReturnType<typeof run> | undefined

export function Benchmark() {
  const [results, setResults] = useState<Record<string, number>>()
  useEffect(() => {
    // Once for each page load, also when this file changes in development.
    running ??= run()
    running.then(setResults)
  }, [])

  const rows = Object.entries(results ?? {}).sort(([, a], [, b]) => a - b)
  const longest = rows.at(-1)?.[1] ?? 0
  return (
    <div id="results">
      {results ? (
        <table>
          <tbody>
            {rows.map(([name, ms]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>
                  <div>
                    <div
                      className="bar"
                      // Leaves room for the time after the longest bar.
                      style={{
                        width: `calc((100% - 4.5rem) * ${ms / longest})`,
                      }}
                    />
                    {ms.toFixed(1)} ms
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        'Measuring…'
      )}
    </div>
  )
}
