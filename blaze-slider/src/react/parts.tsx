// The elements a slider is made of. They have no state, so they can stay on the
// server. The slider finds them by class.
import type { ComponentPropsWithoutRef } from 'react'

const join = (name: string, className?: string) =>
  className ? `${name} ${className}` : name

/** Holds the slides. Every child is one. Goes inside `BlazeSlider`. */
export function BlazeTrack({
  className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  return (
    <div className="blaze-track-container">
      <div {...props} className={join('blaze-track', className)} />
    </div>
  )
}

/** A button to the previous page. Goes anywhere inside `BlazeSlider`. */
export function BlazePrev({
  className,
  ...props
}: ComponentPropsWithoutRef<'button'>) {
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
  return (
    <button
      type="button"
      aria-label="Next slide"
      {...props}
      className={join('blaze-next', className)}
    />
  )
}

/**
 * Gets a button for every page. The current one has the class `active`. Goes
 * anywhere inside `BlazeSlider`.
 */
export function BlazePagination({
  className,
  ...props
}: Omit<ComponentPropsWithoutRef<'div'>, 'children'>) {
  return <div {...props} className={join('blaze-pagination', className)} />
}
