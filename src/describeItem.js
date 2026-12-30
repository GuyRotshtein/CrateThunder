import { formatNumber, formatPercent, plural, rankName } from './format.js'
import { wagers } from './wagers.js'

export const orderName = ({ name }) => `Order "${name}"`

export const wagerName = ({ name }) => wagers[name]?.title ?? `${name} wager`

// Turns an item from openCrate into the text shown under its picture, worded like in the
// game. Silver Lions and boosters also get a small icon after their name, from
// currencyIconFor.
export function describeItem(item, crate) {
  switch (item.type) {
    case 'premium':
      return { kind: 'Premium account', name: plural(item.amount, 'day') }
    case 'silver':
      return { kind: 'Silver Lions', name: formatNumber(item.amount) }
    case 'gold':
      return { kind: 'Golden Eagles', name: `${formatNumber(item.amount)} GE` }
    case 'booster':
      return {
        kind: item.amount > 1 ? `x${item.amount} Booster` : 'Booster',
        name: `+${item.percent}%`,
      }
    case 'backup':
      return item.amount > 1
        ? { kind: 'Universal backup', name: `x${item.amount}` }
        : { name: 'Universal backup' }
    case 'talisman':
      return { kind: 'Talisman', name: `${rankName(item.rank)} vehicle talisman` }
    case 'wager':
      return { name: wagerName(item) }
    case 'order':
      return { name: orderName(item) }
    case 'vehicle':
      return {
        kind: item.class ?? 'Vehicle',
        name: item.name,
        detail: [item.nation, item.rank && rankName(item.rank)]
          .filter(Boolean)
          .join(', '),
      }
    case 'refund':
      return {
        kind: 'Refund',
        name: crate.category.formatPrice(item.amount),
        detail: `You own every ${rankName(item.rank)} vehicle`,
      }
    case 'skin':
      return {
        kind: item.vehicle ? `${item.vehicle.name} camouflage` : 'Camouflage',
        name: item.name ? `“${item.name}”` : 'Name missing',
      }
    case 'item':
      return { kind: item.kind, name: item.name }
    case 'milestone':
      return { kind: `Reward for ${item.crates} crates`, name: item.name }
  }
}

// The full name of a skin, like in the game: Mi-24D 'Dazzler'.
export const skinName = ({ vehicle, name }) =>
  [vehicle?.name, name ? `'${name}'` : vehicle ? 'camouflage' : 'Camouflage']
    .filter(Boolean)
    .join(' ')

// What a coupon says, worded like in the game.
export function couponName(item) {
  switch (item.type) {
    case 'skin':
      return `Coupon "${skinName(item)}"${item.name ? '' : ' (name missing)'}`
    case 'vehicle':
      return `Coupon "${item.name} (${item.nation})"`
    default:
      return `Coupon "${item.name}" ${item.kind?.toLowerCase() ?? ''}`.trim()
  }
}

export function describeChance(item, crate) {
  if (item.type === 'milestone') return null
  if (item.chance === 100) return 'In every crate'
  const chance = `${formatPercent(item.chance)} chance`
  // A vehicle picked from a list has the odds of its rank, not odds of its own, and
  // a booster has the odds of getting any booster.
  let group = ''
  if (item.oddsForRank) group = ` for ${rankName(item.rank)}`
  if (item.type === 'booster') group = ' for a booster'
  return `${crate.odds === 'estimated' ? 'Estimated ' : ''}${chance}${group}`
}
