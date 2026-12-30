import { useState } from 'react'
import vehicles from '../vehicles/vehicles.json'

const textOf = (value) => {
  if (Array.isArray(value)) return value.join(', ')
  // A chance such as 1191 of 8260 has more digits than anyone needs to see.
  if (typeof value === 'number') return String(Number(value.toFixed(4)))
  return value ?? ''
}

function valueOf(kind, text) {
  if (text.trim() === '') return null
  if (kind === 'number') return Number(text)
  if (kind === 'list') return text.split(',').map((part) => part.trim()).filter(Boolean)
  return text
}

export function Field({ field, value, onChange }) {
  const { label, kind, options, suggest, required } = field
  // Kept as typed, so half a number or a comma at the end stays while typing.
  const [text, setText] = useState(textOf(value))
  const props = {
    value: text,
    onChange: (event) => {
      setText(event.target.value)
      onChange(valueOf(kind, event.target.value))
    },
  }
  return (
    <label className={kind === 'long' ? 'admin-field wide' : 'admin-field'}>
      <span>{label}</span>
      {options ? (
        <select {...props}>
          {!required && <option value="">Any</option>}
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : kind === 'long' ? (
        <textarea rows="3" {...props} />
      ) : (
        <input type={kind === 'number' ? 'number' : 'text'} step="any" list={suggest} {...props} />
      )}
      {suggest === 'vehicles' && text && (
        <small>
          {vehicles[text]
            ? `${vehicles[text].name} (${vehicles[text].nation})`
            : 'Not in your files yet. Its details come from the wiki when you save.'}
        </small>
      )}
    </label>
  )
}

// `onChange` gets the id of a field and its new value, or null if it's empty.
export default function Fields({ fields, values, onChange }) {
  return (
    <div className="admin-fields">
      {fields.map((field) => (
        <Field
          key={field.id}
          field={field}
          value={values[field.id]}
          onChange={(value) => onChange(field.id, value)}
        />
      ))}
    </div>
  )
}
