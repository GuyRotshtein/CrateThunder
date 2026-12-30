import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { describeCard } from './describeCard.js'
import { flagFor } from './flags/index.js'
import { formatNumber } from './format.js'
import { marketIcon, picturesFor, sidePicturesFor, typeIconFor } from './icons/index.js'
import Picture from './Picture.jsx'
import { rarityClass } from './rarity.js'
import RewardPicture from './RewardPicture.jsx'

// These have a smaller picture in the game, to leave room for their text.
const SMALL = ['wager', 'order', 'booster', 'backup']
// The space kept between the card and the edges of the window.
const MARGIN = 8

const clamp = (value, max) => Math.max(MARGIN, Math.min(value, max))

// Puts the card right of the reward's picture, or left of it if it doesn't fit there.
function place(card, anchor) {
  const { left, right, top, height } = anchor.getBoundingClientRect()
  const { offsetWidth, offsetHeight } = card
  const maxLeft = document.documentElement.clientWidth - offsetWidth - MARGIN
  const x = right <= maxLeft ? right : left - offsetWidth
  card.style.left = `${clamp(x, maxLeft)}px`
  card.style.top = `${clamp(top + height / 2, window.innerHeight - offsetHeight - MARGIN)}px`
}

// The card with a bigger picture and the details of a reward. `pinned` cards were
// opened with a tap or the keyboard, and can be scrolled.
export default function RewardCard({ id, item, crate, anchor, pinned }) {
  const card = useRef(null)
  const { title, kind, coupon, lines, amount, tags, wager } = describeCard(item, crate)

  useLayoutEffect(() => {
    const update = () => place(card.current, anchor.current)
    update()
    // The reward gets its width when its picture loads, which can be after the card opens.
    const observer = new ResizeObserver(update)
    observer.observe(anchor.current)
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [anchor])

  return createPortal(
    <div
      ref={card}
      id={id}
      role="tooltip"
      className={['reward-card', pinned && 'pinned', coupon && 'coupon'].filter(Boolean).join(' ')}
    >
      <strong className={`title ${rarityClass(item)}`}>
        {title}
      </strong>
      <RewardPicture
        className={SMALL.includes(item.type) ? 'small' : 'large'}
        item={item}
        crate={crate}
      />
      {coupon && (
        <>
          <p className="market">
            <img src={marketIcon} alt="" />
            This coupon can be sold on Marketplace
          </p>
          <p className="label">{coupon.text}</p>
        </>
      )}
      {coupon?.name && (
        <p className={`coupon-item ${rarityClass(item)}`}>
          <img src={typeIconFor(item)} alt="" />
          {coupon.name}
        </p>
      )}
      {kind && <p>{kind}</p>}
      {item.type === 'vehicle' && item.id && <VehicleRow vehicle={item} showClass={!coupon} />}
      {tags.length > 0 && (
        <p className="tags">
          Tags:{' '}
          {tags.map((tag, index) => (
            <span key={tag}>
              {index > 0 && ', '}
              <span className={tag === item.rarity ? rarityClass(item) : 'tag'}>{tag}</span>
            </span>
          ))}
        </p>
      )}
      {wager && <WagerDetails wager={wager} />}
      {lines.map(({ text, value, dim, gap }) => (
        <p key={text} className={[dim && 'label', gap && 'gap'].filter(Boolean).join(' ')}>
          {text} {value && <b>{value}</b>}
        </p>
      ))}
      {amount && (
        <p className="total">
          <Picture sources={picturesFor(item, crate)} />
          <b>{amount}</b>
        </p>
      )}
    </div>,
    document.body,
  )
}

function VehicleRow({ vehicle, showClass }) {
  const flag = flagFor(vehicle.nation)
  return (
    <div className="vehicle-row">
      {flag && <img className="flag" src={flag} alt={vehicle.nation} />}
      <div className="slot">
        <Picture sources={sidePicturesFor(vehicle)} />
        <span>
          {vehicle.name}
          <br />
          {vehicle.battleRating?.toFixed(1)}
        </span>
      </div>
      {showClass && <span>{vehicle.class}</span>}
    </div>
  )
}

function WagerDetails({ wager }) {
  const {
    text,
    maxStage,
    failedBattles,
    stake,
    condition,
    conditionNote,
    singleBattle,
    rewards,
    stageRewards,
    requirements,
  } = wager
  return (
    <>
      {text && <p>{text}</p>}
      {maxStage && (
        <p>
          Max. stage: <b>{maxStage}</b>
        </p>
      )}
      {failedBattles && (
        <p>
          Battles in which a new stage was not achieved: <b>{failedBattles}</b>
        </p>
      )}
      {stake && (
        <p>
          Stake: <b>{stake.map(formatNumber).join('-')} SL</b>
        </p>
      )}
      {condition && (
        <>
          <p className="label">Stage completing conditions:</p>
          <p>{condition}</p>
          {conditionNote && <p className="label">{conditionNote}</p>}
          {singleBattle && (
            <p className="label">
              The above conditions must be fulfilled within a single battle.
            </p>
          )}
        </>
      )}
      {rewards && (
        <>
          <p className="label">Rewards in SL:</p>
          <table>
            <thead>
              <tr>
                <th>Stage</th>
                <th>At min. stake</th>
                <th>At max. stake</th>
              </tr>
            </thead>
            <tbody>
              {rewards.map(([min, max], index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{formatNumber(min)}</td>
                  <td>{formatNumber(max)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      {stageRewards && (
        <>
          <p className="label">Rewards in GE:</p>
          <table>
            <thead>
              <tr>
                <th>Stage</th>
                <th>Reward</th>
              </tr>
            </thead>
            <tbody>
              {stageRewards.map(([stage, reward]) => (
                <tr key={stage}>
                  <td>{stage}</td>
                  <td>{formatNumber(reward)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      {requirements && (
        <>
          <p className="label">Wager has the following requirements:</p>
          {requirements.map((requirement) => (
            <p key={requirement}>{requirement}</p>
          ))}
        </>
      )}
    </>
  )
}
