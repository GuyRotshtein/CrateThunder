import {
  boosterCharacters,
  iconNames,
  ORDER_BACKGROUND,
  WAGER_BACKGROUND,
} from '../iconNames.js'
import { orders } from '../orders.js'
import { largeWikiPicture, smallWikiPicture } from '../vehicles/pictures.js'
import { wagers } from '../wagers.js'

const files = import.meta.glob('./**/*.{svg,jpg,webp,avif,png}', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
})

// If an icon has several files, the type listed last wins. That way a real .png
// takes over from its .svg placeholder.
const TYPES = ['svg', 'jpg', 'webp', 'avif', 'png']

const urls = new Map()
for (const type of TYPES) {
  for (const [path, url] of Object.entries(files)) {
    if (path.endsWith(`.${type}`)) {
      urls.set(path.slice('./'.length, -`.${type}`.length), url)
    }
  }
}

const existing = (names) => names.map((name) => urls.get(name)).filter(Boolean)

// The pictures for a reward, best first. If one fails to load, the next one is used.
export function picturesFor(item, crate) {
  const names = iconNames(item, crate)
  if (item.type === 'skin' || item.picture) {
    return [
      ...existing(item.icon ? [item.icon] : []),
      ...[item.picture, item.thumb].filter(Boolean),
      ...(item.vehicle ? [largeWikiPicture(item.vehicle.id)] : []),
      ...existing(['item']),
    ]
  }
  if (item.type !== 'vehicle' || !item.id) return existing(names)
  return [
    ...existing(names.filter((name) => name !== 'vehicle')),
    largeWikiPicture(item.id),
    ...existing(['vehicle']),
  ]
}

// Shown on coupons, next to the text about the Market.
export const marketIcon = urls.get('items_marketplace')

// What goes on a booster's background: the icon of its currency, and its number as one
// picture per character. Nothing does if the reward has an `icon` of its own, which is
// already the whole picture.
export function boosterPartsFor(item) {
  if (item.type !== 'booster' || urls.has(item.icon)) return null
  return {
    currency: urls.get(`booster_${item.currency.toLowerCase()}`),
    number: boosterCharacters(item.percent).map((name) => urls.get(`digits/${name}`)),
  }
}

// The icon that goes on the star of an order, if the star is its picture.
export function orderIconFor(item) {
  if (item.type !== 'order' || urls.has(item.icon) || !urls.has(ORDER_BACKGROUND)) return null
  return urls.get(`orders/${orders[item.name]?.icon}`)
}

// The Silver Lions or Golden Eagles icon, to put on other pictures.
const currencyIcon = (currency) =>
  urls.get(currency === 'GE' ? 'items_eagles' : 'items_warpoints')

// The small icon after the amount of a reward, for Silver Lions and boosters.
export function currencyIconFor(item) {
  if (item.type === 'silver') return currencyIcon('SL')
  if (item.type === 'booster') return urls.get(`booster_${item.currency.toLowerCase()}`)
  return null
}

// What goes on the medal of a wager, if the medal is its picture: the icon on the ribbon,
// the count in front of it, and what the wager pays.
export function wagerPartsFor(item) {
  const wager = wagers[item.name]
  if (item.type !== 'wager' || !wager) return null
  if (urls.has(item.icon) || !urls.has(WAGER_BACKGROUND)) return null
  return {
    icon: urls.get(`wagers/${wager.icon}`),
    count: wager.count,
    currency: currencyIcon(wager.currency),
  }
}

// The small side view of a vehicle, as in the game's vehicle list.
export const sidePicturesFor = ({ id }) => [
  ...existing([`vehicles/${id}`]),
  smallWikiPicture(id),
  ...existing(['vehicle']),
]

// The picture of a reward where many show at once. Skins have a smaller file for that.
export const smallPicturesFor = (item, crate) => [
  ...(item.thumb && !urls.has(item.icon) ? [item.thumb] : []),
  ...picturesFor(item, crate),
]

const TYPE_ICONS = { skin: 'item_type_skin', vehicle: 'item_type_blueprints' }

// The small icon for the type of a coupon.
export const typeIconFor = ({ type }) => urls.get(TYPE_ICONS[type] ?? 'item')
