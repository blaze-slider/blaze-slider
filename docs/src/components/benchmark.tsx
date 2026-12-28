interface Result {
  library: string;
  /** Time to initialize, in milliseconds. */
  ms: number;
}

/**
 * Libraries by how long they take to start, and how much slower they are than
 * the first one.
 */
export function Benchmark({ results }: { results: Result[] }) {
  const longest = Math.max(...results.map(({ ms }) => ms));
  return (
    // In a `div`, so `Prose` doesn't style it like the tables in the text.
    <div>
      <table className="w-full text-[13px] leading-5 tabular-nums">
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
                    className="bg-foreground/10 group-first:bg-foreground flex h-7 shrink-0 items-center justify-end rounded-md font-medium"
                  >
                    {index > 0 && (
                      <span className="px-1 text-[11px] max-[359px]:px-0.5 max-[359px]:text-[10px] sm:px-2 sm:text-[13px]">
                        {(ms / results[0].ms).toFixed(1)}×
                        <span className="sr-only"> slower, </span>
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
    </div>
  );
}
