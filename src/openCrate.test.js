import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { categories } from './crates/categories.js'
import { boosterCurrencies, boosterSizes } from './boosters.js'
import holidayFile from './crates/ge/holiday_ge_2024.js'
import holidayBoxFile from './crates/ge/holiday_ge_2026.js'
import spectreFile from './crates/regular/spectre_35.js'
import wtcsTrophyFile from './crates/regular/wtcs_trophy_7.js'
import snowmanFile from './crates/sl/snowman_sl_2026.js'
import { prepareCrate } from './crates/prepareCrate.js'
import { describeCard } from './describeCard.js'
import { couponName, describeItem } from './describeItem.js'
import { boosterCharacters, iconNames, silverIcon } from './iconNames.js'
import { newInventory, openCrate, openCrates } from './openCrate.js'
import { orders } from './orders.js'
import { searchCrates } from './searchCrates.js'
import { sortCrates } from './sortCrates.js'
import { sortRewards } from './sortRewards.js'
import { makeReel, stopOffset, trophyContents } from './trophy.js'
import { wagers } from './wagers.js'
import vehicles from './vehicles/vehicles.json' with { type: 'json' }

const holidayCrate = prepareCrate('ge', 'holiday_ge_2024.js', holidayFile)
const holidayBox = prepareCrate('ge', 'holiday_ge_2026.js', holidayBoxFile)
const spectreTrophy = prepareCrate('regular', 'spectre_35.js', spectreFile)
const wtcsTrophy = prepareCrate('regular', 'wtcs_trophy_7.js', wtcsTrophyFile)

// Small seeded generator (mulberry32), so the odds test gives the same result every run.
function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

for (const { id } of categories) {
  const folder = new URL(`./crates/${id}/`, import.meta.url)
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.js'))) {
    test(`${id}/${file} is a valid crate`, async () => {
      const module = await import(new URL(file, folder))
      const crate = prepareCrate(id, file, module.default)
      const thumbs = crate.prizes.flatMap(({ oneOf }) => oneOf.map(({ thumb }) => thumb))
      for (const file of [crate.image, ...thumbs]) {
        if (!file?.startsWith('/')) continue
        const image = new URL(`../public${file}`, import.meta.url)
        assert.ok(existsSync(image), `public${file} is missing`)
      }
      openCrate(crate, newInventory)
    })
  }
}

const makeCrate = (category, oneOf, extra) =>
  prepareCrate(category, 'test.js', {
    name: 'Test',
    odds: 'estimated',
    prizes: [{ oneOf }],
    ...extra,
  })
const decal = { type: 'item', kind: 'Decal', name: 'Test decal' }

test('items without a chance share what is left', () => {
  const crate = makeCrate('regular', [{ ...decal, chance: 10 }, decal, decal])
  assert.deepEqual(crate.prizes[0].oneOf.map(({ chance }) => chance), [10, 45, 45])
})

test('a mistake in a crate file is explained', () => {
  assert.throws(() => makeCrate('ge', [decal]), /"price"/)
  assert.throws(() => makeCrate('regular', [{ ...decal, chance: 90 }]), /add up to 90%/)
  assert.throws(() => makeCrate('regular', [{ type: 'tank' }]), /type "tank"/)
  assert.throws(() => makeCrate('regular', [{ type: 'silver' }]), /needs "amount"/)
  const booster = { type: 'booster', amount: 1 }
  assert.throws(() => makeCrate('regular', [{ ...booster, name: '+50%' }]), /"percent" and "matches"/)
  assert.throws(() => makeCrate('regular', [{ ...booster, percent: 50 }]), /needs both/)
  assert.throws(() => makeCrate('regular', [{ ...booster, sizes: [] }]), /"sizes"/)
  assert.throws(() => makeCrate('regular', [{ ...booster, sizes: [{ percent: 20 }] }]), /in each/)
  assert.throws(() => makeCrate('regular', [{ ...booster, currency: 'GE' }]), /currency "GE"/)
  assert.throws(() => prepareCrate('sl', 'test.js', undefined), /export default/)
})

test('a crate file only needs the id of a vehicle', () => {
  const open = (item) => openCrate(makeCrate('regular', [item]), newInventory).items[0]
  const { name, nation, rank } = open({ type: 'vehicle', id: 'd_510c' })
  assert.deepEqual([name, nation, rank], ['D.510C', 'China', 1])
  assert.equal(open({ type: 'vehicle', id: 'd_510c', name: 'My name' }).name, 'My name')
  assert.equal(open({ type: 'vehicle', rank: 1, from: ['d_510c'] }).name, 'D.510C')
  assert.throws(() => open({ type: 'vehicle', id: 'no_such_id' }), /npm run add-vehicles/)
})

test('every vehicle has what its reward shows', () => {
  for (const [id, vehicle] of Object.entries(vehicles)) {
    for (const field of ['name', 'nation', 'class', 'rank', 'battleRating']) {
      assert.ok(vehicle[field], `${id} has no ${field}`)
    }
    const flag = vehicle.nation.toLowerCase().replaceAll(' ', '_')
    assert.ok(existsSync(new URL(`./flags/${flag}.svg`, import.meta.url)), `${id} has no flag`)
  }
})

test('every reward in the crates has a title for its card', () => {
  for (const crate of [
    holidayCrate,
    holidayBox,
    spectreTrophy,
    wtcsTrophy,
    prepareCrate('sl', 'snowman_sl_2026.js', snowmanFile),
  ]) {
    for (let seed = 0; seed < 300; seed++) {
      for (const item of openCrate(crate, newInventory, seededRandom(seed)).items) {
        const { title, lines } = describeCard(item, crate)
        const text = JSON.stringify(lines)
        assert.ok(title, JSON.stringify(item))
        assert.ok(!/undefined|NaN/.test(`${title} ${text}`), `${title}: ${text}`)
      }
    }
  }
})

test('rewards are named like in the game', () => {
  const textOf = (item) => {
    const { name, kind, detail } = describeItem(item, holidayCrate)
    return [name, kind, detail].filter(Boolean)
  }
  const booster = { type: 'booster', amount: 1, currency: 'RP', percent: 30, matches: 5 }
  assert.deepEqual(textOf({ type: 'silver', amount: 25000 }), ['25,000', 'Silver Lions'])
  assert.deepEqual(textOf({ type: 'order', name: 'Blind Hunt' }), ['Order "Blind Hunt"'])
  assert.deepEqual(textOf({ type: 'wager', name: 'Wingman' }), ['Wingman wager'])
  assert.deepEqual(textOf({ type: 'backup', amount: 1 }), ['Universal backup'])
  assert.deepEqual(textOf({ type: 'backup', amount: 2 }), ['x2', 'Universal backup'])
  assert.deepEqual(textOf(booster), ['+30%', 'Booster'])
})

test('the Silver Lions icon depends on the amount', () => {
  for (const [amount, icon] of [
    [500, 'silver_1k'],
    [1000, 'silver_1k'],
    [99999, 'silver_1k'],
    [100000, 'silver_100k'],
    [999999, 'silver_100k'],
    [1000000, 'silver_1m'],
    [5000000, 'silver_1m'],
  ]) {
    assert.equal(silverIcon(amount), icon, `${amount} SL`)
  }
})

test('each type of reward has an icon', () => {
  const crate = makeCrate('ge', [decal], { price: 999 })
  const lastIcon = (item) => iconNames(item, crate).at(-1)
  for (const type of ['premium', 'gold', 'backup', 'talisman', 'item', 'refund', 'milestone']) {
    const icon = new URL(`./icons/${lastIcon({ type })}.svg`, import.meta.url)
    assert.ok(existsSync(icon), `${type} has no icon`)
  }
  for (const { currency } of boosterCurrencies) {
    const icon = new URL(`./icons/${lastIcon({ type: 'booster', currency })}.svg`, import.meta.url)
    assert.ok(existsSync(icon), `${currency} booster has no icon`)
  }
  assert.deepEqual(iconNames({ type: 'order', name: 'Be the Best!' }, crate), [
    'orders/items_orders_bg',
    'order',
  ])
  assert.deepEqual(iconNames({ type: 'order', name: 'Unknown' }, crate), ['order'])
  assert.deepEqual(iconNames({ type: 'wager', name: 'Wing Breaker' }, crate), [
    'wagers/wager_background',
    'wager',
  ])
  assert.deepEqual(iconNames({ type: 'vehicle', id: 'd_510c' }, crate), [
    'vehicles/large/d_510c',
    'vehicles/d_510c',
    'vehicle',
  ])
  assert.deepEqual(iconNames({ ...decal, icon: 'my_decal' }, crate), ['my_decal', 'item'])
})

test('every wager and order in the Snowman has its own icon', () => {
  const crate = prepareCrate('sl', 'snowman_sl_2026.js', snowmanFile)
  const items = crate.prizes[0].oneOf.filter(({ type }) => ['wager', 'order'].includes(type))
  assert.equal(items.length, 15)
  for (const item of items) {
    const icon = new URL(`./icons/${iconNames(item, crate)[0]}.svg`, import.meta.url)
    assert.ok(existsSync(icon), `${item.name} has no icon`)
  }
})

test('every wager has an icon to put on the medal', () => {
  for (const [name, { icon }] of Object.entries(wagers)) {
    assert.ok(existsSync(new URL(`./icons/wagers/${icon}.svg`, import.meta.url)), name)
  }
})

test('every order has its own icon to put on the star', () => {
  const icons = Object.values(orders).map(({ icon }) => icon)
  assert.equal(new Set(icons).size, icons.length)
  for (const icon of icons) {
    assert.ok(existsSync(new URL(`./icons/orders/${icon}.svg`, import.meta.url)), icon)
  }
})

test('a random booster gets a currency and a size with its own number of matches', () => {
  const crate = makeCrate('regular', [{ type: 'booster', amount: 1 }])
  const random = seededRandom(1)
  const runs = 100000
  const counts = {}
  let inventory = newInventory
  for (let i = 0; i < runs; i++) {
    const result = openCrate(crate, inventory, random)
    inventory = result.inventory
    const [{ currency, percent, matches }] = result.items
    for (const key of [currency, `${percent}% for ${matches}`]) {
      counts[key] = (counts[key] ?? 0) + 1
    }
  }
  const expectRates = (entries, keyOf) => {
    const total = entries.reduce((sum, { chance }) => sum + chance, 0)
    for (const entry of entries) {
      const actual = (counts[keyOf(entry)] ?? 0) / runs
      assert.ok(Math.abs(actual - entry.chance / total) < 0.01, `${keyOf(entry)}: ${actual}`)
      assert.ok(actual > 0, `${keyOf(entry)} never dropped`)
    }
  }
  expectRates(boosterCurrencies, ({ currency }) => currency)
  expectRates(boosterSizes, ({ percent, matches }) => `${percent}% for ${matches}`)
  assert.equal(Object.keys(counts).length, boosterCurrencies.length + boosterSizes.length)
  assert.deepEqual(inventory.totals, { 'booster RP': counts.RP, 'booster SL': counts.SL })
})

test('the Snowman only gives its own booster sizes', () => {
  const crate = prepareCrate('sl', 'snowman_sl_2026.js', snowmanFile)
  const random = seededRandom(1)
  const counts = {}
  let boosters = 0
  for (let i = 0; i < 100000; i++) {
    const [item] = openCrate(crate, newInventory, random).items
    if (item.type !== 'booster') continue
    boosters++
    const key = `${item.percent}% for ${item.matches}`
    counts[key] = (counts[key] ?? 0) + 1
  }
  assert.deepEqual(Object.keys(counts).sort(), ['20% for 10', '30% for 5', '50% for 1'])
  assert.ok(Math.abs(boosters / 100000 - 1705 / 8260) < 0.01)
  assert.ok(Math.abs(counts['20% for 10'] / boosters - 0.56) < 0.02)
  assert.ok(Math.abs(counts['30% for 5'] / boosters - 0.28) < 0.02)
})

test('a booster keeps the size and currency set in its crate file', () => {
  const fixed = { type: 'booster', amount: 1, percent: 100, matches: 3 }
  const open = (item) => openCrate(makeCrate('regular', [item]), newInventory).items[0]
  const { percent, matches, currency } = open(fixed)
  assert.deepEqual([percent, matches], [100, 3])
  assert.ok(['RP', 'SL'].includes(currency))
  assert.equal(open({ ...fixed, currency: 'SL' }).currency, 'SL')
})

test('SL crates open up to 10 at once unless the crate says otherwise', () => {
  const maxOpen = (category, extra) =>
    makeCrate(category, [decal], { price: 100, ...extra }).maxOpen
  assert.equal(maxOpen('sl'), 10)
  assert.equal(maxOpen('sl', { maxOpen: 5 }), 5)
  assert.equal(maxOpen('ge'), 1)
  assert.equal(maxOpen('regular'), 1)
  assert.equal(prepareCrate('sl', 'snowman_sl_2026.js', snowmanFile).maxOpen, 20)
  assert.throws(() => maxOpen('sl', { maxOpen: 0 }), /"maxOpen"/)
  assert.throws(() => maxOpen('sl', { maxOpen: 2.5 }), /"maxOpen"/)
})

test('opening several crates at once is the same as opening them one by one', () => {
  let random = seededRandom(1)
  const items = []
  let inventory = newInventory
  for (let i = 0; i < 20; i++) {
    const result = openCrate(holidayCrate, inventory, random)
    items.push(...result.items)
    inventory = result.inventory
  }
  random = seededRandom(1)
  assert.deepEqual(openCrates(holidayCrate, newInventory, 20, random), { items, inventory })
  assert.equal(inventory.opened, 20)
  assert.equal(inventory.misses.length, holidayCrate.prizes.length)
})

test('rewards are grouped by type, smallest first', () => {
  const rewards = [
    decal,
    { type: 'backup', amount: 2 },
    { type: 'silver', amount: 25000 },
    { type: 'booster', amount: 1, percent: 20 },
    { type: 'wager', name: 'Wing Breaker' },
    { type: 'order', name: 'Domination' },
    { type: 'backup', amount: 1 },
    { type: 'silver', amount: 10000 },
    { type: 'order', name: 'Avenger' },
  ]
  assert.deepEqual(
    sortRewards(rewards).map(({ type, name, amount }) => `${type} ${name ?? amount}`),
    [
      'silver 10000',
      'silver 25000',
      'order Domination',
      'order Avenger',
      'wager Wing Breaker',
      'backup 1',
      'backup 2',
      'booster 1',
      'item Test decal',
    ],
  )
})

test('a regular crate costs one key unless it says otherwise', () => {
  assert.equal(openCrate(makeCrate('regular', [decal]), newInventory).inventory.spent, 1)
  const crate = makeCrate('regular', [decal], { price: 3 })
  assert.equal(openCrate(crate, newInventory).inventory.spent, 3)
})

for (const crate of [holidayCrate, holidayBox]) {
  test(`${crate.name} ${crate.year} drop rates match the odds`, () => {
    const random = seededRandom(1)
    const runs = 200000
    const counts = new Map()
    const keyOf = ({ type, amount, rank }) => `${type} ${rank ?? amount}`

    for (let i = 0; i < runs; i++) {
      // A new inventory each time keeps the 14-crate guarantee out of the rates.
      const { items } = openCrate(crate, newInventory, random)
      assert.deepEqual(items.slice(0, 2).map(keyOf), ['premium 1', 'silver 120000'])
      for (const item of items.slice(2)) {
        counts.set(keyOf(item), (counts.get(keyOf(item)) ?? 0) + 1)
      }
    }

    for (const prize of crate.prizes.slice(2)) {
      for (const item of prize.oneOf) {
        const expected = (prize.chance * item.chance) / 100
        const actual = ((counts.get(keyOf(item)) ?? 0) / runs) * 100
        assert.ok(
          Math.abs(actual - expected) < 0.4,
          `${keyOf(item)}: ${actual}%, not ${expected}%`,
        )
      }
    }
  })
}

test('the WTCS trophy gives one of 40 skins, or rarely a vehicle', () => {
  const [{ oneOf }] = wtcsTrophy.prizes
  const skins = oneOf.filter(({ type }) => type === 'skin')
  assert.equal(new Set(skins.map(({ name }) => name)).size, 40)
  assert.equal(new Set(skins.map(({ picture }) => picture)).size, 40)

  const random = seededRandom(1)
  const runs = 100000
  let vehicleCount = 0
  for (let i = 0; i < runs; i++) {
    const { items } = openCrate(wtcsTrophy, newInventory, random)
    assert.equal(items.length, 1)
    if (items[0].type === 'vehicle') vehicleCount++
    else assert.equal(items[0].type, 'skin')
  }
  assert.ok(Math.abs((vehicleCount / runs) * 100 - 1) < 0.15, `${vehicleCount} vehicles`)
})

test('the Spectre 35 trophy has the 60 items of its Market page', () => {
  const contents = trophyContents(spectreTrophy)
  const count = (type) => contents.filter((item) => item.type === type).length
  assert.deepEqual([count('skin'), count('item'), count('vehicle')], [40, 1, 19])
  for (const item of contents) {
    assert.equal(item.rarity, item.type === 'vehicle' ? 'Ultra Rare' : 'Uncommon')
  }
})

test('the reel stops on the item that was won, which shows once', () => {
  const contents = trophyContents(spectreTrophy)
  for (let seed = 0; seed < 50; seed++) {
    const random = seededRandom(seed)
    const [won] = openCrate(spectreTrophy, newInventory, random).items
    const { reel, wonIndex } = makeReel(contents, won, random)
    assert.equal(reel[wonIndex], won)
    assert.equal(reel.length, 56)
    const same = reel.filter((item) => couponName(item) === couponName(won) && item.thumb === won.thumb)
    assert.equal(same.length, 1)
  }
})

test('the reel usually stops near an edge of the item, but never past it', () => {
  const random = seededRandom(1)
  const offsets = Array.from({ length: 1000 }, () => stopOffset(random))
  assert.ok(offsets.every((offset) => Math.abs(offset) < 0.48))
  assert.ok(offsets.filter((offset) => Math.abs(offset) > 0.4).length > 700)
  assert.ok(offsets.some((offset) => offset > 0) && offsets.some((offset) => offset < 0))
})

test('a skin is named after its vehicle', () => {
  const open = (item) => openCrate(makeCrate('regular', [item]), newInventory).items[0]
  const skin = open({ type: 'skin', vehicle: 'us_t25', name: 'Tomcat' })
  assert.deepEqual(describeItem(skin, wtcsTrophy), { kind: 'T25 camouflage', name: '“Tomcat”' })
  const card = describeCard(skin, wtcsTrophy)
  assert.equal(card.title, `Coupon "T25 'Tomcat'"`)
  assert.equal(card.coupon.name, `T25 'Tomcat'`)
  assert.deepEqual(card.tags, ['Uncommon', 'User-generated'])
  assert.throws(() => open({ type: 'skin', name: 'Tomcat' }), /needs "vehicle"/)
  assert.equal(skin.rarity, 'Uncommon')
  assert.equal(couponName(skin), `Coupon "T25 'Tomcat'"`)
  const unknown = open({ type: 'skin', thumb: '/skins/a.webp' })
  assert.equal(couponName(unknown), 'Coupon "Camouflage" (name missing)')
  assert.throws(() => open({ type: 'skin', vehicle: 'nope', name: 'A' }), /add-vehicles/)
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
  assert.deepEqual(inventory.misses, [0, 0, 0, 0, 0])
})

test('owned vehicles never repeat, and a fully owned rank refunds the crate', () => {
  const lucky = () => 0
  const pool = holidayCrate.prizes[4].oneOf[0].from
  const rankOne = pool.filter(({ rank }) => rank === 1)
  let inventory = newInventory
  for (let i = 0; i < rankOne.length; i++) {
    inventory = openCrate(holidayCrate, inventory, lucky).inventory
  }
  const owned = inventory.collection.filter(({ type }) => type === 'vehicle')
  assert.equal(new Set(owned.map(({ id }) => id)).size, rankOne.length)

  const { items, inventory: after } = openCrate(holidayCrate, inventory, lucky)
  assert.ok(items.some(({ type, amount }) => type === 'refund' && amount === 999))
  assert.equal(after.spent, inventory.spent)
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

test('search finds crates by name, year and category, in any order', () => {
  const snowman = prepareCrate('sl', 'snowman_sl_2026.js', snowmanFile)
  const all = [holidayCrate, holidayBox, snowman]
  assert.deepEqual(searchCrates(all, ' '), all)
  assert.deepEqual(searchCrates(all, 'SNOW'), [snowman])
  assert.deepEqual(searchCrates(all, '2026 holiday'), [holidayBox])
  assert.deepEqual(searchCrates(all, 'sl crates'), [snowman])
  assert.deepEqual(searchCrates(all, 'nothing'), [])
})

test('crates sort by date, price or name in both directions', () => {
  const names = (crates, by, descending) =>
    sortCrates(crates, { by, descending }).map(({ name }) => name)
  const crates = [
    { name: 'undated', price: 5 },
    { name: 'b', year: 2026, price: 3 },
    { name: 'a', year: 2026, price: 3 },
    { name: 'exact', year: 2026, date: '2026-12-18', price: 1 },
    { name: 'old', year: 2024, price: 9 },
  ]
  assert.deepEqual(names(crates, 'date', true), ['exact', 'a', 'b', 'old', 'undated'])
  assert.deepEqual(names(crates, 'date', false), ['old', 'a', 'b', 'exact', 'undated'])
  assert.deepEqual(names(crates, 'price', false), ['exact', 'a', 'b', 'undated', 'old'])
  assert.deepEqual(names(crates, 'price', true), ['old', 'undated', 'a', 'b', 'exact'])
  assert.deepEqual(names(crates, 'name', false), ['a', 'b', 'exact', 'old', 'undated'])
  assert.deepEqual(names(crates, 'name', true), ['undated', 'old', 'exact', 'b', 'a'])

  const years = [{ name: 'a', year: 2024 }, { name: 'a', year: 2026 }]
  const sorted = sortCrates(years, { by: 'name', descending: false })
  assert.deepEqual(sorted.map(({ year }) => year), [2026, 2024])
})

test('sorting by price puts GE crates first, then SL, then Update', () => {
  const [ge, sl, update] = categories
  const crates = [
    { name: 'update', price: 1, category: update },
    { name: 'sl', price: 60000, category: sl },
    { name: 'ge cheap', price: 100, category: ge },
    { name: 'sl cheap', price: 50, category: sl },
    { name: 'ge', price: 999, category: ge },
  ]
  const names = (descending) =>
    sortCrates(crates, { by: 'price', descending }).map(({ name }) => name)
  assert.deepEqual(names(false), ['ge cheap', 'ge', 'sl cheap', 'sl', 'update'])
  assert.deepEqual(names(true), ['ge', 'ge cheap', 'sl', 'sl cheap', 'update'])
})

test('every booster size has a picture for each character of its number', () => {
  assert.deepEqual(boosterCharacters(150), [
    'item_plus',
    'item_num_1',
    'item_num_5',
    'item_num_0',
    'item_percent',
  ])
  for (const { percent } of boosterSizes) {
    for (const name of boosterCharacters(percent)) {
      assert.ok(existsSync(new URL(`icons/digits/${name}.svg`, import.meta.url)), name)
    }
  }
})
