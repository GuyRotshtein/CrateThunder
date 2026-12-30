import { boosterCharacters, iconNames } from '../iconNames.js'
import { largeWikiPicture, smallWikiPicture } from '../vehicles/pictures.js'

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
  if (item.type !== 'vehicle' || !item.id) return existing(names)
  return [
    ...existing(names.filter((name) => name !== 'vehicle')),
    largeWikiPicture(item.id),
    ...existing(['vehicle']),
  ]
}

// What goes on a booster's background: the icon of its currency, and its number as one
// picture per character. Nothing does if the reward has an `icon` of its own, which is
// already the whole picture.
export function boosterPartsFor(item) {
  if (item.type !== 'booster' || urls.has(item.icon)) return null
  return {
    currency: urls.get(`booster_${item.currency.toLowerCase()}`),
    number: boosterCharacters(item.percent)
      .map((name) => ({ name, src: urls.get(`booster_numbers/${name}`) }))
      .filter(({ src }) => src),
  }
}

// The small side view of a vehicle, as in the game's vehicle list.
export const smallPicturesFor = ({ id }) => [
  ...existing([`vehicles/${id}`]),
  smallWikiPicture(id),
  ...existing(['vehicle']),
]
