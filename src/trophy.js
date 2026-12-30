// How many items the reel shows before the one it stops on, and after it.
const BEFORE = 50
const AFTER = 5

function shuffle(items, random) {
  const shuffled = [...items]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

const isSame = (a, b) => a.type === b.type && a.id === b.id && a.thumb === b.thumb && a.name === b.name

// The items on the reel, in order, and the index of the one that was won. The others are
// only for show, so the reel doesn't change what a crate gives.
export function makeReel(contents, won, random = Math.random) {
  const others = contents.filter((item) => !isSame(item, won))
  const reel = []
  while (reel.length < BEFORE + AFTER) reel.push(...shuffle(others, random))
  reel.length = BEFORE + AFTER
  reel.splice(BEFORE, 0, won)
  return { reel, wonIndex: BEFORE }
}

const sortName = ({ vehicle, name }) => vehicle && `${vehicle.name} ${name ?? ''}`

// Everything a trophy can give, as on the Market: the skins from A to Z, then the rest.
export function trophyContents(crate) {
  const items = crate.prizes.flatMap(({ oneOf }) => oneOf)
  const skins = items
    .filter(({ type }) => type === 'skin')
    .toSorted((a, b) => {
      const [first, second] = [sortName(a), sortName(b)]
      if (!first || !second) return Number(!first) - Number(!second)
      return first.localeCompare(second)
    })
  return [...skins, ...items.filter(({ type }) => type !== 'skin')]
}
