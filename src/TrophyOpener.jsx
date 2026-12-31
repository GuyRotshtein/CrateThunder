import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { describeChance, couponName } from './describeItem.js'
import { smallPicturesFor, typeIconFor } from './icons/index.js'
import Inventory from './Inventory.jsx'
import { newInventory, openCrate } from './openCrate.js'
import Picture from './Picture.jsx'
import PurchaseDialog from './PurchaseDialog.jsx'
import { rarityClass } from './rarity.js'
import RewardCard from './RewardCard.jsx'
import { playSound, prepareSounds } from './sounds/index.js'
import { makeReel, stopOffset, trophyContents } from './trophy.js'

// How many items show before "Show" is pressed.
const PREVIEW = 12
// How long the reel spins, slowing down all the way. Then it rests for a moment, and moves
// to the middle of the item it stopped on.
const SPIN_MS = 10500
const REST_MS = 300
const SETTLE_MS = 467
const TOTAL_MS = SPIN_MS + REST_MS + SETTLE_MS
// The width of an item on the reel, with its gap. Matches .reel in index.css.
const CELL = 132
// The shortest time between two ticks, so they don't blur together at full speed.
const TICK_MS = 50

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The page of a crate with `layout: 'trophy'`, like a trophy on the Market.
export default function TrophyOpener({ crate, showOdds, sound, inventory, onInventoryChange }) {
  const contents = useMemo(() => trophyContents(crate), [crate])
  const [expanded, setExpanded] = useState(false)
  const [confirming, setConfirming] = useState(false)
  // What is being opened: { reel, wonIndex, inventory }.
  const [opening, setOpening] = useState(null)

  function startConfirming() {
    if (sound) prepareSounds()
    setConfirming(true)
  }

  function open() {
    const result = openCrate(crate, inventory)
    setConfirming(false)
    setOpening({ ...makeReel(contents, result.items[0]), inventory: result.inventory })
  }

  return (
    <>
      <section className="trophy">
        <h2>
          {crate.name} {crate.year}
        </h2>
        <div className="trophy-picture">
          <img src={crate.image} alt="" width="320" height="260" />
          {crate.keyImage && <img className="trophy-key" src={crate.keyImage} alt="" />}
        </div>
        <div className="contents">
          <div className="contents-bar">
            <h3>Contains one of the following items:</h3>
            <button
              className={expanded ? 'expanded' : ''}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Hide' : 'Show'}
            </button>
          </div>
          <ul>
            {(expanded ? contents : contents.slice(0, PREVIEW)).map((item) => (
              <ContentsItem key={item.id ?? item.thumb ?? item.name} item={item} crate={crate} />
            ))}
          </ul>
        </div>
        <button className="open" onClick={startConfirming}>
          Consume ({crate.category.formatPrice(crate.price)})
        </button>
        <p className="note">
          Simulated, with{' '}
          {crate.source ? <a href={crate.source}>{crate.odds} odds</a> : `${crate.odds} odds`}
        </p>
      </section>

      {confirming && (
        <PurchaseDialog
          crate={crate}
          amount={1}
          onConfirm={open}
          onCancel={() => setConfirming(false)}
        />
      )}
      {opening && (
        <ReelDialog
          {...opening}
          crate={crate}
          showOdds={showOdds}
          sound={sound}
          onStop={() => onInventoryChange(opening.inventory)}
          onClose={() => setOpening(null)}
        />
      )}

      {inventory.opened > 0 && (
        <Inventory
          crate={crate}
          inventory={inventory}
          onReset={() => onInventoryChange(newInventory)}
        />
      )}
    </>
  )
}

function ContentsItem({ item, crate }) {
  const button = useRef(null)
  const [active, setActive] = useState(false)
  return (
    <li>
      <button
        ref={button}
        className={rarityClass(item)}
        aria-label={couponName(item)}
        onPointerEnter={() => setActive(true)}
        onPointerLeave={() => setActive(false)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
      >
        <Picture sources={smallPicturesFor(item, crate)} />
      </button>
      {active && <RewardCard item={item} crate={crate} anchor={button} />}
    </li>
  )
}

function ReelDialog({ reel, wonIndex, crate, showOdds, sound, onStop, onClose }) {
  const dialog = useRef(null)
  const strip = useRef(null)
  const spin = useRef(null)
  const [stopped, setStopped] = useState(false)
  const won = reel[wonIndex]

  // The crate only counts as opened once the reel shows what it gave.
  const stop = useEffectEvent(() => {
    setStopped(true)
    onStop()
  })

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
    const position = (cells) => ({ transform: `translateX(${-cells * CELL}px)` })
    const middle = wonIndex + 0.5
    const nearMiddle = position(middle + stopOffset())
    const animation = strip.current.animate(
      [
        { ...position(2), easing: 'cubic-bezier(0.33, 1, 0.68, 1)' },
        { ...nearMiddle, offset: SPIN_MS / TOTAL_MS },
        { ...nearMiddle, offset: (SPIN_MS + REST_MS) / TOTAL_MS, easing: 'ease-in-out' },
        position(middle),
      ],
      { duration: prefersReducedMotion() ? 0 : TOTAL_MS, fill: 'forwards' },
    )
    let frame
    let lastItem = null
    let lastTick = 0
    // Ticks whenever another item reaches the middle.
    function tick(now) {
      frame = requestAnimationFrame(tick)
      const { m41 } = new DOMMatrix(getComputedStyle(strip.current).transform)
      const item = Math.floor(-m41 / CELL)
      if (item === lastItem || now - lastTick < TICK_MS) return
      if (lastItem !== null) playSound('reel_tick')
      lastItem = item
      lastTick = now
    }
    if (sound) frame = requestAnimationFrame(tick)
    animation.onfinish = () => {
      cancelAnimationFrame(frame)
      if (sound) playSound('reel_land')
      stop()
    }
    spin.current = animation
    return () => {
      cancelAnimationFrame(frame)
      animation.cancel()
    }
  }, [wonIndex, sound])

  return (
    <dialog
      ref={dialog}
      className="reel-dialog"
      aria-label="You have opened the chest"
      onCancel={(event) => {
        event.preventDefault()
        if (stopped) onClose()
        else spin.current.finish()
      }}
    >
      <header>
        <h2>You have opened the chest</h2>
        {stopped && (
          <button className="close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        )}
      </header>
      <div className="reel">
        <ul ref={strip}>
          {reel.map((item, index) => (
            <li key={index} className={rarityClass(item)}>
              <Picture sources={smallPicturesFor(item, crate)} />
            </li>
          ))}
        </ul>
      </div>
      <div className="received" role="status">
        {stopped && (
          <>
            <p>You have received:</p>
            <p className={rarityClass(won)}>
              <img src={typeIconFor(won)} alt="" />
              {couponName(won)}
            </p>
            {showOdds && <p className="chance">{describeChance(won, crate)}</p>}
          </>
        )}
      </div>
      <footer>
        {/* One button for both, so it keeps the keyboard focus when it changes. */}
        <button onClick={stopped ? onClose : () => spin.current.finish()}>
          {stopped ? 'Ok' : 'Skip'}
        </button>
      </footer>
    </dialog>
  )
}
