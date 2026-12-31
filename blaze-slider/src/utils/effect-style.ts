import type { BlazePlugin } from '../types.ts'

export type SlideEffect = (
  position: number,
  slide?: HTMLElement,
  slidesToShow?: number,
  swipe?: number
) => {
  transform?: string
  filter?: string
  opacity?: number
  zIndex?: number
}

export const properties = ['transform', 'filter', 'opacity', 'z-index'] as const

export function slideEffects(plugins?: readonly BlazePlugin[]) {
  const list: SlideEffect[] = []
  for (const plugin of plugins ?? []) {
    if (plugin.draw) list.push(plugin.draw)
  }
  return list
}

/** The initial stylesheet and the live slider must compose effects identically. */
export function effectStyle(
  list: SlideEffect[],
  position: number,
  slidesToShow: number,
  slide?: HTMLElement,
  swipe = 0
) {
  let transform = ''
  let filter = ''
  let opacity: number | undefined
  let zIndex: number | undefined
  for (const draw of list) {
    const result = draw(position, slide, slidesToShow, swipe)
    if (result.transform) transform += ' ' + result.transform
    if (result.filter) filter += ' ' + result.filter
    if (result.zIndex !== undefined) zIndex = result.zIndex
    if (result.opacity !== undefined) opacity = (opacity ?? 1) * result.opacity
  }
  return [
    transform.trim(),
    filter.trim(),
    opacity?.toString(),
    zIndex?.toString(),
  ]
}
