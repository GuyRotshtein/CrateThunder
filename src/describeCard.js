import { formatNumber, plural, rankName } from './format.js'
import { orders } from './orders.js'
import { wagers } from './wagers.js'

const CURRENCIES = { RP: 'Research Points', SL: 'Silver Lions' }

function describeVehicle({ status, rank, retired, description }) {
  const type = [status && `${status} vehicle`, rank && rankName(rank)]
  return [
    type.some(Boolean) && `${type.filter(Boolean).join(', ')}.`,
    retired && 'No longer sold in the game.',
    description,
  ]
    .filter(Boolean)
    .join(' ')
}

function describe(item) {
  switch (item.type) {
    case 'premium':
      return 'You earn more Silver Lions and Research Points in battles while it is active.'
    case 'booster':
      return `Adds ${item.percent}% to the ${CURRENCIES[item.currency]} you earn, for ${plural(item.matches, 'match', 'matches')}.`
    case 'backup':
      return 'Each one lets you take a vehicle into the same battle once more after losing it.'
    case 'talisman':
      return `Gives one ${rankName(item.rank)} vehicle a permanent Research Points bonus.`
    case 'order':
      return orders[item.name]
    case 'refund':
      return `You already own every ${rankName(item.rank)} vehicle in this crate, so you get its price back.`
    case 'milestone':
      return `A reward for opening ${item.crates} of this crate.`
    case 'vehicle':
      return describeVehicle(item)
    default:
      return undefined
  }
}

function titleOf(item, crate) {
  switch (item.type) {
    case 'silver':
      return `${formatNumber(item.amount)} Silver Lions`
    case 'gold':
      return `${formatNumber(item.amount)} Golden Eagles`
    case 'premium':
      return `Premium account: ${plural(item.amount, 'day')}`
    case 'booster':
      return `+${item.percent}% ${item.currency} booster`
    case 'backup':
      return `Universal backup ×${item.amount}`
    case 'talisman':
      return `${rankName(item.rank)} vehicle talisman`
    case 'refund':
      return `${crate.category.formatPrice(item.amount)} refund`
    case 'wager':
      return `${item.name} wager`
    case 'order':
      return `Order “${item.name}”`
    case 'vehicle':
      return item.nation ? `${item.name} (${item.nation})` : item.name
    default:
      return item.name
  }
}

// What the info card of an item says. A reward with its own `description` in the crate
// file or in vehicles.json shows that.
export function describeCard(item, crate) {
  return {
    title: titleOf(item, crate),
    kind: item.type === 'item' ? item.kind : undefined,
    text: item.type === 'vehicle' ? describe(item) : (item.description ?? describe(item)),
    tags: [item.rarity, ...(item.tags ?? [])].filter(Boolean),
    wager: item.type === 'wager' ? wagers[item.name] : undefined,
  }
}
