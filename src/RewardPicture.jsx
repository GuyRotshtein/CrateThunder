import { boosterPartsFor, orderIconFor, picturesFor } from './icons/index.js'
import Picture from './Picture.jsx'

// Where the parts of a picture go, measured from the game. All of these are in pixels of
// the game's pictures, which have these widths and heights as a background.
const BOOSTER_SIZE = 196
const ORDER_SIZE = 208

// The icon on the star of an order, by its center.
const ORDER_ICON = { x: 105, y: 105, height: 112 }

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
  left: `${(x / size) * 100}%`,
  top: `${(y / size) * 100}%`,
  height: `${(height / size) * 100}%`,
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
  const booster = boosterPartsFor(item)
  if (!booster) return []
  const places = placeNumber(booster.number.length)
  return [
    ...booster.number.map((src, index) => ({ src, style: places[index] })),
    { src: booster.currency, style: place(CURRENCY, BOOSTER_SIZE) },
  ]
}

// The picture of a reward. Boosters and orders are put together from a background, and
// the pictures that go on top of it.
export default function RewardPicture({ item, crate, className = '' }) {
  const sources = picturesFor(item, crate)
  const parts = partsFor(item)
  if (parts.length === 0) return <Picture className={className} sources={sources} />
  return (
    <span className={`${className} layered-picture`}>
      <Picture sources={sources} />
      {parts.map(({ src, style }, index) => (
        <img key={index} className="part" src={src} alt="" style={style} />
      ))}
    </span>
  )
}
