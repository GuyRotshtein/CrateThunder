import { pickBooster } from './boosters.js'
import { pickWeighted } from './pickWeighted.js'

export const newInventory = {
  opened: 0,
  spent: 0,
  // For each of the crate's prizes, how many crates in a row have gone without it.
  misses: [],
  totals: {},
  collection: [],
}

const COUNTED = ['premium', 'silver', 'gold', 'booster', 'backup', 'talisman']

// Picks a vehicle that isn't owned yet from the item's list. With every vehicle of
// the rank already owned, the crate's price is refunded instead.
function pickVehicle({ from, ...item }, crate, collection, random) {
  const available = from.filter(
    ({ id, rank }) =>
      rank === item.rank && !collection.some((owned) => owned.id === id),
  )
  return available.length > 0
    ? {
        ...item,
        ...available[Math.floor(random() * available.length)],
        oddsForRank: true,
      }
    : { ...item, type: 'refund', amount: crate.price, oddsForRank: true }
}

// Opens one crate. Returns the items it held and the inventory after adding them,
// without changing the inventory passed in.
export function openCrate(crate, inventory, random = Math.random) {
  const items = []
  const misses = crate.prizes.map((prize, index) => {
    const missed = inventory.misses[index] ?? 0
    const drops =
      missed + 1 >= prize.guaranteedEvery || random() * 100 < prize.chance
    if (!drops) return missed + 1

    const picked = pickWeighted(prize.oneOf, random)
    // The overall chance, which counts the chance of getting this prize at all.
    const item = { ...picked, chance: (prize.chance * picked.chance) / 100 }
    if (item.from) {
      items.push(pickVehicle(item, crate, [...inventory.collection, ...items], random))
    } else if (item.type === 'booster') {
      items.push(pickBooster(item, random))
    } else {
      items.push(item)
    }
    return 0
  })

  const opened = inventory.opened + 1
  for (const milestone of crate.milestones) {
    if (milestone.crates === opened) items.push({ type: 'milestone', ...milestone })
  }

  const totals = { ...inventory.totals }
  const collection = [...inventory.collection]
  let spent = inventory.spent + crate.price
  for (const item of items) {
    if (item.type === 'refund') spent -= item.amount
    else if (COUNTED.includes(item.type)) {
      // RP and SL boosters are counted apart, as 'booster RP' and 'booster SL'.
      const key = item.type === 'booster' ? `booster ${item.currency}` : item.type
      totals[key] = (totals[key] ?? 0) + (item.amount ?? 1)
    } else collection.push(item)
  }

  return { items, inventory: { opened, spent, misses, totals, collection } }
}

// Opens several crates in a row. Returns every item in the order it dropped.
export function openCrates(crate, inventory, amount, random = Math.random) {
  const items = []
  for (let i = 0; i < amount; i++) {
    const result = openCrate(crate, inventory, random)
    items.push(...result.items)
    inventory = result.inventory
  }
  return { items, inventory }
}
