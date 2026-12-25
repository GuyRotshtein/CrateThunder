// Text such as '2026-12-18' or '2026', so an exact date comes after its bare year.
const dateOf = ({ date, year }) => date ?? (year ? String(year) : '')

const compare = {
  date: (a, b) => (dateOf(a) < dateOf(b) ? -1 : dateOf(a) > dateOf(b) ? 1 : 0),
  price: (a, b) => a.price - b.price,
}

// Crates without a date go last in both directions, and equal ones go by name.
export function sortCrates(crates, { by, descending }) {
  const direction = descending ? -1 : 1
  const undated = (crate) => (by === 'date' && !dateOf(crate) ? 1 : 0)
  return crates.toSorted(
    (a, b) =>
      undated(a) - undated(b) ||
      direction * compare[by](a, b) ||
      a.name.localeCompare(b.name),
  )
}
