import allVehicles from '../vehicles/vehicles.json' with { type: 'json' }
import { categories } from './categories.js'

// What each type of item must have.
const REQUIRED = {
  premium: ['amount'],
  silver: ['amount'],
  gold: ['amount'],
  booster: ['amount'],
  backup: ['amount'],
  talisman: ['rank'],
  wager: ['name'],
  order: ['name'],
  vehicle: [],
  skin: [],
  item: ['kind', 'name'],
}

function check(condition, problem) {
  if (!condition) throw new Error(problem)
}

// Adds what vehicles.json has about a vehicle. What the crate file says itself wins.
function fillVehicle(vehicle, where, vehicles) {
  const { id, ...own } = typeof vehicle === 'string' ? { id: vehicle } : vehicle
  if (!id) return vehicle
  check(
    vehicles[id] || own.name,
    `${where} has the vehicle "${id}", which isn't in src/vehicles/vehicles.json. Run "npm run add-vehicles" to add it.`,
  )
  return { ...vehicles[id], id, ...own }
}

// A picture in public/crates, or a full address on another site.
const imageUrl = (image) => (image.startsWith('https://') ? image : `/crates/${image}`)

function prepareItem(rawItem, where, vehicles) {
  let item = rawItem
  if (item.type === 'vehicle') {
    item = item.from
      ? { ...item, from: item.from.map((vehicle) => fillVehicle(vehicle, where, vehicles)) }
      : fillVehicle(item, where, vehicles)
  }
  if (item.type === 'skin') {
    check(
      item.vehicle || item.thumb || item.picture,
      `${where} (skin) needs "vehicle", or a "thumb" or "picture" while you don't know it.`,
    )
    item = { rarity: 'Uncommon', tags: ['User-generated'], ...item }
    if (item.vehicle) item.vehicle = fillVehicle(item.vehicle, where, vehicles)
  }
  const required = REQUIRED[item.type]
  check(
    required,
    `${where} has the type "${item.type}". Use one of: ${Object.keys(REQUIRED).join(', ')}.`,
  )
  for (const field of required) {
    check(item[field], `${where} (${item.type}) needs "${field}".`)
  }
  if (item.type === 'vehicle') {
    check(item.name || item.from, `${where} (vehicle) needs "id", "name" or "from".`)
    check(
      !item.from || item.from.some(({ rank }) => rank === item.rank),
      `${where} (vehicle) has no vehicles of rank ${item.rank} in its "from" list.`,
    )
  }
  if (item.type === 'booster') {
    check(
      !item.name,
      `${where} (booster) can't have a "name". Use "percent" and "matches", or leave them out for a random booster.`,
    )
    check(
      Boolean(item.percent) === Boolean(item.matches),
      `${where} (booster) needs both "percent" and "matches", or neither.`,
    )
    check(
      !item.sizes || (!item.percent && item.sizes.length > 0),
      `${where} (booster) needs either "percent" and "matches" or a list of "sizes", not both.`,
    )
    check(
      (item.sizes ?? []).every((size) => size.percent && size.matches && size.chance > 0),
      `${where} (booster) needs "percent", "matches" and "chance" in each of its "sizes".`,
    )
    check(
      [undefined, 'RP', 'SL'].includes(item.currency),
      `${where} (booster) has the currency "${item.currency}". Use "RP" or "SL", or leave it out.`,
    )
  }
  return item
}

function preparePrize(prize, where, vehicles) {
  const { chance = 100 } = prize
  check(prize.oneOf?.length > 0, `${where} needs a "oneOf" list with at least one item.`)
  check(chance > 0 && chance <= 100, `${where} needs a chance between 0 and 100.`)
  const oneOf = prize.oneOf.map((item, index) =>
    prepareItem(item, `${where}, item ${index + 1}`, vehicles),
  )

  // Items without a chance share whatever the others leave.
  const total = oneOf.reduce((sum, item) => sum + (item.chance ?? 0), 0)
  const blanks = oneOf.filter((item) => item.chance === undefined).length
  if (blanks > 0) {
    check(total < 100, `${where} leaves no chance for the items without one.`)
  } else {
    check(
      Math.abs(total - 100) < 0.01,
      `${where} has chances that add up to ${Number(total.toFixed(4))}%, not 100%.`,
    )
  }
  const share = (100 - total) / blanks
  return {
    ...prize,
    chance,
    oneOf: oneOf.map((item) => ({ ...item, chance: item.chance ?? share })),
  }
}

// Checks what a crate file exports and fills in its defaults. Throws an error that
// says what to fix if something is missing or doesn't add up.
export function prepareCrate(categoryId, file, crate, vehicles = allVehicles) {
  const category = categories.find(({ id }) => id === categoryId)
  check(crate, 'The file needs "export default { ... }".')
  const price = crate.price ?? category.defaultPrice
  const maxOpen = crate.maxOpen ?? category.defaultMaxOpen ?? 1
  check(crate.name, 'The crate needs a "name".')
  check(price > 0, 'The crate needs a "price" above 0.')
  check(
    Number.isInteger(maxOpen) && maxOpen > 0,
    'The crate needs a whole number above 0 as its "maxOpen".',
  )
  check(
    ['official', 'estimated'].includes(crate.odds),
    'The crate needs "odds" set to "official" or "estimated".',
  )
  check(
    crate.date === undefined || /^\d{4}-\d{2}-\d{2}$/.test(crate.date),
    `The crate has the "date" ${crate.date}. Write it like '2026-12-18'.`,
  )
  check(
    [undefined, 'trophy'].includes(crate.layout),
    `The crate has the "layout" ${crate.layout}. Use 'trophy', or leave it out.`,
  )
  check(crate.prizes?.length > 0, 'The crate needs a "prizes" list.')
  return {
    milestones: [],
    ...crate,
    id: `${categoryId}/${file.replace(/\.js$/, '')}`,
    category,
    price,
    maxOpen,
    image: imageUrl(crate.image ?? 'placeholder.svg'),
    prizes: crate.prizes.map((prize, index) =>
      preparePrize(prize, `Prize ${index + 1}`, vehicles),
    ),
  }
}
