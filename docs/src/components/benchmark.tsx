interface Result {
  library: string;
  /** Time to initialize, in milliseconds. */
  ms: number;
  /** How many times slower than the first one. */
  slower?: number;
}

/** Libraries by how long they take to start. The first one stands out. */
export function Benchmark({ results }: { results: Result[] }) {
  const longest = Math.max(...results.map(({ ms }) => ms));
  return (
    <table className="my-4 w-full text-[13px] leading-5 tabular-nums">
      <thead className="sr-only">
        <tr>
          <th scope="col">Library</th>
          <th scope="col">Time to initialize</th>
          <th scope="col">Comparison</th>
        </tr>
      </thead>
      <tbody>
        {results.map(({ library, ms, slower }) => (
          <tr
            key={library}
            className="group first:text-foreground first:font-medium"
          >
            <th
              scope="row"
              className="py-1.5 pr-4 text-left [font-weight:inherit] whitespace-nowrap"
            >
              {library}
            </th>
            <td className="w-full py-1.5">
              <div className="flex items-center gap-2">
                <div
                  aria-hidden="true"
                  // Leaves room for the time after the longest bar.
                  style={{ width: `calc((100% - 4.5rem) * ${ms / longest})` }}
                  className="group-first:bg-foreground h-4 shrink-0 rounded-r-sm bg-[#d6d3d1]"
                />
                <span className="whitespace-nowrap">{ms.toFixed(1)} ms</span>
              </div>
            </td>
            <td className="py-1.5 pl-3 text-right whitespace-nowrap">
              {slower ? `${slower}x slower` : 'Fastest'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
