import { iconNames } from '../iconNames.js'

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

export function iconFor(item, crate) {
  return urls.get(iconNames(item, crate).find((name) => urls.has(name)))
}
