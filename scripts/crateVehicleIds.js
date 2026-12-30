import { readdirSync } from 'node:fs'
import { categories } from '../src/crates/categories.js'

// The ids of all vehicles that can drop from the crates.
export async function crateVehicleIds() {
  const ids = new Set()
  for (const { id: category } of categories) {
    const folder = new URL(`../src/crates/${category}/`, import.meta.url)
    for (const file of readdirSync(folder).filter((name) => name.endsWith('.js'))) {
      const { default: crate } = await import(new URL(file, folder))
      for (const item of crate?.prizes?.flatMap(({ oneOf }) => oneOf ?? []) ?? []) {
        if (item.type === 'skin' && item.vehicle) ids.add(item.vehicle)
        if (item.type !== 'vehicle') continue
        for (const vehicle of item.from ?? [item]) {
          const id = typeof vehicle === 'string' ? vehicle : vehicle.id
          if (id) ids.add(id)
        }
      }
    }
  }
  return [...ids]
}
