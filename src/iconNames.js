import { orders } from './orders.js'
import { wagers } from './wagers.js'

// The star that the icon of an order goes on.
export const ORDER_BACKGROUND = 'orders/items_orders_bg'
// The medal that the icons of a wager go on.
export const WAGER_BACKGROUND = 'wagers/wager_background'

export function silverIcon(amount) {
  if (amount >= 1_000_000) return 'silver_1m'
  if (amount >= 100_000) return 'silver_100k'
  return 'silver_1k'
}

function refundIcon(item, crate) {
  switch (crate.category.id) {
    case 'ge':
      return 'golden_eagles'
    case 'sl':
      return silverIcon(item.amount)
    default:
      return 'key'
  }
}

function defaultIcons(item, crate) {
  switch (item.type) {
    case 'silver':
      return [silverIcon(item.amount)]
    case 'premium':
      return ['items_premium']
    case 'gold':
      return ['golden_eagles']
    case 'refund':
      return [refundIcon(item, crate)]
    case 'wager':
      return wagers[item.name] ? [WAGER_BACKGROUND, 'wager'] : ['wager']
    case 'order':
      return orders[item.name] ? [ORDER_BACKGROUND, 'order'] : ['order']
    case 'vehicle':
      return item.id
        ? [`vehicles/large/${item.id}`, `vehicles/${item.id}`, 'vehicle']
        : ['vehicle']
    case 'booster':
      return ['booster']
    case 'skin':
    case 'milestone':
      return ['item']
    default:
      return [item.type]
  }
}

// The characters of a booster's number, as file names in src/icons/digits.
export const boosterCharacters = (percent) => [
  'item_plus',
  ...[...String(percent)].map((digit) => `item_num_${digit}`),
  'item_percent',
]

// The icons that fit an item, best first, as paths in src/icons without the file
// extension. The later ones stand in while an earlier one has no file yet.
export function iconNames(item, crate) {
  const names = defaultIcons(item, crate)
  return item.icon ? [item.icon, ...names] : names
}
