// Picks one entry. An entry with twice the `chance` of another is picked twice as often.
export function pickWeighted(entries, random) {
  const total = entries.reduce((sum, { chance }) => sum + chance, 0)
  let roll = random() * total
  for (const entry of entries) {
    roll -= entry.chance
    if (roll < 0) return entry
  }
  return entries.at(-1)
}
