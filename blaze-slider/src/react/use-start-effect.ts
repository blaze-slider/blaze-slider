import { useEffect, useLayoutEffect } from 'react'

/** Runs before the browser paints. React 18 warns about that on a server. */
export const useStartEffect =
  typeof document === 'undefined' ? useEffect : useLayoutEffect
