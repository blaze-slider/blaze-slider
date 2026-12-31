export function SliderControls() {
  return (
    <p>
      Use <code>pageCount</code> to render one dot per page,{' '}
      <code>activePage</code> to highlight the current dot, and{' '}
      <code>goTo(page)</code> to handle clicks. For previous and next buttons,
      call <code>prev()</code> and <code>next()</code>.
    </p>
  );
}

export function SliderStateTable() {
  return (
    <table>
      <thead>
        <tr>
          <th>Value</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <code>slides</code>
          </td>
          <td>Total number of slides.</td>
        </tr>
        <tr>
          <td>
            <code>pageCount</code>
          </td>
          <td>Number of navigable pages. Zero when all slides fit.</td>
        </tr>
        <tr>
          <td>
            <code>activePage</code>
          </td>
          <td>
            Zero-based index of the nearest page, including during a drag.
          </td>
        </tr>
        <tr>
          <td>
            <code>activeConfig</code>
          </td>
          <td>
            Read-only options in effect, including defaults, matching media
            queries and adjustments for the slide count.
          </td>
        </tr>
        <tr>
          <td>
            <code>canPrev</code>, <code>canNext</code>
          </td>
          <td>
            Whether there is a page in each direction, accounting for looping.
          </td>
        </tr>
        <tr>
          <td>
            <code>prev(count?)</code>, <code>next(count?)</code>
          </td>
          <td>
            Move back or forward by one page or the specified number of pages.
          </td>
        </tr>
        <tr>
          <td>
            <code>goTo(page)</code>
          </td>
          <td>
            Go to a zero-based page index. A looping slider takes the shorter
            route.
          </td>
        </tr>
        <tr>
          <td>
            <code>stopAutoplay()</code>
          </td>
          <td>Stop automatic slide changes.</td>
        </tr>
      </tbody>
    </table>
  );
}

export function SliderHydration() {
  return (
    <p>
      On the server and during hydration, Blaze uses the defaults and{' '}
      <code>config.all</code>. Once mounted, it matches browser media queries.
      If a breakpoint changes your controls, reserve space for them or use CSS
      media queries to avoid a layout shift.
    </p>
  );
}
