import assert from 'node:assert/strict'
import test from 'node:test'
import { holidayCrate } from './crates/holidayCrate.js'
import { newInventory, openCrate } from './openCrate.js'

const sum = (entries) => entries.reduce((total, { chance }) => total + chance, 0)

// Small seeded generator (mulberry32), so the odds test gives the same result every run.
function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

test('each odds table adds up to 100%', () => {
  assert.equal(sum(holidayCrate.bonus), 100)
  assert.equal(sum(holidayCrate.talisman.ranks), 100)
  assert.equal(sum(holidayCrate.vehicle.ranks), 100)
})

test('every vehicle rank that can drop has vehicles, each with a unique id', () => {
  const { pool, ranks } = holidayCrate.vehicle
  for (const { rank } of ranks) {
    assert.ok(pool.some((vehicle) => vehicle.rank === rank), `rank ${rank}`)
  }
  assert.equal(new Set(pool.map(({ id }) => id)).size, pool.length)
})

test('drop rates match the odds', () => {
  const random = seededRandom(1)
  const runs = 200000
  const counts = new Map()
  const count = (key) => counts.set(key, (counts.get(key) ?? 0) + 1)

  for (let i = 0; i < runs; i++) {
    // A new inventory each time keeps the 14-crate guarantee out of the rates.
    const { items } = openCrate(holidayCrate, newInventory, random)
    count(holidayCrate.bonus.indexOf(items[2]))
    for (const { type, rank } of items.slice(3)) {
      count(type)
      count(`${type} ${rank}`)
    }
  }

  const check = (key, percent) => {
    const actual = ((counts.get(key) ?? 0) / runs) * 100
    assert.ok(Math.abs(actual - percent) < 0.4, `${key}: ${actual}%, not ${percent}%`)
  }
  holidayCrate.bonus.forEach((entry, index) => check(index, entry.chance))
  for (const type of ['talisman', 'vehicle']) {
    const { chance, ranks } = holidayCrate[type]
    check(type, chance)
    for (const entry of ranks) {
      check(`${type} ${entry.rank}`, (chance * entry.chance) / 100)
    }
  }
})

test('the 14th crate has a talisman and a vehicle after 13 without', () => {
  const unlucky = () => 0.999
  let inventory = newInventory
  for (let crate = 1; crate <= 14; crate++) {
    const result = openCrate(holidayCrate, inventory, unlucky)
    const types = result.items.map(({ type }) => type)
    assert.equal(types.includes('talisman'), crate === 14)
    assert.equal(types.includes('vehicle'), crate === 14)
    inventory = result.inventory
  }
  assert.equal(inventory.sinceTalisman, 0)
  assert.equal(inventory.sinceVehicle, 0)
})

test('owned vehicles never repeat, and a fully owned rank refunds the crate', () => {
  const lucky = () => 0
  const rankOne = holidayCrate.vehicle.pool.filter(({ rank }) => rank === 1)
  let inventory = newInventory
  for (let i = 0; i < rankOne.length; i++) {
    inventory = openCrate(holidayCrate, inventory, lucky).inventory
  }
  assert.equal(new Set(inventory.vehicles).size, rankOne.length)

  const { items, inventory: after } = openCrate(holidayCrate, inventory, lucky)
  assert.ok(items.some(({ type, amount }) => type === 'refund' && amount === 999))
  assert.equal(after.refunded, 999)
  assert.equal(after.vehicles.length, rankOne.length)
})

test('milestone rewards arrive on crates 3, 5, 7 and 10 only', () => {
  let inventory = newInventory
  const rewarded = []
  for (let crate = 1; crate <= 20; crate++) {
    const result = openCrate(holidayCrate, inventory, seededRandom(crate))
    if (result.items.some(({ type }) => type === 'milestone')) rewarded.push(crate)
    inventory = result.inventory
  }
  assert.deepEqual(rewarded, [3, 5, 7, 10])
})
