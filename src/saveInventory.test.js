import assert from 'node:assert/strict'
import test from 'node:test'
import holidayFile from './crates/ge/holiday_ge_2024.js'
import spectreFile from './crates/regular/spectre_35.js'
import snowmanFile from './crates/sl/snowman_sl_2026.js'
import { prepareCrate } from './crates/prepareCrate.js'
import { newInventory, openCrates } from './openCrate.js'
import { packInventory, unpackInventory } from './saveInventory.js'

const crates = [
  prepareCrate('ge', 'holiday_ge_2024.js', holidayFile),
  prepareCrate('sl', 'snowman_sl_2026.js', snowmanFile),
  prepareCrate('regular', 'spectre_35.js', spectreFile),
]
const spectre = crates[2]

// What the page shows and what later crates depend on, whatever the order.
const summary = ({ collection, ...rest }) => ({
  ...rest,
  collection: collection
    .map(({ type, id, thumb, kind, name }) => JSON.stringify([type, id, thumb, kind, name]))
    .sort(),
})

for (const crate of crates) {
  test(`${crate.name}: a saved inventory comes back the same`, () => {
    const { inventory } = openCrates(crate, newInventory, 300)
    const loaded = unpackInventory(packInventory(inventory), crate)
    assert.deepEqual(summary(loaded), summary(inventory))
  })
}

test('a save stays small after thousands of crates', () => {
  const { inventory } = openCrates(crates[1], newInventory, 10000)
  assert.ok(packInventory(inventory).length < 500_000)
})

test('a skin that gets its name later shows it in an old save', () => {
  const skin = spectre.prizes.flatMap(({ oneOf }) => oneOf).find(({ name }) => name)
  const { name, ...unnamed } = skin
  const text = packInventory({ ...newInventory, opened: 1, collection: [unnamed] })
  assert.equal(unpackInventory(text, spectre).collection[0].name, name)
})

test('a damaged save gives a new inventory', () => {
  for (const text of ['', 'null', '{}', '[]', '{"opened":1', '{"opened":"3"}']) {
    assert.deepEqual(unpackInventory(text, spectre), newInventory)
  }
})

test('items the site no longer knows are left out', () => {
  const text = packInventory({ ...newInventory, opened: 1, collection: [{ type: 'gone' }] })
  assert.deepEqual(unpackInventory(text, spectre).collection, [])
})
