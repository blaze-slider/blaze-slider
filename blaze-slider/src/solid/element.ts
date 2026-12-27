import { createComponent, merge } from 'solid-js'
import { dynamic, type JSX } from '@solidjs/web'

/**
 * An element without JSX. That has to be compiled in one way for browsers and in
 * another for servers, and this works on both. The last props win.
 */
export const element = (tag: string, ...props: object[]): JSX.Element =>
  createComponent(
    dynamic(() => tag, { static: true }),
    merge(...props)
  )
