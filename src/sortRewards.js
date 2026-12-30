// The order in which the rewards of one purchase appear, as in the game.
const TYPE_ORDER = [
  'premium',
  'gold',
  'silver',
  'order',
  'wager',
  'backup',
  'booster',
  'item',
  'skin',
  'talisman',
  'vehicle',
  'refund',
  'milestone',
]

const sizeOf = (item) => item.percent ?? item.amount ?? 0

// Groups rewards by type, smallest first. Equal ones keep the order they dropped in.
export function sortRewards(items) {
  return items.toSorted(
    (a, b) =>
      TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) || sizeOf(a) - sizeOf(b),
  )
}
