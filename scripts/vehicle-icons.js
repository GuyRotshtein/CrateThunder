// Lists the icon file name of every vehicle in the crates. See src/icons/README.md.
import { existsSync, readdirSync } from 'node:fs'
import { categories } from '../src/crates/categories.js'
import { rankName } from '../src/format.js'

const search = process.argv.slice(2).join(' ').toLowerCase()
const vehicles = new Map()

for (const { id } of categories) {
  const folder = new URL(`../src/crates/${id}/`, import.meta.url)
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.js'))) {
    const { default: crate } = await import(new URL(file, folder))
    for (const item of crate?.prizes?.flatMap(({ oneOf }) => oneOf ?? []) ?? []) {
      const choices = item.from ?? (item.type === 'vehicle' && item.id ? [item] : [])
      for (const vehicle of choices) vehicles.set(vehicle.id, vehicle)
    }
  }
}

const hasIcon = ({ id }) =>
  ['png', 'avif', 'webp', 'jpg', 'svg'].some((type) =>
    existsSync(new URL(`../src/icons/vehicles/${id}.${type}`, import.meta.url)),
  )

const found = [...vehicles.values()]
  .filter(({ name }) => name.toLowerCase().includes(search))
  .sort(
    (a, b) =>
      a.nation.localeCompare(b.nation) || a.rank - b.rank || a.name.localeCompare(b.name),
  )

for (const vehicle of found) {
  const { id, name, nation, rank } = vehicle
  console.log(`${hasIcon(vehicle) ? '[x]' : '[ ]'} ${name} (${nation}, ${rankName(rank)}): ${id}`)
}
console.log(`\n${found.filter(hasIcon).length} of ${found.length} vehicles have an icon.`)
