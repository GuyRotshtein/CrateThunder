// Chooses how many crates to open at once, from 1 to max.
export default function AmountPicker({ amount, max, onChange }) {
  return (
    <div className="amount" role="group" aria-label="Amount">
      <button
        aria-label="One less"
        onClick={() => onChange(amount - 1)}
        disabled={amount <= 1}
      >
        −
      </button>
      <input
        type="range"
        aria-label="Crates to open"
        min="1"
        max={max}
        value={amount}
        style={{ '--filled': `${((amount - 1) / (max - 1)) * 100}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <output>{amount}</output>
      <button
        aria-label="One more"
        onClick={() => onChange(amount + 1)}
        disabled={amount >= max}
      >
        +
      </button>
      <button onClick={() => onChange(max)} disabled={amount >= max}>
        Maximum
      </button>
    </div>
  )
}
