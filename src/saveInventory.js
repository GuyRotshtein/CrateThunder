import { describeItem } from './describeItem.js'
import { newInventory } from './openCrate.js'

// Each crate is saved on its own, under its id, in the browser's localStorage.
const storageKey = (crate) => `crate-thunder/inventory/${crate.id}`

// What tells one collected item from another, in the save and in the crate file.
const itemKey = ({ type, id, thumb, picture, kind, name, vehicle }) =>
  JSON.stringify([type, id ?? thumb ?? picture ?? [kind, name, vehicle?.id]])

// Everything in the crate file that can end up in a collection, by its key.
function itemsOf(crate) {
  const items = [
    ...crate.prizes
      .flatMap(({ oneOf }) => oneOf)
      .flatMap(({ from, ...item }) =>
        from ? from.map((vehicle) => ({ ...item, ...vehicle })) : [item],
      ),
    ...crate.milestones.map((milestone) => ({ type: 'milestone', ...milestone })),
  ]
  return new Map(items.map((item) => [itemKey(item), item]))
}

// Turns an inventory into text. Duplicates are written once with a count, so the save
// stays small however many crates are opened.
export function packInventory(inventory) {
  const collection = new Map()
  for (const item of inventory.collection) {
    const key = itemKey(item)
    const count = (collection.get(key)?.count ?? 0) + 1
    collection.set(key, { item, count })
  }
  return JSON.stringify({ ...inventory, collection: [...collection.values()] })
}

const isCount = (value) => Number.isInteger(value) && value >= 0

// Turns the text back into an inventory. Items get what the crate file says about them
// now, such as a skin's name that was added later. Text that isn't a save gives a new
// inventory.
export function unpackInventory(text, crate) {
  try {
    const { opened, spent, misses, totals, collection } = JSON.parse(text)
    const valid =
      isCount(opened) &&
      Number.isFinite(spent) &&
      misses.every(isCount) &&
      Object.values(totals).every(isCount) &&
      collection.every(({ count }) => isCount(count))
    if (!valid) return newInventory

    const current = itemsOf(crate)
    return {
      opened,
      spent,
      misses,
      totals: { ...totals },
      collection: collection.flatMap(({ item, count }) => {
        const updated = { ...item, ...current.get(itemKey(item)) }
        // Leaves out items the site can't show.
        return describeItem(updated, crate) ? Array(count).fill(updated) : []
      }),
    }
  } catch {
    return newInventory
  }
}

export function loadInventory(crate) {
  try {
    const text = localStorage.getItem(storageKey(crate))
    return text === null ? newInventory : unpackInventory(text, crate)
  } catch {
    // The browser blocks storage.
    return newInventory
  }
}

export function saveInventory(crate, inventory) {
  try {
    if (inventory.opened === 0) localStorage.removeItem(storageKey(crate))
    else localStorage.setItem(storageKey(crate), packInventory(inventory))
  } catch {
    // Storage is blocked or full. The site still works, without saving.
  }
}
