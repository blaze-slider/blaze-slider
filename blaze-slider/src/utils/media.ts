/** A media query, and whether it has to match or not. */
export type Condition = [query: string, matches: boolean]

/** The opposite of one media query, so without commas. */
function negate(query: string) {
  if (/^not\b/i.test(query)) return query.replace(/^not\s*/i, '')
  if (/^only\b/i.test(query)) return query.replace(/^only/i, 'not')
  if (!query.startsWith('(')) return `not ${query}`
  // Older browsers only know `not` with a type like `all` in front.
  return `not all and ${/\bor\b/i.test(query) ? `(${query})` : query}`
}

/** What has to match when a media query doesn't. All of them do. */
export const opposites = (query: string) =>
  // at the commas that aren't in parentheses
  query.split(/,(?![^(]*\))/).map((part) => negate(part.trim()))

/** Puts css in media queries, so it's only for when the conditions are met. */
export const inMedia = (conditions: Condition[], css: string) =>
  conditions
    .flatMap(([query, matches]) => (matches ? [query] : opposites(query)))
    .reduceRight((inner, query) => `@media ${query}{${inner}}`, css)
