// Adds vehicles to src/vehicles/vehicles.json with what the War Thunder Wiki lists.
// Vehicles that are already in the file are never changed. See src/vehicles/README.md.
import { readFileSync, writeFileSync } from 'node:fs'
import { crateVehicleIds } from './crateVehicleIds.js'
import { readWiki, vehiclesText } from './wiki.js'

const file = new URL('../src/vehicles/vehicles.json', import.meta.url)
const vehicles = JSON.parse(readFileSync(file, 'utf8'))

const asked = process.argv.slice(2)
const wanted = asked.length > 0 ? asked : await crateVehicleIds()
const missing = [...new Set(wanted)].filter((id) => !vehicles[id])

if (missing.length === 0) {
  console.log('Every vehicle is already in src/vehicles/vehicles.json.')
} else {
  const found = await readWiki()
  for (const id of missing) {
    if (found.has(id)) {
      vehicles[id] = found.get(id)
      console.log(`Added ${vehicles[id].name} (${id}).`)
    } else {
      console.error(`The wiki has no vehicle with the id "${id}".`)
      process.exitCode = 1
    }
  }

  writeFileSync(file, vehiclesText(vehicles))
}
