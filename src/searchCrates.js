// Finds the crates that have every word of the search in their name, year or category.
export function searchCrates(crates, search) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  return crates.filter(({ name, year, category }) => {
    const text = `${name} ${year ?? ''} ${category.name}`.toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
