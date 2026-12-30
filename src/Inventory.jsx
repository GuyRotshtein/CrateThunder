import { describeItem } from './describeItem.js'
import { formatNumber, plural } from './format.js'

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
    const key = item.id ?? item.thumb ?? `${kind}|${name}|${detail}`
    const count = (entries.get(key)?.count ?? 0) + 1
    entries.set(key, { key, name, detail: detail || kind, count })
  }
  return [...entries.values()]
}

export default function Inventory({ crate, inventory, onReset, disabled }) {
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
