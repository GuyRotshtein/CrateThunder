// Adds vehicles to src/vehicles/vehicles.json with what the War Thunder Wiki lists.
// Vehicles that are already in the file are never changed. See src/vehicles/README.md.
import { readFileSync, writeFileSync } from 'node:fs'
import { crateVehicleIds } from './crateVehicleIds.js'

const LISTS = ['aviation', 'helicopters', 'ground', 'ships', 'boats']
const NATIONS = {
  britain: 'Great Britain',
  china: 'China',
  france: 'France',
  germany: 'Germany',
  israel: 'Israel',
  italy: 'Italy',
  japan: 'Japan',
  sweden: 'Sweden',
  usa: 'USA',
  ussr: 'USSR',
}
// Classes that say more than the main one on the wiki, which calls a sub-chaser a
// "Heavy boat" and a battlecruiser a "Battleship". The first match wins.
const EXACT_CLASSES = {
  boats: [
    'Sub-chaser',
    'Frigate',
    'Minelayer',
    'Armored gun boat',
    'Motor torpedo gun boat',
    'Motor torpedo boat',
    'Motor gun boat',
    'Gunboat',
    'Barge',
    'Anti-air ferry',
    'Naval ferry barge',
  ],
  ships: ['Battlecruiser'],
}

const decode = (text) =>
  text
    .replaceAll('&quot;', '"')
    .replaceAll('&#039;', "'")
    .replaceAll('&amp;', '&')
    .replaceAll('\u00a0', ' ')
    .trim()

// The wiki puts symbols for the country around some names, such as '▄T-26E'.
const cleanName = (name) =>
  decode(name).replace(/^[^\p{L}\p{N}"'(]+|[^\p{L}\p{N}"')+.]+$/gu, '')

async function readList(list) {
  const response = await fetch(`https://wiki.warthunder.com/${list}?v=l`)
  if (!response.ok) throw new Error(`The wiki answered ${response.status} for ${list}.`)
  const page = await response.text()
  const json = page.match(/WT_UnitList = '(.*?)';?\s*\n/s)?.[1]
  if (!json) throw new Error(`The wiki's ${list} page has changed, so it can't be read.`)

  const roles = new Map(
    [...page.matchAll(/data-collection-id="(\d+)">\s*(.*?)\s*<\/button>/gs)].map(
      ([, id, name]) => [Number(id), decode(name)],
    ),
  )
  const units = JSON.parse(json.replaceAll("\\'", "'").replaceAll('\\\\', '\\'))
  return units.map(([id, name, nation, rank, ratings, premium, collections, details]) => {
    const [[, mainClass], price] = details
    const unitRoles = collections.map((role) => roles.get(role)).filter(Boolean)
    const exact = EXACT_CLASSES[list]?.find((role) => unitRoles.includes(role))
    const vehicleClass = exact ?? mainClass
    const vehicle = {
      name: cleanName(name),
      nation: NATIONS[nation] ?? nation,
      class: vehicleClass,
      rank,
      // The wiki counts battle ratings in thirds: 0 is 1.0, 1 is 1.3, 2 is 1.7.
      battleRating: Number((ratings.ab / 3 + 1).toFixed(1)),
      tags: unitRoles.filter((role) => ![vehicleClass, mainClass, 'Boat'].includes(role)),
      rarity: '',
    }
    // A vehicle that isn't premium and has no price can't be researched or bought.
    if (premium) vehicle.status = 'Premium'
    else if (price.length === 0) vehicle.status = 'Event'
    return [id, vehicle]
  })
}

const file = new URL('../src/vehicles/vehicles.json', import.meta.url)
const vehicles = JSON.parse(readFileSync(file, 'utf8'))

const asked = process.argv.slice(2)
const wanted = asked.length > 0 ? asked : await crateVehicleIds()
const missing = [...new Set(wanted)].filter((id) => !vehicles[id])

if (missing.length === 0) {
  console.log('Every vehicle is already in src/vehicles/vehicles.json.')
} else {
  const found = new Map((await Promise.all(LISTS.map(readList))).flat())
  for (const id of missing) {
    if (found.has(id)) {
      vehicles[id] = found.get(id)
      console.log(`Added ${vehicles[id].name} (${id}).`)
    } else {
      console.error(`The wiki has no vehicle with the id "${id}".`)
      process.exitCode = 1
    }
  }

  // One line per vehicle, by nation, rank and name.
  const lines = Object.entries(vehicles)
    .sort(
      ([, a], [, b]) =>
        a.nation.localeCompare(b.nation) || a.rank - b.rank || a.name.localeCompare(b.name),
    )
    .map(([id, vehicle]) => `  ${JSON.stringify(id)}: ${JSON.stringify(vehicle)}`)
  writeFileSync(file, `{\n${lines.join(',\n')}\n}\n`)
}
