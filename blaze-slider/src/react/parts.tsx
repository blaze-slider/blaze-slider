'use client'

import { type ComponentPropsWithoutRef, useState } from 'react'
import { useAddedLater, useSliderContext } from './context.ts'
import { countSlides, isPromise } from './count-slides.ts'
import { layoutCss, paginationHtml } from '../utils/firstRender.ts'

const join = (name: string, className?: string) =>
  className ? `${name} ${className}` : name

/** Holds the slides. Every child is one. Goes inside `BlazeSlider`. */
export function BlazeTrack({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  const { id, config, slides } = useSliderContext('BlazeTrack')
  try {
    slides.count = countSlides(children)
    slides.pending = undefined
  } catch (error) {
    if (isPromise(error)) slides.pending = error
    throw error
  }
  const css = { __html: layoutCss(id, slides.count, config) }
  return (
    <div className="blaze-track-container">
      <style dangerouslySetInnerHTML={css} />
      <div {...props} className={join('blaze-track', className)}>
        {children}
      </div>
    </div>
  )
}

/** A button to the previous page. Goes anywhere inside `BlazeSlider`. */
export function BlazePrev({
  className,
  ...props
}: ComponentPropsWithoutRef<'button'>) {
  useAddedLater('BlazePrev')
  return (
    <button
      type="button"
      aria-label="Previous slide"
      {...props}
      className={join('blaze-prev', className)}
    />
  )
}

/** A button to the next page. Goes anywhere inside `BlazeSlider`. */
export function BlazeNext({
  className,
  ...props
}: ComponentPropsWithoutRef<'button'>) {
  useAddedLater('BlazeNext')
  return (
    <button
      type="button"
      aria-label="Next slide"
      {...props}
      className={join('blaze-next', className)}
    />
  )
}

export interface BlazePaginationProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> {
  /** How many slides there are. The server makes the buttons from it. */
  slides: number
}

/**
 * Gets a button for every page. The current one has the class `active`. Goes
 * anywhere inside `BlazeSlider`.
 */
export function BlazePagination({
  className,
  slides,
  ...props
}: BlazePaginationProps) {
  const context = useSliderContext('BlazePagination')
  useAddedLater('BlazePagination')
  // Only for the first render. After that the slider makes the buttons, and
  // because they came in as HTML, React doesn't mind.
  const [html] = useState(() => {
    // Without types it can be missing, and then the count of the track is used.
    const count = slides ?? context.slides.count
    if (count === undefined && context.slides.pending) {
      throw context.slides.pending
    }
    return { __html: paginationHtml(context.id, count, context.config) }
  })
  return (
    <div
      {...props}
      suppressHydrationWarning
      className={join('blaze-pagination', className)}
      dangerouslySetInnerHTML={html}
    />
  )
}
