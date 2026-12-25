import { useEffect, useEffectEvent, useState } from 'react'
import AmountPicker from './AmountPicker.jsx'
import { describeChance, describeItem } from './describeItem.js'
import { formatNumber, plural } from './format.js'
import { iconFor } from './icons/index.js'
import { newInventory, openCrates } from './openCrate.js'

// With more rewards than this, their cards are smaller and appear faster.
const MAX_LARGE_CARDS = 6

// Matches the length of the crate-open animation in index.css.
const OPENING_MS = 1200

export default function CrateOpener({ crate, inventory, onInventoryChange }) {
  const [items, setItems] = useState([])
  const [amount, setAmount] = useState(1)
  const [opening, setOpening] = useState(false)

  const finishOpening = useEffectEvent(() => {
    const result = openCrates(crate, inventory, amount)
    setItems(result.items)
    onInventoryChange(result.inventory)
    setOpening(false)
  })

  useEffect(() => {
    if (!opening) return
    const timer = setTimeout(() => finishOpening(), OPENING_MS)
    return () => clearTimeout(timer)
  }, [opening])

  function reset() {
    setItems([])
    onInventoryChange(newInventory)
  }

  return (
    <>
      <section className="opener">
        <div className="glow">
          <img
            className={opening ? 'crate opening' : 'crate'}
            src={crate.image}
            alt=""
            width="240"
            height="200"
          />
        </div>
        <div className="banner">
          <h2>
            {crate.name} {crate.year}
          </h2>
        </div>
        {crate.maxOpen > 1 && (
          <AmountPicker
            amount={amount}
            max={crate.maxOpen}
            onChange={setAmount}
            disabled={opening}
          />
        )}
        <button className="open" onClick={() => setOpening(true)} disabled={opening}>
          {opening ? 'Opening…' : crate.category.openLabel(crate.price, amount)}
        </button>
        <p className="note">
          Simulated, with{' '}
          {crate.source ? <a href={crate.source}>{crate.odds} odds</a> : `${crate.odds} odds`}
        </p>
      </section>

      <div className="drops" aria-live="polite">
        {items.length > 0 && (
          <ul
            key={inventory.opened}
            className={items.length > MAX_LARGE_CARDS ? 'many' : undefined}
            // The last rewards keep their space, so the page doesn't jump.
            style={{ visibility: opening ? 'hidden' : undefined }}
          >
            {items.map((item, index) => (
              <Drop key={index} item={item} index={index} crate={crate} />
            ))}
          </ul>
        )}
      </div>

      {inventory.opened > 0 && (
        <Inventory
          crate={crate}
          inventory={inventory}
          onReset={reset}
          disabled={opening}
        />
      )}
    </>
  )
}

function Drop({ item, index, crate }) {
  const { kind, name, detail } = describeItem(item, crate)
  const chance = describeChance(item, crate)
  return (
    <li className={`drop ${item.type}`} style={{ '--index': index }}>
      <img src={iconFor(item, crate)} alt="" height="64" />
      <span className="kind">{kind}</span>
      <strong>{name}</strong>
      {detail && <span>{detail}</span>}
      {chance && <span className="chance">{chance}</span>}
    </li>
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
              {count > 1 && ` ×${count}`} <span>{detail}</span>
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
