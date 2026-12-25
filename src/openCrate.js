export const newInventory = {
  opened: 0,
  sinceTalisman: 0,
  sinceVehicle: 0,
  premium: 0,
  silver: 0,
  booster: 0,
  backup: 0,
  talisman: 0,
  refunded: 0,
  vehicles: [],
}

function pickWeighted(entries, random) {
  let roll = random() * entries.reduce((sum, entry) => sum + entry.chance, 0)
  for (const entry of entries) {
    roll -= entry.chance
    if (roll < 0) return entry
  }
  return entries.at(-1)
}

// `misses` is how many crates in a row have gone without this prize.
function drops(prize, misses, random) {
  return (
    misses + 1 >= prize.guaranteedEvery || random() * 100 < prize.chance
  )
}

// Opens one crate. Returns the items it held and the inventory after adding them,
// without changing the inventory passed in.
export function openCrate(crate, inventory, random = Math.random) {
  const items = crate.guaranteed.map((item) => ({ ...item, guaranteed: true }))
  items.push(pickWeighted(crate.bonus, random))

  if (drops(crate.talisman, inventory.sinceTalisman, random)) {
    const { rank, chance } = pickWeighted(crate.talisman.ranks, random)
    items.push({ type: 'talisman', amount: 1, rank, rankChance: chance })
  }

  if (drops(crate.vehicle, inventory.sinceVehicle, random)) {
    const { rank, chance } = pickWeighted(crate.vehicle.ranks, random)
    const available = crate.vehicle.pool.filter(
      (vehicle) =>
        vehicle.rank === rank &&
        !inventory.vehicles.some((owned) => owned.id === vehicle.id),
    )
    const vehicle = available[Math.floor(random() * available.length)]
    // With every vehicle of the rank already owned, the crate's price is refunded.
    items.push(
      vehicle
        ? { type: 'vehicle', vehicle, rank, rankChance: chance }
        : { type: 'refund', amount: crate.price, rank, rankChance: chance },
    )
  }

  const opened = inventory.opened + 1
  const milestone = crate.milestones.find((entry) => entry.crates === opened)
  if (milestone) items.push({ type: 'milestone', ...milestone })

  const total = (type) =>
    items
      .filter((item) => item.type === type)
      .reduce((sum, item) => sum + item.amount, 0)
  const vehicles = items
    .filter((item) => item.type === 'vehicle')
    .map((item) => item.vehicle)
  const wonVehiclePrize = items.some(
    (item) => item.type === 'vehicle' || item.type === 'refund',
  )

  return {
    items,
    inventory: {
      opened,
      sinceTalisman: total('talisman') ? 0 : inventory.sinceTalisman + 1,
      sinceVehicle: wonVehiclePrize ? 0 : inventory.sinceVehicle + 1,
      premium: inventory.premium + total('premium'),
      silver: inventory.silver + total('silver'),
      booster: inventory.booster + total('booster'),
      backup: inventory.backup + total('backup'),
      talisman: inventory.talisman + total('talisman'),
      refunded: inventory.refunded + total('refund'),
      vehicles: [...inventory.vehicles, ...vehicles],
    },
  }
}
