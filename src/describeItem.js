const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

export const formatNumber = (value) => value.toLocaleString('en-US')

export const plural = (count, word) =>
  `${formatNumber(count)} ${word}${count === 1 ? '' : 's'}`

export const rankName = (rank) => `Rank ${ROMAN[rank]}`

// Turns an item from openCrate into the text shown on its card.
export function describeItem(item) {
  switch (item.type) {
    case 'premium':
      return { kind: 'Premium account', name: plural(item.amount, 'day') }
    case 'silver':
      return { kind: 'Silver Lions', name: `${formatNumber(item.amount)} SL` }
    case 'booster':
      return { kind: 'Booster', name: '+100% for 3 battles' }
    case 'backup':
      return { kind: 'Universal backup', name: plural(item.amount, 'backup') }
    case 'talisman':
      return { kind: 'Talisman', name: `${rankName(item.rank)} vehicle talisman` }
    case 'vehicle':
      return {
        kind: `${item.vehicle.retired ? 'Retired premium' : 'Premium'} vehicle`,
        name: item.vehicle.name,
        detail: `${item.vehicle.nation}, ${rankName(item.rank)}`,
      }
    case 'refund':
      return {
        kind: 'Refund',
        name: `${formatNumber(item.amount)} GE`,
        detail: `You own every ${rankName(item.rank)} vehicle`,
      }
    case 'milestone':
      return { kind: `Reward for ${item.crates} crates`, name: item.name }
  }
}

export function describeChance(item) {
  if (item.type === 'milestone') return null
  if (item.guaranteed) return 'In every crate'
  if (item.rankChance) return `${item.rankChance}% of these are ${rankName(item.rank)}`
  return `${item.chance}% chance`
}
