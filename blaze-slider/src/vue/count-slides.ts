import { Comment, Fragment, Text, type VNode } from 'vue'

const flatten = (nodes: VNode[]): VNode[] =>
  nodes.flatMap((node) => {
    if (node.type === Comment || node.type === Text) return []
    // `v-for` and `<template>`
    if (node.type === Fragment) {
      return Array.isArray(node.children)
        ? flatten(node.children as VNode[])
        : []
    }
    return [node]
  })

/**
 * How many slides are in a track, as far as that's known before they render.
 * Several components are most likely a slide each. A single one can also be the
 * whole list, so then it's not known.
 */
export function countSlides(nodes: VNode[] = []) {
  const slides = flatten(nodes)
  const [{ type } = { type: '' }] = slides
  if (slides.length === 1 && typeof type !== 'string') return
  return slides.length
}
