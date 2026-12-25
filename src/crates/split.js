// Splits a chance equally between the items of a list.
export function split(chance, items) {
  return items.map((item) => ({ ...item, chance: chance / items.length }))
}
