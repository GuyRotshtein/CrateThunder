import { boosterPartsFor, picturesFor } from './icons/index.js'
import Picture from './Picture.jsx'

// Where the parts of a booster go, measured from the game. Everything except the tilt is
// in percent of the background picture.

// The SL or RP icon, by its top left corner.
const CURRENCY = { left: 48, top: 50, height: 51 }

const NUMBER = {
  // The middle of the number, from the left and from the top.
  x: 48,
  y: 46,
  // The height of the digits.
  height: 16.5,
  // Roughly how wide the number may get. Longer numbers, like +500%, get smaller to fit.
  width: 70,
  // In degrees. Negative tilts it up to the right. The + and % pictures are already
  // tilted, so they aren't turned.
  tilt: -10,
}

// The picture of a reward. A booster's is put together from its background, one
// picture per character of its number, and the icon of its currency.
export default function RewardPicture({ item, crate, className = '' }) {
  const sources = picturesFor(item, crate)
  const parts = boosterPartsFor(item)
  if (!parts) return <Picture className={className} sources={sources} />
  const { currency, number } = parts
  return (
    <span className={`${className} booster-picture`}>
      <Picture sources={sources} />
      <span
        className="number"
        style={{
          left: `${NUMBER.x}%`,
          top: `${NUMBER.y}%`,
          height: `${Math.min(NUMBER.height, NUMBER.width / number.length)}%`,
          '--tilt': `${NUMBER.tilt}deg`,
        }}
      >
        {number.map(({ name, src }, index) => (
          <img key={index} className={name} src={src} alt="" />
        ))}
      </span>
      <img
        className="currency"
        src={currency}
        alt=""
        style={{
          left: `${CURRENCY.left}%`,
          top: `${CURRENCY.top}%`,
          height: `${CURRENCY.height}%`,
        }}
      />
    </span>
  )
}
