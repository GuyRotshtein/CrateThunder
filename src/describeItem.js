import { formatNumber, formatPercent, plural, rankName } from './format.js'

// Turns an item from openCrate into the text shown on its card.
export function describeItem(item, crate) {
  switch (item.type) {
    case 'premium':
      return { kind: 'Premium account', name: plural(item.amount, 'day') }
    case 'silver':
      return { kind: 'Silver Lions', name: `${formatNumber(item.amount)} SL` }
    case 'gold':
      return { kind: 'Golden Eagles', name: `${formatNumber(item.amount)} GE` }
    case 'booster':
      return {
        kind:
          item.amount === 1
            ? `${item.currency} booster`
            : plural(item.amount, `${item.currency} booster`),
        name: `+${item.percent}% ${item.currency}`,
        detail: `For ${plural(item.matches, 'match', 'matches')}`,
      }
    case 'backup':
      return { kind: 'Universal backup', name: plural(item.amount, 'backup') }
    case 'talisman':
      return { kind: 'Talisman', name: `${rankName(item.rank)} vehicle talisman` }
    case 'wager':
      return { kind: 'Wager', name: item.name }
    case 'order':
      return { kind: 'Order', name: item.name }
    case 'vehicle':
      return {
        kind: item.retired ? 'Retired vehicle' : 'Vehicle',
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
    case 'item':
      return { kind: item.kind, name: item.name }
    case 'milestone':
      return { kind: `Reward for ${item.crates} crates`, name: item.name }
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
