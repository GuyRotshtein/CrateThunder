import { boosterPartsFor, picturesFor } from './icons/index.js'
import Picture from './Picture.jsx'

// Where the parts of a booster go, measured from the game. All of these are in pixels of
// the game's pictures, whose background is 196 by 196.
const BACKGROUND = 196

// The SL or RP icon, by its center.
const CURRENCY = { x: 144, y: 148, height: 100 }

// The number, by its center. It goes up by `slope` pixels for every pixel to the right.
// Numbers wider than `maxWidth`, like +500%, get smaller to fit.
const NUMBER = { x: 92, y: 92, slope: 0.16, maxWidth: 95 }

// The height of each character, and how far its center is from the one before it.
const PLUS = { height: 32, distance: 0 }
const FIRST_DIGIT = { height: 48, distance: 25 }
const DIGIT = { height: 48, distance: 26 }
const PERCENT = { height: 44, distance: 31.5 }

const percent = (pixels) => `${(pixels / BACKGROUND) * 100}%`

const place = ({ x, y, height }) => ({
  left: percent(x),
  top: percent(y),
  height: percent(height),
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
    return place({
      x: NUMBER.x + offset * scale,
      y: NUMBER.y - offset * scale * NUMBER.slope,
      height: height * scale,
    })
  })
}

// The picture of a reward. A booster's is put together from its background, one
// picture per character of its number, and the icon of its currency.
export default function RewardPicture({ item, crate, className = '' }) {
  const sources = picturesFor(item, crate)
  const parts = boosterPartsFor(item)
  if (!parts) return <Picture className={className} sources={sources} />
  const places = placeNumber(parts.number.length)
  return (
    <span className={`${className} booster-picture`}>
      <Picture sources={sources} />
      {parts.number.map((src, index) => (
        <img key={index} className="part" src={src} alt="" style={places[index]} />
      ))}
      <img className="part" src={parts.currency} alt="" style={place(CURRENCY)} />
    </span>
  )
}
