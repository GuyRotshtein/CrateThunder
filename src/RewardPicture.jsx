import { boosterPartsFor, orderIconFor, picturesFor, wagerPartsFor } from './icons/index.js'
import Picture from './Picture.jsx'

// Where the parts of a picture go, measured from the game. All of these are in pixels of
// the game's pictures, whose backgrounds are this big.
const BOOSTER_SIZE = { width: 196, height: 196 }
const ORDER_SIZE = { width: 208, height: 208 }
const WAGER_SIZE = { width: 176, height: 214 }

// The icon on the star of an order, by its center.
const ORDER_ICON = { x: 105, y: 105, height: 112 }

// The icon on the ribbon of a wager, by its center. A count in front of it moves it to
// the right, by `shift` for each digit.
const WAGER_ICON = { x: 88, y: 24, height: 48, shift: 6.5 }
const WAGER_COUNT = { x: 67.5, y: 38, fontSize: 28 }

// The SL or GE icon above the hands of a wager, by its center.
const WAGER_CURRENCY = { x: 88, y: 87, height: 72 }

// The SL or RP icon of a booster, by its center.
const CURRENCY = { x: 144, y: 148, height: 100 }

// The number of a booster, by its center. It goes up by `slope` pixels for every pixel to the right.
// Numbers wider than `maxWidth`, like +500%, get smaller to fit.
const NUMBER = { x: 92, y: 92, slope: 0.16, maxWidth: 95 }

// The height of each character, and how far its center is from the one before it.
const PLUS = { height: 32, distance: 0 }
const FIRST_DIGIT = { height: 48, distance: 25 }
const DIGIT = { height: 48, distance: 26 }
const PERCENT = { height: 44, distance: 31.5 }

const place = ({ x, y, height }, size) => ({
  left: `${(x / size.width) * 100}%`,
  top: `${(y / size.height) * 100}%`,
  height: `${(height / size.height) * 100}%`,
})

function sizeOf(index, count) {
  if (index === 0) return PLUS
  if (index === count - 1) return PERCENT
  return index === 1 ? FIRST_DIGIT : DIGIT
}

// Where each character of a number goes, from the + to the %.
function placeNumber(count) {
  const sizes = Array.from({ length: count }, (_, index) => sizeOf(index, count))
  const width = sizes.reduce((sum, { distance }) => sum + distance, 0)
  const scale = Math.min(1, NUMBER.maxWidth / width)
  let offset = -width / 2
  return sizes.map(({ height, distance }) => {
    offset += distance
    const x = NUMBER.x + offset * scale
    const y = NUMBER.y - offset * scale * NUMBER.slope
    return place({ x, y, height: height * scale }, BOOSTER_SIZE)
  })
}

// The pictures that go on top of the background, for the rewards that have any.
function partsFor(item) {
  const orderIcon = orderIconFor(item)
  if (orderIcon) return [{ src: orderIcon, style: place(ORDER_ICON, ORDER_SIZE) }]
  const wager = wagerPartsFor(item)
  if (wager) {
    const x = WAGER_ICON.x + String(wager.count ?? '').length * WAGER_ICON.shift
    return [
      { src: wager.icon, style: place({ ...WAGER_ICON, x }, WAGER_SIZE) },
      { src: wager.currency, style: place(WAGER_CURRENCY, WAGER_SIZE) },
    ]
  }
  const booster = boosterPartsFor(item)
  if (!booster) return []
  const places = placeNumber(booster.number.length)
  return [
    ...booster.number.map((src, index) => ({ src, style: places[index] })),
    { src: booster.currency, style: place(CURRENCY, BOOSTER_SIZE) },
  ]
}

// The number on the ribbon of a wager, such as 5 for 'Destroy 5 Units'.
function WagerCount({ count }) {
  return (
    <svg viewBox={`0 0 ${WAGER_SIZE.width} ${WAGER_SIZE.height}`} aria-hidden="true">
      <text {...WAGER_COUNT} textAnchor="middle">
        {count}
      </text>
    </svg>
  )
}

// The picture of a reward. Boosters, orders and wagers are put together from a
// background, and the pictures that go on top of it.
export default function RewardPicture({ item, crate, className = '' }) {
  const sources = picturesFor(item, crate)
  const parts = partsFor(item)
  const count = wagerPartsFor(item)?.count
  if (parts.length === 0) return <Picture className={className} sources={sources} />
  return (
    <span className={`${className} layered-picture`}>
      <Picture sources={sources} />
      {parts.map(({ src, style }, index) => (
        <img key={index} className="part" src={src} alt="" style={style} />
      ))}
      {count && <WagerCount count={count} />}
    </span>
  )
}
