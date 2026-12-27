import type { ReactNode } from 'react';

interface Result {
  library: string;
  /** Time to initialize, in milliseconds. */
  ms: number;
}

/**
 * Libraries by how long they take to start, and how much slower they are than
 * the first one. The children say what was measured.
 */
export function Benchmark({
  results,
  children,
}: {
  results: Result[];
  children: ReactNode;
}) {
  const longest = Math.max(...results.map(({ ms }) => ms));
  return (
    <table className="w-full text-[13px] leading-5 tabular-nums">
      {/* Starts where the bars do, after the names. */}
      <caption className="caption-bottom pt-6 pl-14 text-left text-sm [&>p]:my-0 [&>p]:max-w-none [&>p]:text-balance">
        {children}
      </caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Library</th>
          <th scope="col">Time to initialize</th>
        </tr>
      </thead>
      <tbody>
        {results.map(({ library, ms }, index) => (
          <tr
            key={library}
            className="group first:text-foreground first:font-medium"
          >
            <th
              scope="row"
              className="min-w-14 py-1 pr-3 text-left [font-weight:inherit] whitespace-nowrap"
            >
              {library}
            </th>
            <td className="w-full py-1">
              <div className="flex items-center gap-2.5">
                <div
                  // Leaves room for the time after the longest bar.
                  style={{ width: `calc((100% - 4.5rem) * ${ms / longest})` }}
                  className="bg-subtle-foreground group-first:bg-foreground text-background flex h-7 shrink-0 items-center justify-end rounded-md font-medium"
                >
                  {index > 0 && (
                    <span className="px-1.5 max-[359px]:px-0.5 max-[359px]:text-[11px] sm:px-2">
                      {(ms / results[0].ms).toFixed(1)}×
                      <span className="sr-only"> slower,</span>
                    </span>
                  )}
                </div>
                <span className="whitespace-nowrap">{ms.toFixed(1)} ms</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
