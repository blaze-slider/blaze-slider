// Inline configs can have the same values. Functions, including plugins with
// different options captured in closures, must compare by identity.
const functions = new WeakMap<Function, number>()
let next = 0

export function configKey(values: unknown[]) {
  return JSON.stringify(values, (_, value) => {
    if (typeof value !== 'function') return value
    if (!functions.has(value)) functions.set(value, ++next)
    return functions.get(value)
  })
}
