import { useEffect, useId, useRef, useState } from 'react'
import { describeChance, describeItem } from './describeItem.js'
import { flagFor } from './flags/index.js'
import { currencyIconFor } from './icons/index.js'
import RewardCard from './RewardCard.jsx'
import RewardPicture from './RewardPicture.jsx'

// The rewards of one purchase in a row. Each one shows an info card when the mouse is
// over it, when it's tapped, or when it has the keyboard focus. While `revealing`,
// they appear one by one, and a reward has no card until it's fully shown.
export default function Rewards({ items, crate, showOdds, revealing, revealDelay, revealMs }) {
  // Which reward has the card: { index, pinned }.
  const [active, setActive] = useState(null)
  const pinned = active?.pinned ?? false

  useEffect(() => {
    if (!active) return
    const onKeyDown = (event) => event.key === 'Escape' && setActive(null)
    const onPointerDown = (event) => {
      if (!event.target.closest('.reward button, .reward-card')) setActive(null)
    }
    document.addEventListener('keydown', onKeyDown)
    if (pinned) document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [active, pinned])

  return (
    <ul className={revealing ? 'rewards revealing' : 'rewards'}>
      {items.map((item, index) => (
        <Reward
          key={index}
          item={item}
          crate={crate}
          showOdds={showOdds}
          revealing={revealing}
          delay={revealDelay(index)}
          duration={revealMs}
          active={active?.index === index ? active : null}
          onOpen={(pinned) => setActive({ index, pinned })}
          onClose={() => setActive((current) => (current?.index === index ? null : current))}
        />
      ))}
    </ul>
  )
}

// Keeps the reward being revealed in view when the row is too wide for the screen.
function scrollToReward(reward) {
  const row = reward.parentElement
  const { left, width } = reward.getBoundingClientRect()
  const rowBox = row.getBoundingClientRect()
  const offset = left + width / 2 - (rowBox.left + rowBox.width / 2)
  row.scrollBy({ left: offset, behavior: 'smooth' })
}

function Reward({
  item,
  crate,
  showOdds,
  revealing,
  delay,
  duration,
  active,
  onOpen,
  onClose,
}) {
  const cardId = useId()
  const picture = useRef(null)
  const [shown, setShown] = useState(false)
  const revealed = shown || !revealing
  const { kind, name, detail } = describeItem(item, crate)
  const chance = showOdds && describeChance(item, crate)
  const currencyIcon = currencyIconFor(item)
  // The vehicle itself, or the one a skin is for.
  const vehicle = item.type === 'vehicle' ? item : item.vehicle
  const flag = vehicle && flagFor(vehicle.nation)

  // A pinned card stays when the mouse moves, which also happens right after a tap.
  const onHover = (event, change) => {
    if (event.pointerType === 'mouse' && !active?.pinned) change()
  }

  // A mouse already shows the card by being over the reward, so only a tap or the
  // keyboard toggles it.
  function onClick(event) {
    if (event.nativeEvent.pointerType === 'mouse') return
    if (active?.pinned) onClose()
    else onOpen(true)
  }

  return (
    <li
      className={`reward ${item.type}${item.rarity === 'Ultra Rare' ? ' rare' : ''}`}
      style={{ '--delay': `${delay}ms`, '--duration': `${duration}ms` }}
      onPointerEnter={(event) => onHover(event, () => onOpen(false))}
      onPointerLeave={(event) => onHover(event, onClose)}
    >
      <button
        type="button"
        disabled={!revealed}
        aria-describedby={active && revealed ? cardId : undefined}
        onClick={onClick}
        onFocus={(event) => event.target.matches(':focus-visible') && onOpen(false)}
        onBlur={onClose}
      >
        <span
          ref={picture}
          className="picture"
          onAnimationStart={(event) => scrollToReward(event.currentTarget.closest('li'))}
          onAnimationEnd={() => setShown(true)}
        >
          <RewardPicture item={item} crate={crate} />
        </span>
        <strong>
          {flag && <img className="flag" src={flag} alt={vehicle.nation} />}
          {name}
          {currencyIcon && (
            <img className="currency" src={currencyIcon} alt={item.currency ?? 'SL'} />
          )}
        </strong>
        {kind && <span>{kind}</span>}
        {detail && item.type !== 'vehicle' && <span>{detail}</span>}
        {/* When switched on during the reveal, it shouldn't wait for its delay again. */}
        {chance && (
          <span className="chance" style={revealed ? { animation: 'none' } : undefined}>
            {chance}
          </span>
        )}
      </button>
      {active && revealed && (
        <RewardCard
          id={cardId}
          item={item}
          crate={crate}
          anchor={picture}
          pinned={active.pinned}
        />
      )}
    </li>
  )
}
