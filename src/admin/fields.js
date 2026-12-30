// What the admin page can change, for each type of reward. `kind` is 'text' unless set.
const chance = { id: 'chance', label: 'Chance (%)', kind: 'number' }
const amount = { id: 'amount', label: 'Amount', kind: 'number', required: true }
const name = { id: 'name', label: 'Name', required: true }
const rarity = { id: 'rarity', label: 'Rarity', suggest: 'rarities' }
const description = { id: 'description', label: 'Description', kind: 'long' }
const tags = { id: 'tags', kind: 'list' }
const picture = { id: 'picture', label: 'Picture address (https://...)' }
const thumb = { id: 'thumb', label: 'Small picture (/skins/... in the public folder)' }

export const rewardTypes = {
  skin: {
    label: 'Skin',
    fields: [
      { id: 'vehicle', label: 'Vehicle id or wiki address', suggest: 'vehicles' },
      { ...name, required: false },
      { ...rarity, label: 'Rarity (empty for Uncommon)' },
      { ...tags, label: 'Tags, with commas (empty for User-generated)' },
      description,
      picture,
      thumb,
    ],
  },
  vehicle: {
    label: 'Vehicle',
    fields: [
      { id: 'id', label: 'Vehicle id or wiki address', suggest: 'vehicles', required: true },
      rarity,
      description,
    ],
  },
  silver: { label: 'Silver Lions', fields: [amount] },
  gold: { label: 'Golden Eagles', fields: [amount] },
  premium: { label: 'Premium account', fields: [{ ...amount, label: 'Days' }] },
  booster: {
    label: 'Booster',
    fields: [
      amount,
      { id: 'percent', label: 'Percent (empty for a random booster)', kind: 'number' },
      { id: 'matches', label: 'Matches (empty for a random booster)', kind: 'number' },
      { id: 'currency', label: 'Currency', options: ['RP', 'SL'] },
    ],
  },
  backup: { label: 'Universal backup', fields: [amount] },
  talisman: { label: 'Talisman', fields: [{ ...amount, id: 'rank', label: 'Rank' }] },
  wager: { label: 'Wager', fields: [{ ...name, suggest: 'wagers' }] },
  order: { label: 'Order', fields: [{ ...name, suggest: 'orders' }] },
  item: {
    label: 'Decal, decoration or other item',
    fields: [
      { id: 'kind', label: 'Kind', suggest: 'kinds', required: true },
      name,
      rarity,
      description,
      picture,
    ],
  },
}

export const crateFields = [
  name,
  { id: 'year', label: 'Year', kind: 'number' },
  { id: 'date', label: 'Release date (like 2026-12-18)' },
  { id: 'price', label: 'Price', kind: 'number' },
  { id: 'maxOpen', label: 'Most to open at once', kind: 'number' },
  { id: 'odds', label: 'Odds', options: ['official', 'estimated'], required: true },
  { id: 'image', label: 'Picture (file in public/crates or https://...)' },
  { id: 'keyImage', label: 'Key picture (https://...)' },
  { id: 'source', label: 'Source (https://...)' },
]

export const prizeFields = [
  { id: 'chance', label: 'Drops in this % of crates (empty for always)', kind: 'number' },
  { id: 'guaranteedEvery', label: 'Guaranteed every ... crates', kind: 'number' },
]

export const milestoneFields = [
  { id: 'crates', label: 'After this many crates', kind: 'number', required: true },
  name,
]

// The fields of one reward. One that picks from a list of vehicles only has a chance here,
// because the list has its own rows. `hasChance` is for a reward with a chance of its own.
export function fieldsFor(values, hasChance) {
  const own = values.from ? [] : (rewardTypes[values.type]?.fields ?? [])
  return hasChance ? [chance, ...own] : own
}
