// Lists the vehicles in src/vehicles/vehicles.json with their ids, and which ones have
// a picture of your own. See src/icons/README.md.
import { existsSync, readFileSync } from 'node:fs'
import { rankName } from '../src/format.js'

const search = process.argv.slice(2).join(' ').toLowerCase()
const file = new URL('../src/vehicles/vehicles.json', import.meta.url)
const vehicles = Object.entries(JSON.parse(readFileSync(file, 'utf8')))

const hasPicture = (id) =>
  ['vehicles', 'vehicles/large'].some((folder) =>
    ['png', 'avif', 'webp', 'jpg', 'svg'].some((type) =>
      existsSync(new URL(`../src/icons/${folder}/${id}.${type}`, import.meta.url)),
    ),
  )

const found = vehicles.filter(([, { name }]) => name.toLowerCase().includes(search))
for (const [id, { name, nation, rank }] of found) {
  console.log(`${hasPicture(id) ? '[x]' : '[ ]'} ${name} (${nation}, ${rankName(rank)}): ${id}`)
}
const count = found.filter(([id]) => hasPicture(id)).length
console.log(`\n${count} of ${found.length} vehicles have a picture of your own.`)
