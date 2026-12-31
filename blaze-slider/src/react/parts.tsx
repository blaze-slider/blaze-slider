'use client'

import type { ComponentPropsWithoutRef } from 'react'
import { useSliderContext } from './context.ts'
import { layoutCss } from '../utils/firstRender.ts'

/** Holds the slides. Every child is one. Goes inside `BlazeSlider`. */
export function BlazeTrack({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  const { id, config, slides } = useSliderContext('BlazeTrack')
  const css = { __html: layoutCss(id, slides, config) }
  return (
    <div className="blaze-track-container">
      <style dangerouslySetInnerHTML={css} />
      <div
        {...props}
        className={className ? 'blaze-track ' + className : 'blaze-track'}
      >
        {children}
      </div>
    </div>
  )
}
