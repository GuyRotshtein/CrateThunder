import { categories } from './crates/categories.js'

// Text such as '2026-12-18' or '2026', so an exact date comes after its bare year.
const dateOf = ({ date, year }) => date ?? (year ? String(year) : '')

const compare = {
  name: (a, b) => a.name.localeCompare(b.name),
  date: (a, b) => (dateOf(a) < dateOf(b) ? -1 : dateOf(a) > dateOf(b) ? 1 : 0),
  price: (a, b) => a.price - b.price,
}

// Prices in GE, SL and keys can't be compared, so sorting by price keeps each type of
// crate together, in the order of the categories list. Crates without a date go last in
// both date orders. Equal crates go by name, then newest first.
export function sortCrates(crates, { by, descending }) {
  const direction = descending ? -1 : 1
  const typeOf = (crate) => (by === 'price' ? categories.indexOf(crate.category) : 0)
  const undated = (crate) => (by === 'date' && !dateOf(crate) ? 1 : 0)
  return crates.toSorted(
    (a, b) =>
      typeOf(a) - typeOf(b) ||
      undated(a) - undated(b) ||
      direction * compare[by](a, b) ||
      compare.name(a, b) ||
      compare.date(b, a),
  )
}
