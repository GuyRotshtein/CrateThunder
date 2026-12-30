import { numberPicturesFor, picturesFor } from './icons/index.js'
import Picture from './Picture.jsx'

// Where the number goes on a booster, measured from the game. Everything except the
// tilt is in percent of the background picture.
const NUMBER = {
  // The middle of the number, from the left and from the top.
  x: 43,
  y: 44,
  // The height of the digits.
  height: 17,
  // Roughly how wide the number may get. Longer numbers, like +500%, get smaller to fit.
  width: 68,
  // In degrees. Negative tilts it up to the right.
  tilt: -7,
}

// The picture of a reward. A booster's is put together from its background and one
// picture per character of its number.
export default function RewardPicture({ item, crate, className = '' }) {
  const sources = picturesFor(item, crate)
  const number = numberPicturesFor(item)
  if (number.length === 0) return <Picture className={className} sources={sources} />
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
    </span>
  )
}
