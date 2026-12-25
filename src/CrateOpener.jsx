import { useEffect, useState } from 'react'
import { describeChance, describeItem, formatNumber, plural, rankName } from './describeItem.js'
import { newInventory, openCrate } from './openCrate.js'

// Matches the length of the crate-open animation in index.css.
const OPENING_MS = 1200

export default function CrateOpener({ crate }) {
  const [inventory, setInventory] = useState(newInventory)
  const [items, setItems] = useState([])
  const [opening, setOpening] = useState(false)

  useEffect(() => {
    if (!opening) return
    const timer = setTimeout(() => {
      const result = openCrate(crate, inventory)
      setItems(result.items)
      setInventory(result.inventory)
      setOpening(false)
    }, OPENING_MS)
    return () => clearTimeout(timer)
  }, [opening, crate, inventory])

  function open() {
    setItems([])
    setOpening(true)
  }

  function reset() {
    setItems([])
    setInventory(newInventory)
  }

  return (
    <>
      <section className="opener">
        <img
          className={opening ? 'crate opening' : 'crate'}
          src={crate.image}
          alt=""
          width="240"
          height="200"
        />
        <h2>{crate.name}</h2>
        <button className="open" onClick={open} disabled={opening}>
          {opening ? 'Opening…' : `Open for ${formatNumber(crate.price)} GE`}
        </button>
        <p className="note">
          Simulated Golden Eagles, <a href={crate.source}>official odds</a>
        </p>
      </section>

      <div className="drops" aria-live="polite">
        {items.length > 0 && (
          <ul key={inventory.opened}>
            {items.map((item, index) => (
              <Drop key={index} item={item} index={index} />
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

function Drop({ item, index }) {
  const { kind, name, detail } = describeItem(item)
  const chance = describeChance(item)
  return (
    <li className={`drop ${item.type}`} style={{ '--index': index }}>
      <span className="kind">{kind}</span>
      <strong>{name}</strong>
      {detail && <span>{detail}</span>}
      {chance && <span className="chance">{chance}</span>}
    </li>
  )
}

function Inventory({ crate, inventory, onReset, disabled }) {
  const totals = [
    ['Golden Eagles spent', inventory.opened * crate.price - inventory.refunded],
    ['Silver Lions', inventory.silver],
    ['Premium days', inventory.premium],
    ['Boosters', inventory.booster],
    ['Universal backups', inventory.backup],
    ['Talismans', inventory.talisman],
    ['Premium vehicles', inventory.vehicles.length],
  ]
  return (
    <section className="inventory">
      <h2>{plural(inventory.opened, 'crate')} opened</h2>
      <dl>
        {totals.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{formatNumber(value)}</dd>
          </div>
        ))}
      </dl>
      {inventory.vehicles.length > 0 && (
        <ul className="vehicles">
          {inventory.vehicles.map((vehicle) => (
            <li key={vehicle.id}>
              {vehicle.name}{' '}
              <span>
                {vehicle.nation}, {rankName(vehicle.rank)}
              </span>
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
