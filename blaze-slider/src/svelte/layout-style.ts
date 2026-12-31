import { layoutCss } from '../utils/firstRender.ts'
import type { SliderContext } from './context.ts'

// Not in the component, because tools take a style element there for its own.
export const layoutStyle = ({ id, slides, config }: SliderContext) =>
  `<style>${layoutCss(id, slides, config)}</style>`
