import { orders } from '../orders.js'
import vehicles from '../vehicles/vehicles.json'
import { wagers } from '../wagers.js'

const unique = (values) => [...new Set(values.filter(Boolean))].sort()

// What the browser offers while typing in a field. Other values can still be typed.
export default function SuggestionLists({ crates }) {
  const entries = crates.flatMap(({ prizes = [] }) => prizes.flatMap(({ entries }) => entries))
  const lists = {
    kinds: unique(entries.map(({ values }) => values.kind)),
    rarities: unique(['Uncommon', 'Rare', 'Ultra Rare', ...entries.map(({ values }) => values.rarity)]),
    wagers: Object.keys(wagers),
    orders: Object.keys(orders),
  }
  return (
    <>
      <datalist id="vehicles">
        {Object.entries(vehicles).map(([id, { name, nation }]) => (
          <option key={id} value={id}>{`${name} (${nation})`}</option>
        ))}
      </datalist>
      {Object.entries(lists).map(([id, values]) => (
        <datalist key={id} id={id}>
          {values.map((value) => (
            <option key={value} value={value} />
          ))}
        </datalist>
      ))}
    </>
  )
}
