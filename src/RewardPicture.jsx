import { boosterPartsFor, picturesFor } from './icons/index.js'
import Picture from './Picture.jsx'

// Where the parts of a booster go, measured from the game. Everything except the tilt is
// in percent of the background picture.

// The SL or RP icon, by its top left corner.
const CURRENCY = { left: 48, top: 50, height: 51 }

const NUMBER = {
  // The middle of the number, from the left and from the top.
  x: 47,
  y: 45.5,
  // The height of the digits.
  height: 17,
  // Roughly how wide the number may get. Longer numbers, like +500%, get smaller to fit.
  width: 68,
  // In degrees. Negative tilts it up to the right.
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
          rotate: `${NUMBER.tilt}deg`,
        }}
      >
        {number.map(({ name, src }, index) => (
          <img
            key={index}
            className={name === 'plus' ? 'plus' : undefined}
            src={src}
            alt=""
          />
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
