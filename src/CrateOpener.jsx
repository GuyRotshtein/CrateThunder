import { useEffect, useEffectEvent, useRef, useState } from 'react'
import AmountPicker from './AmountPicker.jsx'
import { describeItem } from './describeItem.js'
import { formatNumber, plural } from './format.js'
import { picturesFor } from './icons/index.js'
import { newInventory, openCrates } from './openCrate.js'
import PurchaseDialog from './PurchaseDialog.jsx'
import Rewards from './Rewards.jsx'
import { sortRewards } from './sortRewards.js'

// Matches the length of the crate-open animation in index.css.
const OPENING_MS = 1200
// How long each reward takes to go from a dark shape to fully shown.
const REVEAL_MS = 500
// The pause between one reward being fully shown and the next one starting.
const REVEAL_PAUSE_MS = 250

const revealDelay = (index) => index * (REVEAL_MS + REVEAL_PAUSE_MS)

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function CrateOpener({ crate, showOdds, inventory, onInventoryChange }) {
  const [amount, setAmount] = useState(1)
  // 'idle', then 'confirming', 'opening' and 'revealing' for each purchase.
  const [phase, setPhase] = useState('idle')
  const [items, setItems] = useState([])
  // The inventory from before the last purchase, shown until its rewards are revealed.
  const [previous, setPrevious] = useState(inventory)
  const scene = useRef(null)
  // What the crates being opened give, until the opening animation ends.
  const result = useRef(null)

  const opening = phase === 'opening'
  const busy = opening || phase === 'revealing'
  const showRewards = items.length > 0 && !opening
  const shownInventory = phase === 'revealing' ? previous : inventory

  function startOpening() {
    result.current = openCrates(crate, inventory, amount)
    // Loads the pictures during the animation, so they're ready when the rewards appear.
    for (const item of result.current.items) {
      new Image().src = picturesFor(item, crate)[0]
    }
    setPhase('opening')
  }

  function finishOpening(nextPhase) {
    setItems(sortRewards(result.current.items))
    setPrevious(inventory)
    onInventoryChange(result.current.inventory)
    setPhase(nextPhase)
  }

  function skip() {
    if (opening) finishOpening('idle')
    else setPhase('idle')
  }

  const goOn = useEffectEvent(() => {
    if (opening) finishOpening(prefersReducedMotion() ? 'idle' : 'revealing')
    else setPhase('idle')
  })

  useEffect(() => {
    if (!busy) return
    const delay = opening ? OPENING_MS : revealDelay(items.length - 1) + REVEAL_MS
    const timer = setTimeout(() => goOn(), delay)
    return () => clearTimeout(timer)
  }, [busy, opening, items])

  // The rewards appear above the button, which can be out of view on a small screen.
  useEffect(() => {
    if (opening) scene.current.scrollIntoView({ block: 'nearest' })
  }, [opening])

  function reset() {
    setItems([])
    onInventoryChange(newInventory)
  }

  return (
    <>
      <section className="opener">
        <div ref={scene} className={showRewards ? 'scene' : 'scene glow'} aria-live="polite">
          {showRewards ? (
            <Rewards
              items={items}
              crate={crate}
              showOdds={showOdds}
              revealing={phase === 'revealing'}
              revealDelay={revealDelay}
              revealMs={REVEAL_MS}
            />
          ) : (
            <img
              className={opening ? 'crate opening' : 'crate'}
              src={crate.image}
              alt=""
              width="240"
              height="200"
            />
          )}
        </div>
        <div className="banner">
          <h2>
            {crate.name} {crate.year}
          </h2>
        </div>
        {crate.maxOpen > 1 && !busy && (
          <AmountPicker amount={amount} max={crate.maxOpen} onChange={setAmount} />
        )}
        {/* One button for both, so it keeps the keyboard focus when it changes. */}
        <button
          className={busy ? 'skip' : 'open'}
          onClick={busy ? skip : () => setPhase('confirming')}
        >
          {busy ? 'Skip' : crate.category.openLabel(crate.price, amount)}
        </button>
        <p className="note">
          Simulated, with{' '}
          {crate.source ? <a href={crate.source}>{crate.odds} odds</a> : `${crate.odds} odds`}
        </p>
      </section>

      {phase === 'confirming' && (
        <PurchaseDialog
          crate={crate}
          amount={amount}
          onConfirm={startOpening}
          onCancel={() => setPhase('idle')}
        />
      )}

      {shownInventory.opened > 0 && (
        <Inventory
          crate={crate}
          inventory={shownInventory}
          onReset={reset}
          disabled={busy}
        />
      )}
    </>
  )
}

const TOTAL_LABELS = {
  silver: 'Silver Lions won',
  gold: 'Golden Eagles won',
  premium: 'Premium days',
  'booster RP': 'RP boosters',
  'booster SL': 'SL boosters',
  backup: 'Universal backups',
  talisman: 'Talismans',
}

// Lists each collected item once, with how many times it dropped.
function countCollection(collection, crate) {
  const entries = new Map()
  for (const item of collection) {
    const { kind, name, detail } = describeItem(item, crate)
    const key = item.id ?? `${kind}|${name}|${detail}`
    const count = (entries.get(key)?.count ?? 0) + 1
    entries.set(key, { key, name, detail: detail || kind, count })
  }
  return [...entries.values()]
}

function Inventory({ crate, inventory, onReset, disabled }) {
  const { opened, spent, totals, collection } = inventory
  const stats = [
    [crate.category.spentLabel, spent],
    ...Object.entries(TOTAL_LABELS)
      .filter(([type]) => totals[type])
      .map(([type, label]) => [label, totals[type]]),
  ]
  return (
    <section className="inventory">
      <h2>{plural(opened, 'crate')} opened</h2>
      <dl>
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{formatNumber(value)}</dd>
          </div>
        ))}
      </dl>
      {collection.length > 0 && (
        <ul className="collection">
          {countCollection(collection, crate).map(({ key, name, detail, count }) => (
            <li key={key}>
              {name}
              {count > 1 && ` ×${count}`} {detail && <span>{detail}</span>}
            </li>
          ))}
        </ul>
      )}
      <button className="reset" onClick={onReset} disabled={disabled}>
        Start over
      </button>
    </section>
  )
}
